/* 1123 업적 카드 257장 + 도시 카드(정복하면 · 1,157곳) — 웹·체험판 공통. _tools_1123/ach/gen_ach.py 가 만든다(직접 고치지 말 것).
   업적 판정: 사건 목격(runEvents)·그 달 살아 있음·시대·직업 1년·직업 엔딩(ending)·돈·기술·벼슬·능력치. 그 밖(trig 'sig:')은 Ach.sig('이름').
   도시 카드: 게임에 원래 있는 도시(직접 세운 fd_ 고을 제외)를 정복하면 얻는다. 그림 = 위에서 내려다본 지도
     (동아시아 159곳: 도시정보의 img/citymap/<지도>_map.jpg, 세계: img/citycard/sheet_n.jpg 6×4 묶음).
   글: 18개 언어 — i18n1123/<언어>.js (window.I18N1123) 가 있으면 그것, 없으면 한국어/영어.
   저장: 계정 전체(세이브와 따로) localStorage tj_ach·tj_city (체험판 _demo). 치트 켠 판은 쌓지 않는다. */
(function () {
'use strict';
const DATA = __DATA__;            // [id, 분류(한국어), 등급, ko, en, 조건ko, 조건en, trig]
const CAT_EN = __CATEN__;
const PER = 96, COLS = 12, ROWS = 8;         // 업적 그림 묶음(img/achcard, 96장씩 12×8 — 체험판 파일 수)
const MAP_SPAN = 9;                          // 도시 카드 지도 조각 너비(경도 도)
const NOTE_MS = 3000, SWIPE = 40;
const GRADE = { n: ['#9c7a4c', 0, 1], r: ['#b9c2cc', 1, 2], l: ['#e0b64a', 2, 5], h: ['#7e8ea0', 3, 3] };   // 색 · 이름 칸 · 점수
const BONUS_PER = 50, BONUS_MAX = 10;
const hasG = () => typeof G !== 'undefined' && G && G.p;   // G 는 game.js 의 let 이라 창(window) 속성으로는 안 보인다
const DEMO = !!window.DEMO, KEY = DEMO ? 'tj_ach_demo' : 'tj_ach', CKEY = DEMO ? 'tj_city_demo' : 'tj_city';
const lg = () => window.LANG1123 || (window.M23 && window.M23.LG) || window.LANG || 'ko';
const isKo = () => lg() === 'ko';
const I = () => window.I18N1123 || null;
const UI_KO = ['업적 카드', '모은 카드 {0} / {1} · 점수 {2} (다음 회차 보너스 +{3})', '새 업적 카드!', '아직 얻지 못한 카드', '숨은 카드 — 조건은 얻으면 보인다', '전체', '도시 카드', '모은 도시 {0} / {1} — 게임에 있는 도시를 정복하면 얻는다', '아직 정복하지 못한 도시', '새 도시 카드!', '명소 카드'];
const UI_EN = ['Achievement Cards', 'Collected {0} / {1} · Score {2} (next life bonus +{3})', 'New achievement card!', 'Not yet earned', 'Hidden card — revealed when earned', 'All', 'City Cards', 'Cities collected {0} / {1} — conquer a city to get its card', 'Not conquered yet', 'New city card!', 'Landmark Cards'];
const T = (i, ...a) => ((I() && I().ui) || (isKo() ? UI_KO : UI_EN))[i].replace(/\{(\d)\}/g, (m, k) => a[+k]);
const GR_KO = ['보통', '귀함', '전설', '숨은'], GR_EN = ['Common', 'Rare', 'Legend', 'Hidden'];
const grN = g => ((I() && I().grade) || (isKo() ? GR_KO : GR_EN))[GRADE[g][1]];
const catN = c => { const t = I(); if (t && t.cat && t.catKo) { const k = t.catKo.indexOf(c); if (k >= 0) return t.cat[k]; } return isKo() ? c : (CAT_EN[c] || c); };
const tr = x => (I() && I().ach && I().ach[x[0]]) || null;
const nm = x => (tr(x) || [isKo() ? x[3] : x[4]])[0];
const cond = x => { const t = tr(x); return t ? t[1] : (isKo() ? x[5] : x[6]); };
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cheat = () => { try { return typeof cheatOn === 'function' && cheatOn(); } catch (e) { return false; } };
const load = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
const S = load(KEY), CS = load(CKEY);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem(CKEY, JSON.stringify(CS)); } catch (e) { } };
const has = id => !!S[id];
function score() { let s = 0; for (const x of DATA) if (S[x[0]]) s += GRADE[x[2]][2]; return s; }
function bonus() { return Math.min(BONUS_MAX, Math.floor(score() / BONUS_PER)); }
const stamp = () => ({ y: (hasG() && G.y) || 0, m: (hasG() && G.m) || 0, t: Date.now() });
// ---------- 알림 (가운데 3초 → 오른쪽 위로) ----------
const queue = []; let showing = false;
function note(title, sub, color, artHtml) { queue.push([title, sub, color, artHtml]); if (!showing) pop(); }
function pop() {
  const q = queue.shift(); if (!q) { showing = false; return; } showing = true;
  const el = document.createElement('div'); el.className = 'ach-note';
  el.innerHTML = `<div class="ach-mini" style="border-color:${q[2]}">${q[3]}<b>${esc(q[0])}</b><small>${esc(q[1])}</small></div>`;
  document.body.appendChild(el); try { sfx('chime'); } catch (e) { }
  setTimeout(() => { el.classList.add('fly'); setTimeout(() => { el.remove(); pop(); }, 600); }, NOTE_MS);
}
function grant(x) {
  if (!x || S[x[0]] || cheat()) return;
  S[x[0]] = stamp(); save(); note(nm(x), T(2), GRADE[x[2]][0], art(x));
}
// ---------- 업적 그림 ----------
let sheetOk = null;
(function probe() { const im = new Image(); im.onload = () => sheetOk = true; im.onerror = () => sheetOk = false; im.src = 'img/achcard/sheet_0.jpg'; })();
const cell = (src, i, per, cols, rows) => `background-image:url(${src});background-size:${cols * 100}% ${rows * 100}%;background-position:${(i % per) % cols * 100 / (cols - 1)}% ${Math.floor((i % per) / cols) * 100 / (rows - 1)}%`;
function art(x) {
  const i = DATA.indexOf(x);
  if (sheetOk) return `<div class="ach-im" style="${cell(`img/achcard/sheet_${Math.floor(i / PER)}.jpg`, i, PER, COLS, ROWS)}"></div>`;
  return `<div class="ach-im ph g-${x[2]}"><span>${esc(catN(x[1]))}</span></div>`;
}
// ---------- 업적 판정 ----------
const TR = DATA.map(x => { const t = x[7], k = t.indexOf(':'); return [t.slice(0, k), t.slice(k + 1)]; });
function each(kind, fn) { DATA.forEach((x, i) => { if (TR[i][0] === kind && !S[x[0]]) fn(x, TR[i][1]); }); }
function startIdx() { const p = G.p; if (p.achStart == null) p.achStart = G.y * 12 + G.m; return p.achStart; }
function check() {
  if (!hasG() || cheat()) return;
  const p = G.p, now = G.y * 12 + G.m, st0 = startIdx();
  each('ym', (x, a) => { const [y, m] = a.split('-').map(Number); if (now >= y * 12 + m && st0 <= y * 12 + m) grant(x); });
  each('era_in', (x, a) => { const [lo, hi] = a.split('-').map(Number); if (G.y >= lo && G.y <= hi) grant(x); });
  each('era_out', (x, a) => { const [lo, hi] = a.split('-').map(Number); if (G.y > hi && S[x[0].replace('_OUT', '_IN')] && st0 <= hi * 12 + 12) grant(x); });
  each('prof1', (x, a) => { if (p.prof === a && (p.days || 0) >= 360) grant(x); });
  each('money', (x, a) => { if ((p.money || 0) >= +a) grant(x); });
  each('tech', (x, a) => { if ((p.techs || []).length >= +a) grant(x); });
  each('rank', (x, a) => { if ((p.rank || 0) >= +a) grant(x); });
  each('stat', (x, a) => { if (p.st && Object.keys(p.st).some(k => k !== 'hp' && p.st[k] >= +a)) grant(x); });
  checkCities();
}
// ---------- 도시 카드 ----------
const MAPID = id => { try { if (id === 'suwon') return G.y < 1796 ? 'suwon_new' : 'suwon_hw'; } catch (e) { } return id; };   // 수원 옛 고을 지도는 없음
// 도시정보 지도: 묶음(CI8PK, 체험판) → 파일(img/citymap) → 없으면 세계지도 조각
let cmOk = null; { const im = new Image(); im.onload = () => cmOk = true; im.onerror = () => cmOk = false; im.src = 'img/citymap/hanyang_map.jpg'; }
const cmSrc = mid => { try { if (window.CI8PK && window.CI8PK[mid + '_map']) return window.CI8PK[mid + '_map']; } catch (e) { } return cmOk ? `img/citymap/${mid}_map.jpg` : null; };
const NOMAP = new Set(['gobu']);
function cityList() {   // [id, 이름, 동아시아?, 지역/도, 객체]
  const L = [];
  try { for (const id in G.cities) { if (id.startsWith('fd_')) continue; const c = G.cities[id]; L.push([id, c.name, 1, c.prov || '', c]); } } catch (e) { }
  try { for (const c of WCITIES) L.push([c.id, c.n, 0, (typeof WRG !== 'undefined' && WRG[c.rg]) || c.rg, c]); } catch (e) { }
  return L;
}
function cityOwned(r) { try { return r[2] ? r[4].owner === 'player' : (typeof wOwner === 'function' && wOwner(r[4]) === 'player'); } catch (e) { return false; } }
// 세계지도(img/cc_world.webp: 경도 -180~180, 위도 80~-58.56)를 16:9 칸에 잘라 보여 준다 — 그림 파일을 따로 두지 않음
const MAP_LAT1 = 80, MAP_LAT0 = -58.5640646055102, MAP_AR = 2328 / 6048, BOX_AR = 9 / 16;
function mapBg(lat, lon, span) {
  const k = 360 / span, kh = k * MAP_AR / BOX_AR;   // 지도 너비·높이 ÷ 칸 너비·높이
  const fx = (lon + 180) / 360, fy = (MAP_LAT1 - lat) / (MAP_LAT1 - MAP_LAT0);
  const px = (0.5 - fx * k) / (1 - k) * 100, py = (0.5 - fy * kh) / (1 - kh) * 100;
  return `background-image:radial-gradient(circle at 50% 50%,#c43424 0 5px,#fff6dc 5px 7px,transparent 8px),url(img/cc_world.webp);background-size:100% 100%,${k * 100}% auto;background-position:center,${px.toFixed(3)}% ${py.toFixed(3)}%;background-repeat:no-repeat`;
}
window.MapBg1123 = mapBg;
function cityArt(r) {
  const cm = r[2] && !NOMAP.has(r[0]) ? cmSrc(MAPID(r[0])) : null;
  if (cm) return `<div class="ach-im" style="background-image:url('${cm}')"></div>`;
  const c = r[4]; if (c && typeof c.lat === 'number') return `<div class="ach-im" style="${mapBg(c.lat, c.lon, MAP_SPAN)}"></div>`;
  return '<div class="ach-im ph g-n"><span>' + esc(r[1]) + '</span></div>';
}
function checkCities() {
  if (cheat()) return;
  for (const r of cityList()) if (!CS[r[0]] && cityOwned(r)) { CS[r[0]] = stamp(); save(); note(r[1], T(9), '#c9a24a', cityArt(r)); }
}
function cityDesc(r) {
  const c = r[4]; const bits = [r[3]];
  try { if (r[2]) { if (typeof nationName === 'function') bits.push(nationName(c.owner === 'player' ? 'player' : (c.owner || c.nation))); } else if (typeof wOwnerName === 'function') bits.push(wOwnerName(c)); } catch (e) { }
  try { const g = r[2] ? (c.goods || []) : (c.g || []); if (g.length) bits.push(g.slice(0, 3).join(', ')); } catch (e) { }
  return bits.filter(Boolean).join(' · ');
}
// ---------- 신호 ----------
let lastSig = '';
function tick() { if (!hasG()) return; const p = G.p; const s = [G.y, G.m, p.money, (p.techs || []).length, p.rank, p.prof, Object.values(G.cities).filter(c => c.owner === 'player').length].join(','); if (s === lastSig) return; lastSig = s; try { check(); } catch (e) { console.error('[ach]', e); } }
window.Ach = {
  sig(name) { each('sig', (x, a) => { if (a === name) grant(x); }); },
  ev(id) { each('ev', (x, a) => { if (a === id) grant(x); }); },
  has, score, bonus, grantId(id) { const x = DATA.find(d => d[0] === id); if (x) grant(x); }, list: () => DATA.slice(), open: () => collection(), cities: () => cityWin(), check: () => { lastSig = ''; tick(); }
};
if (window.M23 && window.M23.after) window.M23.after.push(tick); else setInterval(tick, 2000);
setInterval(() => { try { if (hasG()) checkCities(); } catch (e) { } }, 5000);   // 세계 원정 점령 등 화면을 안 바꾸는 정복도
if (typeof runEvents === 'function') {
  const _re = runEvents;
  window.runEvents = runEvents = async function () { const ids = (typeof HEV_Q !== 'undefined' ? HEV_Q : []).map(e => e.id); const r = await _re.apply(this, arguments); try { if (!cheat()) ids.forEach(id => Ach.ev(id)); } catch (e) { } return r; };
}
if (typeof ending === 'function') {
  const _en = ending;
  // 11/24 다음 회차 보너스 (사용자: 직업마다 클리어할 이유) — 점수 보너스 + 달인 카드
  const MASTER_ST = 5, MASTER_MONEY = 1000, MASTER_EACH = 200;
  const BN = {
    ko: ['다음 회차 보너스', '모든 능력 +{0} · 돈 +{1}냥', '{0} 달인 카드 — 다시 도전 보너스'],
    en: ['New-life bonus', 'All stats +{0} · Money +{1} nyang', '{0} Master card — comeback bonus'],
    ja: ['次の人生ボーナス', '全能力 +{0} ・ お金 +{1}両', '{0}達人カード — 再挑戦ボーナス'],
    'zh-CN': ['新一世奖励', '全部能力 +{0} · 钱 +{1}两', '{0}达人卡 — 再挑战奖励'],
    'zh-TW': ['新一世獎勵', '全部能力 +{0} · 錢 +{1}兩', '{0}達人卡 — 再挑戰獎勵'],
    es: ['Bonificación de nueva vida', 'Todas las estadísticas +{0} · Dinero +{1} nyang', 'Carta de maestro: {0} — bonificación de regreso'],
    pt: ['Bônus de nova vida', 'Todos os atributos +{0} · Dinheiro +{1} nyang', 'Carta de mestre: {0} — bônus de retorno'],
    de: ['Bonus fürs neue Leben', 'Alle Werte +{0} · Geld +{1} Nyang', 'Meisterkarte: {0} — Comeback-Bonus'],
    fr: ['Bonus de nouvelle vie', 'Toutes les stats +{0} · Argent +{1} nyang', 'Carte de maître : {0} — bonus de retour'],
    ru: ['Бонус новой жизни', 'Все навыки +{0} · Деньги +{1} нян', 'Карта мастера: {0} — бонус за возвращение'],
    vi: ['Thưởng kiếp mới', 'Mọi chỉ số +{0} · Tiền +{1} nyang', 'Thẻ bậc thầy {0} — thưởng quay lại'],
    id: ['Bonus kehidupan baru', 'Semua statistik +{0} · Uang +{1} nyang', 'Kartu Ahli {0} — bonus kembali'],
    tr: ['Yeni hayat bonusu', 'Tüm özellikler +{0} · Para +{1} nyang', '{0} Usta kartı — dönüş bonusu'],
    pl: ['Premia nowego życia', 'Wszystkie cechy +{0} · Pieniądze +{1} nyang', 'Karta mistrza: {0} — premia za powrót'],
    it: ['Bonus nuova vita', 'Tutte le statistiche +{0} · Denaro +{1} nyang', 'Carta maestro: {0} — bonus di ritorno'],
    uk: ['Бонус нового життя', 'Усі навички +{0} · Гроші +{1} нян', 'Карта майстра: {0} — бонус за повернення'],
    th: ['โบนัสชีวิตใหม่', 'ทุกค่าสถานะ +{0} · เงิน +{1} นยัง', 'การ์ดปรมาจารย์ {0} — โบนัสกลับมาท้าทาย'],
    ar: ['مكافأة الحياة الجديدة', 'كل القدرات +{0} · المال +{1} نيانغ', 'بطاقة المعلّم: {0} — مكافأة العودة']
  };
  const BT = (i, ...a) => ((BN[lg()] || BN.en)[i]).replace(/\{(\d)\}/g, (m, k) => a[+k]);
  function masters() { return DATA.filter(x => typeof x[7] === 'string' && x[7].indexOf('profEnd:') === 0 && S[x[0]]).map(x => x[7].slice(8)); }
  function applyStart() {
    if (!hasG() || G.p.achBonus) return;
    const b = bonus(), ms = masters(), mine = ms.indexOf(G.p.prof) >= 0;
    const st = b + (mine ? MASTER_ST : 0), money = ms.length * MASTER_EACH + (mine ? MASTER_MONEY : 0);
    if (st) { for (const k in G.p.st) G.p.st[k] += st; if (G.p.st.hp != null) G.p.sta = G.p.st.hp; }
    G.p.money += money; G.p.achBonus = { b, n: ms.length, mine, st, money };
    if (st || money) {
      let sub = BT(1, st, money);
      if (mine) { const job = DATA.find(x => x[7] === 'profEnd:' + G.p.prof); if (job) sub += ' · ' + BT(2, (isKo() ? job[3] : job[4]).replace(/\s*(달인|: Master)$/, '')); }
      setTimeout(() => note(BT(0), sub, '#e0b64a'), 1500);
    }
  }
  if (typeof startGame === 'function' && !startGame._ach1124) {
    const _sg = startGame;
    window.startGame = startGame = function () { const r = _sg.apply(this, arguments); try { applyStart(); } catch (e) { } return r; };
    startGame._ach1124 = true;
  }
  window.ending = ending = function (title) { try { if (hasG()) { each('profEnd', (x, a) => { if (G.p.prof === a) grant(x); }); each('end', (x, a) => { if (a === '*' || a === title) grant(x); }); } } catch (e) { } return _en.apply(this, arguments); };
}
// ---------- 모양 ----------
const css = document.createElement('style');
css.textContent = `.ach-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
.ach-c{position:relative;border:3px solid #9c7a4c;border-radius:9px;background:#f3e6c4;color:#2a1e14;cursor:pointer;overflow:hidden;font-size:12px;line-height:1.3}
.ach-c.off{filter:grayscale(1) brightness(.75)}.ach-c b{display:block;padding:4px 6px 0;font-size:13px}.ach-c small{display:block;padding:0 6px 6px;color:#6a4a20}
.ach-im{aspect-ratio:16/9;background:#3a2a1a center/cover no-repeat}.ach-im.ph{display:flex;align-items:center;justify-content:center;color:#f3e6c4;font-weight:800;font-size:20px;letter-spacing:.06em;background:linear-gradient(135deg,#5a3d22,#2e1f12);text-align:center;padding:0 6px}
.ach-im.ph.g-r{background:linear-gradient(135deg,#6b7480,#2c333b)}.ach-im.ph.g-l{background:linear-gradient(135deg,#a8802a,#4a3410)}.ach-im.ph.g-h,.ach-im.cloud{background:radial-gradient(circle at 30% 40%,#e8e2d6 0 18%,transparent 19%),radial-gradient(circle at 62% 55%,#ddd6c8 0 22%,transparent 23%),radial-gradient(circle at 45% 30%,#f2ede4 0 20%,transparent 21%),#9aa3ad}
.ach-tabs{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.ach-tabs button{font:inherit;font-size:13px;padding:3px 9px;border-radius:6px;border:1px solid #8a5a10;background:#e9d4a0;cursor:pointer}.ach-tabs button.on{background:#8a5a10;color:#fff}
.ach-note{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%) scale(1);z-index:9500;transition:transform .55s ease-in,opacity .55s;pointer-events:none}
.ach-note.fly{transform:translate(35vw,-38vh) scale(.2);opacity:0}
.ach-mini{width:300px;border:4px solid;border-radius:12px;background:#f3e6c4;color:#2a1e14;box-shadow:0 10px 40px #000a;overflow:hidden;text-align:center}.ach-mini b{display:block;font-size:20px;padding:8px 10px 2px}.ach-mini small{display:block;padding:0 0 10px;color:#8a5a10}
#achv{position:fixed;inset:0;z-index:9000;background:rgba(10,6,3,.82);display:flex;align-items:center;justify-content:center}
#achv .c{width:640px;max-width:94vw;border:5px solid;border-radius:14px;background:#f3e6c4;color:#2a1e14;box-shadow:0 10px 40px #000a;overflow:hidden}
#achv .t{padding:12px 18px 2px;font-size:24px;font-weight:700}#achv .g{float:right;font-size:14px;padding-top:6px}#achv .d{padding:2px 18px 6px;font-size:16px;line-height:1.5}#achv .w{padding:0 18px 10px;font-size:13px;color:#6a4a20}
#achv .n{display:flex;justify-content:space-between;align-items:center;padding:0 12px 12px}#achv button{font:inherit;font-size:18px;padding:6px 18px;border-radius:8px;border:1px solid #8a5a10;background:#e9d4a0;cursor:pointer}
.ach-more{display:block;margin:10px auto;font:inherit;padding:6px 18px;border-radius:8px;border:1px solid #8a5a10;background:#e9d4a0;cursor:pointer}`;
document.head.appendChild(css);
// 한 장씩 보기 (업적·도시 공용): card(i) → {art, title, badge, color, desc, foot}
function view(n, i, card) {
  let el = document.getElementById('achv'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'achv'; if (lg() === 'ar') el.dir = 'rtl'; document.body.appendChild(el);
  const draw = () => { const k = card(i);
    el.innerHTML = `<div class="c" style="border-color:${k.color}">${k.art}<div class="t">${esc(k.title)}<span class="g" style="color:${k.color}">${esc(k.badge)}</span></div>
      <div class="d">${esc(k.desc)}</div><div class="w">${esc(k.foot)}</div>
      <div class="n"><button data-k="-1">◀</button><span>${i + 1} / ${n}</span><button data-k="0">✕</button><button data-k="1">▶</button></div></div>`;
    el.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); const d = +b.dataset.k; if (!d) return close(); i = (i + d + n) % n; draw(); }); };
  const close = () => { el.remove(); document.removeEventListener('keydown', key, true); };
  const key = e => { if (e.key === 'ArrowLeft') { i = (i - 1 + n) % n; draw(); } else if (e.key === 'ArrowRight') { i = (i + 1) % n; draw(); } else if (e.key === 'Escape') close(); else return; e.preventDefault(); e.stopPropagation(); };
  document.addEventListener('keydown', key, true); el.onclick = e => { if (e.target === el) close(); };
  let sx = null; el.ontouchstart = e => sx = e.touches[0].clientX; el.ontouchend = e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > SWIPE) { i = (i + (dx < 0 ? 1 : -1) + n) % n; draw(); } sx = null; };
  draw();
}
window.CardView1123 = view;
const hidden = x => x[2] === 'h' && !S[x[0]];
const when = s => s ? (s.y ? `${s.y}.${s.m}` : '✓') : '';
function achCard(x) { const got = S[x[0]], g = GRADE[x[2]];
  return { art: hidden(x) ? '<div class="ach-im cloud"></div>' : art(x), title: hidden(x) ? '?' : nm(x), badge: `${grN(x[2])} · ${g[2]}`, color: g[0],
    desc: hidden(x) ? T(4) : cond(x), foot: `${got ? when(got) : T(3)} · ${catN(x[1])}` }; }
function collection(cat) {
  const cats = [...new Set(DATA.map(x => x[1]))]; const list = cat ? DATA.filter(x => x[1] === cat) : DATA;
  const got = DATA.filter(x => S[x[0]]).length;
  openWin(T(0), `<p class="sub">${esc(T(1, got, DATA.length, score(), bonus()))}</p>
    <div class="ach-tabs"><button data-c=""${cat ? '' : ' class="on"'}>${esc(T(5))}</button>${cats.map(c => `<button data-c="${esc(c)}"${c === cat ? ' class="on"' : ''}>${esc(catN(c))} ${DATA.filter(x => x[1] === c && S[x[0]]).length}/${DATA.filter(x => x[1] === c).length}</button>`).join('')}</div>
    <div class="ach-grid">${list.map((x, i) => `<div class="ach-c${S[x[0]] ? '' : ' off'}" data-i="${i}" style="border-color:${GRADE[x[2]][0]}">${hidden(x) ? '<div class="ach-im cloud"></div>' : art(x)}<b>${hidden(x) ? '?' : esc(nm(x))}</b><small>${S[x[0]] ? when(S[x[0]]) : (hidden(x) ? '' : esc(catN(x[1])))}</small></div>`).join('')}</div>`, w => {
    w.classList.add('wide');
    w.querySelectorAll('.ach-tabs button').forEach(b => b.addEventListener('click', () => collection(b.dataset.c || null)));
    w.querySelectorAll('.ach-c').forEach(c => c.addEventListener('click', () => view(list.length, +c.dataset.i, i => achCard(list[i]))));
  });
}
// 도시 카드 창: 지역별 단추 · 처음엔 앞 PAGE 장만 그리고 「더 보기」
const PAGE = 120;
function cityWin(grp, shown) {
  const natN = id => { try { if (typeof nationName === 'function') return nationName(id); if (typeof NATIONS !== 'undefined' && NATIONS[id]) return NATIONS[id].n; } catch (e) { } return id; };
  const gk = r => r[2] ? natN(r[4].nation || 'joseon') : r[3];   // 동아시아는 원래 나라별, 세계는 지역별
  const all = cityList(); const groups = [...new Set(all.map(gk))];
  const list = grp ? all.filter(r => gk(r) === grp) : all; const n = Math.min(list.length, shown || PAGE);
  const got = all.filter(r => CS[r[0]]).length;
  const card = r => ({ art: cityArt(r), title: r[1], badge: r[3], color: CS[r[0]] ? '#c9a24a' : '#9c7a4c', desc: cityDesc(r), foot: CS[r[0]] ? when(CS[r[0]]) : T(8) });
  openWin(T(6), `<p class="sub">${esc(T(7, got, all.length))}</p>
    <div class="ach-tabs"><button data-g=""${grp ? '' : ' class="on"'}>${esc(T(5))}</button>${groups.map(g => `<button data-g="${esc(g)}"${g === grp ? ' class="on"' : ''}>${esc(g)} ${all.filter(r => gk(r) === g && CS[r[0]]).length}/${all.filter(r => gk(r) === g).length}</button>`).join('')}</div>
    <div class="ach-grid">${list.slice(0, n).map((r, i) => `<div class="ach-c${CS[r[0]] ? '' : ' off'}" data-i="${i}" style="border-color:${CS[r[0]] ? '#c9a24a' : '#9c7a4c'}">${cityArt(r)}<b>${esc(r[1])}</b><small>${CS[r[0]] ? when(CS[r[0]]) : esc(r[3])}</small></div>`).join('')}</div>
    ${n < list.length ? `<button class="ach-more">▼ ${n} / ${list.length}</button>` : ''}`, w => {
    w.classList.add('wide');
    w.querySelectorAll('.ach-tabs button').forEach(b => b.addEventListener('click', () => cityWin(b.dataset.g || null)));
    w.querySelectorAll('.ach-c').forEach(c => c.addEventListener('click', () => view(list.length, +c.dataset.i, i => card(list[i]))));
    const mo = w.querySelector('.ach-more'); if (mo) mo.addEventListener('click', () => cityWin(grp, n + PAGE));
  });
}
// 개인정보 메뉴에 「업적 카드」·「도시 카드」 단추
function addBtn() {
  if (typeof COMMAND_DOM === 'undefined' || !COMMAND_DOM.personal || typeof commandButton !== 'function') return;
  const per = COMMAND_DOM.personal;
  if (!per.querySelector('.ach-btn')) { const b = commandButton(T(0), () => collection()); b.classList.add('ach-btn'); const lm = per.querySelector('.m23-lm') || per.querySelector('.pp-btn'); if (lm) lm.after(b); else per.appendChild(b); }
  if (!per.querySelector('.city-btn')) { const b = commandButton(T(6), () => cityWin()); b.classList.add('city-btn'); const a = per.querySelector('.ach-btn'); if (a) a.after(b); else per.appendChild(b); }
}
if (window.M23 && window.M23.after) window.M23.after.push(addBtn); else setInterval(addBtn, 2000);
})();
