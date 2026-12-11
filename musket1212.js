/* musket1212.js — 조총 (설계4 12/12)
   설계서: D:\조선입지전_새프로젝트\설계4\석전_1211\미니게임틀_1211\설계서.md 4절 (master 답 12/12 반영)
   - 무기 'musket' 을 전장 틀(skirmish1212.js)에 등록 → 총싸움 3대3·대장전 (장전 4단계·연기로 드러남·2발이면 쓰러짐·멍석/짚 거의 못 막음)
   - 과녁 사격: 장전 타이밍(화약·탄·다지기·화승) → 겨누기(흔들림) → 숨 참기(3초 ×0.35, 뒤 2초 ×1.8) → 쏘기(불붙는 0.25초) · 바람
     혼자 = 교대 3발(AI 상대, 30·60·100보) · 온라인 = 동시 5발(2분, 점수만 서버로 — MgRank1212) · 연습(거리 골라 계속)
   - 점수: 고리 10·8·6·4·2(가운데 = 홍심 10). 같으면 홍심 수 → 마지막 발 중심 거리
   - 조총 시대(1894~ 또는 조총 기술·깃발) 전에는 잠김. 체험판은 연습·교대 3발만(보상 없음)
   - 장전 단계 순서·시간·숫자는 모두 [게임 설정](고증 출처 없음 — 근거표 2·3). 화면 알림은 정중앙, 이모지 없음 */
(function () {
'use strict';
const VER = '1212a';
const SK = window.Skirmish1212; if (!SK) return;
const { L, el, R01, rnd, clamp, clamp01, hyp, MG, hasG, sizeName, sndPlay, FONT } = SK._lib;
const W = 1280, H = 720, TAU = Math.PI * 2;
const JOCHONG_YEAR = 1894;   // contest1207 의 조총 사격대회와 같은 해
const IS_DEMO = () => !!(window.DEMO && +window.DEMO.years <= 2);

/* ---------- 총싸움 무기 정의(숫자 한 곳) ---------- */
SK.register('musket', {
  kind: 'gun', carry: 6, rangeMul: 1.0, aimT: 1.0, spread0: 0.02, spreadAim: 0.08, holdMax: 2.0, shake: 0.03,
  misfire: 0.04, revealT: 2.5, speed: 900, dmg: 60, reloadT: 6, refillT: 2, aiLat: 0.3,
  blockMul: { straw: 0.1, wood: 0.35, deung: 0.3, sling: 1 }, matMul: 0.27,   // 멍석 0.55×0.27 ≈ 0.15
  wall: false, title: 'sk.title.musket', buttons: ['prone', 'shout', 'resupply'],
  snd: { fire: ['mk_fire1', 'mk_fire2', 'mk_fire3'], match: ['mk_match'], ram: ['mk_ram'], hit: ['sk_hit0', 'sk_hit1', 'sk_hit2'], block: ['sk_thud0', 'sk_thud1', 'sk_thud2'] },
  help: ['sk.help.gun1', 'sk.help.gun2']
});

/* ---------- 과녁 사격 설정 ---------- */
const MK = {
  dist: { 30: { R: 72, sway: 18, tw: 330 }, 60: { R: 50, sway: 22, tw: 220 }, 100: { R: 33, sway: 26, tw: 140 } },
  plan: { alt3: [30, 60, 100], sim5: [30, 60, 60, 100, 100], practice: null },
  steps: ['powder', 'ball', 'ram', 'match'], cycle: 1.4, green: [0.55, 0.85], missPen: 0.4, stepAuto: 6,
  breath: { calm: 3, calmMul: 0.35, pay: 2, payMul: 1.8 }, ignite: 0.25, ramBad: 1.35,
  windMax: 3, windK: 0.6,              // 100보에서 바람 3 = 과녁 반지름의 0.6 만큼 밀림(활의 1/4쯤)
  shotLimit: 20, sim5Limit: 120, show: 1.1, rivalDraw: 1.6,
  rings: [[0.2, 10], [0.4, 8], [0.6, 6], [0.8, 4], [1, 2]],
  reward: { win: 30, draw: 10 }, sta: 8,
  TC: { x: 640, y: 318 }, JC_EYE: 0.3884
};
const ringOf = d => { for (const [r, v] of MK.rings) if (d <= r) return v; return 0; };

/* ---------- 작은 공용 도구(활 bow1212.js 도 씀) ---------- */
const IMG = {};
function img(n) { if (!IMG[n]) { const im = new Image(); im.decoding = 'async'; im.src = 'img/mg1208/' + n + '.webp'; IMG[n] = im; } const im = IMG[n]; return im.complete && im.naturalWidth > 0 ? im : null; }
function spr(g, im, x, y, w, o) {
  if (!im) return false; o = o || {}; const n = o.n || 1, fw = im.width / n, fh = im.height, h = w * fh / fw, i = clamp(o.i | 0, 0, n - 1);
  g.save(); if (o.a != null) g.globalAlpha = clamp01(o.a); g.translate(x, y); if (o.rot) g.rotate(o.rot);
  g.drawImage(im, i * fw, 0, fw, fh, -w * (o.ax == null ? 0.5 : o.ax), -h * (o.ay == null ? 0.5 : o.ay), w, h); g.restore(); return true;
}
function cover(g, im) { if (!im) return false; const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); return true; }
function centerMsg(g, text, sub, col) {   // 정중앙 알림
  if (!text) return;
  g.save(); g.font = 'bold 40px ' + FONT(); g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.max(g.measureText(text).width, sub ? (g.font = '24px ' + FONT(), g.measureText(sub).width) : 0) + 80, h = sub ? 124 : 84;
  g.fillStyle = 'rgba(20,12,6,.78)'; g.beginPath(); if (g.roundRect) g.roundRect(W / 2 - w / 2, H / 2 - h / 2, w, h, 16); else g.rect(W / 2 - w / 2, H / 2 - h / 2, w, h); g.fill();
  g.strokeStyle = '#f3d27a'; g.lineWidth = 2; g.stroke();
  g.font = 'bold 40px ' + FONT(); g.fillStyle = col || '#ffe9b0'; g.fillText(text, W / 2, H / 2 - (sub ? 18 : 0));
  if (sub) { g.font = '24px ' + FONT(); g.fillStyle = '#f7ecd2'; g.fillText(sub, W / 2, H / 2 + 30); }
  g.restore();
}
function hudText(g, t, x, y, o) {
  o = o || {}; g.save(); g.font = (o.bold === false ? '' : 'bold ') + (o.size || 24) + 'px ' + FONT(); g.textAlign = o.align || 'left'; g.textBaseline = 'top';
  g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(t, x, y); g.fillStyle = o.col || '#fff4d6'; g.fillText(t, x, y); g.restore();
}
function reticle(g, x, y, r, col) {
  g.save(); g.strokeStyle = col || '#ffffff'; g.lineWidth = 3; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 4;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.moveTo(x - r - 10, y); g.lineTo(x - r + 4, y); g.moveTo(x + r - 4, y); g.lineTo(x + r + 10, y); g.moveTo(x, y - r - 10); g.lineTo(x, y - r + 4); g.moveTo(x, y + r - 4); g.lineTo(x, y + r + 10); g.stroke(); g.restore();
}
const BTN = 'min-width:96px;min-height:56px;padding:8px 14px;font-size:16px;font-weight:bold;font-family:inherit;border-radius:12px;border:2px solid #f3d27a;background:rgba(40,22,10,.92);color:#ffe9b0;cursor:pointer;touch-action:manipulation';
/* 무대: 제목·안내·캔버스(1280×720)·단추 줄(왼쪽 = 그만두기/닫기, 오른쪽 = 진행) */
function stage(s, title, ins) {
  s.clear(); try { s.hideSkip(); } catch (e) {}
  s.body.appendChild(el('div', 'font-size:16px;font-weight:bold;margin:4px 0', title));
  const info = el('div', 'font-size:13px;opacity:.85;margin:2px 0', ins || ''); s.body.appendChild(info);
  const wrap = el('div', `position:relative;box-sizing:border-box;width:100%;max-width:calc((100vh - 230px) * ${W} / ${H});aspect-ratio:${W}/${H};margin:6px auto 4px;border:2px solid #7a2a1a;border-radius:8px;overflow:hidden;background:#1b140c;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair`);
  wrap.className = 'skirmish1212-range';
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;height:100%;display:block'; wrap.appendChild(cv); s.body.appendChild(wrap);
  const row = el('div', 'display:flex;gap:8px;justify-content:space-between;align-items:center;margin:4px 0;flex-wrap:wrap');
  const gl = el('div', 'display:flex;gap:6px;flex-wrap:wrap'), gr = el('div', 'display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end');
  row.appendChild(gl); row.appendChild(gr); s.body.appendChild(row);
  const btn = (parent, text, fn, o) => { const b = el('button', BTN, text); b.type = 'button'; if (o && o.hold) { b.addEventListener('pointerdown', e => { e.preventDefault(); o.hold(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => o.hold(false))); } else b.addEventListener('pointerdown', e => { e.preventDefault(); fn(); }); b.addEventListener('contextmenu', e => e.preventDefault()); parent.appendChild(b); return b; };
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / (r.width || W), y: (e.clientY - r.top) * H / (r.height || H) }; };
  return { info, cv, g: cv.getContext('2d'), gl, gr, btn, pos };
}
/* 시즌 열쇠: 설계2 MgRank1212 가 주면 그것, 없으면 실제 달(YYYY-MM) */
function seasonKey() { try { if (window.MgRank1212 && typeof MgRank1212.seasonId === 'function') return String(MgRank1212.seasonId()); } catch (e) {} return new Date().toISOString().slice(0, 7); }
function submit(rec) { try { if (window.MgRank1212 && typeof MgRank1212.submit === 'function') MgRank1212.submit(rec); } catch (e) { console.error(e); } }

/* ---------- 조총 시대 ---------- */
function unlocked() {
  if (!hasG()) return true;
  try { if ((G.y || 0) >= JOCHONG_YEAR || (G.flags && G.flags.jochong)) return true; return ((G.p && G.p.techs) || []).indexOf('mil_3_0') >= 0; } catch (e) { return false; }
}
function rec1212() { if (!hasG()) return { played: 0, won: 0, best: 0 }; let r = G.p.musket1212; if (!r || typeof r !== 'object') r = G.p.musket1212 = { played: 0, won: 0, best: 0, bestSeason: '' }; return r; }

/* ---------- 과녁 사격 ----------
   o: { mode: 'alt3'|'sim5'|'practice', lv: 0~2(AI 상대), online, uid, rivalUid, ghost: [{t, d}](동시 5발 상대 기록), dist(연습 거리), bot: { skill }(시험·영상용 자동), session } */
function target(o) {
  o = o || {};
  const M = MG(), own = !o.session, s = o.session || (M && M.session({ title: L('mk.title') }));
  if (!s) return Promise.resolve(null);
  return new Promise(resolve => {
    const mode = MK.plan[o.mode] !== undefined ? o.mode : 'alt3', plan = MK.plan[mode];
    const ui = stage(s, L('mk.title') + ' · ' + L('mk.mode.' + mode), L('mk.help')), g = ui.g, TC = MK.TC;
    const st = { shot: -1, ph: 'load', t: 0, time: 0, step: 0, loadT: 0, stepT: 0, bad: false, A: { x: TC.x, y: TC.y }, br: null, igT: 0, wind: 0, showT: 0,
      mine: [], rival: [], holes: [], msg: null, msgSub: null, msgCol: null, msgT: 0, fireT: -9, drag: null, done: false, result: null, keys: {} };
    let dist = plan ? plan[0] : (MK.dist[o.dist] ? o.dist : 60);
    const D = () => MK.dist[dist];
    const rivalQ = o.rivalQ != null ? o.rivalQ : [0.45, 0.6, 0.72][clamp(o.lv | 0, 0, 2)];
    const bot = o.bot ? { skill: o.bot.skill == null ? 0.7 : o.bot.skill, err: { x: 0, y: 0 }, wait: 0 } : null;
    // 동시 5발 상대: 받은 기록(ghost) 또는 AI 가 2분 안에 고르게
    const ghost = mode === 'sim5' ? (o.ghost || plan.map((d, i) => ({ t: 14 + i * 21 + rnd(-3, 3), d: rivalD() }))).map(x => Object.assign({ done: false }, x)) : null;
    function rivalD() { return (1 - rivalQ) * 1.25 * Math.sqrt(R01()) + rnd(0, 0.1); }
    const msg = (k, sub, col, dur) => { st.msg = k; st.msgSub = sub || null; st.msgCol = col || null; st.msgT = dur || 1.1; };
    const windDrift = () => st.wind / MK.windMax * MK.windK * D().R * dist / 100;
    function newShot() {
      st.shot++;
      if (plan && st.shot >= plan.length) return finish();
      if (plan && plan[st.shot] !== dist) { dist = plan[st.shot]; st.holes = []; }
      Object.assign(st, { ph: 'load', t: 0, step: 0, loadT: 0, stepT: 0, bad: false, br: null, igT: 0 });
      st.wind = Math.round(rnd(-MK.windMax, MK.windMax));
      st.A = { x: TC.x + rnd(-220, 220), y: TC.y + rnd(-60, 140) };
      if (bot) { const e = D().R * (1 - bot.skill) * 0.9; bot.err = { x: rnd(-e, e), y: rnd(-e, e) }; bot.wait = rnd(0.2, 0.6); }
      refresh();
    }
    const barK = () => { const x = (Math.max(0, st.loadT) / MK.cycle) % 2; return x <= 1 ? x : 2 - x; };
    function tap() {
      if (st.ph !== 'load' || st.done) return;
      const k = barK(), name = MK.steps[st.step];
      if (k >= MK.green[0] && k <= MK.green[1]) {
        if (name === 'ram') sndPlay('mk_ram', 0.5); if (name === 'match') sndPlay('mk_match', 0.6);
        st.step++; st.loadT = 0; st.stepT = 0;
        if (st.step >= 4) { st.ph = 'aim'; st.t = 0; msg(L('mk.load.ok'), null, null, 0.7); }
      } else if (name === 'ram') { st.bad = true; st.step++; st.loadT = 0; st.stepT = 0; msg(L('mk.load.miss'), L('mk.load.ram'), '#ff8a65', 0.9); }   // 다지기를 놓치면 그 발이 덜 곧다
      else { st.loadT = -MK.missPen; msg(L('mk.load.miss'), null, '#ff8a65', 0.7); }
      refresh();
    }
    const swayMul = () => { let m = 1; if (st.br != null) { const bt = st.time - st.br; m = bt < MK.breath.calm ? MK.breath.calmMul : bt < MK.breath.calm + MK.breath.pay ? MK.breath.payMul : 1; } return m * (st.bad ? MK.ramBad : 1); };
    const sway = () => { const a = D().sway * swayMul(), t = st.time; return { x: a * (Math.sin(TAU * 0.53 * t) + 0.45 * Math.sin(TAU * 1.37 * t + 1)), y: a * (Math.sin(TAU * 0.41 * t + 2) + 0.4 * Math.sin(TAU * 1.11 * t)) }; };
    function breath() { if ((st.ph !== 'aim' && st.ph !== 'ignite') || st.br != null) return; st.br = st.time; msg(L('mk.breath'), null, null, 0.6); refresh(); }
    function fire() { if (st.ph !== 'aim') return; st.ph = 'ignite'; st.igT = 0; sndPlay('mk_match', 0.5); refresh(); }
    function shoot() {
      const sw = sway(), R = D().R, sp = R * 0.05 * (st.bad ? 2 : 1), a = rnd(0, TAU), r = sp * Math.sqrt(R01());
      const x = st.A.x + sw.x + windDrift() + Math.cos(a) * r, y = st.A.y + sw.y + Math.sin(a) * r, d = hyp(x - TC.x, y - TC.y) / R, sc = ringOf(d);
      st.mine.push({ d, sc, dist }); st.holes.push({ x, y, me: true }); st.fireT = st.time;
      sndPlay(['mk_fire1', 'mk_fire2', 'mk_fire3'][st.mine.length % 3], 0.8);
      msg(sc ? L('mk.score', { n: sc }) : L('bw.miss'), d <= MK.rings[0][0] ? L('mk.bull') : null, sc >= 8 ? '#ffd54f' : sc ? '#ffe9b0' : '#ff8a65', MK.show);
      st.ph = 'show'; st.showT = 0; refresh();
    }
    function rivalShot() {
      const d = rivalD(), a = rnd(0, TAU), R = D().R, sc = ringOf(d);
      st.rival.push({ d, sc, dist }); st.holes.push({ x: TC.x + Math.cos(a) * d * R, y: TC.y + Math.sin(a) * d * R, me: false });
      sndPlay(['mk_fire1', 'mk_fire2', 'mk_fire3'][(st.rival.length + 1) % 3], 0.45);
      msg(L('mk.rival') + ' ' + (sc ? L('mk.score', { n: sc }) : L('bw.miss')), d <= MK.rings[0][0] ? L('mk.bull') : null, '#9ecbff', MK.show);
    }
    const sum = a => a.reduce((x, v) => x + v.sc, 0), bulls = a => a.filter(v => v.d <= MK.rings[0][0]).length;
    function finish(quit) {
      if (st.done) return; st.done = true; st.ph = 'end';
      if (ghost && !quit) for (const gh of ghost) if (!gh.done) { gh.done = true; st.rival.push({ d: gh.d, sc: ringOf(gh.d), dist }); }   // 동시 5발: 내가 먼저 끝나면 상대 남은 발을 마저 셈
      const my = sum(st.mine), rv = sum(st.rival), mb = bulls(st.mine), rb = bulls(st.rival);
      let win = null;
      if (mode !== 'practice' && !quit) {
        if (my !== rv) win = my > rv; else if (mb !== rb) win = mb > rb;
        else { const lm = st.mine[st.mine.length - 1], lr = st.rival[st.rival.length - 1]; win = lm && lr && Math.abs(lm.d - lr.d) > 1e-6 ? lm.d < lr.d : null; }
      }
      const res = { mode, sum: my, bulls: mb, rival: rv, rivalBulls: rb, win, quit: !!quit, shots: st.mine.map(v => +v.d.toFixed(3)), timeS: +st.time.toFixed(1) };
      let gold = 0;
      if (!quit && mode !== 'practice') {
        const r = rec1212(); r.played++; if (win) r.won++; const sk = seasonKey(); if (r.bestSeason !== sk) { r.bestSeason = sk; r.best = 0; } r.best = Math.max(r.best || 0, my);
        if (!o.online && hasG() && !IS_DEMO()) { gold = win ? MK.reward.win : win === null ? MK.reward.draw : 0; if (gold) G.p.money = (G.p.money || 0) + gold; }
        const rec = { id: 'mk' + Date.now().toString(36), event: 'mkTarget', weapon: 'musket', edition: window.DEMO ? 'demo' : 'android', rating: SK.RATING, mode: o.online ? 'pvp' : 'ai', sub: mode,
          size: 1, durationS: res.timeS, seed: null, players: [{ uid: o.uid || null, side: 0, human: true, score: my, bulls: mb, shots: res.shots }, { uid: o.rivalUid || null, side: 1, human: !!o.online, score: rv, bulls: rb }],
          win: win ? 0 : 1, aiShare: o.online ? 0 : 0.5, season: seasonKey() };
        res.record = rec; API.lastRecord = rec; if (o.online) submit(rec);
      }
      res.gold = gold; st.result = res;
      const head = mode === 'practice' || quit ? L('mk.res.sum', { a: my, b: mb }) : L(win ? 'mk.res.win' : win === null ? 'mk.res.draw' : 'mk.res.lose');
      const sub = mode === 'practice' || quit ? null : L('mk.you') + ' ' + L('mk.res.sum', { a: my, b: mb }) + '  ·  ' + L('mk.rival') + ' ' + L('mk.res.sum', { a: rv, b: rb }) + (gold ? '  ·  ' + L('mk.reward', { n: gold }) : '');
      msg(head, sub, win ? '#ffd54f' : win === false ? '#ff8a65' : null, 1e9);
      refresh();
      if (bot) setTimeout(close, 1500);
    }
    function close() { if (closed) return; closed = true; offAbort(); window.removeEventListener('keydown', onKey); if (own) s.close(); resolve(st.result); }
    let closed = false;
    const offAbort = s.onAbort(() => { st.done = true; closed = true; window.removeEventListener('keydown', onKey); if (own) s.close(); resolve(null); });
    // 단추: 왼쪽 = 그만두기(끝나면 닫기) / 오른쪽 = 숨 참기 · [장전/쏘기]
    const bQuit = ui.btn(ui.gl, L('mk.giveup'), () => { if (st.done) close(); else finish(true); });
    const distBtns = mode === 'practice' ? [30, 60, 100].map(n => { const b = ui.btn(ui.gl, L('mk.dist', { n }), () => { if (st.ph === 'load' || st.ph === 'aim') { dist = n; st.holes = []; refresh(); } }); b.dataset.d = n; return b; }) : [];
    const bBreath = ui.btn(ui.gr, L('mk.breath'), breath), bAct = ui.btn(ui.gr, L('sk.btn.load'), () => { if (st.done) close(); else if (st.ph === 'load') tap(); else fire(); });
    bAct.style.minWidth = '140px';
    function refresh() {
      bAct.textContent = st.done ? L('mk.close') : st.ph === 'load' ? L('sk.btn.load') : L('mk.fire');
      bAct.disabled = !st.done && st.ph !== 'load' && st.ph !== 'aim'; bAct.style.opacity = bAct.disabled ? '.5' : '1';
      const bOk = (st.ph === 'aim' || st.ph === 'ignite') && st.br == null; bBreath.disabled = !bOk; bBreath.style.opacity = bOk ? '1' : '.45'; bBreath.style.visibility = st.done ? 'hidden' : 'visible';
      bQuit.textContent = st.done ? L('mk.close') : L('mk.giveup');
      for (const b of distBtns) b.style.background = +b.dataset.d === dist ? 'rgba(122,82,20,.95)' : 'rgba(40,22,10,.92)';
    }
    // 캔버스: 장전 중 누르면 장전 · 겨눌 때 끌면 조준이 따라옴(손가락이 가리지 않게 0.6배)
    ui.cv.addEventListener('pointerdown', e => { e.preventDefault(); if (st.done) return; if (st.ph === 'load') { tap(); return; } st.drag = ui.pos(e); try { ui.cv.setPointerCapture(e.pointerId); } catch (er) {} });
    ui.cv.addEventListener('pointermove', e => { if (!st.drag) return; const p = ui.pos(e); st.A.x = clamp(st.A.x + (p.x - st.drag.x) * 0.6, 60, W - 60); st.A.y = clamp(st.A.y + (p.y - st.drag.y) * 0.6, 60, H - 60); st.drag = p; });
    ['pointerup', 'pointercancel'].forEach(ev => ui.cv.addEventListener(ev, () => { st.drag = null; }));
    function onKey(e) {
      const k = (e.key || '').toLowerCase();
      if (k === ' ' || k === 'enter') { e.preventDefault(); if (st.done) close(); else if (st.ph === 'load') tap(); else fire(); }
      else if (k === 'b') breath();
      else if (k.indexOf('arrow') === 0) { e.preventDefault(); const v = 8; if (k === 'arrowleft') st.A.x -= v; if (k === 'arrowright') st.A.x += v; if (k === 'arrowup') st.A.y -= v; if (k === 'arrowdown') st.A.y += v; }
    }
    window.addEventListener('keydown', onKey);
    function botStep(dt) {
      if (st.done) return;
      if (st.ph === 'load') { const k = barK(); if (k > 0.62 && k < 0.8 && R01() < 0.6 * bot.skill + 0.2) tap(); else if (k < 0.5 && R01() < (1 - bot.skill) * 0.01) tap(); return; }
      if (st.ph !== 'aim') return;
      const tx = TC.x - windDrift() + bot.err.x, ty = TC.y + bot.err.y; st.A.x += (tx - st.A.x) * Math.min(1, dt * 3); st.A.y += (ty - st.A.y) * Math.min(1, dt * 3);
      if (hyp(tx - st.A.x, ty - st.A.y) < 6) { if (st.br == null) { bot.wait -= dt; if (bot.wait <= 0) breath(); } else if (st.time - st.br > 0.7) fire(); }
    }
    // 그리기
    function drawTarget() {
      const d = D(), im = img('jc_target');
      if (!spr(g, im, TC.x, TC.y, d.tw, { ay: MK.JC_EYE })) {
        g.save(); g.fillStyle = '#6b4a2a'; g.fillRect(TC.x - 6, TC.y, 12, 200);
        for (let i = MK.rings.length - 1; i >= 0; i--) { g.fillStyle = i === 0 ? '#c62828' : i % 2 ? '#f3e6c4' : '#3e2a18'; g.beginPath(); g.arc(TC.x, TC.y, d.R * MK.rings[i][0], 0, TAU); g.fill(); }
        g.restore();
      }
      for (const h of st.holes) { g.save(); g.fillStyle = h.me ? 'rgba(15,10,5,.95)' : '#2f6fd6'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(h.x, h.y, 6, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    }
    function drawLoad() {
      const im = img('jc_load'), k = barK(), bx = 340, bw = 600, by = 640;
      if (!spr(g, im, W / 2, 600, 360, { n: 4, i: Math.min(st.step, 3), ay: 1 })) { g.save(); g.fillStyle = 'rgba(30,18,8,.85)'; g.fillRect(W / 2 - 180, 300, 360, 300); g.restore(); }
      hudText(g, (st.step + 1) + '/4  ' + L('mk.load.' + MK.steps[Math.min(st.step, 3)]), W / 2, 196, { align: 'center', size: 30 });
      hudText(g, L('mk.load.tap'), W / 2, 236, { align: 'center', size: 20, bold: false });
      g.save(); g.fillStyle = 'rgba(20,12,6,.85)'; g.fillRect(bx - 4, by - 4, bw + 8, 36); g.fillStyle = '#3a2a18'; g.fillRect(bx, by, bw, 28);
      g.fillStyle = '#3fae4a'; g.fillRect(bx + bw * MK.green[0], by, bw * (MK.green[1] - MK.green[0]), 28);
      g.fillStyle = '#fff4d6'; g.fillRect(bx + bw * k - 4, by - 8, 8, 44); g.restore();
    }
    function draw() {
      if (!cover(g, img('jc_bg'))) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fb4c4'); gr.addColorStop(0.55, '#c9b98a'); gr.addColorStop(1, '#6d5a35'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      drawTarget();
      const since = st.time - st.fireT;
      if (st.ph === 'load') drawLoad();
      else if (!st.done) {
        const sw = st.ph === 'aim' || st.ph === 'ignite' ? sway() : { x: 0, y: 0 }, kick = since < 0.4 ? (0.4 - since) * 160 : 0, x = st.A.x + sw.x, y = st.A.y + sw.y;
        if (!spr(g, img('jc_gun'), x, y + 26 + kick, 520, { ax: 0.5, ay: 0.02 })) { g.save(); g.strokeStyle = '#3b2a1a'; g.lineWidth = 26; g.beginPath(); g.moveTo(x, y + 30 + kick); g.lineTo(W / 2 + 80, H + 40); g.stroke(); g.restore(); }
        if (since < 0.6) spr(g, img('jc_smoke'), x, y - 20 + kick, 300 + since * 300, { a: 1 - since * 1.6 });
        if (st.ph === 'aim' || st.ph === 'ignite') reticle(g, x, y, 12, st.ph === 'ignite' ? '#ffb74d' : swayMul() > 1.2 ? '#ff8a65' : null);
      }
      // HUD: 왼쪽 위 = 발·거리·점수, 오른쪽 위 = 바람(·남은 시간)
      const tot = plan ? plan.length : 0;
      hudText(g, (plan ? L('mk.shot', { n: Math.min(st.shot + 1, tot) }) + ' / ' + tot + '  ·  ' : '') + L('mk.dist', { n: dist }), 24, 18);
      hudText(g, L('mk.you') + ' ' + L('mk.score', { n: sum(st.mine) }) + (mode === 'practice' ? '' : '   ' + L('mk.rival') + ' ' + L('mk.score', { n: sum(st.rival) })), 24, 52, { size: 22 });
      const wa = st.wind ? (st.wind > 0 ? '→' : '←').repeat(Math.abs(st.wind)) : '0';
      hudText(g, L('mk.wind', { n: wa }), W - 24, 18, { align: 'right' });
      if (mode === 'sim5') hudText(g, L('mk.time', { n: Math.max(0, Math.ceil(MK.sim5Limit - st.time)) }), W - 24, 52, { align: 'right', size: 22 });
      if (st.br != null && (st.ph === 'aim' || st.ph === 'ignite')) { const bt = st.time - st.br; if (bt < MK.breath.calm + MK.breath.pay) { const calm = bt < MK.breath.calm, k = calm ? 1 - bt / MK.breath.calm : 1 - (bt - MK.breath.calm) / MK.breath.pay; g.save(); g.fillStyle = 'rgba(20,12,6,.8)'; g.fillRect(W / 2 - 154, 96, 308, 22); g.fillStyle = calm ? '#7cc4ff' : '#ff8a65'; g.fillRect(W / 2 - 150, 100, 300 * k, 14); g.restore(); } }
      if (st.ph === 'rival') hudText(g, L('mk.turn.rival'), W / 2, 150, { align: 'center', size: 28, col: '#9ecbff' });
      if (st.msg && st.msgT > 0) centerMsg(g, st.msg, st.msgSub, st.msgCol);
    }
    let last = performance.now();
    function frame(now) {
      if (closed) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      if (!st.done) {
        st.time += dt; st.t += dt; st.msgT -= dt;
        if (bot) botStep(dt);
        if (st.ph === 'load') { st.loadT += dt; st.stepT += dt; if (st.stepT > MK.stepAuto) { st.loadT = MK.cycle * 0.7; tap(); } }
        else if (st.ph === 'aim') { if (st.t > MK.shotLimit) fire(); }
        else if (st.ph === 'ignite') { st.igT += dt; if (st.igT >= MK.ignite) shoot(); }
        else if (st.ph === 'show') { st.showT += dt; if (st.showT >= MK.show) { if (mode === 'alt3') { st.ph = 'rival'; st.t = 0; refresh(); } else newShot(); } }
        else if (st.ph === 'rival') { if (st.t >= MK.rivalDraw && st.rival.length < st.mine.length) { rivalShot(); st.showT = 0; } if (st.rival.length >= st.mine.length) { st.showT += dt; if (st.showT >= MK.show) newShot(); } }
        if (ghost) { for (const gh of ghost) if (!gh.done && st.time >= gh.t) { gh.done = true; const sc = ringOf(gh.d); st.rival.push({ d: gh.d, sc, dist }); } if (st.time >= MK.sim5Limit) finish(); }
      } else st.msgT = 1;
      draw();
      requestAnimationFrame(frame);
    }
    newShot(); requestAnimationFrame(frame);
    API._cur = { st, tap, fire, breath, finish, close, mode };
  });
}

/* ---------- 총싸움(전장 틀) ---------- */
const BATTLE_GOLD = { 3: 20, 50: 60 };
async function battle(size, o) {
  o = o || {}; size = size === 50 ? 50 : 3;
  const M = MG(), s = o.session || (M && M.session({ title: L('sk.title.musket') + ' · ' + sizeName(size) })); if (!s) return null;
  const ters = SK.consts.TERRAINS, ter = o.ter || ters[Math.floor(R01() * ters.length)];
  const team = (n, side) => Array.from({ length: n }, (_, i) => ({ name: (side ? L('mk.rival') : (i ? L('sj.side.up') : L('mk.you'))) + (i ? ' ' + (i + 1) : ''), isMe: !side && i === 0, skill: side ? 0.45 + 0.1 * (o.lv | 0) : 0.5, seed: 4000 + i + side * 100, town: null }));
  const r = await SK.play(s, Object.assign({ size, ter, variant: 'ABC'[Math.floor(R01() * 3)], lv: o.lv == null ? 1 : o.lv, weapon: 'musket', teamA: team(size, 0), teamB: team(size, 1), kitA: { shield: 'none', head: 'none', body: 'none' }, kitB: { shield: 'none', head: 'none', body: 'none' }, sideName: [L('sj.side.up'), L('sj.side.down')], mode: o.online ? 'pvp' : 'ai' }, o.play || {}));
  let gold = 0;
  if (r && r.win && !o.online && hasG() && !IS_DEMO()) { gold = BATTLE_GOLD[size]; G.p.money = (G.p.money || 0) + gold; }
  if (r) r.gold = gold;
  if (!o.session) s.close();
  if (gold && typeof toast === 'function') try { toast(L('mk.reward', { n: gold }), 3000); } catch (e) {}
  return r;
}

/* ---------- 관아 단추 「조총 사격장」 ---------- */
async function menu() {
  if (!unlocked() && !IS_DEMO()) { if (typeof say === 'function') await say(L('mk.locked')); return null; }
  const demo = IS_DEMO();
  const opts = [{ l: L('mk.menu.target') + ' · ' + L('mk.mode.alt3') }, { l: L('mk.menu.target') + ' · ' + L('mk.mode.practice') }];
  if (!demo) { opts.push({ l: L('sk.title.musket') + ' · ' + sizeName(3) }); opts.push({ l: L('sk.title.musket') + ' · ' + sizeName(50) }); }
  opts.push({ l: L('mk.close') });
  const i = typeof ask === 'function' ? await ask(L('mk.menu.q'), opts) : 1;
  const paid = i === 0 || i === 2 || i === 3;
  if (paid && !demo && typeof useDay === 'function' && !(await useDay(MK.sta))) return null;
  let r = null;
  if (i === 0) r = await target({ mode: 'alt3', lv: hasG() ? clamp(Math.floor(((G.p.fame || 0) / 200)), 0, 2) : 1 });
  else if (i === 1) r = await target({ mode: 'practice' });
  else if (i === 2) r = await battle(3);
  else if (i === 3) r = await battle(50);
  if (paid && !demo && typeof spend === 'function') await spend(1, MK.sta);
  return r;
}
function install() {
  if (typeof bActions === 'function' && !bActions.__mk1212) {
    const _ba = bActions;
    const w = function (id) { const A = _ba.apply(this, arguments); try { if (id === 'gwana' && Array.isArray(A) && hasG() && (unlocked() || IS_DEMO()) && !A.some(a => a && a.mk1212)) A.push({ l: L('mk.btn'), fn: menu, mk1212: 1 }); } catch (e) {} return A; };
    Object.keys(_ba).forEach(k => { try { w[k] = _ba[k]; } catch (e) {} });
    w.__mk1212 = true; window.bActions = bActions = w;
  }
}
try { install(); } catch (e) { console.error(e); }
if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { try { install(); } catch (e) {} });

const API = window.Musket1212 = { version: VER, target, battle, menu, install, unlocked, MK, ringOf, lastRecord: null, _cur: null,
  _range: { img, spr, cover, centerMsg, hudText, reticle, stage, seasonKey, submit, BTN, W, H } };
})();
