/* ==== papercraft1126.js (11/26 사용자): 「마을에서 건축하면 papercraft 기법으로 건물이 시간을 두고 생기게」
   - 새로 지은 건물은 바로 나타나지 않고 며칠(게임 날)에 걸쳐 종이 공작처럼 생긴다:
     ① 땅에 펼친 하얀 도면 종이(접는 선 점선) → ② 종이 판이 접혀 일어선다(흰 종이 · 접힌 주름) → ③ 마지막에 색이 칠해진다
   - 공사 중에는 그 건물에 들어갈 수 없다(이름표에 「공사 중 n/m일」).
   - 공사 날수: 기본 한 달(30일). 건축 연구·거중기로 줄고, 비싼·늦은 시대 건물은 더 걸림(11/26). 기존 건물·자동으로 생기는 군영(barracks)은 해당 없음.
   assets.js 의 sprB(건물 그리기)를 감싼다. 웹·체험판 같은 코드. */
(function () {
'use strict';
const BASE_DAYS = 30, MIN_DAYS = 5;   // 11/26: 기본 한 달
const ARCH_CUT = 0.04, CRANE_CUT = 0.08, MIN_RATE = 0.35;   // 건축 연구 하나마다 4%, 거중기 8% 빨라짐(최대 65%)
const HI_STEPS = [[8000, 2.0], [5000, 1.6], [2000, 1.25]], ERA_SLOW = 0.15;   // 비싼·늦은 시대 건물일수록 느리게
const SKIP = new Set(['barracks', 'port', 'home']);   // 12/09 설계7c: 자택은 「구입」 — 공사 없이 바로 입주
const STAGE_A = 0.3, STAGE_C = 0.82;                      // ①→② 넘어가는 진행도, ②→③
const PAPER = 'grayscale(1) contrast(0.5) brightness(1.9) sepia(0.08)';
const LANGS = (window.TJ_LANG_ORDER1210||['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar']);
const T = {
 wip:'공사 중|Building|建設中|施工中|施工中|En obras|Em obras|Im Bau|En chantier|Строится|Đang xây|Dibangun|İnşaatta|W budowie|In costruzione|Будується|กำลังสร้าง|قيد البناء|निर्माण जारी|Building|Building|Building|Building|Building|Building|Building',
 day:'일|d|日|天|天|d|d|T|j|дн|ngày|hr|g|d|g|дн|วัน|ي|दिन|d|d|d|d|d|d|d',
 done:'완공|completed|完成|竣工|竣工|terminado|concluído|fertig|achevé|построено|hoàn thành|selesai|tamamlandı|ukończono|completato|збудовано|สร้างเสร็จ|اكتمل|निर्माण पूरा|completed|completed|completed|completed|completed|completed|completed',
 shut:'아직 짓는 중이다|Still under construction|まだ建設中だ|还在施工|還在施工|Aún en obras|Ainda em obras|Noch im Bau|Encore en chantier|Ещё строится|Vẫn đang xây|Masih dibangun|Hâlâ inşaatta|Wciąż w budowie|Ancora in costruzione|Ще будується|ยังสร้างไม่เสร็จ|ما زال قيد البناء|अभी निर्माण जारी है|Still under construction|Still under construction|Still under construction|Still under construction|Still under construction|Still under construction|Still under construction'
};
const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
const L = k => { const a = T[k].split('|'); return a[Math.max(0, LANGS.indexOf(lang()))] || a[1]; };
const today = () => (G && G.p && G.p.days) || 0;
function durOf(b) {
  let c = 0, mult = 1, rate = 1;
  try { c = (BUILD_COST && BUILD_COST[b]) || (BUILD && BUILD[b] && BUILD[b].cost) || 0; } catch (e) {}
  for (const [lim, m] of HI_STEPS) if (c >= lim) { mult = m; break; }
  try { const rq = typeof BUILD_REQ !== 'undefined' && BUILD_REQ[b]; const era = rq ? +((String(rq).match(/_(\d+)_\d+$/) || [])[1] || 0) : 0; if (rq) mult = Math.max(mult, 1 + ERA_SLOW * era); } catch (e) {}
  try { const t = (G && G.p && G.p.techs) || []; const arch = t.filter(x => /^arch_/.test(x)).length; rate = Math.max(MIN_RATE, 1 - ARCH_CUT * arch - (t.includes('eng_2_2') ? CRANE_CUT : 0)); } catch (e) {}
  return Math.max(MIN_DAYS, Math.round(BASE_DAYS * mult * rate));
}
/** 이 고을의 건물 목록이 늘었으면 새 건물을 공사 중으로 */
function track(city) {
  if (!city || !city.bld) return;
  if (!city._bs) { city._bs = city.bld.slice(); return; }                 // 처음 본 고을: 지금 건물은 다 지어진 것
  if (city._bs.length === city.bld.length && city._bs.every((b, i) => b === city.bld[i])) return;
  city.bc = city.bc || {};
  for (const b of city.bld) if (!city._bs.includes(b) && !SKIP.has(b) && !city.bc[b]) city.bc[b] = { d0: today(), dur: Math.max(MIN_DAYS, Math.round(durOf(b) * (window.Crane1209 ? Crane1209.buildMult(city) : 1))) };   // 12/09 설계7c: 거중기 있는 고을은 공사 조금 빨리
  city._bs = city.bld.slice();
}
function progress(city, b) { const c = city.bc && city.bc[b]; if (!c) return 1; return Math.max(0, Math.min(1, (today() - c.d0) / c.dur)); }
function finish() {
  try { for (const city of Object.values(G.cities)) if (city.bc) for (const b in city.bc) if (SKIP.has(b)) delete city.bc[b]; } catch (e) {}   // 12/09 설계7c: 옛 저장의 공사 중 자택도 바로 풀기
  try { for (const city of Object.values(G.cities)) { if (!city.bc) continue; for (const b in city.bc) if (progress(city, b) >= 1) { delete city.bc[b]; try { toast(`${city.name} · ${(BUILD[b] && BUILD[b].n) || b} ${L('done')}`); sfx('victory'); } catch (e) {} } } } catch (e) {}
}
// 종이 그림 한 장(주름 넣은)을 건물마다 한 번 만들어 둔다
const PCACHE = {};
function paperOf(sk, im) {
  if (PCACHE[sk]) return PCACHE[sk];
  const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.filter = PAPER; x.drawImage(im, 0, 0); x.filter = 'none';
  x.globalCompositeOperation = 'source-atop';
  for (let i = -h; i < w; i += Math.max(18, w / 9)) { x.fillStyle = 'rgba(120,110,95,0.10)'; x.beginPath(); x.moveTo(i, h); x.lineTo(i + h * 0.6, 0); x.lineTo(i + h * 0.6 + w / 30, 0); x.lineTo(i + w / 30, h); x.fill(); }
  x.strokeStyle = 'rgba(90,80,70,0.35)'; x.setLineDash([Math.max(4, w / 80), Math.max(3, w / 110)]); x.lineWidth = Math.max(1, w / 400);
  for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(0, h * k / 4); x.lineTo(w, h * k / 4 - h * 0.08); x.stroke(); }
  PCACHE[sk] = c; return c;
}
// 11/26: 공사 중 건물 → 페이퍼크래프트 공사 영상 (video/pcb/<id>.mp4, 소리 없음). 영상이 없거나 안 열리면 글만.
const PCB_W = 'min(720px,86vw)';
function pcbShow(id, c) {
  const old = document.getElementById('pcbv'); if (old) old.remove();
  const bc = c.bc[id], d = Math.min(bc.dur, Math.max(0, Math.floor(today() - bc.d0)));
  const nm = (BUILD[id] && BUILD[id].n) || id;
  const o = document.createElement('div'); o.id = 'pcbv';
  o.style.cssText = `position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:${PCB_W};z-index:9000;background:#1d140c;border:2px solid #b0773a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden;visibility:hidden`;
  o.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-size:15px"><b></b><button style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div><video style="display:block;width:100%;background:#000" muted playsinline></video>`;
  o.querySelector('b').textContent = `${nm}`;
  document.body.appendChild(o);
  const v = o.querySelector('video'), close = () => o.remove();
  o.querySelector('button').addEventListener('click', e => { e.stopPropagation(); close(); });
  v.addEventListener('loadeddata', () => { o.style.visibility = 'visible'; v.play().catch(() => {}); }, { once: true });
  v.addEventListener('error', () => { close(); try { toast(L('shut')); } catch (e) {} }, { once: true });
  v.src = `video/pcb/${id}.mp4`;
}
const ease = v => v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
function drawPaper(g, o, x, y, hw, hh, UIST, city, t, pr) {
  const sk = (BUILD[o.id] && BUILD[o.id].spr) || o.id; const span = (typeof BSPAN !== 'undefined' && BSPAN[sk]) || 2.5; const im = IMG[sk];
  const dw = span * 2 * hw, ok2 = im && im.complete && im.naturalWidth > 0, dh = ok2 ? dw * im.naturalHeight / im.naturalWidth : hh * span * 3, sy = y + span * hh * 0.92, x0 = x - dw / 2, y0 = sy - dh;
  // ① 땅에 펼친 도면 종이 (마름모)
  const fl = Math.min(1, pr / STAGE_A); g.save();
  g.fillStyle = `rgba(250,246,236,${0.55 + 0.4 * fl})`; g.strokeStyle = 'rgba(120,100,80,0.7)'; g.lineWidth = 1.2; g.setLineDash([5, 4]);
  const rx = hw * span * 0.9, ry = hh * span * 0.9; g.beginPath(); g.moveTo(x, sy - ry * 2 + ry * 0.2); g.lineTo(x + rx, sy - ry + ry * 0.2); g.lineTo(x, sy + ry * 0.2); g.lineTo(x - rx, sy - ry + ry * 0.2); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - rx * 0.5, sy - ry * 1.3); g.lineTo(x + rx * 0.5, sy - ry * 0.7); g.moveTo(x + rx * 0.5, sy - ry * 1.3); g.lineTo(x - rx * 0.5, sy - ry * 0.7); g.stroke(); g.restore();
  // ② 종이 판이 접혀 일어선다
  if (ok2 && pr > STAGE_A * 0.5) {
    const up = ease(Math.min(1, Math.max(0, (pr - STAGE_A * 0.5) / (STAGE_C - STAGE_A * 0.5))));
    const wob = UIST && UIST.reduce ? 0 : Math.sin(t / 260 + o.gx) * 0.015 * (1 - up);
    const sh = Math.max(0.04, up);                                   // 세로 크기 (밑에서부터 일어섬)
    g.save(); g.translate(x, sy); g.transform(1, 0, wob, 1, 0, 0); g.scale(1, sh);
    g.globalAlpha = 0.95; g.drawImage(paperOf(sk, im), -dw / 2, -dh, dw, dh);
    // ③ 색이 칠해진다
    if (pr > STAGE_C) { g.globalAlpha = Math.min(1, (pr - STAGE_C) / (1 - STAGE_C)); g.drawImage(im, -dw / 2, -dh, dw, dh); }
    g.restore();
    // 그림자 진 접는 선 한 줄 (땅과 만나는 곳)
    g.save(); g.strokeStyle = 'rgba(70,60,50,0.45)'; g.lineWidth = 1; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0 + dw * 0.08, sy - 1); g.lineTo(x0 + dw * 0.92, sy - 1); g.stroke(); g.restore();
  }
  // 날리는 종이 조각
  if (!(UIST && UIST.reduce) && pr < 0.98) {
    g.save(); for (let i = 0; i < 6; i++) { const ph = t / 900 + i * 1.7 + o.gx; const px = x + Math.sin(ph) * dw * 0.45, py = sy - dh * (0.3 + 0.5 * ((ph * 0.37) % 1)); g.translate(px, py); g.rotate(ph * 2); g.fillStyle = i % 2 ? '#fbf7ec' : '#efe4cc'; g.fillRect(-4, -3, 8, 6); g.setTransform(1, 0, 0, 1, 0, 0); } g.restore();
  }
  const c = city.bc[o.id]; const n = ((BUILD[o.id] && BUILD[o.id].n) || o.id) ;
  UIST.hits.push({ id: o.id, n, lx: x, ly: Math.min(y0, sy - dh * 0.5) + 6, x0: x0 + dw * 0.1, x1: x0 + dw * 0.9, y0: sy - dh * 0.6, y1: sy });
}
function hook() {
  if (typeof sprB !== 'function' || typeof drawTown !== 'function' || typeof openBuilding !== 'function') return false;
  if (window.__paper1126) return true; window.__paper1126 = 1;
  const _dt = drawTown;
  drawTown = function (cv, G2, UIST, t) { try { const c = G2 && G2.cities && G2.cities[G2.p.city]; track(c); } catch (e) {} return _dt.apply(this, arguments); };
  const _sb = sprB;
  sprB = function (g, o, x, y, hw, hh, UIST, city, t) {
    try { if (city && city.bc && city.bc[o.id] && progress(city, o.id) < 1) return drawPaper(g, o, x, y, hw, hh, UIST, city, t, progress(city, o.id)); } catch (e) { console.error(e); }
    return _sb.apply(this, arguments);
  };
  const _ob = openBuilding;
  openBuilding = function (id) { try { const c = G.cities[G.p.city]; if (c && c.bc && c.bc[id] && progress(c, id) < 1) { pcbShow(id, c); return; } } catch (e) {} return _ob.apply(this, arguments); };
  // 날이 지날 때마다 완공 확인
  if (typeof passDays === 'function') { const _pd = passDays; passDays = async function () { const r = await _pd.apply(this, arguments); finish(); return r; }; }
  setInterval(() => { try { if (G && G.cities) finish(); } catch (e) {} }, 3000);
  return true;
}
if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 60) clearInterval(iv); }, 250); }
})();
