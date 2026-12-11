/* bow1212.js — 활쏘기 (설계4 12/12)
   설계서: D:\조선입지전_새프로젝트\설계4\석전_1211\미니게임틀_1211\설계서.md 5절 (master 답 12/12 반영)
   - 무기 'bow' 를 전장 틀에 등록 → 활 싸움 3대3·대장전 (누른 만큼 당김·가득 1.2초, 높게 쏘면 담을 넘음, 화살 15발, 쏜 화살은 땅에 남아 주움)
   - 과녁 쏘기: 유엽전 120보 1순(5발). 과녁에 맞음(관중) 1점, 정곡 2점 → 최대 10점. 같으면 정곡 수 (근거표 4)
   - 「활쏘기 종합」 순위(오너 12/12): 시즌마다 과녁 최고 기록 백분위 50% + 활 싸움 실력 점수 백분위 50% — 계산은 설계2 MgRank1212.
     짝짓기는 활 싸움 실력 점수 하나만(±100 에서 15초마다 100씩 넓힘, 최대 ±400). 아래 OVERALL 로 넘김
   - 숫자는 [게임 설정]. 화면 알림 정중앙, 이모지 없음. musket1212.js(무대 도구) 뒤에 불러야 함 */
(function () {
'use strict';
const VER = '1212a';
const SK = window.Skirmish1212, MKT = window.Musket1212; if (!SK || !MKT) return;
const { L, R01, rnd, clamp, clamp01, hyp, MG, hasG, sizeName, sndPlay } = SK._lib;
const { img, spr, cover, centerMsg, hudText, reticle, stage, seasonKey, submit, W, H } = MKT._range;
const TAU = Math.PI * 2;

SK.register('bow', {
  kind: 'bow', carry: 15, rangeMul: 1.3, chargeMul: 1.2, dmg0: 25, dmgSpan: 30, refillT: 2, aiLat: 0.3,
  blockMul: { straw: 0.7, wood: 0.8, deung: 0.8, sling: 1 }, matMul: 0.91,   // 멍석 0.55×0.91 ≈ 0.5
  wall: false, title: 'sk.title.bow', buttons: ['mat', 'shout', 'pick'],
  snd: { release: ['bw_release'], hit: ['bw_hit'], block: ['sk_thud0', 'sk_thud1', 'sk_thud2'] },
  help: ['sk.help.bow1', 'sk.help.bow2']
});

/* 과녁: 세로 6척6촌 × 가로 4척6촌, 정곡 세로 2척2촌 × 가로 1척5촌(근거표 4) — 화면에선 판 가로 tw 픽셀에 맞춰 줄임 */
const BW = {
  arrows: 5, dist: 120, tw: 170, AR_EYE: 0.588, TC: { x: 640, y: 318 },   // 12/12 지금 ar_target 그림을 재어 본 붉은 가운데 높이(0.588) — mgscene1208 의 0.4066 은 옛 그림 값
  board: { w: 4.6, h: 6.6 }, bull: { w: 1.5, h: 2.2 }, boardOfImg: 0.54,   // 그림 가로 중 판이 차지하는 몫(불투명 0.227~0.770)
  sway: 14, drawT: 1.2, tired: 0.6, tiredK: 1.1, dropK: 170, windK: 16, windMax: 3, fly: 1.0, arc: 160, show: 1.2, shotLimit: 25, sta: 8
};
const OVERALL = {
  event: 'bwOverall', title: 'bw.total',
  parts: [{ event: 'bwTarget', stat: 'seasonBest', weight: 0.5, as: 'percentile' }, { event: 'bwBattle', stat: 'skill', weight: 0.5, as: 'percentile' }],
  formula: 'score = 0.5 * pct(bwTarget.seasonBest) + 0.5 * pct(bwBattle.skill)',
  match: { by: 'bwBattle.skill', start: 100, widenEverySec: 15, widenBy: 100, max: 400 }
};
try { if (window.MgRank1212 && typeof MgRank1212.defineOverall === 'function') MgRank1212.defineOverall(OVERALL); } catch (e) {}

function rec1212() { if (!hasG()) return { played: 0, best: 0, season: '' }; let r = G.p.bow1212; if (!r || typeof r !== 'object') r = G.p.bow1212 = { played: 0, best: 0, season: '', total: 0 }; return r; }
function hitOf(x, y) {   // 0 빗나감 · 1 관중 · 2 정곡
  const px = BW.tw * BW.boardOfImg / BW.board.w, dx = Math.abs(x - BW.TC.x), dy = Math.abs(y - BW.TC.y);
  if (dx <= BW.bull.w / 2 * px && dy <= BW.bull.h / 2 * px) return 2;
  if (dx <= BW.board.w / 2 * px && dy <= BW.board.h / 2 * px) return 1;
  return 0;
}

/* o: { bot: { skill }, session } */
function target(o) {
  o = o || {};
  const M = MG(), own = !o.session, s = o.session || (M && M.session({ title: L('bw.title') }));
  if (!s) return Promise.resolve(null);
  return new Promise(resolve => {
    const ui = stage(s, L('bw.title') + ' · ' + L('bw.yu') + ' · ' + L('bw.sun'), L('bw.help')), g = ui.g, TC = BW.TC;
    const st = { n: -1, ph: 'aim', t: 0, time: 0, A: { x: TC.x, y: TC.y }, holding: false, holdT: 0, pow: 0, wind: 0, fly: null, showT: 0, hits: [], stuck: [], msg: null, msgSub: null, msgCol: null, msgT: 0, drag: null, done: false, result: null };
    const bot = o.bot ? { skill: o.bot.skill == null ? 0.7 : o.bot.skill, err: { x: 0, y: 0 }, want: 0.95 } : null;
    const msg = (k, sub, col, dur) => { st.msg = k; st.msgSub = sub || null; st.msgCol = col || null; st.msgT = dur || 1.1; };
    const drop = p => (1 - p) * BW.dropK + (p < 0.2 ? 260 : 0), drift = () => st.wind * BW.windK;
    const sway = () => { const fat = Math.max(0, st.holdT - BW.drawT - BW.tired) * BW.tiredK, a = BW.sway * (1 + fat), t = st.time; return { x: a * (Math.sin(TAU * 0.53 * t) + 0.45 * Math.sin(TAU * 1.37 * t + 1)), y: a * (Math.sin(TAU * 0.41 * t + 2) + 0.4 * Math.sin(TAU * 1.11 * t)) }; };
    function next() {
      st.n++; if (st.n >= BW.arrows) return finish();
      Object.assign(st, { ph: 'aim', t: 0, holding: false, holdT: 0, pow: 0, fly: null });
      st.wind = Math.round(rnd(-BW.windMax, BW.windMax)); st.A = { x: TC.x + rnd(-200, 200), y: TC.y + rnd(-40, 120) };
      if (bot) { const e = 26 * (1 - bot.skill); bot.err = { x: rnd(-e, e), y: rnd(-e, e) }; bot.want = 0.85 + 0.15 * R01(); }
      refresh();
    }
    function hold(v) {
      if (st.done || st.ph !== 'aim') return;
      if (v && !st.holding) { st.holding = true; st.holdT = 0; st.pow = 0; }
      else if (!v && st.holding) { st.holding = false; loose(); }
      refresh();
    }
    function loose() {
      const sw = sway(), x = st.A.x + sw.x + drift(), y = st.A.y + sw.y + drop(st.pow);
      st.fly = { x0: 300, y0: 560, x1: x, y1: y, k: 0 }; st.ph = 'fly'; sndPlay('bw_release', 0.7);
    }
    function land() {
      const f = st.fly, h = hitOf(f.x1, f.y1); st.hits.push(h); if (h || (Math.abs(f.x1 - TC.x) < 120 && Math.abs(f.y1 - TC.y) < 160)) st.stuck.push({ x: f.x1, y: f.y1 });
      if (h) sndPlay('bw_hit', 0.7);
      msg(h === 2 ? L('bw.jeonggok') : h ? L('bw.gwanjung') : L('bw.miss'), h ? '+' + h : null, h === 2 ? '#ffd54f' : h ? '#ffe9b0' : '#ff8a65', BW.show);
      st.ph = 'show'; st.showT = 0; refresh();
    }
    function finish(quit) {
      if (st.done) return; st.done = true; st.ph = 'end';
      const score = st.hits.reduce((a, v) => a + v, 0), gw = st.hits.filter(v => v > 0).length, jg = st.hits.filter(v => v === 2).length;
      const res = { score, hits: gw, bulls: jg, arrows: st.hits.slice(), quit: !!quit, timeS: +st.time.toFixed(1) };
      if (!quit) {
        const r = rec1212(), sk = seasonKey(); if (r.season !== sk) { r.season = sk; r.best = 0; } r.played++; r.total = (r.total || 0) + score; r.best = Math.max(r.best || 0, score); res.seasonBest = r.best;
        const rec = { id: 'bw' + Date.now().toString(36), event: 'bwTarget', weapon: 'bow', edition: window.DEMO ? 'demo' : 'android', rating: SK.RATING, mode: 'score', size: 1, durationS: res.timeS, seed: null,
          players: [{ uid: o.uid || null, side: 0, human: true, score, hits: gw, bulls: jg }], season: sk, seasonBest: r.best, overall: OVERALL.event };
        res.record = rec; API.lastRecord = rec; if (o.ranked !== false) submit(rec);
      }
      st.result = res;
      msg(L('bw.res.sum', { a: gw, b: jg, c: score }), res.seasonBest != null ? L('bw.best', { n: res.seasonBest }) : null, '#ffd54f', 1e9);
      refresh(); if (bot) setTimeout(close, 1500);
    }
    let closed = false;
    function close() { if (closed) return; closed = true; offAbort(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); if (own) s.close(); resolve(st.result); }
    const offAbort = s.onAbort(() => { st.done = true; closed = true; window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); if (own) s.close(); resolve(null); });
    const bQuit = ui.btn(ui.gl, L('mk.giveup'), () => { if (st.done) close(); else finish(true); });
    const bDraw = ui.btn(ui.gr, L('bw.draw'), null, { hold: v => { if (st.done) { if (!v) close(); return; } hold(v); } }); bDraw.style.minWidth = '160px';
    function refresh() { bDraw.textContent = st.done ? L('mk.close') : L('bw.draw'); bDraw.style.background = st.holding ? 'rgba(122,82,20,.95)' : 'rgba(40,22,10,.92)'; bQuit.textContent = st.done ? L('mk.close') : L('mk.giveup'); }
    // 캔버스 끌기 = 겨눔 이동(0.6배). 당기기는 단추·스페이스(누르고 있다 떼기)
    ui.cv.addEventListener('pointerdown', e => { e.preventDefault(); if (st.done) return; st.drag = ui.pos(e); try { ui.cv.setPointerCapture(e.pointerId); } catch (er) {} });
    ui.cv.addEventListener('pointermove', e => { if (!st.drag) return; const p = ui.pos(e); st.A.x = clamp(st.A.x + (p.x - st.drag.x) * 0.6, 60, W - 60); st.A.y = clamp(st.A.y + (p.y - st.drag.y) * 0.6, 60, H - 60); st.drag = p; });
    ['pointerup', 'pointercancel'].forEach(ev => ui.cv.addEventListener(ev, () => { st.drag = null; }));
    function onKey(e) { const k = (e.key || '').toLowerCase(); if (k === ' ' || k === 'enter') { e.preventDefault(); if (st.done) close(); else if (!e.repeat) hold(true); } else if (k.indexOf('arrow') === 0) { e.preventDefault(); const v = 8; if (k === 'arrowleft') st.A.x -= v; if (k === 'arrowright') st.A.x += v; if (k === 'arrowup') st.A.y -= v; if (k === 'arrowdown') st.A.y += v; } }
    function onKeyUp(e) { const k = (e.key || '').toLowerCase(); if (k === ' ' || k === 'enter') hold(false); }
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    function botStep(dt) {
      if (st.done || st.ph !== 'aim') return;
      const tx = TC.x - drift() + bot.err.x, ty = TC.y - drop(bot.want) + bot.err.y;
      st.A.x += (tx - st.A.x) * Math.min(1, dt * 3); st.A.y += (ty - st.A.y) * Math.min(1, dt * 3);
      if (!st.holding && hyp(tx - st.A.x, ty - st.A.y) < 6) hold(true);
      else if (st.holding && st.pow >= bot.want) hold(false);
    }
    function draw() {
      if (!cover(g, img('ar_bg'))) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#a8c6dc'); gr.addColorStop(0.5, '#a9b97a'); gr.addColorStop(1, '#5f7a3a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      const px = BW.tw * BW.boardOfImg / BW.board.w;
      if (!spr(g, img('ar_target'), TC.x, TC.y, BW.tw, { ay: BW.AR_EYE })) {
        g.save(); g.fillStyle = '#e9dcc0'; g.fillRect(TC.x - BW.board.w / 2 * px, TC.y - BW.board.h / 2 * px, BW.board.w * px, BW.board.h * px);
        g.fillStyle = '#c62828'; g.fillRect(TC.x - BW.bull.w / 2 * px, TC.y - BW.bull.h / 2 * px, BW.bull.w * px, BW.bull.h * px); g.restore();
      }
      for (const q of st.stuck) if (!spr(g, img('ar_stuck'), q.x, q.y, 26, {})) { g.save(); g.fillStyle = '#2b1d10'; g.beginPath(); g.arc(q.x, q.y, 4, 0, TAU); g.fill(); g.restore(); }
      // 바람 깃발
      spr(g, img('ar_flag'), 1130, 300, 120 + 30 * Math.abs(st.wind), { n: 2, i: Math.floor(st.time * (2 + Math.abs(st.wind) * 2)) % 2, ax: 0.08, ay: 0.9, a: 0.95 });
      if (st.fly) {
        const f = st.fly, k = f.k, x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(Math.PI * k) * BW.arc;
        const dx = f.x1 - f.x0, dy = (f.y1 - f.y0) - Math.PI * Math.cos(Math.PI * k) * BW.arc;
        if (st.ph === 'fly' && !spr(g, img('ar_arrow'), x, y, 150 * (1 - 0.8 * k), { rot: Math.atan2(dy, dx) })) { g.save(); g.strokeStyle = '#3b2a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(Math.atan2(dy, dx)) * 40, y - Math.sin(Math.atan2(dy, dx)) * 40); g.stroke(); g.restore(); }
      }
      spr(g, img('ar_archer'), 210, H + 10, 380, { n: 3, i: st.ph === 'fly' || st.ph === 'show' ? 2 : st.holding ? 1 : 0, ay: 1 });
      if (st.ph === 'aim' && !st.done) {
        const sw = sway(), x = st.A.x + sw.x, y = st.A.y + sw.y; reticle(g, x, y, 14, st.holdT > BW.drawT + BW.tired ? '#ff8a65' : null);
        if (st.holding) { const py = y + drop(st.pow), qx = x + drift(); g.save(); g.fillStyle = 'rgba(255,235,120,.9)'; g.strokeStyle = 'rgba(40,20,0,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(qx, py, 6, 0, TAU); g.fill(); g.stroke(); g.restore(); }
        g.save(); g.fillStyle = 'rgba(20,12,6,.8)'; g.fillRect(1196, 376, 38, 268); g.fillStyle = '#3fae4a'; g.fillRect(1200, 380, 30, 260 * 0.15); g.fillStyle = '#ffd54f'; g.fillRect(1200, 380 + 260 * (1 - st.pow), 30, 260 * st.pow); g.restore();
      }
      hudText(g, L('bw.arrow', { n: Math.min(st.n + 1, BW.arrows) }) + ' / ' + BW.arrows + '  ·  ' + L('mk.dist', { n: BW.dist }), 24, 18);
      const sc = st.hits.reduce((a, v) => a + v, 0); hudText(g, L('bw.res.sum', { a: st.hits.filter(v => v > 0).length, b: st.hits.filter(v => v === 2).length, c: sc }), 24, 52, { size: 22 });
      hudText(g, L('mk.wind', { n: st.wind ? (st.wind > 0 ? '→' : '←').repeat(Math.abs(st.wind)) : '0' }), W - 24, 18, { align: 'right' });
      if (st.msg && st.msgT > 0) centerMsg(g, st.msg, st.msgSub, st.msgCol);
    }
    let last = performance.now();
    function frame(now) {
      if (closed) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      if (!st.done) {
        st.time += dt; st.t += dt; st.msgT -= dt; if (bot) botStep(dt);
        if (st.ph === 'aim') { if (st.holding) { st.holdT += dt; st.pow = Math.min(1, st.pow + dt / BW.drawT); } if (st.t > BW.shotLimit) { if (!st.holding) st.pow = 0.5; st.holding = false; loose(); } }
        else if (st.ph === 'fly') { st.fly.k += dt / BW.fly; if (st.fly.k >= 1) { st.fly.k = 1; land(); } }
        else if (st.ph === 'show') { st.showT += dt; if (st.showT >= BW.show) next(); }
      } else st.msgT = 1;
      draw(); requestAnimationFrame(frame);
    }
    next(); requestAnimationFrame(frame);
    API._cur = { st, hold, finish, close };
  });
}

const BATTLE_GOLD = { 3: 20, 50: 60 };
async function battle(size, o) {
  o = o || {}; size = size === 50 ? 50 : 3;
  const M = MG(), s = o.session || (M && M.session({ title: L('sk.title.bow') + ' · ' + sizeName(size) })); if (!s) return null;
  const ters = SK.consts.TERRAINS, ter = o.ter || ters[Math.floor(R01() * ters.length)];
  const team = (n, side) => Array.from({ length: n }, (_, i) => ({ name: (side ? L('mk.rival') : (i ? L('sj.side.up') : L('mk.you'))) + (i ? ' ' + (i + 1) : ''), isMe: !side && i === 0, skill: side ? 0.45 + 0.1 * (o.lv | 0) : 0.5, seed: 5000 + i + side * 100, town: null }));
  const r = await SK.play(s, Object.assign({ size, ter, variant: 'ABC'[Math.floor(R01() * 3)], lv: o.lv == null ? 1 : o.lv, weapon: 'bow', teamA: team(size, 0), teamB: team(size, 1), kitA: { shield: 'none', head: 'none', body: 'none' }, kitB: { shield: 'none', head: 'none', body: 'none' }, sideName: [L('sj.side.up'), L('sj.side.down')], mode: o.online ? 'pvp' : 'ai' }, o.play || {}));
  let gold = 0;
  if (r && r.win && !o.online && hasG()) { gold = BATTLE_GOLD[size]; G.p.money = (G.p.money || 0) + gold; }
  if (r) r.gold = gold;
  if (!o.session) s.close();
  if (gold && typeof toast === 'function') try { toast(L('mk.reward', { n: gold }), 3000); } catch (e) {}
  return r;
}

async function menu() {
  const opts = [{ l: L('bw.menu.target') + ' · ' + L('bw.yu') }, { l: L('sk.title.bow') + ' · ' + sizeName(3) }, { l: L('sk.title.bow') + ' · ' + sizeName(50) }, { l: L('mk.close') }];
  const i = typeof ask === 'function' ? await ask(L('mk.menu.q') + (hasG() && rec1212().season === seasonKey() ? ' ' + L('bw.best', { n: rec1212().best || 0 }) : ''), opts) : 0;
  if (i < 0 || i > 2) return null;
  if (typeof useDay === 'function' && !(await useDay(BW.sta))) return null;
  const r = i === 0 ? await target({}) : await battle(i === 1 ? 3 : 50);
  if (typeof spend === 'function') await spend(1, BW.sta);
  return r;
}
function install() {
  if (typeof bActions === 'function' && !bActions.__bw1212) {
    const _ba = bActions;
    const w = function (id) { const A = _ba.apply(this, arguments); try { if (id === 'gwana' && Array.isArray(A) && hasG() && !A.some(a => a && a.bw1212)) A.push({ l: L('bw.btn'), fn: menu, bw1212: 1 }); } catch (e) {} return A; };
    Object.keys(_ba).forEach(k => { try { w[k] = _ba[k]; } catch (e) {} });
    w.__bw1212 = true; window.bActions = bActions = w;
  }
}
try { install(); } catch (e) { console.error(e); }
if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { try { install(); } catch (e) {} });

const API = window.Bow1212 = { version: VER, target, battle, menu, install, hitOf, BW, OVERALL, lastRecord: null, _cur: null };
})();
