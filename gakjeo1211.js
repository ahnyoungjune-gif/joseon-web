/* ==== gakjeo1211.js — 각저(角抵) 미니게임 (안드로이드판 2D 옆모습) — 12/11 설계3 코딩 ====
   설계서: D:\조선입지전_새프로젝트\설계3\미니게임3종_1211\설계서.md 3장 · 지시서: 설계3\각저_1211\지시서.md
   - 규칙·판정·AI·냥 보상은 전부 gakjeo_rules1211.js(순수 함수, 서버와 같은 파일)가 한다. 이 파일은 화면·입력·그림만.
     gakjeo_rules1211.js 를 먼저 불러야 한다. minigame1207.js·mgscene1208.js 뒤에 불러야 한다.
   - 맞붙기: 처음부터 허리띠를 맞잡고 시작. 치기 없음. 힘 방향(밀기·당기기·돌리기) + 기술 셋(들어 넘기기·다리 걸기·당겨 돌리기) + 버티기.
     이기는 법 = 무릎 위 몸이 먼저 땅에 닿기, 또는 판 밖으로 밀기. 한 판 60초(연장 30초) · 3판 2승.
   - 안드로이드판 조작(확정): 자동 기술 + 끼어들기 — 내 인물이 힘 방향·기술을 저절로 고름. 왼쪽 엄지(화면 왼쪽을 누르고 끌기)로 힘 방향을 정하고, 단추 넷(버티기·기술 셋)으로 끼어든다.
     PC판(확정): 직접 조작 — W·A·S·D(또는 방향키) 힘 방향, J·K·L 기술, Space 버티기. (같은 파일이 두 방식 모두 지원: o.control='auto'|'manual', 기본 = 터치 기기면 auto)
   - 장면 연결: mgscene1208.js SCENES.gakjeo → Gakjeo1211.play(s, o). 돌려주는 값 = 0~1 점수, s.vsResult = { me, opp, win, kind:'gakjeo' }. 건너뛰기 = null.
   - 혼자 하기: Gakjeo1211.start() — 상대 고르기(춘삼·박첨지·이몽룡) → 한 경기 → 냥(AI 판 = 냥만, 하루 5판) → 한 번 더.
   - 그림·소리는 임시 도형(그림봇 몫). 필요 목록: 설계3\각저_1211\그림목록.md. 소리는 아직 안 넣음(게임 음량 0 규칙).
   - 글: 한국어(키 gj.*). 다른 언어는 번역목록.md 를 받아 채울 때까지 한국어로 보임. */
(function () {
'use strict';
if (window.Gakjeo1211) return;
const R = window.GakjeoRules1211;
if (!R) { try { console.warn('gakjeo_rules1211.js 가 먼저 필요합니다'); } catch (e) {} return; }
const MG = () => window.Minigame1207;
const W = 1280, H = 720, GROUND = 575, CX = 640, SCALE = 34, DT = 1000 / R.CFG.tickHz;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), clamp01 = v => clamp(v, 0, 1), lerp = (a, b, t) => a + (b - a) * t;
const HELP_KEY = 'gakjeo1211_help', DAY_KEY = 'gakjeo1211_ai';

/* ---------- 글 (번역할 문장 = 번역목록.md 와 같은 키) ---------- */
const TXT = {
  'gj.title': '각저', 'gj.close': '닫기', 'gj.start': '시작', 'gj.again': '한 번 더', 'gj.prev': '이전', 'gj.next': '다음',
  'gj.menu.desc': '띠를 맞잡고 상대를 넘기는 겨루기입니다. 무릎 위 몸이 먼저 땅에 닿거나 판 밖으로 밀려나면 집니다. 3판 2승.',
  'gj.menu.pick': '상대를 고르세요', 'gj.lv.0': '하수', 'gj.lv.1': '중수', 'gj.lv.2': '고수',
  'gj.npc.0': '춘삼', 'gj.npc.1': '박첨지', 'gj.npc.2': '이몽룡',
  'gj.rd': '{n}판', 'gj.rd.final': '결승판', 'gj.go': '시작!', 'gj.ot': '연장', 'gj.me': '나', 'gj.opp': '상대',
  'gj.hud.st': '기운', 'gj.hud.time': '시간',
  'gj.r.knee': '넘겼다!', 'gj.r.ringout': '판 밖!', 'gj.r.edge': '시간 끝 — 판 끝에 밀린 쪽이 집니다', 'gj.r.draw': '비김',
  'gj.win': '승리', 'gj.lose': '패배', 'gj.drew': '무승부',
  'gj.b.brace': '버티기', 'gj.b.lift': '들어 넘기기', 'gj.b.trip': '다리 걸기', 'gj.b.twist': '당겨 돌리기',
  'gj.circle.on': '균형 원 끄기', 'gj.circle.off': '균형 원 켜기',
  'gj.n.fail': '실패!', 'gj.n.block': '막았다!', 'gj.n.counter': '되치기!', 'gj.n.exhaust': '기운이 다했다',
  'gj.help.1': '배운 몸놀림은 저절로 나갑니다 — 때를 맞춰 끼어드세요',
  'gj.help.2': '화면 왼쪽을 누르고 끌기: 오른쪽 = 밀기 · 왼쪽 = 당기기 · 위아래 = 돌리기 (PC: W·A·S·D 또는 마우스를 누른 채 끌기)',
  'gj.help.3': '들어 넘기기 = 상대가 내 쪽으로 쏠렸을 때 · 다리 걸기 = 상대가 뒤로 버틸 때 · 당겨 돌리기 = 상대가 앞으로 밀 때 (PC: 마우스 왼쪽 톡·J / 오른쪽 클릭·K / 휠 누르기·L)',
  'gj.help.4': '상대가 기술을 쓰려는 때 「버티기」(PC: 반대 방향 키 A 또는 Space)를 누르면 막습니다 — 기운은 힘을 줄수록 줄고 쉬면 찹니다',
  'gj.help.5': '발 밑 둥근 표시(균형 원)에서 점이 끝으로 갈수록 기술이 잘 먹습니다',
  'gj.result.reward': '냥 +{n}', 'gj.result.limit': '오늘 냥 보상은 5판까지입니다', 'gj.result.score': '겨룬 결과',
  'gj.reason.knee': '넘기기(무릎 위가 먼저 닿음)', 'gj.reason.ringout': '판 밖으로 밀기', 'gj.reason.edge': '시간 끝 · 판 끝에 밀림', 'gj.reason.draw': '비김', 'gj.won': '{who} 승'
};
function L(k, o) {
  let s = null;
  try { if (MG() && typeof MG().L === 'function') { const v = MG().L(k, o); if (v !== k) s = v; } } catch (e) {}
  if (s == null) { s = TXT[k]; if (s == null) return k; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); }
  return s;
}
const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
const FONT = () => { try { return getComputedStyle(document.body).fontFamily || 'sans-serif'; } catch (e) { return 'sans-serif'; } };
const stat = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
const artUrl = n => { try { const f = window.MGART1208 && window.MGART1208.files && window.MGART1208.files[n]; return f ? 'img/mg1208/' + f : null; } catch (e) { return null; } };
const IMG = {};
function loadPair() { if (IMG.pairA !== undefined) return; IMG.pairA = IMG.pairB = null; ['A', 'B'].forEach(k => { const im = new Image(); im.onload = () => { IMG['pair' + k] = im; }; im.src = 'img/gakjeo1211/pair_' + k.toLowerCase() + '.webp'; }); }   // pair_a/b = ss_pair 를 나=파랑·상대=빨강으로 다시 칠한 것(설계3\각저_1211\도구\gen_pair_recolor.py). A = 맞잡기·상대가 넘길 때(왼쪽 파랑 · 오른쪽 빨강, 오른쪽이 넘기는 칸) · B = 내가 넘길 때(왼쪽 빨강 · 오른쪽 파랑을 좌우 반전 → 파랑이 왼쪽에서 넘김)   // 기존 자산: 맞잡은 두 사람 5칸 시트(512×512 × 5) — 0~2 맞잡기, 3~4 넘기기
function loadImg(n) { const u = artUrl(n); if (!u) return Promise.resolve(null); if (IMG[n]) return Promise.resolve(IMG[n]); return new Promise(r => { const im = new Image(); im.onload = () => { IMG[n] = im; r(im); }; im.onerror = () => r(null); im.src = u; setTimeout(() => r(null), 5000); }); }
const TECH_KEY = { lift: 'gj.b.lift', trip: 'gj.b.trip', twist: 'gj.b.twist' };
const OPP = [{ name: 'gj.npc.0', str: 35, kg: 62, cm: 165 }, { name: 'gj.npc.1', str: 55, kg: 70, cm: 168 }, { name: 'gj.npc.2', str: 80, kg: 82, cm: 174 }];

/* ---------- 한 경기 ---------- */
function play(s, o) {
  o = o || {};
  return new Promise(resolve => {
    if (!s || !s.body) { resolve(undefined); return; }
    let done = false;
    const lvl = clamp(o.level != null ? o.level | 0 : (o.grade != null ? (o.grade <= 0 ? 0 : o.grade <= 2 ? 1 : 2) : 1), 0, 2);
    const SEED = o.seed != null ? (+o.seed >>> 0) : ((Date.now() ^ ((performance.now() * 1000) | 0)) >>> 0);
    const coarse = (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })();
    const control = o.control || (coarse ? 'auto' : 'manual');
    const meCm = o.meHeight || (() => { try { return (G && G.p && ((G.p.body && G.p.body.h) || G.p.height)) || 165; } catch (e) { return 165; } })();
    const meKg = o.meWeight || (() => { try { return (G && G.p && ((G.p.body && G.p.body.w) || G.p.weight)) || 65; } catch (e) { return 65; } })();
    const meStr = o.str != null ? o.str : stat('str');
    const npc = OPP[lvl];
    const FA = R.mkFighter({ name: o.meName || L('gj.me'), str: meStr, weightKg: meKg, heightCm: meCm });
    const FB = R.mkFighter({ name: o.oppName || L(npc.name), str: o.oppStr != null ? o.oppStr : npc.str, weightKg: o.oppWeight || npc.kg, heightCm: o.oppHeight || npc.cm });
    const S = { seed: SEED, level: lvl, control, phase: 'help', phT: 0, round: 0, match: R.matchNew(), rs: null, notes: [], fx: [], shake: 0, speed: 1, acc: 0, circle: true,
      inputs: { dirKeys: new Set(), stick: null, tech: null, techAge: 0, brace: false }, rounds: [], rec: null, result: null, mfx: 0, prevM: 0, auto: !!(o.auto || window.__gakjeoAuto1211), pauseOn: [], paused: null, pq: [], ticks: 0 };

    // 화면
    s.clear();
    const head = el('div', 'display:flex;align-items:center;justify-content:space-between;margin:4px 0');
    head.appendChild(el('div', 'font-size:16px;font-weight:bold', o.label || L('gj.title')));
    const circBtn = el('button', 'font-size:12px;padding:3px 8px;border-radius:8px;border:1px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer;font-family:inherit', L('gj.circle.on')); circBtn.type = 'button';
    circBtn.addEventListener('click', () => { S.circle = !S.circle; circBtn.textContent = L(S.circle ? 'gj.circle.on' : 'gj.circle.off'); });
    head.appendChild(circBtn); s.body.appendChild(head);
    const wrap = el('div', `position:relative;box-sizing:border-box;width:100%;max-width:calc((100vh - 210px) * ${W} / ${H});aspect-ratio:${W}/${H};margin:4px auto;border:2px solid #7a2a1a;border-radius:8px;overflow:hidden;background:#1b140c;touch-action:none;user-select:none;-webkit-user-select:none`);
    wrap.className = 'mg1208-stage gakjeo1211-stage';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;height:100%;display:block'; wrap.appendChild(cv); s.body.appendChild(wrap);
    const ctx = cv.getContext('2d'), font = FONT();
    // 단추 넷: 막기(버티기) = 왼쪽, 기술 셋 = 오른쪽 (격투와 같은 배치)
    const row = el('div', 'display:flex;gap:8px;justify-content:center;margin:4px 0 2px;flex-wrap:wrap'); row.className = 'gakjeo1211-btns';
    const BTN = 'flex:1 1 0;min-width:84px;max-width:200px;padding:10px 6px;font-size:16px;font-weight:bold;font-family:inherit;border-radius:12px;border:2px solid #f3d27a;background:rgba(40,22,10,.9);color:#ffe9b0;cursor:pointer;touch-action:manipulation';
    const mkBtn = (k, key) => { const b = el('button', BTN, L(key)); b.type = 'button'; b.dataset.act = k; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press(k); }); b.addEventListener('contextmenu', e => e.preventDefault()); row.appendChild(b); return b; };
    mkBtn('brace', 'gj.b.brace'); mkBtn('lift', 'gj.b.lift'); mkBtn('trip', 'gj.b.trip'); mkBtn('twist', 'gj.b.twist');
    s.body.appendChild(row);
    // 도움말(처음 한 번): 닫기 = 왼쪽, 시작 = 오른쪽
    const help = el('div', 'position:absolute;inset:0;display:none;flex-direction:column;justify-content:center;align-items:center;gap:8px;padding:24px 8%;background:rgba(20,12,6,.86);color:#ffe9b0;text-align:center;font-size:clamp(13px,2.1vw,19px);line-height:1.5');
    [1, 2, 3, 4, 5].forEach(i => help.appendChild(el('div', '', L('gj.help.' + i))));
    const hb = el('div', 'display:flex;justify-content:space-between;width:100%;margin-top:14px');
    const hbClose = el('button', 'padding:10px 22px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer', L('gj.close'));
    const hbStart = el('button', 'padding:10px 30px;font-size:17px;font-family:inherit;border-radius:10px;border:none;background:#7a2a1a;color:#fff;cursor:pointer;font-weight:bold', L('gj.start'));
    hbClose.type = hbStart.type = 'button'; hbClose.className = 'gj-help-close'; hbStart.className = 'gj-help-start'; hb.appendChild(hbClose); hb.appendChild(hbStart); help.appendChild(hb); wrap.appendChild(help);

    // 입력
    const IN = S.inputs;
    function press(k) {
      if (S.phase !== 'fight') return;
      if (k === 'brace') IN.brace = true; else { IN.tech = k; IN.techAge = 0; }
    }
    const stickDir = () => { const st = IN.stick; if (!st) return null; const dx = st.x - st.x0, dy = st.y - st.y0; if (Math.abs(dx) < 14 && Math.abs(dy) < 14) return null;
      if (Math.abs(dx) >= Math.abs(dy)) return { dir: dx > 0 ? 'push' : 'pull', turn: 1 }; return { dir: 'turn', turn: dy < 0 ? -1 : 1 }; };
    const keyDir = () => { const k = IN.dirKeys; if (k.has('d') || k.has('arrowright')) return { dir: 'push', turn: 1 }; if (k.has('a') || k.has('arrowleft')) return { dir: 'pull', turn: 1 };
      if (k.has('w') || k.has('arrowup')) return { dir: 'turn', turn: -1 }; if (k.has('s') || k.has('arrowdown')) return { dir: 'turn', turn: 1 }; return null; };
    const pos2 = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    const onDown = e => { if (S.phase !== 'fight') return; if (e.button === 2) { press('trip'); e.preventDefault(); return; } if (e.button === 1) { press('twist'); e.preventDefault(); return; }
      const p = pos2(e); IN.stick = { x0: p.x, y0: p.y, x: p.x, y: p.y, id: e.pointerId, t0: performance.now(), mouse: e.pointerType === 'mouse', far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); };
    const onMove = e => { if (IN.stick && IN.stick.id === e.pointerId) { const p = pos2(e); IN.stick.x = p.x; IN.stick.y = p.y; IN.stick.far = Math.max(IN.stick.far, Math.hypot(p.x - IN.stick.x0, p.y - IN.stick.y0)); } };
    const onUp = e => { const k = IN.stick; if (k && k.id === e.pointerId) { IN.stick = null; if (k.mouse && e.type === 'pointerup' && performance.now() - k.t0 < 260 && k.far < 16) press('lift'); } };   // 마우스 왼쪽: 누른 채 끌기 = 힘 방향 · 짧게 톡 = 들어 넘기기(설계서 3-4)
    const onKey = e => { const k = (e.key || '').toLowerCase();
      if (e.type === 'keyup') { IN.dirKeys.delete(k); return; }
      if (e.repeat) return;
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) { IN.dirKeys.add(k); if ((k === 'a' || k === 'arrowleft') && S.rs && S.rs.b.tech) press('brace'); e.preventDefault(); e.stopPropagation(); }   // 버티기 = 상대 기술 시작 때 반대 방향 키(설계서 3-4)
      else if (k === 'j') { press('lift'); e.stopPropagation(); } else if (k === 'k') { press('trip'); e.stopPropagation(); } else if (k === 'l') { press('twist'); e.stopPropagation(); }
      else if (k === ' ' || k === 'shift' || k === 'b') { if (S.phase === 'help') { endHelp(); } else press('brace'); e.preventDefault(); e.stopPropagation(); } };
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('keydown', onKey, true); document.addEventListener('keyup', onKey, true);
    const offAbort = s.onAbort(() => finish(null));
    let raf = 0;
    function cleanup() { cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onKey, true); try { offAbort(); } catch (e) {} if (window.__gakjeo1211 && window.__gakjeo1211.S === S) window.__gakjeo1211.live = false; }
    function finish(v) { if (done) return; done = true; cleanup(); resolve(v); }
    hbClose.addEventListener('click', () => finish(null)); hbStart.addEventListener('click', () => endHelp());

    // 알림(정중앙)
    function note(key, dur, extra) { const text = L(key) + (extra || ''); S.notes.push({ key, text, t: 0, dur }); pz(key); }
    function pz(k) { if (S.pauseOn.indexOf(k) < 0) return; if (S.paused) S.pq.push(k); else S.paused = k; }
    function float(text, x, y, color) { S.fx.push({ k: 'txt', text, x, y, t: 0, color: color || '#fff' }); }
    let helpOn = true; try { helpOn = localStorage.getItem(HELP_KEY) !== '1'; } catch (e) {}
    if (o.help === false) helpOn = false;
    function endHelp() { if (S.phase !== 'help') return; try { localStorage.setItem(HELP_KEY, '1'); } catch (e) {} help.style.display = 'none'; startRound(); }
    function startRound() {
      const rseed = (SEED + S.round * 7919) >>> 0;
      S.rs = R.newRound({ seed: rseed, a: FA, b: FB, rain: !!o.rain });
      S.rec = { seed: rseed, a: [], b: [] }; S.prevM = 0; S.fx = []; S.ro = null; IN.tech = null; IN.brace = false;
      S.phase = 'intro'; S.phT = 0;
      const fin = S.match.a === 1 && S.match.b === 1; note(fin ? 'gj.rd.final' : 'gj.rd', 1.0, ''); if (!fin) S.notes[S.notes.length - 1].text = L('gj.rd', { n: S.round + 1 });
    }
    if (helpOn) { S.phase = 'help'; help.style.display = 'flex'; } else startRound();
    if (o.art !== false) { loadImg('ss_bg'); loadPair(); }

    // 한 틱 입력 만들기 (나 = a 쪽, 왼쪽)
    function myInput() {
      const rs = S.rs;
      let inp;
      if (control === 'auto' || S.auto) {
        inp = R.aiInput(rs, 'a', 3);                                   // 자동 기술
        const d = stickDir() || keyDir();                              // 끼어들기: 엄지·키로 힘 방향을 정하면 그것이 먼저
        if (d) { inp.dir = d.dir; inp.turn = d.turn; }
      } else {
        const d = stickDir() || keyDir(); inp = { dir: d ? d.dir : 'n', turn: d ? d.turn : 1, tech: null, brace: false };
      }
      if (IN.tech) { inp.tech = IN.tech; IN.techAge++; if (IN.techAge > 6 || rs.a.tech) IN.tech = null; if (R.validateInput(rs, 'a', { tech: inp.tech }).ok) IN.tech = null; }
      if (IN.brace) { inp.brace = true; IN.brace = false; }
      return inp;
    }
    function simTick() {
      const rs = S.rs; S.prevM = rs.m;
      const ia = myInput(), ib = R.aiInput(rs, 'b', lvl);
      S.rec.a.push(ia); S.rec.b.push(ib);
      const ev = R.step(rs, ia, ib); S.ticks++;
      for (const e of ev) {
        const side = e.side, x = side === 'a' ? fx_x('a') : fx_x('b');
        if (e.k === 'techStart') { float(L(TECH_KEY[e.kind]), x, GROUND - 400, side === 'a' ? '#9cd3ff' : '#ffb59c'); pz('techStart'); }
        else if (e.k === 'techFail') float(L(e.blocked ? 'gj.n.block' : 'gj.n.fail'), x, GROUND - 360, '#ffe082');
        else if (e.k === 'counter') float(L('gj.n.counter'), x, GROUND - 360, '#ffd27a');
        else if (e.k === 'exhaust') float(L('gj.n.exhaust'), x, GROUND - 360, '#c9c9c9');
        else if (e.k === 'throw') { S.shake = 6; pz('throw'); }
        else if (e.k === 'ground') { pz('ground'); S.shake = 12; S.fx.push({ k: 'ring', x, y: GROUND, t: 0 }); dust(x, GROUND, 14); }
        else if (e.k === 'overtime') note('gj.ot', 1.0);
        else if (e.k === 'over') roundOver(e.result);
      }
    }
    function roundOver(res) {
      S.phase = 'end'; S.phT = 0; S.rWin = res.winner; S.rRes = res; S.rounds.push({ winner: res.winner, reason: res.reason, ticks: S.rs.t, seed: S.rec.seed, rec: S.rec, checksum: R.checksum(S.rs) });
      R.matchAdd(S.match, res);
      if (res.reason === 'ringout') S.ro = { side: res.winner === 'a' ? 'b' : 'a', t: 0 };
      const key = res.reason === 'ringout' ? 'gj.r.ringout' : res.reason === 'knee' ? 'gj.r.knee' : res.reason === 'edge' ? 'gj.r.edge' : 'gj.r.draw'; note(key, 1.4);
    }
    const fx_x = side => CX + R.pos(S.rs, side) * SCALE;
    function dust(x, y, n) { for (let i = 0; i < n; i++) S.fx.push({ k: 'dust', x: x + (Math.random() - 0.5) * 80, y: y - 4, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2.2, t: 0, r: 5 + Math.random() * 8 }); }

    // 시간 진행(고정 20Hz + 보간)
    let last = performance.now();
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dtReal = Math.min(200, now - last); last = now;
      if (S.paused) { draw(0); return; }
      S.acc += dtReal * S.speed;
      let guard = 0;
      while (S.acc >= DT && guard++ < 240) { S.acc -= DT; logic(); if (S.paused) break; }
      draw(S.acc / DT);
    }
    function logic() {
      S.phT++;
      for (const n of S.notes) n.t += DT / 1000; S.notes = S.notes.filter(n => n.t < n.dur);
      for (const f of S.fx) f.t++; S.fx = S.fx.filter(f => f.t < (f.k === 'txt' ? 36 : f.k === 'ring' ? 20 : 34));
      if (S.shake > 0) S.shake = Math.max(0, S.shake - 1);
      const ph = S.phase;
      if (ph === 'help') return;
      if (ph === 'intro') { if (S.phT >= 20) { S.phase = 'go'; S.phT = 0; note('gj.go', 0.8); } return; }
      if (ph === 'go') { if (S.phT >= 16) { S.phase = 'fight'; S.phT = 0; } return; }
      if (ph === 'fight') { simTick(); return; }
      if (ph === 'end') {
        if (S.ro) S.ro.t++;
        if (S.phT >= 30) {
          if (S.match.done) { S.phase = 'final'; S.phT = 0; const win = S.match.winner === 'a', dr = S.match.winner == null; S.win = win; S.draw = dr; note(dr ? 'gj.drew' : win ? 'gj.win' : 'gj.lose', 1.5); }
          else { S.round++; startRound(); }
        }
        return;
      }
      if (ph === 'final' && S.phT >= 48) {
        const m = S.match, win = m.winner === 'a';
        const sc = win ? clamp01(0.62 + 0.38 * (m.b === 0 ? 1 : 0.5)) : clamp01(0.12 * m.a + (m.winner == null ? 0.2 : 0));
        s.vsResult = { me: m.a, opp: m.b, win, kind: 'gakjeo' };
        S.result = { score: sc, win, draw: m.winner == null, me: m.a, opp: m.b, rounds: S.rounds.map(r => ({ winner: r.winner, reason: r.reason, ticks: r.ticks })), seed: SEED, level: lvl };
        finish(sc);
      }
    }

    /* ---------- 그리기 (임시 도형) ---------- */
    const SKIN = '#e7b98f', SKIN_D = '#c8946a';
    function drawStage() {
      const bg = IMG['ss_bg'];
      if (bg) { const k = Math.max(W / bg.width, H / bg.height); ctx.drawImage(bg, (W - bg.width * k) / 2, (H - bg.height * k) / 2, bg.width * k, bg.height * k); ctx.fillStyle = 'rgba(30,20,8,.25)'; ctx.fillRect(0, 0, W, H); }
      else { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fb7d6'); g.addColorStop(0.55, '#d9c9a0'); g.addColorStop(1, '#b89860'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      // 모래판
      const g2 = ctx.createLinearGradient(0, GROUND - 40, 0, H); g2.addColorStop(0, '#e2cb97'); g2.addColorStop(1, '#bd9c60'); ctx.fillStyle = g2; ctx.fillRect(0, GROUND - 30, W, H - GROUND + 30);
      const L0 = CX - R.CFG.ring * SCALE, R0 = CX + R.CFG.ring * SCALE;
      ctx.fillStyle = 'rgba(80,40,20,.18)'; ctx.fillRect(0, GROUND - 30, L0, H); ctx.fillRect(R0, GROUND - 30, W - R0, H);   // 판 밖
      ctx.strokeStyle = '#8a3a1c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(L0, GROUND - 30); ctx.lineTo(L0, GROUND + 70); ctx.moveTo(R0, GROUND - 30); ctx.lineTo(R0, GROUND + 70); ctx.stroke();
      // 깃발 둘(각저총 벽화 모티프 자리 — 임시 도형)
      for (const [fx, c] of [[L0 - 36, '#2e5aa8'], [R0 + 36, '#b4382a']]) {
        ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(fx, GROUND + 20); ctx.lineTo(fx, GROUND - 250); ctx.stroke();
        ctx.fillStyle = c; ctx.fillRect(fx, GROUND - 250, 78, 150); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(fx + 8, GROUND - 240, 62, 4); ctx.fillRect(fx + 8, GROUND - 112, 62, 4);
      }
    }
    function limb(x1, y1, x2, y2, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    // 한 사람: 임시 도형. dir = +1 오른쪽을 봄(나), -1 왼쪽을 봄(상대)
    function fighterPose(side, alpha) {
      const rs = S.rs, f = side === 'a' ? rs.a : rs.b, dir = side === 'a' ? 1 : -1;
      const m = lerp(S.prevM, rs.m, S.phase === 'fight' ? alpha : 1);
      const x = CX + (m + (side === 'a' ? -R.CFG.gap / 2 : R.CFG.gap / 2)) * SCALE;
      return { f, dir, x, c: f.c, lat: f.lat };
    }
    function drawFighter(side, alpha, partner) {
      const rs = S.rs, P = fighterPose(side, alpha), f = P.f, dir = P.dir, k = clamp(f.f.heightCm / 165, 0.85, 1.2) * 1.25;
      const blue = side === 'a'; const belt = blue ? '#2e5aa8' : '#b4382a';
      let x = P.x, rot = 0, drop = 0, sx = 0;
      const wob = f.wob > 0 ? Math.sin(S.ticks * 1.6) * 0.07 : 0;
      let lean = P.c * 0.42 * dir + wob;
      // 기술 준비 자세(몸을 낮추거나 젖힘)
      if (f.tech) { const p = f.tech.t / R.CFG.windup[f.tech.kind]; lean += dir * (f.tech.kind === 'trip' ? -0.1 : -0.18) * Math.sin(p * Math.PI * 0.5); }
      // 쓰러짐
      let lying = 0;
      if (f.fall) { const p = clamp(f.fall.t / Math.max(1, f.fall.at), 0, 1); lying = p; const away = f.fall.by === 'a' ? 1 : -1; rot = away * (Math.PI / 2) * p * (f.fall.kind === 'twist' ? 0.9 : 1); drop = 90 * k * p; sx = away * 50 * p; }
      if (S.phase === 'end' && S.ro && S.ro.side === side) { sx += (side === 'a' ? -1 : 1) * Math.min(80, S.ro.t * 3); }
      x += sx;
      const hipY = GROUND - 130 * k + drop, ft = GROUND;
      ctx.save(); ctx.translate(x, GROUND); ctx.rotate(rot); ctx.translate(-x, -GROUND);
      // 발 밑 그림자
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, GROUND + 6, 70 * k, 12, 0, 0, Math.PI * 2); ctx.fill();
      // 다리
      const fx1 = x + dir * (34 + 18 * Math.abs(P.c)), fx2 = x - dir * (38 + 10 * Math.abs(P.c));
      limb(x, hipY, fx1, ft, 22 * k, SKIN_D); limb(x, hipY, fx2, ft, 22 * k, SKIN);
      ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.ellipse(fx1 + dir * 8, ft + 2, 18 * k, 7, 0, 0, Math.PI * 2); ctx.ellipse(fx2 + dir * 8, ft + 2, 18 * k, 7, 0, 0, Math.PI * 2); ctx.fill();
      // 몸통(엉덩이를 축으로 기울임)
      ctx.save(); ctx.translate(x, hipY); ctx.rotate(lean);
      const tw = 58 * k, th = 120 * k;
      ctx.fillStyle = SKIN; ctx.beginPath(); ctx.roundRect(-tw / 2, -th, tw, th, 18 * k); ctx.fill();
      ctx.fillStyle = '#d9d2c0'; ctx.beginPath(); ctx.roundRect(-tw / 2 - 4, -22 * k, tw + 8, 56 * k, 10 * k); ctx.fill();    // 반바지
      ctx.fillStyle = belt; ctx.fillRect(-tw / 2 - 5, -26 * k, tw + 10, 13 * k);                                              // 띠
      // 머리 + 상투
      ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(dir * 4 * k, -th - 24 * k, 25 * k, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.arc(-dir * 2 * k, -th - 52 * k, 10 * k, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-dir * 2 * k - 9 * k, -th - 46 * k, 18 * k, 6 * k);
      ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(dir * 14 * k, -th - 26 * k, 2.6 * k, 0, Math.PI * 2); ctx.fill();
      // 어깨 → 상대 띠를 잡은 손(상대 허리 쪽으로 뻗음)
      const sho = { x: dir * 6 * k, y: -th + 22 * k };
      ctx.restore();
      ctx.restore();
      return { x, hipY, k, dir, lean, rot, sx, lying };
    }
    function drawArms(a, b, alpha) {
      // 두 사람이 서로의 띠를 잡은 손 — 각자 어깨에서 상대 허리까지
      const sh = (P, side) => { const c = Math.cos(P.lean), s2 = Math.sin(P.lean); const lx = P.dir * 6 * P.k, ly = -120 * P.k + 24 * P.k; return { x: P.x + lx * c - ly * s2, y: P.hipY + lx * s2 + ly * c }; };
      const grip = (P, Q) => { const c = Math.cos(Q.lean), s2 = Math.sin(Q.lean); const lx = -Q.dir * 28 * Q.k, ly = -18 * Q.k; return { x: Q.x + lx * c - ly * s2, y: Q.hipY + lx * s2 + ly * c }; };
      if (a.lying || b.lying) return;
      for (const [P, Q, c] of [[a, b, SKIN], [b, a, SKIN_D]]) { const s0 = sh(P), g = grip(P, Q); limb(s0.x, s0.y, (s0.x + g.x) / 2 + (P.dir) * 4, (s0.y + g.y) / 2 + 16, 15 * P.k, c); limb((s0.x + g.x) / 2 + P.dir * 4, (s0.y + g.y) / 2 + 16, g.x, g.y, 13 * P.k, c); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(g.x, g.y, 8 * P.k, 0, Math.PI * 2); ctx.fill(); }
    }
    // 기존 자산 ss_pair(맞잡은 두 사람)로 그리기: 맞잡기 3칸 순환 · 기술 준비는 몸을 기울임 · 넘기기 = 3→4칸 · 상대가 넘기면 좌우 반전
    function drawPair(alpha) {
      const rs = S.rs, m = lerp(S.prevM, rs.m, S.phase === 'fight' ? alpha : 1), cx = CX + m * SCALE, sc = 0.86;
      const fl = rs.a.fall ? rs.a : rs.b.fall ? rs.b : null; let idx = [0, 1, 2, 1][Math.floor(S.ticks / 6) % 4], flip = false, tilt = clamp((rs.b.c - rs.a.c) * 0.05, -0.08, 0.08);
      if (rs.a.wob > 0 || rs.b.wob > 0) tilt += Math.sin(S.ticks * 1.6) * 0.03;
      if (rs.a.tech) tilt -= 0.04; if (rs.b.tech) tilt += 0.04;
      if (fl) { const p = fl.fall.t / Math.max(1, fl.fall.at); idx = p < 0.5 ? 3 : 4; flip = fl.fall.by === 'a'; tilt = 0; }   // 시트 칸 3·4 는 오른쪽 사람이 넘기는 장면: 상대(오른쪽·빨강)가 넘길 땐 A 그대로, 내가(파랑) 넘길 땐 B 를 좌우 반전(파랑이 왼쪽으로)
      const im = flip ? IMG.pairB : IMG.pairA;
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(cx, GROUND + 8, 200 * sc, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(cx, GROUND + 8); ctx.rotate(tilt); ctx.scale(flip ? -sc : sc, sc); ctx.drawImage(im, idx * 512, 0, 512, 512, -256, -502, 512, 512); ctx.restore();
    }
    function drawCircle(side) {
      const rs = S.rs, f = side === 'a' ? rs.a : rs.b, dir = side === 'a' ? 1 : -1, x = CX + R.pos(rs, side) * SCALE, y = GROUND + 44;
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(30,20,10,.28)';
      ctx.beginPath(); ctx.ellipse(x, y, 62, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,255,160,.7)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.ellipse(x, y, 62 * 0.6, 17 * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      const e = Math.abs(f.c); ctx.fillStyle = e < 0.6 ? '#7be08c' : e < 0.85 ? '#ffd24a' : '#ff6a4a';
      ctx.beginPath(); ctx.arc(x + dir * f.c * 56, y + f.lat * 12, 7, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    function txt(t, x, y, o2) { o2 = o2 || {}; ctx.save(); ctx.font = `${o2.bold === false ? '' : 'bold '}${o2.size || 22}px ${font}`; ctx.textAlign = o2.align || 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = o2.a == null ? 1 : o2.a;
      if (o2.stroke !== false) { ctx.lineWidth = Math.max(3, (o2.size || 22) / 6); ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.strokeText(t, x, y); } ctx.fillStyle = o2.color || '#fff'; ctx.fillText(t, x, y); ctx.restore(); }
    function bar(x, y, w, v, c1, label, rightAlign) {
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x, y, w, 22); ctx.fillStyle = c1; const ww = w * clamp01(v); ctx.fillRect(rightAlign ? x + w - ww : x, y, ww, 22);
      ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, 22); txt(label, rightAlign ? x + w : x, y - 14, { size: 24, align: rightAlign ? 'right' : 'left' });
    }
    function drawHud() {
      const rs = S.rs; if (!rs) return;
      bar(40, 62, 380, rs.a.st / 100, rs.a.exhausted ? '#9a9a9a' : '#4ec3ff', L('gj.hud.st') + ' · ' + rs.a.f.name, false);
      bar(W - 420, 62, 380, rs.b.st / 100, rs.b.exhausted ? '#9a9a9a' : '#ff8a5a', rs.b.f.name + ' · ' + L('gj.hud.st'), true);
      const lim = (rs.ot ? R.CFG.roundTicks + R.CFG.otTicks : R.CFG.roundTicks), left = Math.max(0, Math.ceil((lim - rs.t) / R.CFG.tickHz));
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.roundRect(CX - 62, 24, 124, 62, 14); ctx.fill();
      txt(String(left), CX, 56, { size: 48, color: rs.ot ? '#ff9a7a' : '#fff' }); if (rs.ot) txt(L('gj.ot'), CX, 106, { size: 24, color: '#ff9a7a' });
      const pip = (cx, n, c) => { for (let i = 0; i < 2; i++) { ctx.fillStyle = i < n ? c : 'rgba(0,0,0,.5)'; ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx + i * 34, 112, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } };
      pip(40 + 10, S.match.a, '#4ec3ff'); pip(W - 40 - 40, S.match.b, '#ff8a5a');
    }
    function drawFx() {
      for (const f of S.fx) {
        if (f.k === 'txt') txt(f.text, f.x, f.y - f.t * 1.2, { size: 30, color: f.color, a: 1 - f.t / 36 });
        else if (f.k === 'ring') { ctx.strokeStyle = `rgba(255,236,160,${1 - f.t / 20})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(f.x, f.y, 20 + f.t * 8, 8 + f.t * 2.4, 0, 0, Math.PI * 2); ctx.stroke(); }
        else { f.x += f.vx; f.y += f.vy; f.vy += 0.05; ctx.fillStyle = `rgba(214,190,140,${0.6 * (1 - f.t / 34)})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 + f.t / 30), 0, Math.PI * 2); ctx.fill(); }
      }
      // 상대 기술 시작 알림 — 버티기 안내
      const rs = S.rs; if (rs && S.phase === 'fight' && rs.b.tech && rs.a.braceCd <= 0) txt('◀ ' + L('gj.b.brace') + '!', CX - 200, GROUND - 440, { size: 30, color: '#ffe082' });
      if (!S.hideNotes) for (const n of S.notes) { const a = clamp01(Math.min(1, 0.6 + n.t / 0.15, (n.dur - n.t) / 0.25)); txt(n.text, CX, 250, { size: 84, a, color: '#ffe9b0' }); }
    }
    function draw(alpha) {
      ctx.save();
      if (S.shake) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6);
      drawStage();
      if (S.rs) {
        if (IMG.pairA && IMG.pairB) drawPair(alpha); else { const a = drawFighter('a', alpha), b = drawFighter('b', alpha); drawArms(a, b, alpha); }
        if (S.circle) { drawCircle('a'); drawCircle('b'); }
        drawFx(); drawHud();
        if (S.phase === 'fight' && S.rs.a.tech) { const p = S.rs.a.tech.t / R.CFG.windup[S.rs.a.tech.kind]; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(CX + R.pos(S.rs, 'a') * SCALE - 50, GROUND - 400 + 18, 100, 8); ctx.fillStyle = '#9cd3ff'; ctx.fillRect(CX + R.pos(S.rs, 'a') * SCALE - 50, GROUND - 400 + 18, 100 * p, 8); }
      } else if (S.phase === 'help') { /* 도움말 DOM 이 덮음 */ }
      ctx.restore();
    }
    // 시험용 손잡이
    window.__gakjeo1211 = { S, live: true, R, dbg: {
      speed(v) { S.speed = v; }, hideNotes(v) { S.hideNotes = !!v; }, setRs(f) { f(S.rs); }, pauseOn(a) { S.pauseOn = a || []; }, resume() { S.paused = S.pq.shift() || null; }, circle(v) { S.circle = !!v; },
      setCog(side, c) { const f = side === 'a' ? S.rs.a : S.rs.b; f.c = c; }, setM(m) { S.rs.m = m; S.prevM = m; }, forceRoll(v) { S.rs.force = v; }, press, endHelp,
      state() { const rs = S.rs; return rs ? { phase: S.phase, round: S.round, t: rs.t, m: rs.m, over: rs.over, result: rs.result, a: { c: rs.a.c, st: rs.a.st, tech: rs.a.tech && rs.a.tech.kind, fall: !!rs.a.fall, ground: rs.a.ground }, b: { c: rs.b.c, st: rs.b.st, tech: rs.b.tech && rs.b.tech.kind, fall: !!rs.b.fall, ground: rs.b.ground }, match: S.match, notes: S.notes.map(n => n.key) } : { phase: S.phase }; }
    } };
    raf = requestAnimationFrame(frame);
  });
}

/* ---------- 혼자 하기: 상대 고르기 → 경기 → 냥 → 한 번 더 ---------- */
const dayKey = () => { try { return [G.y, G.m, G.d].join('-'); } catch (e) { return ''; } };
function aiToday() { try { const v = JSON.parse(localStorage.getItem(DAY_KEY) || 'null'); if (G && G.p) { const q = G.p.gakjeoAi; if (q && q.day === dayKey()) return q.n | 0; if (q) return 0; } if (v && v.day === dayKey()) return v.n | 0; } catch (e) {} return 0; }
function aiBump() { try { const d = dayKey(), n = aiToday() + 1; if (G && G.p) G.p.gakjeoAi = { day: d, n }; localStorage.setItem(DAY_KEY, JSON.stringify({ day: d, n })); } catch (e) {} }
const BTN_CSS = 'display:block;margin:6px 0;padding:11px 14px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer;width:100%;text-align:left';
async function start(o) {
  o = o || {}; const M = MG(); if (!M) return null;
  const s = M.session({ title: L('gj.title') }); if (!s) return null;
  let level = o.level != null ? o.level : 1, again = true, last = null;
  try {
    while (again && !s.aborted()) {
      again = false;
      // 상대 고르기 — 이전(닫기) = 왼쪽, 시작 = 오른쪽
      let go = o.level != null && o.quick;
      if (!go) go = await new Promise(res => {
        s.clear(); const b = s.body; b.appendChild(el('div', 'font-size:15px;line-height:1.6;margin:6px 0 10px', L('gj.menu.desc')));
        b.appendChild(el('div', 'font-weight:bold;margin:8px 0', L('gj.menu.pick')));
        const btns = [0, 1, 2].map(i => { const x = el('button', BTN_CSS, L('gj.lv.' + i) + ' · ' + L('gj.npc.' + i)); x.type = 'button'; x.dataset.level = i; x.addEventListener('click', () => { level = i; paint(); }); b.appendChild(x); return x; });
        const paint = () => btns.forEach((x, i) => { x.style.background = i === level ? '#e8c98a' : '#fbf4e2'; x.style.borderColor = i === level ? '#7a2a1a' : '#a07850'; }); paint();
        const rowb = el('div', 'display:flex;justify-content:space-between;margin-top:16px');
        const c = el('button', 'padding:10px 22px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer', L('gj.close'));
        const st2 = el('button', 'padding:10px 30px;font-size:17px;font-family:inherit;border-radius:10px;border:none;background:#7a2a1a;color:#fff;cursor:pointer;font-weight:bold', L('gj.start'));
        c.type = st2.type = 'button'; c.className = 'gj-menu-close'; st2.className = 'gj-menu-start'; rowb.appendChild(c); rowb.appendChild(st2); b.appendChild(rowb);
        c.addEventListener('click', () => res(false)); st2.addEventListener('click', () => res(true)); s.onAbort(() => res(false));
      });
      if (!go || s.aborted()) break;
      const played = aiToday();
      last = await play(s, Object.assign({}, o, { level }));
      if (last == null || s.aborted()) break;
      const win = !!(s.vsResult && s.vsResult.win), rw = R.reward(level, win, played);
      if (rw.counted) { aiBump(); try { if (G && G.p) G.p.money = (G.p.money || 0) + rw.nyang; } catch (e) {} }
      // 결과 — 닫기 = 왼쪽, 한 번 더 = 오른쪽
      again = await new Promise(res => {
        s.clear(); const b = s.body, r = window.__gakjeo1211 && window.__gakjeo1211.S.result;
        b.appendChild(el('div', 'font-size:26px;font-weight:bold;margin:14px 0;text-align:center', L(r && r.draw ? 'gj.drew' : win ? 'gj.win' : 'gj.lose')));
        b.appendChild(el('div', 'text-align:center;font-size:18px;margin:6px 0', (r ? r.me + ' : ' + r.opp : '')));
        (r ? r.rounds : []).forEach((x, i) => b.appendChild(el('div', 'text-align:center;font-size:14px;opacity:.85', L('gj.rd', { n: i + 1 }) + ' — ' + (x.winner === 'a' ? L('gj.won', { who: L('gj.me') }) : x.winner === 'b' ? L('gj.won', { who: L('gj.opp') }) : L('gj.r.draw')) + ' · ' + L('gj.reason.' + x.reason.replace(/_draw$/, '').replace(/^draw$/, 'draw')))));
        b.appendChild(el('div', 'text-align:center;margin:12px 0;font-weight:bold;color:#7a2a1a', rw.counted ? L('gj.result.reward', { n: rw.nyang }) : L('gj.result.limit')));
        const rowb = el('div', 'display:flex;justify-content:space-between;margin-top:16px');
        const c = el('button', 'padding:10px 22px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer', L('gj.close'));
        const nx = el('button', 'padding:10px 30px;font-size:17px;font-family:inherit;border-radius:10px;border:none;background:#7a2a1a;color:#fff;cursor:pointer;font-weight:bold', L('gj.again'));
        c.type = nx.type = 'button'; c.className = 'gj-res-close'; nx.className = 'gj-res-again'; rowb.appendChild(c); rowb.appendChild(nx); b.appendChild(rowb);
        c.addEventListener('click', () => res(false)); nx.addEventListener('click', () => res(true)); s.onAbort(() => res(false));
        window.__gakjeoReward1211 = { level, win, nyang: rw.nyang, counted: rw.counted, played };
      });
    }
  } finally { try { s.close(); } catch (e) {} }
  return last;
}

// 놀이판(mg_playground_1208.html)에 단추를 스스로 붙임 — 다른 언어 사본도 같은 줄
function addPlaygroundButton() {
  try { const p = document.getElementById('mgpg'); if (!p || p.querySelector('[data-g="gakjeo1211"]')) return;
    const b = document.createElement('button'); b.dataset.g = 'gakjeo1211'; b.textContent = '🤼 각저'; b.addEventListener('click', async () => { const m = document.getElementById('mgpg-msg'); if (m) m.textContent = '각저 시작 …'; try { const r = await api.start(); if (m) m.textContent = '각저 → ' + (r == null ? '건너뜀' : '점수 ' + Math.round(r * 100)); } catch (e) { if (m) m.textContent = '오류: ' + e; console.error(e); } });
    const anchor = p.querySelector('[data-g="ssireum"]'); if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling); else p.appendChild(b); } catch (e) {}
}
const api = { play, start, Rules: R, TXT, L, OPP, version: '1211a' };
window.Gakjeo1211 = api;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addPlaygroundButton); else setTimeout(addPlaygroundButton, 0);
window.addEventListener('load', () => setTimeout(addPlaygroundButton, 200));
})();
