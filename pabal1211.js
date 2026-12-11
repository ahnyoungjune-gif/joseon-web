/* ==== pabal1211.js — 파발대회 미니게임 (안드로이드판 2D 옆모습) — 12/11 설계3 코딩 ====
   설계서: D:\조선입지전_새프로젝트\설계3\미니게임3종_1211\설계서.md 2장 · 지시서: 설계3\파발대회_1211\지시서.md
   - 규칙·판정·AI·냥 보상은 전부 pabal_rules1211.js(순수 함수, 서버와 같은 파일)가 한다. 이 파일은 화면·입력·그림만. pabal_rules1211.js 를 먼저 불러야 한다.
   - 역참마다 말을 갈아타며 문서(피각대)를 먼저 도착 관아에 내는 경주. 5구간(참 4곳) · 채찍(누르고 있기) · 고삐(멈춤선 맞추기) · 갈아타기 박자 2번 · 차선 3.
   - 조작(설계서 2-3): 터치 = 오른쪽 아래 「채찍」(누르고 있기) · 왼쪽 아래 「고삐」 · 화면 왼쪽/오른쪽 탭 = 차선 · 갈아타기 박자 = 화면 톡 2번(채찍 단추도 됨).
                      PC = ←→·A·D 차선 · Space 누르고 있기 / 마우스 왼쪽 = 채찍 · S·↓ / 마우스 오른쪽 = 고삐 · Space 2번 = 갈아타기 박자.
   - 장면 연결: mgscene1208.js SCENES.pabal → Pabal1211.play(s, o). 돌려주는 값 = 0~1 점수(1등 1), s.vsResult = { me, opp, win, kind:'pabal' }. 건너뛰기 = null.
   - 혼자 하기: Pabal1211.start() — 상대·방울·인원 고르기 → 한 판 → 냥(AI 판 = 냥만, 하루 5판) → 한 번 더.
   - 그림: 말·사람은 기존 미니게임 기수 시트(gk_rider, 격구 기수 — 창 없는 그림)를 씀. 내 선수=파랑 · 상대=빨강(깃발·이름표·발밑 표시). 역참·관아·배경은 임시 도형(그림봇 몫: 그림목록.md). 소리 없음.
   - 글: 한국어(키 pb.*). 다른 언어는 번역목록.md 를 받아 채울 때까지 한국어로 보임. */
(function () {
'use strict';
if (window.Pabal1211) return;
const R = window.PabalRules1211;
if (!R) { try { console.warn('pabal_rules1211.js 가 먼저 필요합니다'); } catch (e) {} return; }
const MG = () => window.Minigame1207;
const CFG = R.CFG, W = 1280, H = 720, DT = 1000 / CFG.tickHz, PX = 9, CAM_X = 420, LANE_Y = [372, 538, 660], LANE_SC = [0.74, 0.92, 1.06], VIS_TOP = -140;   // 위 차선 = 지평선 바로 아래 0.8배 · VIS_TOP = 그림 칸 안 실제 사람 머리 높이(칸 윗부분은 투명이라 깃발·▼는 이 높이에 붙임)   // 뒤 차선 작게 · 앞 차선 크게
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), clamp01 = v => clamp(v, 0, 1);
const HELP_KEY = 'pabal1211_help', DAY_KEY = 'pabal1211_ai', BEST_KEY = 'pabal1211_best';
const COLORS = ['#2f6fe0', '#d63b32', '#2e9a4a', '#e0b020'], COLNAME = ['파랑', '빨강', '초록', '노랑'];

/* ---------- 글 (번역할 문장 = 번역목록.md 와 같은 키) ---------- */
const TXT = {
  'pb.title': '파발대회', 'pb.close': '닫기', 'pb.start': '시작', 'pb.again': '한 번 더',
  'pb.menu.desc': '역참마다 말을 갈아타며 문서를 먼저 도착 관아에 내는 경주입니다. 채찍으로 몰되 기운을 아끼고, 참에서 고삐를 당겨 멈춤선에 서서 새 말로 갈아타세요.',
  'pb.menu.pick': '상대를 고르세요', 'pb.lv.0': '하수', 'pb.lv.1': '중수', 'pb.lv.2': '고수',
  'pb.npc.0': '춘삼', 'pb.npc.1': '박첨지', 'pb.npc.2': '이몽룡', 'pb.npc.x1': '돌쇠', 'pb.npc.x2': '막동',
  'pb.menu.bell': '방울 급수', 'pb.bell.1': '방울 1개 · 평범', 'pb.bell.2': '방울 2개 · 빠르고 험함', 'pb.bell.3': '방울 3개 · 가장 급함(길이 짧고 험함)',
  'pb.menu.count': '겨루는 사람', 'pb.count.2': '둘이서', 'pb.count.4': '넷이서(나 + 컴퓨터 셋)',
  'pb.me': '나', 'pb.opp': '상대',
  'pb.hud.stamina': '말 기운', 'pb.hud.station': '참 {n}/{m}', 'pb.hud.final': '도착 관아로!', 'pb.hud.time': '시간', 'pb.hud.rank': '{n}등',
  'pb.hud.bell': '방울 {n}', 'pb.w.clear': '맑음', 'pb.w.rain': '비 — 흙·돌길 미끄러움', 'pb.w.wind': '바람', 'pb.w.head': '맞바람', 'pb.w.tail': '뒷바람',
  'pb.ter.road': '큰길', 'pb.ter.dirt': '흙길', 'pb.ter.stone': '돌길', 'pb.ter.stream': '개울', 'pb.ter.pass': '고개',
  'pb.b.whip': '채찍', 'pb.b.rein': '고삐',
  'pb.ready': '준비', 'pb.go': '출발!', 'pb.false': '부정 출발! 1초 묶임',
  'pb.n.rein': '고삐를 당기세요!', 'pb.n.clean': '깔끔한 도착!', 'pb.n.over': '지나쳤다! 되돌아간다', 'pb.n.tap': '박자에 맞춰 톡!', 'pb.n.good': '좋다!', 'pb.n.bad': '아쉽다', 'pb.n.miss': '놓쳤다',
  'pb.n.ride': '새 말에 올랐다', 'pb.n.fall': '낙마!', 'pb.n.drop': '문서가 떨어졌다! 주우러 간다', 'pb.n.exhaust': '말이 지쳤다',
  'pb.n.finish': '문서를 냈다!', 'pb.n.timeup': '시간 종료',
  'pb.help.1': '채찍(누르고 있기)을 쓰면 빨라지지만 말 기운이 줄어듭니다. 기운이 바닥나면 느려지고 낙마하기 쉽습니다',
  'pb.help.2': '참(역참)에 다가가면 고삐를 당겨 멈춤선(흰 줄) 안에 서세요. 지나치면 되돌아오느라 손해입니다',
  'pb.help.3': '참에서 새 말로 갈아타면 기운이 가득 찹니다 — 북 박자 원이 맞을 때 화면을 톡 2번 (PC: Space 2번)',
  'pb.help.4': '차선: 화면 왼쪽·오른쪽 탭 (PC: ← → 또는 A D). 채찍 Space·마우스 왼쪽, 고삐 S·↓·마우스 오른쪽',
  'pb.help.5': '비 오는 주에는 흙·돌길이 미끄럽고, 바람 부는 주에는 맞바람이 느려집니다. 출발 신호 전에 누르면 부정 출발입니다',
  'pb.result.reward': '냥 +{n}', 'pb.result.limit': '오늘 냥 보상은 5판까지입니다', 'pb.result.best': '이 코스 최고 기록 {t}초', 'pb.result.newbest': '새 최고 기록!',
  'pb.result.col': '선수', 'pb.result.time': '시간', 'pb.result.dnf': '못 들어옴', 'pb.result.stops': '깔끔한 참 {a}/{b}', 'pb.win': '1등', 'pb.lose': '{n}등', 'pb.place': '{n}등',
  'pb.ui.quit': '나가기', 'pb.ui.quitQ': '경주에서 나갈까요?', 'pb.ui.quitD': '지금 나가면 이 경주는 없던 일이 되고 냥도 없습니다.', 'pb.ui.stay': '계속 달리기', 'pb.ui.quitOk': '나가기',
  'pb.course': '{a} → {b}', 'pb.course.none': '임시 코스'
};
function L(k, o) {
  let s = null;
  try { if (MG() && typeof MG().L === 'function') { const v = MG().L(k, o); if (v !== k) s = v; } } catch (e) {}
  if (s == null) { s = TXT[k]; if (s == null) return k; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); }
  return s;
}
const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
const FONT = () => { try { return getComputedStyle(document.body).fontFamily || 'sans-serif'; } catch (e) { return 'sans-serif'; } };
const artUrl = n => { try { const f = window.MGART1208 && window.MGART1208.files && window.MGART1208.files[n]; return f ? 'img/mg1208/' + f : null; } catch (e) { return null; } };
const IMG = {};
function loadImg(n) { const u = artUrl(n); if (!u) return Promise.resolve(null); if (IMG[n]) return Promise.resolve(IMG[n]); return new Promise(r => { const im = new Image(); im.onload = () => { IMG[n] = im; r(im); }; im.onerror = () => r(null); im.src = u; setTimeout(() => r(null), 5000); }); }
function preload() { ['gk_rider'].forEach(n => loadImg(n)); }
const OPP = [{ name: 'pb.npc.0' }, { name: 'pb.npc.1' }, { name: 'pb.npc.2' }];
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ---------- 코스 뽑기: 실제 고을 두 곳(race1208 코스 뽑기를 다시 씀). 없으면 임시 코스 ---------- */
function pickCourse(seed, bell, weather) {
  let hint = null, from = '', to = '';
  try {
    if (window.Race1208 && typeof Race1208.course === 'function' && typeof cities === 'function') {
      const cs = cities(), rg = R.rngNew(seed ^ 0x1234567);
      for (let i = 0; i < 24 && cs && cs.length > 1; i++) {
        const a = cs[Math.floor(R.rnd(rg) * cs.length)], b = cs[Math.floor(R.rnd(rg) * cs.length)]; if (a === b) continue;
        const c = Race1208.course(a, b); if (c && c.km >= 20 && c.km <= 90 && c.segs && c.segs.length === 5) { hint = c.segs; from = a.name || a.n || a.id; to = b.name || b.n || b.id; break; }
      }
    }
  } catch (e) { hint = null; }
  return R.makeCourse(seed, { bell, weather, hint, from: from, to: to, title: from ? L('pb.course', { a: from, b: to }) : L('pb.course.none') });
}

/* ---------- 한 경기 ---------- */
function play(s, o) {
  o = o || {};
  return new Promise(resolve => {
    if (!s || !s.body) { resolve(undefined); return; }
    preload();
    let done = false;
    const lvl = clamp(o.level != null ? o.level | 0 : (o.grade != null ? (o.grade <= 0 ? 0 : o.grade <= 2 ? 1 : 2) : 1), 0, 2);
    const SEED = o.seed != null ? (+o.seed >>> 0) : ((Date.now() ^ ((performance.now() * 1000) | 0)) >>> 0);
    const count = o.count === 4 ? 4 : 2, bell = clamp(o.bell | 0 || 1, 1, 3);
    const coarse = (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })();
    const course = o.course || pickCourse(SEED, bell, o.weather || null);
    const names = [o.meName || L('pb.me'), o.oppName || L(OPP[lvl].name), L('pb.npc.x1'), L('pb.npc.x2')].slice(0, count);
    const race = R.newRace(course, names.map((n, i) => ({ id: i, name: n, speedMul: 1 })), SEED);
    const S = { seed: SEED, level: lvl, bell, count, course, race, phase: o.help === false ? 'race' : 'help', notes: [], fx: [], speed: 1, acc: 0, evIdx: 0, rank: 1, result: null, paused: false,
      inputs: { whip: false, rein: false, lanes: [], beat: false }, auto: !!(o.auto || window.__pabalAuto1211), sent: [], coarse, shake: 0, camShift: 0, ticks: 0, firstFrame: true, lastMyEvent: null };

    // 화면
    s.clear();
    const head = el('div', 'display:flex;align-items:center;justify-content:space-between;margin:4px 0;gap:8px');
    
    /* 전용 경주 화면(master 반려): 작은 창이 아니라 화면 전체(석전 skirmish1212.js 와 같은 방식 — position:fixed 전체 덮개).
       16:9 판을 가운데 가장 크게, 단추는 화면 가장자리: 왼쪽 위 = 나가기(누르면 정중앙 묻기), 왼쪽 아래 = 고삐, 오른쪽 아래 = 채찍 */
    const scr = el('div', 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99990;background:#120c08;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit');
    scr.className = 'pabal1211-screen'; scr.setAttribute('role', 'application');
    const wrap = el('div', `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100vw, calc(100vh * ${W} / ${H}));aspect-ratio:${W}/${H};background:#1b140c;overflow:hidden;touch-action:none`);
    wrap.className = 'mg1208-stage pabal1211-stage';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;height:100%;display:block'; wrap.appendChild(cv); scr.appendChild(wrap); document.body.appendChild(scr);
    const ctx = cv.getContext('2d'), font = FONT();
    const BTN = 'min-height:44px;padding:6px 14px;font-size:15px;line-height:1.15;font-weight:bold;font-family:inherit;border-radius:10px;border:2px solid #f3d27a;background:rgba(40,22,10,.88);color:#ffe9b0;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 2px 6px rgba(0,0,0,.45)';
    const BIG = BTN + ';position:absolute;bottom:12px;width:min(34vw,300px);min-height:min(16vh,96px);font-size:clamp(18px,3.4vh,28px);border-radius:14px';
    const bRein = el('button', BIG + ';left:12px', L('pb.b.rein')), bWhip = el('button', BIG + ';right:12px;background:rgba(122,42,26,.95)', L('pb.b.whip')); bRein.type = bWhip.type = 'button'; bRein.dataset.act = 'rein'; bWhip.dataset.act = 'whip';
    scr.appendChild(bRein); scr.appendChild(bWhip);
    // 왼쪽 위 나가기 → 정중앙 묻기(왼쪽 = 계속 달리기, 오른쪽 = 나가기 확정)
    const quitB = el('button', BTN + ';position:absolute;left:10px;top:6px;min-height:34px;padding:4px 14px', L('pb.ui.quit')); quitB.type = 'button'; quitB.dataset.act = 'quit'; scr.appendChild(quitB);
    let ask = null;
    const closeAsk = () => { if (ask) { ask.remove(); ask = null; } S.paused = false; };
    quitB.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (ask) return; S.paused = true;
      ask = el('div', 'position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:5'); ask.className = 'pabal1211-ask';
      const box = el('div', 'background:rgba(30,18,8,.96);border:2px solid #f3d27a;border-radius:12px;padding:18px 22px;max-width:min(520px,86vw);text-align:center;color:#ffe9b0');
      box.appendChild(el('div', 'font-size:20px;font-weight:bold;margin-bottom:6px', L('pb.ui.quitQ'))); box.appendChild(el('div', 'font-size:15px;opacity:.9;margin-bottom:14px', L('pb.ui.quitD')));
      const rw = el('div', 'display:flex;gap:14px;justify-content:center'); const no = el('button', BTN + ';min-width:120px', L('pb.ui.stay')), yes = el('button', BTN + ';min-width:120px;background:#7a2a1a', L('pb.ui.quitOk'));
      no.type = yes.type = 'button'; no.dataset.act = 'stay'; yes.dataset.act = 'quitOk'; rw.appendChild(no); rw.appendChild(yes); box.appendChild(rw); ask.appendChild(box); scr.appendChild(ask);
      no.addEventListener('click', closeAsk); yes.addEventListener('click', () => { closeAsk(); finish(null); }); });
    // 도움말: 닫기 = 왼쪽, 시작 = 오른쪽
    const help = el('div', 'position:absolute;inset:0;display:none;flex-direction:column;justify-content:center;align-items:center;gap:8px;padding:24px 8%;background:rgba(20,12,6,.88);color:#ffe9b0;text-align:center;font-size:clamp(13px,2.1vw,19px);line-height:1.5');
    [1, 2, 3, 4, 5].forEach(i => help.appendChild(el('div', '', L('pb.help.' + i))));
    const hb = el('div', 'display:flex;justify-content:space-between;width:100%;margin-top:14px');
    const hbClose = el('button', 'padding:10px 22px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer', L('pb.close'));
    const hbStart = el('button', 'padding:10px 30px;font-size:17px;font-family:inherit;border-radius:10px;border:none;background:#7a2a1a;color:#fff;cursor:pointer;font-weight:bold', L('pb.start'));
    hbClose.type = hbStart.type = 'button'; hbClose.className = 'pb-help-close'; hbStart.className = 'pb-help-start'; hb.appendChild(hbClose); hb.appendChild(hbStart); help.appendChild(hb); wrap.appendChild(help);
    let helpOn = true; try { helpOn = localStorage.getItem(HELP_KEY) !== '1'; } catch (e) {}
    if (o.help === false) helpOn = false;
    if (helpOn) { help.style.display = 'flex'; S.phase = 'help'; } else S.phase = 'race';

    // 입력
    const IN = S.inputs, me = race.racers[0];
    const whipDown = () => { if (S.phase !== 'race') return; IN.whip = true; if (me.phase === 'mount') IN.beat = true; };
    const whipUp = () => { IN.whip = false; };
    const reinDown = () => { if (S.phase === 'race') IN.rein = true; }, reinUp = () => { IN.rein = false; };
    const lane = d => { if (S.phase === 'race') IN.lanes.push(d); };
    const bind = (b, down, up) => { b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (er) {} down(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, e => { up(); })); b.addEventListener('contextmenu', e => e.preventDefault()); };
    bind(bWhip, whipDown, whipUp); bind(bRein, reinDown, reinUp);
    const pos2 = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
    let cvPtr = null;
    const onDown = e => { if (S.phase !== 'race') return; e.preventDefault();
      if (e.pointerType === 'mouse') { if (e.button === 0) { cvPtr = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (er) {} whipDown(); } else if (e.button === 2) reinDown(); return; }
      const p = pos2(e); if (me.phase === 'mount') { IN.beat = true; return; } lane(p.x < 0.5 ? -1 : 1); };   // 터치: 왼쪽 탭 = 위 차선 · 오른쪽 탭 = 아래 차선 · 갈아타기 중엔 아무 데나 톡 = 박자
    const onUp = e => { if (e.pointerType === 'mouse') { if (e.button === 0 && cvPtr === e.pointerId) { cvPtr = null; whipUp(); } else if (e.button === 2) reinUp(); } };
    const onKey = e => { const k = (e.key || '').toLowerCase();
      if (e.type === 'keyup') { if (k === ' ') whipUp(); else if (k === 's' || k === 'arrowdown') reinUp(); return; }
      if (e.repeat) { if ([' ', 's', 'arrowdown', 'arrowleft', 'arrowright', 'a', 'd'].indexOf(k) >= 0) { e.preventDefault(); e.stopPropagation(); } return; }
      if (S.phase === 'help' && (k === ' ' || k === 'enter')) { endHelp(); e.preventDefault(); e.stopPropagation(); return; }
      if (k === ' ' || k === 'spacebar') { whipDown(); e.preventDefault(); e.stopPropagation(); }
      else if (k === 's' || k === 'arrowdown') { reinDown(); e.preventDefault(); e.stopPropagation(); }
      else if (k === 'arrowleft' || k === 'a') { lane(-1); e.preventDefault(); e.stopPropagation(); }
      else if (k === 'arrowright' || k === 'd') { lane(1); e.preventDefault(); e.stopPropagation(); }
      else if (k === 'enter' && me.phase === 'mount') { IN.beat = true; e.preventDefault(); e.stopPropagation(); } };
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('keydown', onKey, true); document.addEventListener('keyup', onKey, true);
    const offAbort = s.onAbort(() => finish(null));
    let raf = 0, last = 0;
    function cleanup() { cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onKey, true); try { scr.remove(); } catch (e) {} try { offAbort(); } catch (e) {} if (window.__pabal1211 && window.__pabal1211.S === S) window.__pabal1211.live = false; }
    function finish(v) { if (done) return; done = true; cleanup(); resolve(v); }
    hbClose.addEventListener('click', () => finish(null)); hbStart.addEventListener('click', () => endHelp());
    function endHelp() { if (S.phase !== 'help') return; try { localStorage.setItem(HELP_KEY, '1'); } catch (e) {} help.style.display = 'none'; S.phase = 'race'; }
    function note(key, dur, color, extra) { S.notes.push({ key, text: L(key) + (extra || ''), t: 0, dur: dur || 1.4, color: color || '#ffe9b0' }); }

    // 한 틱: 내 입력 + AI 입력 → 규칙 파일이 판정
    function stepOnce() {
      const inputs = [];
      for (let i = 0; i < race.racers.length; i++) {
        if (i === 0 && !S.auto) {
          const inp = { whip: IN.whip, rein: IN.rein, lane: 0, beat: IN.beat }; if (IN.lanes.length) inp.lane = IN.lanes.shift(); IN.beat = false;
          const v = R.validateInput(race, 0, inp);
          if (!v.ok && !v.foul) { inp.whip = false; if (v.reason === 'beat_outside_mount') inp.beat = false; if (v.reason.indexOf('lane') === 0) inp.lane = 0; }   // 무효 입력은 버린다(서버와 같은 검사)
          inputs.push(inp); S.sent.push({ t: race.tick, inp });
        } else inputs.push(R.aiInput(race, i, i === 0 ? 1 : lvl));
      }
      R.step(race, inputs); S.ticks++;
      for (; S.evIdx < race.events.length; S.evIdx++) { const e = race.events[S.evIdx]; onEvent(e); }
      if (race.over && !S.endAt) S.endAt = performance.now();
    }
    function onEvent(e) {
      const mine = e.idx === 0; const f = race.racers[e.idx], x = f.pos, y = LANE_Y[f.lane];
      if (e.kind === 'go') { if (mine) note('pb.go', 1.0, '#ffe9b0'); }
      else if (e.kind === 'false_start') { if (mine) note('pb.false', 1.6, '#ff8a7a'); }
      else if (!mine) { if (e.kind === 'fall') S.fx.push({ k: 'dust', pos: x, lane: f.lane, t: 0 }); return; }
      else if (e.kind === 'arrive') note(e.clean ? 'pb.n.clean' : 'pb.n.over', 1.2, e.clean ? '#a8f0a0' : '#ffb0a0');
      else if (e.kind === 'overshoot') note('pb.n.over', 1.4, '#ffb0a0');
      else if (e.kind === 'beat') { note(e.good ? 'pb.n.good' : 'pb.n.bad', 0.7, e.good ? '#a8f0a0' : '#ffd08a'); S.fx.push({ k: 'ring', t: 0, good: e.good }); }
      else if (e.kind === 'ride') note('pb.n.ride', 1.2, '#cfe6ff');
      else if (e.kind === 'fall') { note('pb.n.fall', 1.2, '#ff8a7a'); S.shake = 14; S.fx.push({ k: 'dust', pos: x, lane: f.lane, t: 0 }); if (e.drop) setTimeout(() => note('pb.n.drop', 1.6, '#ffd08a'), 0); }
      else if (e.kind === 'finish') note('pb.n.finish', 2.0, '#ffe9b0');
    }
    // 마지막 안내: 박자를 놓친 것(자동 'miss')도 알림
    function missNotes() { const m = me.mount; if (me.phase === 'mount' && m) { for (let i = 0; i < 2; i++) if (m.hits[i] === 'miss' && !m['n' + i]) { m['n' + i] = 1; note('pb.n.miss', 0.7, '#ffd08a'); } } }

    /* ---------- 그리기 ---------- */
    const terCol = { road: '#cdb98f', dirt: '#a8814f', stone: '#8f8b82', stream: '#6a8f66', pass: '#8e7a52' };
    function txt(t, x, y, o2) { o2 = o2 || {}; ctx.save(); ctx.globalAlpha = o2.a != null ? o2.a : 1; const sz = Math.round((o2.size || 22) * 1.45); ctx.font = (o2.bold === false ? '' : 'bold ') + sz + 'px ' + font; ctx.textAlign = o2.align || 'center'; ctx.textBaseline = 'middle';
      if (o2.stroke !== false) { ctx.lineWidth = Math.max(3, sz / 6); ctx.strokeStyle = o2.strokeColor || 'rgba(30,18,8,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(t, x, y); } ctx.fillStyle = o2.color || '#fff'; ctx.fillText(t, x, y); ctx.restore(); }
    const camPos = () => { const f = race.racers[0]; const lead = f.pos + (f.phase === 'run' ? f.vel * (S.acc / 1000) : 0); return lead; };
    function drawSky(cx, wx) {
      const wt = course.weather, g = ctx.createLinearGradient(0, 0, 0, 380);
      if (wt === 'rain') { g.addColorStop(0, '#6f7e8c'); g.addColorStop(1, '#a9b2ad'); } else if (wt === 'wind') { g.addColorStop(0, '#8fc0e0'); g.addColorStop(1, '#e6dcc0'); } else { g.addColorStop(0, '#8fc7ee'); g.addColorStop(1, '#f1e4c4'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 400);
      // 먼 산 둘 (시차)
      for (let L2 = 0; L2 < 2; L2++) { const par = 0.12 + L2 * 0.22, base = 330 - L2 * 8 + 40 * L2, amp = 70 - L2 * 20; ctx.fillStyle = L2 === 0 ? (wt === 'rain' ? '#6d7f74' : '#7e9b80') : (wt === 'rain' ? '#5b6e55' : '#68884f'); ctx.beginPath(); ctx.moveTo(0, 400);
        for (let x = 0; x <= W; x += 20) { const wx2 = (x + wx * par) / 130; ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(wx2 * 1.3 + L2 * 2) * Math.cos(wx2 * 0.45 + L2))); } ctx.lineTo(W, 400); ctx.fill(); }
    }
    function drawGround(cx) {
      const c = course, x0 = (cx - CAM_X) / PX, x1 = x0 + W / PX;
      { const e0 = Math.floor(0 * PX - cx + CAM_X), e1 = Math.ceil(c.total * PX - cx + CAM_X);   // 출발선 앞·결승선 뒤도 같은 바닥으로 이어 보이게
        if (e0 > 0) { ctx.fillStyle = terCol[c.segs[0].ter]; ctx.fillRect(0, 380, e0, 340); }
        if (e1 < W) { ctx.fillStyle = terCol[c.segs[CFG.segCount - 1].ter]; ctx.fillRect(e1, 380, W - e1, 340); } }
      for (let si = 0; si < CFG.segCount; si++) {
        const a = si * c.len, b = (si + 1) * c.len; if (b < x0 - 5 || a > x1 + 5) continue; const sg = c.segs[si];
        const px0 = Math.floor(a * PX - cx + CAM_X), px1 = Math.ceil(b * PX - cx + CAM_X);
        ctx.fillStyle = terCol[sg.ter]; ctx.fillRect(px0, 380, px1 - px0, 340);
        // 길 질감(결정적 점·줄)
        for (let k = Math.max(0, Math.floor((x0 - a) / 6)); k < Math.min((b - a) / 6, (x1 - a) / 6 + 1); k++) { const rx = hash(si * 997 + k, 11), ry = hash(si * 997 + k, 23); const xx = (a + k * 6 + rx * 6) * PX - cx + CAM_X, yy = 390 + ry * 320;
          if (sg.ter === 'stone') { ctx.fillStyle = 'rgba(60,56,50,.35)'; ctx.fillRect(xx, yy, 8 + rx * 10, 4 + ry * 4); } else if (sg.ter === 'dirt') { ctx.fillStyle = 'rgba(90,60,30,.25)'; ctx.fillRect(xx, yy, 5, 3); } else if (sg.ter === 'road') { ctx.fillStyle = 'rgba(120,100,60,.18)'; ctx.fillRect(xx, yy, 4, 2); } }
        if (sg.ter === 'stream') { ctx.fillStyle = 'rgba(80,150,190,.9)'; ctx.fillRect(px0, 470, px1 - px0, 190); for (let k = 0; k < (px1 - px0) / 70; k++) { const xx = px0 + k * 70 + ((performance.now() / 40 + k * 17) % 60); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(xx, 500 + (k % 3) * 55); ctx.lineTo(xx + 30, 500 + (k % 3) * 55); ctx.stroke(); } }
        if (sg.ter === 'pass') { ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.fillRect(px0, 380, px1 - px0, 340); }
        // 구간 이름
        txt(L('pb.ter.' + sg.ter) + (sg.wind ? ' · ' + L(sg.wind < 0 ? 'pb.w.head' : 'pb.w.tail') : ''), (px0 + px1) / 2 > 40 && (px0 + px1) / 2 < W - 40 ? (px0 + px1) / 2 : clamp((px0 + px1) / 2, 100, W - 100), 396, { size: 11, color: '#fff7dc' });
      }
      // 차선 구분선
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.setLineDash([22, 18]); [497, 582].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }); ctx.setLineDash([]);
      // 길 위 · 아래 풀
      ctx.fillStyle = '#5f7f3c'; ctx.fillRect(0, 380, W, 8);
      // 역참·관아·멈춤선
      for (let i = 0; i < CFG.segCount; i++) { const S2 = R.stationPos(c, i), x = S2 * PX - cx + CAM_X, fin = i === CFG.segCount - 1; if (x < -400 || x > W + 400) continue;
        if (!fin) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(x - CFG.stZone * PX, 415); ctx.lineTo(x - CFG.stZone * PX, 670); ctx.stroke(); ctx.setLineDash([]); }   // 멈춤 구간 시작 = 점선(반투명 사각형은 말 뒤에 겹쳐 어색해서 뺌)
        ctx.fillStyle = '#f4f0e0'; ctx.fillRect(x - 3, 415, 6, 255);
        const bx = x + 40, by = 300;   // 임시 건물(그림봇이 나무 디오라마 그림으로 바꿈)
        ctx.fillStyle = fin ? '#d9c9a3' : '#c9ad7a'; ctx.fillRect(bx, by, fin ? 230 : 150, 82); ctx.fillStyle = fin ? '#3a3a44' : '#6a5030'; ctx.beginPath(); ctx.moveTo(bx - 14, by); ctx.lineTo(bx + (fin ? 115 : 75), by - 52); ctx.lineTo(bx + (fin ? 244 : 164), by); ctx.fill();
        ctx.fillStyle = '#3b2a18'; ctx.fillRect(bx + 20, by + 28, 36, 54); txt(fin ? '관아' : '참 ' + (i + 1), bx + (fin ? 115 : 75), by + 40, { size: 15, color: '#2b1d10', stroke: false });
        if (fin) { ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 3, 330, 120, 26); txt('도착', x + 57, 343, { size: 12 }); }
        else { ctx.fillStyle = '#7a5a30'; for (let k = 0; k < 3; k++) ctx.fillRect(bx + 160 + k * 26, by + 30, 6, 52); }   // 말 매는 기둥
        txt(fin ? '결승선' : '멈춤선', x, 696, { size: 12, color: '#fff' }); }
      // 출발선
      { const x = 0 * PX - cx + CAM_X; if (x > -100 && x < W + 100) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, 415, 6, 255); txt('출발', x, 696, { size: 12 }); } }
    }
    function drawRider(f, cx) {
      const col = COLORS[f.idx], x = f.pos * PX - cx + CAM_X, y = LANE_Y[f.lane], sc = LANE_SC[f.lane], im = IMG.gk_rider, down = f.phase === 'down' || f.phase === 'fetch';
      if (x < -300 || x > W + 300) return;
      const frame = f.phase === 'run' ? Math.floor((race.t * (3 + f.vel * 0.22)) % 3) : f.phase === 'mount' ? 0 : 3, sz = 250, bob = f.phase === 'run' ? Math.sin(race.t * (6 + f.vel * 0.3)) * 3 : 0;
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      ctx.fillStyle = col; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(0, 4, 100, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;   // 발밑 표시(내 색)
      const draw = (dx, a) => { ctx.globalAlpha = a; if (im) { ctx.save(); if (down) { ctx.translate(dx, 0); ctx.rotate(-0.55); ctx.drawImage(im, 3 * 512, 0, 512, 512, -sz / 2, -sz + 40, sz, sz); ctx.restore(); } else { ctx.drawImage(im, frame * 512, 0, 512, 512, dx - sz / 2, -sz + 40 + bob, sz, sz); ctx.restore(); } } else { ctx.fillStyle = '#6a4a2a'; ctx.fillRect(dx - 60, -90, 120, 60); } ctx.globalAlpha = 1; };
      draw(0, down ? 0.9 : 1);   // 갈아타는 동안에도 말 한 마리만(반투명 잔상은 흰 덩어리처럼 보여 뺌)
      if (!down) { ctx.save(); ctx.translate(0, bob); ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(-10, -47); ctx.lineTo(30, -52); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }   // 허리띠(전대) = 내 색: 나=파랑·상대=빨강
      const fx = -75, fy = VIS_TOP + 40 + bob; ctx.strokeStyle = '#3b2a18'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, fy + 60); ctx.lineTo(fx, fy - 10); ctx.stroke();   // 깃발(내 색) — 처음부터 끝까지 같은 색
      ctx.fillStyle = col; ctx.beginPath(); const wv = Math.sin(race.t * 9 + f.idx) * 5; ctx.moveTo(fx, fy - 10); ctx.lineTo(fx - 54, fy + 4 + wv); ctx.lineTo(fx, fy + 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.stroke();
      if (f.phase === 'run' && f.st <= 0) txt('💦', 80, -150, { size: 26 });
      ctx.restore();
    }
    function drawTags(cx) {   // 이름표 = 각자 말 발밑 그림자 아래 색 알약. 아래 차선 선수의 몸과 겹치면 위 차선 알약을 자기 머리 위로 비킴. 파란 ▼ = 나(내 머리 바로 위)
      const rs = race.racers.filter(f => { const x = f.pos * PX - cx + CAM_X; return x > -200 && x < W + 200; }), boxes = [];
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const f of rs.slice().sort((a, b) => b.lane - a.lane)) {   // 앞 차선(아래) 먼저 확정 → 위 차선이 비킴
        const x = f.pos * PX - cx + CAM_X, y = LANE_Y[f.lane], sc = LANE_SC[f.lane], col = COLORS[f.idx]; ctx.font = 'bold ' + Math.round(20 * (0.85 + 0.15 * sc)) + 'px ' + font;
        const tw = ctx.measureText(f.name).width + 26, th = 30; let ty = y + 26 * sc + 14;
        const hit = ty0 => rs.some(o => o !== f && o.lane > f.lane && (() => { const ox = o.pos * PX - cx + CAM_X, oy = LANE_Y[o.lane], osc = LANE_SC[o.lane]; return Math.abs(ox - x) < 110 * osc + tw / 2 && ty0 + th / 2 > oy + VIS_TOP * osc - 8 && ty0 - th / 2 < oy + 8; })()) || boxes.some(bx => Math.abs(bx.x - x) < (bx.w + tw) / 2 && Math.abs(bx.y - ty0) < th);
        if (hit(ty)) ty = y + VIS_TOP * sc - 40;   // 위로 비킴(자기 머리 위, ▼ 가 있으면 그 위)
        if (f.idx === 0) { /* ▼ 는 내 머리 바로 위 */ }
        boxes.push({ x, y: ty, w: tw });
        ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - tw / 2, ty - th / 2, tw, th, 15); else ctx.rect(x - tw / 2, ty - th / 2, tw, th); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillText(f.name, x, ty + 1);
      }
      const m = race.racers[0], mx = m.pos * PX - cx + CAM_X, my = LANE_Y[m.lane], msc = LANE_SC[m.lane], ay = my + VIS_TOP * msc + 14;   // ▼: 내 선수 머리 바로 위(깃발도 내 선수 몸에 붙어 있음)
      ctx.fillStyle = COLORS[0]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, ay); ctx.lineTo(mx - 15, ay - 26); ctx.lineTo(mx + 15, ay - 26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    function drawFx(cx) {
      for (const e of S.fx) { if (e.k === 'dust') { const x = e.pos * PX - cx + CAM_X, y = LANE_Y[e.lane], a = clamp01(1 - e.t / 0.9); ctx.fillStyle = `rgba(200,180,140,${0.6 * a})`; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + (i - 3) * 14 + e.t * 40 * (i % 2 ? 1 : -1), y - e.t * 40 - i * 4, 12 + e.t * 18, 0, 7); ctx.fill(); } } }
    }
    function drawWeather() {
      const wt = course.weather; if (wt === 'rain') { ctx.strokeStyle = 'rgba(220,235,255,.5)'; ctx.lineWidth = 2; const t = performance.now() / 18; for (let i = 0; i < 90; i++) { const x = (hash(i, 3) * W * 1.2 + t * 6) % (W + 80) - 40, y = (hash(i, 7) * H + t * 20) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22); ctx.stroke(); } }
      if (wt === 'wind') { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; const t = performance.now() / 10; for (let i = 0; i < 14; i++) { const y = 60 + hash(i, 5) * 300, x = (hash(i, 9) * W - t * (3 + hash(i, 1) * 3)) % (W + 200); ctx.beginPath(); ctx.moveTo(x + 200, y); ctx.lineTo(x, y); ctx.stroke(); } }
    }
    function drawHud() {
      const f = me, c = course, fin = f.seg === CFG.segCount - 1;
      // 위: 진행 표(모든 선수) — 참 칸 표시
      const bx = 190, bw = W - 380, by = 38; ctx.fillStyle = 'rgba(30,18,8,.72)'; ctx.fillRect(bx - 10, by - 24, bw + 20, 48);
      ctx.strokeStyle = '#f3d27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
      for (let i = 0; i <= CFG.segCount; i++) { const x = bx + bw * i / CFG.segCount; ctx.fillStyle = '#f3d27a'; ctx.fillRect(x - 2, by - 9, 4, 18); }
      race.racers.slice().sort((a, b) => (a.idx === 0) - (b.idx === 0)).forEach(r => { const p = clamp01(r.pos / c.total), x = bx + bw * p; ctx.fillStyle = COLORS[r.idx]; ctx.beginPath(); ctx.arc(x, by, r.idx === 0 ? 11 : 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); });
      // 왼쪽 위: 구간·방울·날씨
      txt(fin ? L('pb.hud.final') : L('pb.hud.station', { n: f.seg + 1, m: CFG.segCount }), 90, 24, { size: 16 }); txt('🔔'.repeat(c.bell), 90, 58, { size: 13, color: '#ffe9b0' });
      // 오른쪽 위: 시간·등수
      const t = Math.max(0, race.t - CFG.startCountdown); txt(t.toFixed(1) + '초', W - 90, 24, { size: 16 });
      const order = race.racers.slice().sort((a, b) => (b.finishT != null ? 1e9 - b.finishT : b.pos) - (a.finishT != null ? 1e9 - a.finishT : a.pos)); S.rank = order.indexOf(me) + 1; txt(L('pb.hud.rank', { n: S.rank }), W - 90, 60, { size: 17, color: COLORS[0], strokeColor: '#fff' });
      txt(c.title + ' · ' + L('pb.w.' + c.weather), W / 2, 84, { size: 13, color: '#fff7dc' });
      // 말 기운 막대(왼쪽 위 아래)
      ctx.fillStyle = 'rgba(30,18,8,.72)'; ctx.fillRect(14, 84, 230, 38); ctx.fillStyle = f.st < CFG.stTired ? '#e0503a' : '#6bc46d'; ctx.fillRect(18, 88, 222 * clamp01(f.st), 30); ctx.strokeStyle = '#f3d27a'; ctx.lineWidth = 2; ctx.strokeRect(18, 88, 222, 30); txt(L('pb.hud.stamina'), 129, 103, { size: 14, stroke: false, color: '#102' });
      // 멈춤선 안내: 가까울수록 고삐 표시
      if (f.phase === 'run' && !fin) { const toSt = R.stationPos(c, f.seg) - f.pos; if (toSt < 230 && toSt > 0 && f.vel > 12) txt('◀ ' + L('pb.n.rein') + ' ' + Math.round(toSt) + 'm', 270, 150, { size: 17, color: toSt < 120 ? '#ffd0c0' : '#ffe9b0', align: 'left' }); }
      // 갈아타기 박자 원
      if (f.phase === 'mount' && f.mount) { const m = f.mount, bs = [CFG.mountBeat1, CFG.mountBeat2], cxr = W / 2, cyr = 290;
        txt(L('pb.n.tap'), cxr, 214, { size: 22 });
        for (let i = 0; i < 2; i++) { const d = bs[i] - m.t, st = m.hits[i]; const ccx = cxr + (i ? 120 : -120); ctx.lineWidth = 6; ctx.strokeStyle = st === 'good' ? '#8be28e' : st ? '#e07a6a' : '#ffe9b0'; ctx.beginPath(); ctx.arc(ccx, cyr, 34, 0, 7); ctx.stroke();
          if (!st && d > -CFG.beatWin) { const rr = 34 + clamp(d, 0, 0.45) * 220; ctx.strokeStyle = 'rgba(255,233,176,.85)'; ctx.beginPath(); ctx.arc(ccx, cyr, rr, 0, 7); ctx.stroke(); } txt(String(i + 1), ccx, cyr, { size: 18 }); } }
      if (race.tick < race.goTick) { const n = Math.ceil((race.goTick - race.tick) / CFG.tickHz); txt(n > 0 && n <= 3 ? String(n) : L('pb.ready'), W / 2, 220, { size: 80 }); }
    }
    function drawNotes(dt) {
      S.notes = S.notes.filter(n => (n.t += dt) < n.dur);
      S.notes.forEach((n, i) => { const a = clamp01(Math.min(1, (n.dur - n.t) / 0.3)); txt(n.text, W / 2, 132 + (i % 3) * 46, { size: 28, a, color: n.color }); });
    }
    function draw(dt) {
      ctx.save(); if (S.shake > 0.5) { ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6); S.shake *= 0.86; }   // 화면 흔들림은 그림만 — 계산에는 안 씀
      const cx = camPos() * PX; drawSky(cx, cx); drawGround(cx);
      race.racers.slice().sort((a, b) => a.lane - b.lane || a.idx - b.idx).forEach(f => drawRider(f, cx)); drawFx(cx); drawTags(cx); drawWeather(); drawHud(); drawNotes(dt);
      ctx.restore();
    }
    function frame(ts) {
      if (done) return; raf = requestAnimationFrame(frame);
      const dtms = Math.min(100, last ? ts - last : 16); last = ts;
      if (S.phase === 'race' && !race.over && !S.paused) { S.acc += dtms * S.speed; let n = 0; while (S.acc >= DT && n < 40 && !race.over) { S.acc -= DT; stepOnce(); n++; } if (n >= 40) S.acc = 0; missNotes(); for (const e of S.fx) e.t += dtms / 1000; S.fx = S.fx.filter(e => e.t < 1.2); }
      else if (S.phase === 'race' && race.over) { /* 끝: 마무리 연출 */ for (const e of S.fx) e.t += dtms / 1000; }
      draw(dtms / 1000);
      if (race.over && S.phase === 'race') { if (race.timeUp && !S.timeNote) { S.timeNote = 1; note('pb.n.timeup', 2, '#ffd08a'); } if (performance.now() - S.endAt > 1800 / Math.max(1, S.speed)) conclude(); }
    }
    function conclude() {
      if (S.phase === 'done') return; S.phase = 'done';
      const res = R.results(race), mine = res.find(x => x.idx === 0), sc = R.score(res, 0);
      S.result = { res, rank: mine.rank, time: mine.time, dnf: mine.dnf, score: sc, course, bell, count, level: lvl, digest: R.digest(race), win: mine.rank === 1 };
      s.vsResult = { me: sc, opp: 1 - sc, win: mine.rank === 1, kind: 'pabal' };
      setTimeout(() => finish(sc), 0);
    }
    // 시험용 손잡이
    window.__pabal1211 = { S, live: true, R, race, dbg: {
      speed(v) { S.speed = v; }, endHelp, state() { const f = me; return { phase: S.phase, tick: race.tick, t: race.t, over: race.over, me: { pos: f.pos, vel: f.vel, st: f.st, lane: f.lane, seg: f.seg, phase: f.phase, falls: f.falls, finishT: f.finishT }, racers: race.racers.map(r => ({ idx: r.idx, pos: r.pos, phase: r.phase, seg: r.seg, finishT: r.finishT, lane: r.lane })), notes: S.notes.map(n => n.key), rank: S.rank }; },
      whipDown, whipUp, reinDown, reinUp, lane, beat() { IN.beat = true; }, setAuto(v) { S.auto = !!v; }, mine: me
    } };
    if (S.auto === false) { /* 사람 조작 */ }
    raf = requestAnimationFrame(frame);
  });
}

/* ---------- 혼자 하기: 상대·방울·인원 고르기 → 경기 → 냥 → 한 번 더 ---------- */
const dayKey = () => { try { return [G.y, G.m, G.d].join('-'); } catch (e) { return ''; } };
function aiToday() { try { const v = JSON.parse(localStorage.getItem(DAY_KEY) || 'null'); if (G && G.p) { const q = G.p.pabalAi; if (q && q.day === dayKey()) return q.n | 0; if (q) return 0; } if (v && v.day === dayKey()) return v.n | 0; } catch (e) {} return 0; }
function aiBump() { try { const d = dayKey(), n = aiToday() + 1; if (G && G.p) G.p.pabalAi = { day: d, n }; localStorage.setItem(DAY_KEY, JSON.stringify({ day: d, n })); } catch (e) {} }
function bestOf(key) { try { const m = JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); return m[key]; } catch (e) { return null; } }
function bestSet(key, t) { try { const m = JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); if (m[key] == null || t < m[key]) { m[key] = t; localStorage.setItem(BEST_KEY, JSON.stringify(m)); return true; } } catch (e) {} return false; }
const BTN_CSS = 'display:block;margin:5px 0;padding:10px 14px;font-size:16px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer;width:100%;text-align:left';
async function start(o) {
  o = o || {}; const M = MG(); if (!M) return null;
  const s = M.session({ title: L('pb.title') }); if (!s) return null;
  let level = o.level != null ? o.level : 1, bell = o.bell || 1, count = o.count === 4 ? 4 : 2, again = true, last = null;
  try {
    while (again && !s.aborted()) {
      again = false;
      let go = o.level != null && o.quick;
      if (!go) go = await new Promise(res => {
        s.clear(); const b = s.body; b.appendChild(el('div', 'font-size:15px;line-height:1.6;margin:6px 0 8px', L('pb.menu.desc')));
        const group = (title, items, get, set, cls) => { b.appendChild(el('div', 'font-weight:bold;margin:8px 0 2px', L(title))); const btns = items.map(it => { const x = el('button', BTN_CSS, it.text); x.type = 'button'; x.dataset[cls] = it.v; x.addEventListener('click', () => { set(it.v); paint(); }); b.appendChild(x); return { x, v: it.v }; });
          const paint = () => btns.forEach(q => { q.x.style.background = q.v === get() ? '#e8c98a' : '#fbf4e2'; q.x.style.borderColor = q.v === get() ? '#7a2a1a' : '#a07850'; }); paint(); };
        group('pb.menu.pick', [0, 1, 2].map(i => ({ v: i, text: L('pb.lv.' + i) + ' · ' + L('pb.npc.' + i) })), () => level, v => { level = v; }, 'level');
        group('pb.menu.bell', [1, 2, 3].map(i => ({ v: i, text: L('pb.bell.' + i) })), () => bell, v => { bell = v; }, 'bell');
        group('pb.menu.count', [2, 4].map(i => ({ v: i, text: L('pb.count.' + i) })), () => count, v => { count = v; }, 'count');
        const rowb = el('div', 'display:flex;justify-content:space-between;margin-top:14px');
        const c = el('button', 'padding:10px 22px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer', L('pb.close'));
        const st2 = el('button', 'padding:10px 30px;font-size:17px;font-family:inherit;border-radius:10px;border:none;background:#7a2a1a;color:#fff;cursor:pointer;font-weight:bold', L('pb.start'));
        c.type = st2.type = 'button'; c.className = 'pb-menu-close'; st2.className = 'pb-menu-start'; rowb.appendChild(c); rowb.appendChild(st2); b.appendChild(rowb);
        c.addEventListener('click', () => res(false)); st2.addEventListener('click', () => res(true)); s.onAbort(() => res(false));
      });
      if (!go || s.aborted()) break;
      const played = aiToday();
      last = await play(s, Object.assign({}, o, { level, bell, count }));
      if (last == null || s.aborted()) break;
      const P = window.__pabal1211, r = P && P.S.result; if (!r) break;
      const win = !!r.win, rw = R.reward(level, win, played);
      if (rw.counted) { aiBump(); try { if (G && G.p) G.p.money = (G.p.money || 0) + rw.nyang; } catch (e) {} }
      const bkey = [r.course.from || 'tmp', r.course.to || '', r.course.bell, r.course.weather].join('|'), prev = bestOf(bkey); let nb = false; if (!r.dnf) nb = bestSet(bkey, r.time);
      again = await new Promise(res => {
        s.clear(); const b = s.body;
        b.appendChild(el('div', 'font-size:26px;font-weight:bold;margin:12px 0;text-align:center', win ? L('pb.win') : L('pb.lose', { n: r.rank })));
        const tb = el('div', 'max-width:560px;margin:6px auto'); tb.className = 'pb-res-table';
        r.res.forEach(x => { const rowx = el('div', 'display:flex;justify-content:space-between;align-items:center;padding:7px 12px;margin:3px 0;border-radius:8px;background:' + (x.idx === 0 ? '#e8c98a' : '#fbf4e2') + ';font-size:16px;color:#2b1d10');
          const nm = el('span', 'display:flex;align-items:center;gap:8px'); const dot = el('span', 'display:inline-block;width:14px;height:14px;border-radius:50%;background:' + COLORS[x.idx] + ';border:2px solid #fff;box-shadow:0 0 0 1px #6a5030'); nm.appendChild(el('b', '', L('pb.place', { n: x.rank }))); nm.appendChild(dot); nm.appendChild(el('span', '', x.name)); rowx.appendChild(nm);
          rowx.appendChild(el('span', '', x.dnf ? L('pb.result.dnf') : x.time.toFixed(1) + ' ' + '초')); tb.appendChild(rowx); });
        b.appendChild(tb);
        b.appendChild(el('div', 'text-align:center;font-size:14px;opacity:.85;margin-top:6px', r.course.title + ' · 🔔' + r.course.bell + ' · ' + L('pb.w.' + r.course.weather)));
        const me2 = r.res.find(x => x.idx === 0); b.appendChild(el('div', 'text-align:center;font-size:14px;opacity:.85', L('pb.result.stops', { a: me2.cleanStops, b: me2.stops })));
        if (!r.dnf) b.appendChild(el('div', 'text-align:center;font-size:14px;margin-top:4px', nb ? L('pb.result.newbest') + ' ' + r.time.toFixed(1) + '초' : (prev != null ? L('pb.result.best', { t: prev.toFixed(1) }) : '')));
        b.appendChild(el('div', 'text-align:center;margin:12px 0;font-weight:bold;color:#7a2a1a', rw.counted ? L('pb.result.reward', { n: rw.nyang }) : L('pb.result.limit')));
        const rowb = el('div', 'display:flex;justify-content:space-between;margin-top:16px');
        const c = el('button', 'padding:10px 22px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer', L('pb.close'));
        const nx = el('button', 'padding:10px 30px;font-size:17px;font-family:inherit;border-radius:10px;border:none;background:#7a2a1a;color:#fff;cursor:pointer;font-weight:bold', L('pb.again'));
        c.type = nx.type = 'button'; c.className = 'pb-res-close'; nx.className = 'pb-res-again'; rowb.appendChild(c); rowb.appendChild(nx); b.appendChild(rowb);
        c.addEventListener('click', () => res(false)); nx.addEventListener('click', () => res(true)); s.onAbort(() => res(false));
        window.__pabalReward1211 = { level, win, nyang: rw.nyang, counted: rw.counted, played, rank: r.rank };
      });
    }
  } finally { try { s.close(); } catch (e) {} }
  return last;
}

// 놀이판(mg_playground_1208.html)에 단추를 스스로 붙임 — 다른 언어 사본도 같은 줄
function addPlaygroundButton() {
  try { const p = document.getElementById('mgpg'); if (!p || p.querySelector('[data-g="pabal1211"]')) return;
    const b = document.createElement('button'); b.dataset.g = 'pabal1211'; b.textContent = '🐎 파발대회'; b.addEventListener('click', async () => { const m = document.getElementById('mgpg-msg'); if (m) m.textContent = '파발대회 시작 …'; try { const r = await api.start(); if (m) m.textContent = '파발대회 → ' + (r == null ? '건너뜀' : '점수 ' + Math.round(r * 100)); } catch (e) { if (m) m.textContent = '오류: ' + e; console.error(e); } });
    const anchor = p.querySelector('[data-g="gakjeo1211"]') || p.querySelector('[data-g="ssireum"]'); if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling); else p.appendChild(b); } catch (e) {}
}
const api = { play, start, Rules: R, TXT, L, OPP, pickCourse, version: '1211a' };
window.Pabal1211 = api;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addPlaygroundButton); else setTimeout(addPlaygroundButton, 0);
window.addEventListener('load', () => setTimeout(addPlaygroundButton, 200));
})();
