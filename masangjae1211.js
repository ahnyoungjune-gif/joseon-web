/* ==== masangjae1211.js — 마상재(馬上才) 미니게임 (안드로이드판 2D 옆모습) — 12/11 설계3 코딩 ====
   설계서: D:\조선입지전_새프로젝트\설계3\미니게임3종_1211\설계서.md 1장 · 지시서: 설계3\마상재_1211\지시서.md
   - 규칙·판정·AI·냥 보상은 전부 masangjae_rules1211.js(순수 함수, 서버와 같은 파일)가 한다. 이 파일은 화면·입력·그림만. masangjae_rules1211.js 를 먼저 불러야 한다.
   - 둘레 100m 둥근 운동장을 구보로 3바퀴(12구간) 돌며 정해진 동작 8개를 해낸다. 들어가기(말뚝에서 누르기) → 버티기(누른 채 균형 막대 가운데) → 나오기(북 장단 원이 맞을 때 떼기).
     방해(비·먼지·수풀·웅덩이·돌부리·옆바람·함성·새 떼) 중 한 판에 3~5개, 시드로 정해져 두 사람에게 똑같이 나온다. 컴퓨터 상대와 같은 마장에서 동시에 연기(상대는 반투명).
   - 화면(master 반려 반영): 처음부터 석전처럼 전용 전체 화면(position:fixed). 나가기 = 왼쪽 위(누르면 정중앙 확인 상자: 왼쪽 계속 · 오른쪽 나가기). 메뉴·도움말·준비·결과도 같은 전체 화면 안에서.
   - 조작(설계서 1-7): 터치 = 동작 때 화면 누르기(말뚝 때)·누른 채 좌우로 살짝 = 균형·뗄 때 떼기·동작 아닐 때 위아래로 밀기 = 줄 옮기기 · 단추: 고삐 · 줄(안·바깥) · 꽉 잡기 · 쏘기/뿌리기.
                PC = Space/마우스 왼쪽 누르기 · A·D/마우스 좌우 균형 · 마우스 오른쪽·F 톡 · W·S 줄 · Shift 꽉 잡기 · E 고삐.  쉬운 조작(균형 자동)은 시작 화면에서 켠다.
   - 선수·말 그림: 기존 격구 기수 시트(gk_rider)로 임시 표시(말 위에서 서고·눕고·매달리는 자세 시트는 없음 → 기울임·자세 이름표로 대신, 그림의뢰_마상재.md). 내 선수=파랑 · 상대=빨강(깃발·발밑 고리·이름표).
   - 장면 연결: mgscene1208.js SCENES.masangjae → Masangjae1211.play(s, o). 돌려주는 값 = 0~1 점수, s.vsResult = { me, opp, win, kind:'masangjae' }. 건너뛰기 = null.
   - 소리 없음(게임 음량 0 규칙). 글: 한국어(키 mj.*), 번역할 문장 = 번역목록.md. */
(function () {
'use strict';
if (window.Masangjae1211) return;
const R = window.MasangjaeRules1211;
if (!R) { try { console.warn('masangjae_rules1211.js 가 먼저 필요합니다'); } catch (e) {} return; }
const MG = () => window.Minigame1207;
const CFG = R.CFG, W = 1280, H = 720, DT = 1000 / CFG.tickHz, PX = 9, RX = 330, SEG = CFG.segTicks;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), clamp01 = v => clamp(v, 0, 1);
const HELP_KEY = 'masangjae1211_help', DAY_KEY = 'masangjae1211_ai', EASY_KEY = 'masangjae1211_easy';
const BLUE = '#2f6fe0', RED = '#d63b32';

/* ---------- 글 (번역할 문장 = 번역목록.md 와 같은 키) ---------- */
const TXT = {
  'mj.title': '마상재', 'mj.close': '닫기', 'mj.start': '시작', 'mj.again': '한 번 더', 'mj.ok': '확인',
  'mj.menu.desc': '둘레 100미터 둥근 운동장을 말로 세 바퀴 돌며 정해진 동작 여덟 가지를 해내는 재주 겨루기입니다. 해낼수록 점수가 높고, 비·먼지·수풀 같은 방해 때문에 못 하면 깎입니다. 상대와 같은 마장에서 동시에 연기합니다.',
  'mj.menu.pick': '상대를 고르세요', 'mj.lv.0': '하수', 'mj.lv.1': '중수', 'mj.lv.2': '고수', 'mj.npc.0': '춘삼', 'mj.npc.1': '박첨지', 'mj.npc.2': '이몽룡',
  'mj.menu.easy': '쉬운 조작 (균형을 자동으로 맞춤 — 들어가기·나오기 박자만)', 'mj.me': '나', 'mj.opp': '상대',
  'mj.weather.clear': '맑음', 'mj.weather.rain': '비', 'mj.weather.wind': '바람', 'mj.lap': '{n}바퀴',
  'mj.act.stand': '주마입마상', 'mj.act.rightHang': '우초마', 'mj.act.leftHang': '좌초마', 'mj.act.handstand': '마상도립', 'mj.act.lieSide': '횡와양사', 'mj.act.rightHide': '우등리장신', 'mj.act.leftHide': '좌등리장신', 'mj.act.lieBack': '종와침마미',
  'mj.pose.stand': '말 위에 일어서서 총을 쏜다', 'mj.pose.rightHang': '오른쪽으로 몸을 넘겨 매달린다', 'mj.pose.leftHang': '왼쪽으로 몸을 넘겨 매달린다', 'mj.pose.handstand': '물구나무서서 달린다', 'mj.pose.lieSide': '가로 누워 죽은 체한다',
  'mj.pose.rightHide': '오른쪽에 엎드려 숨고 모래를 뿌린다', 'mj.pose.leftHide': '왼쪽에 엎드려 숨는다', 'mj.pose.lieBack': '뒤로 누워 말꼬리를 벤다', 'mj.pose.none': '바로 앉아 달린다',
  'mj.haz.rain': '비', 'mj.haz.dust': '먼지', 'mj.haz.brush': '수풀', 'mj.haz.puddle': '웅덩이', 'mj.haz.rock': '돌부리', 'mj.haz.wind': '옆바람', 'mj.haz.crowd': '함성', 'mj.haz.birds': '새 떼',
  'mj.warn.brush': '수풀! 바깥 줄로 옮기세요', 'mj.warn.dust': '먼지! 북소리로 박자를 맞추세요', 'mj.warn.puddle': '웅덩이! 줄을 옮기거나 반대로 버티세요', 'mj.warn.rock': '돌부리! 꽉 잡기', 'mj.warn.crowd': '함성! 안쪽 줄이나 고삐 달래기', 'mj.warn.birds': '새 떼! 고삐 달래기', 'mj.warn.wind': '옆바람! 반대로 버티세요',
  'mj.b.calm': '고삐', 'mj.b.inner': '안쪽 줄', 'mj.b.outer': '바깥 줄', 'mj.b.grip': '꽉 잡기', 'mj.b.extra': '톡', 'mj.b.hold': '누르기',
  'mj.ready': '준비', 'mj.go': '출발!', 'mj.prep.skip': '바로 시작', 'mj.prep.title': '출발 준비', 'mj.prep.list': '정해진 동작 (순서는 바뀌지 않습니다)',
  'mj.n.enterPrompt': '바로!', 'mj.n.enterLate': '늦음', 'mj.n.done': '해냈다!', 'mj.n.fail': '못 했다', 'mj.n.fall': '낙마!', 'mj.n.exit': '나오기 좋다!', 'mj.n.shoot': '탕!', 'mj.n.sand': '모래!', 'mj.n.over': '말뚝을 넘겼다', 'mj.n.brush': '수풀에 쓸렸다', 'mj.n.remount': '다시 올랐다', 'mj.n.startle': '말이 놀랐다', 'mj.n.dodge': '방해를 피했다',
  'mj.n.hold': '버텨라', 'mj.n.release': '떼기!', 'mj.n.press': '누르기!', 'mj.n.complete': '완주!', 'mj.n.end': '연기 끝',
  'mj.help.1': '말뚝(구간 표시)이 말 옆을 지날 때 화면을 누르세요(PC: Space·마우스 왼쪽). 0.6초 안이면 「바로」, 1.2초 안이면 「늦음」입니다',
  'mj.help.2': '누른 채 손가락을 좌우로 살짝 움직여 균형 막대를 가운데에 두세요(PC: A·D). 최소 2초는 버텨야 해냅니다. 막대가 끝까지 가면 낙마입니다',
  'mj.help.3': '북 장단 원이 가운데 고리와 맞을 때 떼면 나오기 +20점. 못 떼고 말뚝을 넘으면 다음 동작 들어가기가 늦어집니다',
  'mj.help.4': '두 번째 손가락 톡(오른쪽 아래 「톡」·PC 마우스 오른쪽·F): ① 일어서서 총 쏘기, ⑥ 모래 뿌리기. 동작 아닐 때 위아래로 밀기(W·S)로 안쪽·바깥 줄 옮기기',
  'mj.help.5': '방해는 나오기 2초 전에 화면 가장자리에 경고가 뜹니다. 수풀은 바깥 줄로, 돌부리는 꽉 잡기, 함성·새 떼는 고삐 달래기로 피하세요. 같은 판이면 둘에게 똑같은 방해가 나옵니다',
  'mj.hud.score': '점수', 'mj.hud.next': '다음', 'mj.hud.now': '지금', 'mj.hud.stars': '난이도',
  'mj.result.win': '승리', 'mj.result.lose': '패배', 'mj.result.draw': '무승부', 'mj.result.score': '연기 점수', 'mj.result.reward': '냥 +{n}', 'mj.result.limit': '오늘 냥 보상은 5판까지입니다',
  'mj.result.done': '해냄', 'mj.result.failed': '못 함', 'mj.result.fell': '낙마', 'mj.result.complete': '완주 +300', 'mj.result.dodged': '피한 방해 {n}', 'mj.result.col': '동작',
  'mj.ui.quit': '나가기', 'mj.ui.quitQ': '연기에서 나갈까요?', 'mj.ui.quitD': '지금 나가면 이 연기는 없던 일이 되고 냥도 없습니다.', 'mj.ui.stay': '계속하기', 'mj.ui.quitOk': '나가기'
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
const OPP = [{ name: 'mj.npc.0' }, { name: 'mj.npc.1' }, { name: 'mj.npc.2' }];
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const BTN = 'min-height:44px;padding:6px 14px;font-size:15px;line-height:1.15;font-weight:bold;font-family:inherit;border-radius:10px;border:2px solid #f3d27a;background:rgba(40,22,10,.88);color:#ffe9b0;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 2px 6px rgba(0,0,0,.45)';
const BTN_L = 'padding:10px 22px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer', BTN_R = 'padding:10px 30px;font-size:17px;font-family:inherit;border-radius:10px;border:none;background:#7a2a1a;color:#fff;cursor:pointer;font-weight:bold';
const SCR_CSS = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99990;background:#120c08;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit';

function hideSession(s) { try { if (s && s.box && s.box.parentNode) s.box.parentNode.style.display = 'none'; } catch (e) {} }   // 작은 상자 창은 숨기고 전용 전체 화면만 보인다

/* ---------- 한 번의 연기 ---------- */
function play(s, o) {
  o = o || {};
  return new Promise(resolve => {
    if (!s || !s.body) { resolve(undefined); return; }
    hideSession(s);   // 대회 판(o.restoreSession)은 끝날 때 다시 보이게 한다
    let done = false;
    const lvl = clamp(o.level != null ? o.level | 0 : (o.grade != null ? (o.grade <= 0 ? 0 : o.grade <= 2 ? 1 : 2) : 1), 0, 2);
    const SEED = o.seed != null ? (+o.seed >>> 0) : ((Date.now() ^ ((performance.now() * 1000) | 0)) >>> 0);
    let easy = o.easy; if (easy == null) { try { easy = localStorage.getItem(EASY_KEY) === '1'; } catch (e) { easy = false; } }
    const names = [o.meName || L('mj.me'), o.oppName || L(OPP[lvl].name)];
    const rd = R.newRound({ seed: SEED, weather: o.weather || null, riders: names.map(n => ({ name: n })) });
    const me = rd.riders[0], op = rd.riders[1];
    const S = { seed: SEED, level: lvl, rd, phase: 'help', phT: 0, notes: [], fx: [], speed: 1, acc: 0, paused: false, easy: !!easy, auto: !!(o.auto || window.__masangjaeAuto1211),
      inputs: { hold: false, bal: 0, extra: false, lanes: [], grip: false, calm: false }, sent: [], result: null, ticks: 0, evIdx: 0, prepLeft: o.prepSec != null ? o.prepSec : 10, again: false, shake: 0 };
    ['gk_rider', 'gk_bg', 'hn_bush', 'st_crowd_0'].forEach(n => loadImg(n));

    // 전용 전체 화면(석전 skirmish1212.js 와 같은 방식 — position:fixed 전체 덮개)
    const scr = el('div', SCR_CSS); scr.className = 'masangjae1211-screen'; scr.setAttribute('role', 'application');
    const wrap = el('div', `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100vw, calc(100vh * ${W} / ${H}));aspect-ratio:${W}/${H};background:#1b140c;overflow:hidden;touch-action:none`);
    wrap.className = 'mg1208-stage masangjae1211-stage';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;height:100%;display:block'; wrap.appendChild(cv); scr.appendChild(wrap); document.body.appendChild(scr);
    const ctx = cv.getContext('2d'), font = FONT();
    const mkB = (key, css, act) => { const b = el('button', BTN + ';position:absolute;' + css, L(key)); b.type = 'button'; b.dataset.act = act; scr.appendChild(b); return b; };
    const bCalm = mkB('mj.b.calm', 'left:10px;bottom:10px;width:min(22vw,150px);min-height:min(11vh,62px);font-size:clamp(15px,2.6vh,22px)', 'calm');
    const bOut = mkB('mj.b.outer', 'left:10px;bottom:calc(min(11vh,62px) + 20px);width:min(22vw,150px);min-height:min(9vh,52px)', 'outer');
    const bIn = mkB('mj.b.inner', 'left:10px;bottom:calc(min(11vh,62px) + min(9vh,52px) + 30px);width:min(22vw,150px);min-height:min(9vh,52px)', 'inner');
    const bGrip = mkB('mj.b.grip', 'right:10px;bottom:10px;width:min(22vw,150px);min-height:min(11vh,62px);font-size:clamp(15px,2.6vh,22px)', 'grip');
    const bExtra = mkB('mj.b.extra', 'right:10px;bottom:calc(min(11vh,62px) + 20px);width:min(22vw,150px);min-height:min(14vh,80px);font-size:clamp(18px,3.2vh,26px);background:rgba(122,42,26,.95)', 'extra');
    const quitB = mkB('mj.ui.quit', 'left:10px;top:6px;min-height:34px;padding:4px 14px', 'quit');
    let ask = null;
    const closeAsk = () => { if (ask) { ask.remove(); ask = null; } S.paused = false; };
    quitB.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (ask || S.phase === 'result') return; S.paused = true;
      ask = el('div', 'position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:5'); ask.className = 'masangjae1211-ask';
      const box = el('div', 'background:rgba(30,18,8,.96);border:2px solid #f3d27a;border-radius:12px;padding:18px 22px;max-width:min(520px,86vw);text-align:center;color:#ffe9b0');
      box.appendChild(el('div', 'font-size:20px;font-weight:bold;margin-bottom:6px', L('mj.ui.quitQ'))); box.appendChild(el('div', 'font-size:15px;opacity:.9;margin-bottom:14px', L('mj.ui.quitD')));
      const rw = el('div', 'display:flex;gap:14px;justify-content:space-between'); const no = el('button', BTN + ';min-width:120px', L('mj.ui.stay')), yes = el('button', BTN + ';min-width:120px;background:#7a2a1a', L('mj.ui.quitOk'));
      no.type = yes.type = 'button'; no.dataset.act = 'stay'; yes.dataset.act = 'quitOk'; rw.appendChild(no); rw.appendChild(yes); box.appendChild(rw); ask.appendChild(box); scr.appendChild(ask);
      no.addEventListener('click', closeAsk); yes.addEventListener('click', () => { closeAsk(); finish(null); }); });
    // 도움말(처음 한 번): 닫기 = 왼쪽, 시작 = 오른쪽
    const help = el('div', 'position:absolute;inset:0;display:none;flex-direction:column;justify-content:center;align-items:center;gap:8px;padding:24px 8%;background:rgba(20,12,6,.9);color:#ffe9b0;text-align:center;font-size:clamp(13px,2.1vw,19px);line-height:1.5;z-index:3');
    [1, 2, 3, 4, 5].forEach(i => help.appendChild(el('div', '', L('mj.help.' + i))));
    const hb = el('div', 'display:flex;justify-content:space-between;width:100%;margin-top:14px');
    const hbClose = el('button', BTN_L, L('mj.close')), hbStart = el('button', BTN_R, L('mj.start'));
    hbClose.type = hbStart.type = 'button'; hbClose.className = 'mj-help-close'; hbStart.className = 'mj-help-start'; hb.appendChild(hbClose); hb.appendChild(hbStart); help.appendChild(hb); wrap.appendChild(help);
    // 출발 준비(10초): 동작 목록 · 날씨 · 바로 시작(오른쪽)
    const prep = el('div', 'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;padding:56px 6% 14px;background:rgba(20,12,6,.55);color:#ffe9b0;text-align:center;z-index:2'); prep.className = 'mj-prep';
    const prepTitle = el('div', 'font-size:clamp(20px,3.4vw,30px);font-weight:bold;margin:4px 0', ''); prep.appendChild(prepTitle);
    const prepList = el('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px 14px;font-size:clamp(12px,1.9vw,17px);margin:6px 0;text-align:left'); prep.appendChild(prepList);
    const prepBar = el('div', 'display:flex;justify-content:flex-end;width:100%;margin-top:auto;padding-right:min(24vw,170px)'); const prepGo = el('button', BTN_R, L('mj.prep.skip')); prepGo.type = 'button'; prepGo.className = 'mj-prep-go'; prepBar.appendChild(prepGo); prep.appendChild(prepBar); wrap.appendChild(prep);
    let helpOn = true; try { helpOn = localStorage.getItem(HELP_KEY) !== '1'; } catch (e) {}
    if (o.help === false) helpOn = false;

    // 입력
    const IN = S.inputs;
    const poleOf = (sg) => sg * SEG + (rd.riders[0].pole[sg] || 0);
    const inEntryWindow = () => { const t = rd.t, sg = Math.floor(t / SEG), cand = [sg, sg + 1]; for (const g of cand) { if (R.ACT_BY_SEG[g] == null) continue; const p = g * SEG + (me.pole[g] || 0); if (t >= p - 12 && t < p + CFG.enterLate + 4) return true; } return false; };
    const holdOn = () => { if (S.phase !== 'ride') return; IN.hold = true; }, holdOff = () => { IN.hold = false; };
    const doLane = d => { if (S.phase === 'ride') IN.lanes.push(d); };
    const bindBtn = (b, down, up) => { b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (er) {} down(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, () => { if (up) up(); })); b.addEventListener('contextmenu', e => e.preventDefault()); };
    bindBtn(bCalm, () => { IN.calm = true; }, () => { IN.calm = false; }); bindBtn(bGrip, () => { IN.grip = true; }, () => { IN.grip = false; });
    bindBtn(bExtra, () => { IN.extra = true; setTimeout(() => { IN.extra = false; }, 120); }); bindBtn(bOut, () => doLane(1)); bindBtn(bIn, () => doLane(-1));
    const pos2 = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    let primary = null, second = null;
    const onDown = e => { if (S.phase !== 'ride') return; e.preventDefault();
      const p = pos2(e);
      if (e.pointerType === 'mouse') { if (e.button === 2) { IN.extra = true; setTimeout(() => { IN.extra = false; }, 120); return; } if (e.button !== 0) return; }
      if (primary != null && primary.id !== e.pointerId) { IN.extra = true; setTimeout(() => { IN.extra = false; }, 120); second = e.pointerId; return; }   // 두 번째 손가락 톡
      primary = { id: e.pointerId, x0: p.x, y0: p.y, mouse: e.pointerType === 'mouse', gest: false, t0: performance.now(), asHold: false };
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      if (inEntryWindow() || me.holding || primary.mouse) { primary.asHold = true; holdOn(); } };
    const onMove = e => { if (!primary || primary.id !== e.pointerId) return; const p = pos2(e), dx = p.x - primary.x0, dy = p.y - primary.y0;
      if (primary.asHold) { IN.bal = clamp(dx / 90, -1, 1); return; }
      if (!primary.gest && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.5) { primary.gest = true; doLane(dy < 0 ? -1 : 1); } };
    const onUp = e => { if (primary && primary.id === e.pointerId) { if (primary.asHold) holdOff(); IN.bal = 0; primary = null; } if (second === e.pointerId) second = null; };
    const keys = new Set();
    const onKey = e => { const k = (e.key || '').toLowerCase();
      if (e.type === 'keyup') { keys.delete(k); if (k === ' ' || k === 'spacebar') holdOff(); if (k === 'shift') IN.grip = false; if (k === 'e') IN.calm = false; return; }
      if (S.phase === 'help' && (k === ' ' || k === 'enter')) { endHelp(); e.preventDefault(); e.stopPropagation(); return; }
      if (S.phase === 'prep' && (k === ' ' || k === 'enter')) { startRide(); e.preventDefault(); e.stopPropagation(); return; }
      if (e.repeat) { if ([' ', 'a', 'd', 'arrowleft', 'arrowright', 'w', 's'].indexOf(k) >= 0) { e.preventDefault(); e.stopPropagation(); } return; }
      keys.add(k);
      if (k === ' ' || k === 'spacebar') { holdOn(); e.preventDefault(); e.stopPropagation(); }
      else if (k === 'w' || k === 'arrowup') { doLane(-1); e.preventDefault(); e.stopPropagation(); } else if (k === 's' || k === 'arrowdown') { doLane(1); e.preventDefault(); e.stopPropagation(); }
      else if (k === 'f') { IN.extra = true; setTimeout(() => { IN.extra = false; }, 120); e.preventDefault(); e.stopPropagation(); }
      else if (k === 'shift') { IN.grip = true; e.stopPropagation(); } else if (k === 'e') { IN.calm = true; e.stopPropagation(); }
      else if (k === 'a' || k === 'd' || k === 'arrowleft' || k === 'arrowright') { e.preventDefault(); e.stopPropagation(); } };
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('keydown', onKey, true); document.addEventListener('keyup', onKey, true);
    const keyBal = () => (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    const offAbort = s.onAbort(() => finish(null));
    let raf = 0;
    function cleanup() { if (o.restoreSession) { try { if (s && s.box && s.box.parentNode) s.box.parentNode.style.display = ''; } catch (e) {} } cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onKey, true); try { scr.remove(); } catch (e) {} try { offAbort(); } catch (e) {} if (window.__masangjae1211 && window.__masangjae1211.S === S) window.__masangjae1211.live = false; }
    function finish(v) { if (done) return; done = true; cleanup(); resolve(v); }
    hbClose.addEventListener('click', () => finish(null)); hbStart.addEventListener('click', () => endHelp()); prepGo.addEventListener('click', () => startRide());
    function endHelp() { if (S.phase !== 'help') return; try { localStorage.setItem(HELP_KEY, '1'); } catch (e) {} help.style.display = 'none'; beginPrep(); }
    function beginPrep() {
      S.phase = 'prep'; S.phT = 0; prep.style.display = 'flex'; prepList.innerHTML = '';
      R.ACTIONS.forEach((a, i) => prepList.appendChild(el('div', '', a.n + ' ' + L('mj.act.' + a.id) + '  ' + '★'.repeat(a.stars) + '  ' + a.base)));
      prepTitle.textContent = L('mj.prep.title') + ' · ' + L('mj.weather.' + rd.weather);
      if (!(S.prepLeft > 0)) startRide();
    }
    function startRide() { if (S.phase !== 'prep') return; prep.style.display = 'none'; S.phase = 'ride'; S.phT = 0; note('mj.go', 1.0, '#ffe9b0'); }
    if (helpOn) { S.phase = 'help'; help.style.display = 'flex'; } else beginPrep();
    function note(key, dur, color, extra) { S.notes.push({ key, text: L(key) + (extra || ''), t: 0, dur: dur || 1.2, color: color || '#ffe9b0' }); }
    function floatTxt(text, side, color, dy) { S.fx.push({ k: 'txt', text, side, t: 0, color: color || '#fff', dy: dy || 0 }); }

    // 한 틱: 내 입력 + 컴퓨터 상대 입력 → 규칙 파일이 판정
    function myInput() {
      const inp = { hold: IN.hold, bal: IN.bal || keyBal(), extra: IN.extra, lane: 0, grip: IN.grip, calm: IN.calm };
      if (IN.lanes.length) inp.lane = IN.lanes.shift();
      if (S.auto) { const a = R.aiInput(rd, 0, 2); return a; }
      if (S.easy && me.cur) inp.bal = clamp(-me.b * 1.6 - R.CFG.wobAmp * Math.cos(2 * Math.PI * rd.t / 11) * 0.25, -1, 1);   // 쉬운 조작: 균형 자동(들어가기·나오기 박자만 사람이)
      return inp;
    }
    function stepOnce() {
      const ia = myInput(), ib = R.aiInput(rd, 1, lvl);
      const v = R.validateInput(rd, 0, ia); if (!v.ok) { /* 무효 입력은 규칙 파일이 걸러 낸다 */ }
      S.sent.push({ t: rd.t, inp: ia });
      const ev = R.step(rd, [ia, ib]); S.ticks++;
      for (const e of ev) onEvent(e);
      if (rd.over && S.phase === 'ride') { S.phase = 'end'; S.phT = 0; note('mj.n.end', 1.6, '#ffe9b0'); }
    }
    function onEvent(e) {
      const side = e.idx === 0 ? 'me' : 'op', mine = e.idx === 0;
      if (e.k === 'enter') { if (mine) { note(e.quality === 'prompt' ? 'mj.n.enterPrompt' : 'mj.n.enterLate', 0.6, e.quality === 'prompt' ? '#a8f0a0' : '#ffd08a'); } }
      else if (e.k === 'fall') { floatTxt(L('mj.n.fall'), side, '#ff8a7a'); if (mine) { note('mj.n.fall', 1.4, '#ff8a7a'); S.shake = 14; } S.fx.push({ k: 'dust', side, t: 0 }); }
      else if (e.k === 'remount') { if (mine) note('mj.n.remount', 1.0, '#cfe6ff'); }
      else if (e.k === 'shoot') { if (e.ok) floatTxt(L('mj.n.shoot'), side, '#ffd27a', -40); }
      else if (e.k === 'sand') { if (e.ok) floatTxt(L('mj.n.sand'), side, '#ffd27a', -40); }
      else if (e.k === 'brushBlock') { floatTxt(L('mj.n.brush'), side, '#ffb0a0'); }
      else if (e.k === 'startle') { floatTxt(L('mj.n.startle'), side, '#ffd08a', -20); }
      else if (e.k === 'overshoot') { if (mine) floatTxt(L('mj.n.over'), side, '#ffd08a'); }
      else if (e.k === 'action') { const rec = rd.riders[e.idx].rec[rd.riders[e.idx].rec.length - 1]; if (rec) floatTxt((rec.score >= 0 ? '+' : '') + rec.score, side, rec.score >= 0 ? '#a8f0a0' : '#ffb0a0', 30); }
    }
    // 이 틱에서 일어난 'action' 사건 → rd.log 에서 뽑아 알림(점수 올림)
    let logIdx = 0;
    function pumpLog() { for (; logIdx < rd.log.length; logIdx++) { const e = rd.log[logIdx]; if (e.k === 'action') { const side = e.idx === 0 ? 'me' : 'op', rec = rd.riders[e.idx].rec.find(r => r.idx === e.act && r.status === e.status); if (e.idx === 0) note(e.status === 'done' ? 'mj.n.done' : e.status === 'fall' ? 'mj.n.fall' : 'mj.n.fail', 0.9, e.status === 'done' ? '#a8f0a0' : '#ffb0a0'); floatTxt((e.score >= 0 ? '+' : '') + e.score, side, e.score >= 0 ? '#a8f0a0' : '#ffb0a0', 30); } } }
    // 알림 보여 줄 때 중복 방지: onEvent 의 'action' 은 쓰지 않는다
    // (rd.log 에서만 처리)

    /* ---------- 그리기 ---------- */
    function txt(t, x, y, o2) { o2 = o2 || {}; ctx.save(); ctx.globalAlpha = o2.a != null ? o2.a : 1; const sz = Math.round((o2.size || 22) * 1.3); ctx.font = (o2.bold === false ? '' : 'bold ') + sz + 'px ' + font; ctx.textAlign = o2.align || 'center'; ctx.textBaseline = 'middle';
      if (o2.stroke !== false) { ctx.lineWidth = Math.max(3, sz / 6); ctx.strokeStyle = o2.strokeColor || 'rgba(30,18,8,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(t, x, y); } ctx.fillStyle = o2.color || '#fff'; ctx.fillText(t, x, y); ctx.restore(); }
    const rr = (x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };
    const segOf = () => Math.floor(rd.t / SEG), ltOf = () => rd.t % SEG;
    const curHaz = type => rd.hazards.some(h => h.type === type && h.seg === segOf()) || (type === 'rain' && rd.weather === 'rain');
    const dustNow = () => curHaz('dust');
    function drawBg() {
      const bg = IMG.gk_bg, off = (rd.t * PX * 0.55) % 2048;
      if (bg) { const k = H / bg.height; const w = bg.width * k; let x = -((off * k) % w); for (; x < W; x += w) ctx.drawImage(bg, x, 0, w, H); }
      else { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9bbcd6'); g.addColorStop(0.5, '#cdb88a'); g.addColorStop(1, '#b08a50'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      ctx.fillStyle = 'rgba(40,24,8,.10)'; ctx.fillRect(0, 0, W, H);
    }
    const POSE = {   // 임시 자세: 기수 시트에 없는 자세는 기울임으로 대신한다(그림의뢰_마상재.md)
      stand: { rot: 0, dy: -22, sy: 1.07 }, rightHang: { rot: 0.3, dy: 4, sy: 1 }, leftHang: { rot: -0.3, dy: 4, sy: 1 }, handstand: { rot: 0, dy: -16, sy: 1.1, wob: 0.05 }, lieSide: { rot: -0.13, dy: 6, sy: 0.96 },
      rightHide: { rot: 0.42, dy: 8, sy: 0.98 }, leftHide: { rot: -0.42, dy: 8, sy: 0.98 }, lieBack: { rot: -0.22, dy: 6, sy: 0.96 }
    };
    function drawRider(f, isMe) {
      const col = isMe ? BLUE : RED, lane = f.lane, x = isMe ? RX : RX + 320, gy = isMe ? 612 + lane * 46 : 480 + lane * 14, sc = isMe ? 1 : 0.62, alpha = isMe ? 1 : 0.7, im = IMG.gk_rider, sz = 330 * sc;
      const fallen = rd.t < f.fallUntil, act = f.cur ? R.ACTIONS[f.cur.act].id : null, ps = act ? POSE[act] : { rot: 0, dy: 0, sy: 1 };
      const frame = fallen ? 3 : Math.floor(rd.t / 3.4) % 3, bob = fallen ? 0 : Math.sin(rd.t * 1.1) * 3 * sc;
      ctx.save(); ctx.translate(x, gy); ctx.globalAlpha = alpha;
      ctx.fillStyle = col; ctx.globalAlpha = 0.5 * alpha; ctx.beginPath(); ctx.ellipse(0, 4, 130 * sc, 18 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = alpha;   // 발밑 고리(내 색)
      ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 4, 130 * sc, 18 * sc, 0, 0, Math.PI * 2); ctx.stroke();
      if (im) { ctx.save(); const tilt = fallen ? -0.55 : ps.rot + (ps.wob ? Math.sin(rd.t * 0.9) * ps.wob : 0) + (f.cur ? f.b * 0.22 : 0); ctx.translate(0, 40 * sc + (fallen ? 0 : ps.dy * sc)); ctx.rotate(tilt); ctx.scale(1, fallen ? 1 : ps.sy);
        ctx.drawImage(im, frame * 512, 0, 512, 512, -sz / 2, -sz + bob, sz, sz); ctx.restore(); }
      else { ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-60 * sc, -90 * sc, 120 * sc, 60 * sc); }
      // 깃발(내 색) — 처음부터 끝까지 같은 색
      const fx = -88 * sc, fy = -250 * sc + bob; ctx.globalAlpha = alpha; ctx.strokeStyle = '#3b2a18'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, fy + 80 * sc); ctx.lineTo(fx, fy - 10 * sc); ctx.stroke();
      ctx.fillStyle = col; const wv = Math.sin(rd.t * 0.7 + (isMe ? 0 : 2)) * 5; ctx.beginPath(); ctx.moveTo(fx, fy - 10 * sc); ctx.lineTo(fx - 56 * sc, fy + 6 * sc + wv); ctx.lineTo(fx, fy + 26 * sc); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      // 이름표(발밑 색 알약) + 내 선수는 머리 위 ▼
      ctx.save(); ctx.font = 'bold ' + Math.round(22 * (0.85 + 0.15 * sc)) + 'px ' + font; const tw = ctx.measureText(f.name).width + 28, th = 30, ty = gy + 28 * (isMe ? 1.1 : 0.9) + (isMe ? 6 : 4), tx = x;
      ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; rr(tx - tw / 2, ty - th / 2, tw, th, 15); ctx.fill(); ctx.stroke(); S.tagRect = S.tagRect || {}; S.tagRect[isMe ? 'me' : 'op'] = { x: tx - tw / 2, y: ty - th / 2, w: tw, h: th }; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.name, tx, ty + 1);
      ctx.restore();
      return { x, gy, sc };
    }
    function drawPoles() {
      const t = rd.t;
      for (let g = Math.max(0, segOf()); g <= Math.min(CFG.segCount, segOf() + 2); g++) {
        const pt = g * SEG + (g < CFG.segCount ? (me.pole[g] != null ? me.pole[g] : 0) : 0), x = RX + (pt - t) * PX; if (x < -40 || x > W + 40) continue;
        const ai = R.ACT_BY_SEG[g], isEnd = g === CFG.segCount, lap = Math.floor(g / 4);
        ctx.save(); ctx.fillStyle = '#2a1a0c'; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(x, 610, 16, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();   // 말뚝 발밑 그림자(말뚝보다 아래 층)
        ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 610); ctx.lineTo(x, 380); ctx.stroke();
        ctx.fillStyle = ai != null ? '#e0b020' : '#8a7a5a'; ctx.fillRect(x - 3, 380, 40, 22); ctx.fillStyle = '#fff'; if (ai != null) { ctx.font = 'bold 20px ' + font; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(R.ACTIONS[ai].n, x + 6, 391); }
        if (isEnd) txt('결승', x, 360, { size: 18 });
        if (ai != null && Math.abs(pt - t) < 40 && !me.cur) { const near = clamp01(1 - Math.abs(pt - t) / 14); ctx.strokeStyle = `rgba(255,236,160,${near})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, 540, Math.max(2, 50 + (pt - t) * 2), 0, Math.PI * 2); ctx.stroke(); }
      }
    }
    function drawHazards() {
      const t = rd.t;
      if (rd.weather === 'rain') { ctx.strokeStyle = 'rgba(220,235,255,.5)'; ctx.lineWidth = 2; const tt = t * 22; for (let i = 0; i < 90; i++) { const x = (R.mix(i, 3) * W * 1.2 + tt * 6) % (W + 80) - 40, y = (R.mix(i, 7) * H + tt * 20) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22); ctx.stroke(); } ctx.fillStyle = 'rgba(40,60,90,.16)'; ctx.fillRect(0, 0, W, H); }
      for (const h of rd.hazards) {
        if (h.seg < 0) continue;
        const mid = h.seg * SEG + 40, x = RX + (mid - t) * PX; if (x < -260 || x > W + 260) continue;
        if (h.type === 'brush' && IMG.hn_bush) { for (let i = 0; i < 4; i++) { const k = 0.42 + (i % 2) * 0.08; ctx.drawImage(IMG.hn_bush, (i % 2) * 512 + 40, 170, 440, 340, x + (i - 2) * 92 - 100, 590 - 340 * k + (i % 2) * 6, 440 * k, 340 * k); } }   // 기존 그림 hn_bush(덤불 2종)
        else if (h.type === 'brush') { for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#3f7a3a' : '#2f6a30'; ctx.beginPath(); ctx.ellipse(x + (i - 3) * 46, 560 + (i % 2) * 8, 34, 26, 0, 0, Math.PI * 2); ctx.fill(); } }
        else if (h.type === 'puddle') { ctx.fillStyle = 'rgba(90,120,150,.75)'; ctx.beginPath(); ctx.ellipse(x, 640, 90, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke(); }
        else if (h.type === 'rock') { ctx.fillStyle = '#7a756c'; ctx.beginPath(); ctx.moveTo(x - 36, 650); ctx.lineTo(x - 14, 618); ctx.lineTo(x + 22, 622); ctx.lineTo(x + 40, 650); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3b3630'; ctx.lineWidth = 3; ctx.stroke(); }
        else if (h.type === 'crowd' && IMG.st_crowd_0) { const k = 0.3; ctx.save(); ctx.globalAlpha = 0.6; ctx.drawImage(IMG.st_crowd_0, 150, 70, 1000, 230, x - 150, 372 - 230 * k, 1000 * k, 230 * k); ctx.restore(); }   // 울타리 바깥 먼 쪽(UI 영역 위)   // 기존 그림 st_crowd_0(구경꾼 뒷모습)
        else if (h.type === 'crowd') { for (let i = 0; i < 10; i++) { ctx.fillStyle = ['#c0392b', '#2c6fa5', '#d6b04a', '#3d8b5a'][i % 4]; ctx.beginPath(); ctx.arc(x + (i - 5) * 30, 700 + Math.sin(t * 0.5 + i) * 3, 12, 0, Math.PI * 2); ctx.fill(); } }
        else if (h.type === 'birds') { const bx = x + 40 - clamp(t - (h.seg * SEG), -60, 80) * 3; ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const bxx = bx + i * 36, byy = 250 + (i % 3) * 22 + Math.sin(t * 0.8 + i) * 6; ctx.beginPath(); ctx.moveTo(bxx - 12, byy); ctx.lineTo(bxx, byy + 6); ctx.lineTo(bxx + 12, byy); ctx.stroke(); } }
        else if (h.type === 'wind' && t >= h.seg * SEG - 10 && t < (h.seg + 1) * SEG) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const yy = 300 + i * 44, xx = (t * 30 + i * 170) % W; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 70 * -h.side, yy + 6); ctx.stroke(); } }
      }
      if (dustNow()) { const g = ctx.createLinearGradient(0, 330, 0, 720); g.addColorStop(0, 'rgba(190,160,110,.0)'); g.addColorStop(1, 'rgba(190,160,110,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 330, W, 390); }
    }
    function drawWarn() {
      const t = rd.t; let w = null;
      for (const h of rd.hazards) { if (h.seg >= 0 && t >= h.warnAt && t < h.seg * SEG + 6) { w = h; break; } }
      if (!w) return; const pulse = 0.5 + 0.5 * Math.sin(t * 0.7), side = w.side || 1;
      const g = ctx.createLinearGradient(side > 0 ? W : 0, 0, side > 0 ? W - 220 : 220, 0); g.addColorStop(0, `rgba(230,60,40,${0.55 * pulse + 0.2})`); g.addColorStop(1, 'rgba(230,60,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const bx = 640, by = 214; ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = 'rgba(40,12,8,.78)'; ctx.strokeStyle = '#ffb090'; ctx.lineWidth = 3; ctx.font = 'bold 30px ' + font; const tw = ctx.measureText('⚠ ' + L('mj.warn.' + w.type)).width + 40; rr(bx - tw / 2, by - 24, tw, 48, 12); ctx.fill(); ctx.stroke(); ctx.restore();
      txt('⚠ ' + L('mj.warn.' + w.type), bx, by, { size: 22, color: '#ffd0b0' });
    }
    function drawHud() {
      const t = rd.t, sg = segOf(), lt = ltOf(), dim = dustNow() ? 0.35 : 1;
      // 동작 칸(위 가운데): 해냄 = 초록 · 못 함 = 빨강 · 낙마 = 주황 · 지금 = 노랑 테두리
      const cw = 84, x0 = 640 - cw * 4;
      R.ACTIONS.forEach((a, i) => { const rec = me.rec.find(r => r.idx === i), x = x0 + i * cw, cur = me.cur && me.cur.act === i || (!rec && R.ACT_BY_SEG[sg] === i);
        ctx.fillStyle = rec ? (rec.status === 'done' ? '#2f8a46' : rec.status === 'fall' ? '#c9701e' : '#a8362a') : 'rgba(40,24,12,.8)'; rr(x + 2, 8, cw - 4, 34, 8); ctx.fill(); ctx.strokeStyle = cur ? '#ffe040' : 'rgba(255,233,176,.5)'; ctx.lineWidth = cur ? 4 : 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 20px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(a.n + (rec ? (rec.status === 'done' ? '✓' : '✕') : ''), x + cw / 2, 26); });
      // 점수(내 = 파랑 왼쪽 · 상대 = 빨강 오른쪽)
      txt(L('mj.hud.score') + ' ' + fmt(me.score), 372, 72, { size: 22, color: '#9cc4ff', align: 'right' }); txt(fmt(op.score) + ' ' + L('mj.hud.score'), 908, 72, { size: 22, color: '#ff9c92', align: 'left' });
      txt(me.name, 372, 100, { size: 15, color: '#9cc4ff', align: 'right', bold: false }); txt(op.name, 908, 100, { size: 15, color: '#ff9c92', align: 'left', bold: false });
      txt(L('mj.weather.' + rd.weather) + ' · ' + L('mj.lap', { n: Math.min(3, 1 + Math.floor(sg / 4)) }) + '/3', 14, 62, { size: 14, color: '#ffe9b0', bold: false, align: 'left' });
      // 지금 동작 이름(위 가운데 아래)
      const ai = R.ACT_BY_SEG[sg], nx = ai != null ? ai : (() => { for (let g = sg + 1; g < CFG.segCount; g++) if (R.ACT_BY_SEG[g] != null) return R.ACT_BY_SEG[g]; return null; })();
      if (nx != null) { const A = R.ACTIONS[nx]; txt(A.n + ' ' + L('mj.act.' + A.id) + '  ' + '★'.repeat(A.stars), 640, 76, { size: 26, color: ai != null ? '#ffe9b0' : '#cbb98c' }); txt(L('mj.pose.' + A.id), 640, 108, { size: 14, color: '#e8d8b0', bold: false }); }
      // 둥근 마장 작은 지도(오른쪽 위)
      const mx = 1150, my = 132, mr = 70; ctx.save(); ctx.fillStyle = 'rgba(30,18,8,.6)'; ctx.beginPath(); ctx.arc(mx, my, mr + 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b89860'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#5f8f4a'; ctx.beginPath(); ctx.arc(mx, my, mr * 0.6, 0, Math.PI * 2); ctx.fill();
      for (let q = 0; q < 4; q++) { const a = -Math.PI / 2 + q * Math.PI / 2; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx + Math.cos(a) * mr * 0.6, my + Math.sin(a) * mr * 0.6); ctx.lineTo(mx + Math.cos(a) * mr, my + Math.sin(a) * mr); ctx.stroke(); }
      const ang = tt => -Math.PI / 2 + 2 * Math.PI * (tt / (4 * SEG));
      for (const h of rd.hazards) { if (h.seg < 0) continue; const a = ang(h.seg * SEG + 40), c = { dust: '#d9c9a0', brush: '#2f8a3a', puddle: '#4a7fbf', rock: '#6a665e', wind: '#ffffff', crowd: '#e0a020', birds: '#222' }[h.type]; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(mx + Math.cos(a) * mr * 0.97, my + Math.sin(a) * mr * 0.97, 4, 0, Math.PI * 2); ctx.fill(); }
      [[op, RED], [me, BLUE]].forEach(([f, c]) => { const a = ang(Math.min(t, rd.total)), rad = mr * (f.lane === 0 ? 0.76 : 0.9) + (f === me ? 0 : 0), px = mx + Math.cos(a) * rad, py = my + Math.sin(a) * rad; ctx.fillStyle = c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px + (f === me ? 0 : 7) * Math.cos(a), py + (f === me ? 0 : 7) * Math.sin(a), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      ctx.restore();
      // 균형 막대(아래 가운데) + 나오기 북 장단 원
      ctx.save(); ctx.globalAlpha = dim; const bx = 440, bw = 400, by = 676;
      ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(bx, by, bw, 22, 8); ctx.fill(); ctx.fillStyle = 'rgba(80,200,110,.55)'; ctx.fillRect(bx + bw / 3, by, bw / 3, 22); ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2; rr(bx, by, bw, 22, 8); ctx.stroke();
      const bb = me.cur ? me.b : 0; ctx.fillStyle = Math.abs(bb) > 0.66 ? '#ff5a3a' : Math.abs(bb) > 1 / 3 ? '#ffd24a' : '#fff'; ctx.beginPath(); ctx.arc(bx + bw / 2 + bb * bw / 2, by + 11, 13, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
      if (me.cur) { const cx = RX, cy = 330, el0 = lt - CFG.exitAt, rad = 44 + 70 * clamp01(-el0 / 30), ok = Math.abs(el0) <= CFG.exitWin; ctx.strokeStyle = ok ? '#7be08c' : '#ffe9b0'; ctx.lineWidth = ok ? 9 : 5; ctx.beginPath(); ctx.arc(cx, cy, el0 > CFG.exitWin ? 44 : rad, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        txt(L('mj.n.hold'), cx, cy, { size: 16, a: ok ? 0 : 1 }); if (ok) txt(L('mj.n.release'), cx, cy, { size: 20, color: '#7be08c' }); }
      ctx.restore();
      if (me.cur && me.cur.holdT < CFG.holdMin) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(bx, by + 24, bw * me.cur.holdT / CFG.holdMin, 4); }
    }
    function drawFx() {
      for (const f of S.fx) { const a = clamp01(1 - f.t / 34), base = f.side === 'me' ? { x: RX, y: 420 } : { x: RX + 320, y: 330 };
        if (f.k === 'txt') txt(f.text, base.x, base.y - f.t * 1.4 + (f.dy || 0), { size: 22, color: f.color, a });
        else if (f.k === 'dust') { ctx.fillStyle = `rgba(200,180,140,${0.6 * a})`; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(base.x + (i - 3) * 22 + f.t * 2 * (i % 2 ? 1 : -1), base.y + 160 - f.t * 1.4 - i * 4, 14 + f.t * 0.7, 0, Math.PI * 2); ctx.fill(); } } }
      for (const n of S.notes) { const a = clamp01(Math.min(1, 0.6 + n.t / 0.15, (n.dur - n.t) / 0.25)); txt(n.text, 640, 290, { size: 44, a, color: n.color }); }
    }
    function draw() {
      ctx.save();
      if (S.shake) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6);
      drawBg(); drawPoles(); drawHazards();
      drawRider(op, false); drawRider(me, true);
      drawFx(); drawHud(); drawWarn();
      ctx.restore();
    }

    // 시간 진행(고정 20Hz)
    let last = performance.now();
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dtReal = Math.min(200, now - last); last = now;
      if (S.paused || S.phase === 'help') { draw(); return; }
      S.acc += dtReal * S.speed; let guard = 0;
      while (S.acc >= DT && guard++ < 400) { S.acc -= DT; logic(); if (S.paused) break; }
      draw();
    }
    function logic() {
      S.phT++;
      for (const n of S.notes) n.t += DT / 1000; S.notes = S.notes.filter(n => n.t < n.dur);
      for (const f of S.fx) f.t++; S.fx = S.fx.filter(f => f.t < 34); if (S.shake > 0) S.shake = Math.max(0, S.shake - 1);
      if (S.phase === 'prep') { S.prepLeft -= DT / 1000; prepTitle.textContent = L('mj.prep.title') + ' · ' + L('mj.weather.' + rd.weather) + ' · ' + Math.max(0, Math.ceil(S.prepLeft)); if (S.prepLeft <= 0) startRide(); return; }
      if (S.phase === 'ride') { stepOnce(); pumpLog(); return; }
      if (S.phase === 'end') { pumpLog(); if (S.phT >= 36) showResult(); }
    }
    function showResult() {
      if (S.phase === 'result') return; S.phase = 'result'; S.phT = 0;
      const rs = R.results(rd), j = R.judge([rs[0].score, rs[1].score]), win = j.winner === 0, draw = j.draw;
      const sc = win ? clamp01(0.6 + 0.4 * rs[0].score / 2900) : clamp01((draw ? 0.45 : 0.1) + 0.4 * Math.max(0, rs[0].score) / 2900);
      s.vsResult = { me: rs[0].score, opp: rs[1].score, win, kind: 'masangjae' };
      const rewardLine = typeof o.rewardFn === 'function' ? o.rewardFn(win) : '';
      S.result = { score: sc, win, draw, me: rs[0].score, opp: rs[1].score, rank: rs.map(r => r.rank), complete: [me.complete, op.complete], falls: [me.falls, op.falls], dodged: [me.dodged, op.dodged], rec: [me.rec.slice(), op.rec.slice()], seed: SEED, level: lvl, weather: rd.weather, hazards: rd.hazards.map(h => h.type + '@' + h.seg), checksum: R.checksum(rd), again: false };
      const ov = el('div', 'position:absolute;inset:0;background:rgba(20,12,6,.9);display:flex;flex-direction:column;align-items:center;padding:34px 6% 12px;color:#ffe9b0;z-index:4;overflow:auto'); ov.className = 'mj-result';
      ov.appendChild(el('div', 'font-size:clamp(24px,4.4vw,38px);font-weight:bold;margin:2px 0 4px', L(draw ? 'mj.result.draw' : win ? 'mj.result.win' : 'mj.result.lose')));
      const sr = el('div', 'display:flex;gap:30px;font-size:clamp(16px,2.6vw,24px);font-weight:bold;margin:2px 0 6px');
      sr.appendChild(el('div', 'color:#9cc4ff', me.name + ' ' + fmt(rs[0].score))); sr.appendChild(el('div', 'color:#ff9c92', op.name + ' ' + fmt(rs[1].score))); ov.appendChild(sr);
      const tb = el('div', 'display:grid;grid-template-columns:auto 1fr 1fr;gap:2px 16px;font-size:clamp(11px,1.8vw,15px);margin:4px 0;align-items:center;max-width:94%');
      tb.appendChild(el('div', 'opacity:.7', L('mj.result.col'))); tb.appendChild(el('div', 'color:#9cc4ff;opacity:.9', me.name)); tb.appendChild(el('div', 'color:#ff9c92;opacity:.9', op.name));
      R.ACTIONS.forEach((a, i) => { const cell = f => { const r = f.rec.find(x => x.idx === i); return r ? (r.status === 'done' ? '✓ ' + r.score : r.status === 'fall' ? L('mj.result.fell') + ' ' + r.score : L('mj.result.failed') + ' ' + r.score) : '-'; };
        tb.appendChild(el('div', '', a.n + ' ' + L('mj.act.' + a.id))); tb.appendChild(el('div', '', cell(me))); tb.appendChild(el('div', '', cell(op))); });
      ov.appendChild(tb);
      ov.appendChild(el('div', 'font-size:clamp(11px,1.8vw,15px);opacity:.9;margin:2px 0', (me.complete ? L('mj.result.complete') + ' · ' : '') + L('mj.result.dodged', { n: me.dodged }) + ' · ' + L('mj.weather.' + rd.weather)));
      if (rewardLine) ov.appendChild(el('div', 'text-align:center;margin:6px 0;font-weight:bold;color:#ffd27a', rewardLine));
      const rb = el('div', 'display:flex;justify-content:space-between;width:100%;margin-top:auto;padding-top:10px;padding-left:min(24vw,170px);padding-right:min(24vw,170px);box-sizing:border-box');
      const c = el('button', BTN_L, L('mj.close')); c.type = 'button'; c.className = 'mj-res-close';
      const nx = el('button', BTN_R, o.again === false ? L('mj.ok') : L('mj.again')); nx.type = 'button'; nx.className = o.again === false ? 'mj-res-ok' : 'mj-res-again';
      rb.appendChild(c); rb.appendChild(nx); ov.appendChild(rb); wrap.appendChild(ov);
      c.addEventListener('click', () => { S.result.again = false; finish(sc); }); nx.addEventListener('click', () => { S.result.again = o.again !== false; finish(sc); });
      [bCalm, bOut, bIn, bGrip, bExtra, quitB].forEach(b => { b.style.display = 'none'; });
    }
    // 시험용 손잡이
    window.__masangjae1211 = { S, live: true, R, rd, dbg: {
      speed(v) { S.speed = v; }, pause(v) { S.paused = !!v; }, endHelp, startRide, setAuto(v) { S.auto = !!v; }, setEasy(v) { S.easy = !!v; },
      press() { holdOn(); }, release() { holdOff(); }, bal(v) { IN.bal = v; }, extra() { IN.extra = true; setTimeout(() => { IN.extra = false; }, 120); }, lane(d) { doLane(d); }, grip(v) { IN.grip = !!v; }, calm(v) { IN.calm = !!v; },
      state() { return { phase: S.phase, t: rd.t, seg: segOf(), lt: ltOf(), over: rd.over, weather: rd.weather, hazards: rd.hazards.map(h => h.type + '@' + h.seg), me: { score: me.score, b: me.b, lane: me.lane, cur: me.cur && me.cur.act, hold: me.cur && me.cur.holdT, streak: me.streak, falls: me.falls, rec: me.rec.map(r => r.id + ':' + r.status + ':' + r.score) }, op: { score: op.score, lane: op.lane, falls: op.falls }, notes: S.notes.map(n => n.key), paused: S.paused }; },
      peek() { return { hold: IN.hold, bal: IN.bal || keyBal(), extra: IN.extra, lanes: IN.lanes.slice(), grip: IN.grip, calm: IN.calm, easy: S.easy, inWindow: inEntryWindow() }; },
      tagColors() { const o2 = {}; for (const k of ['me', 'op']) { const r = S.tagRect && S.tagRect[k]; if (!r) { o2[k] = null; continue; } const d = ctx.getImageData(Math.round(r.x + 6), Math.round(r.y + r.h / 2), 1, 1).data; o2[k] = [d[0], d[1], d[2]]; } return o2; },
      jump(t) { S.speed = t; }
    } };
    raf = requestAnimationFrame(frame);
  });
}

/* ---------- 혼자 하기: 상대 고르기(전체 화면) → 연기 → 냥 → 한 번 더 ---------- */
const dayKey = () => { try { return [G.y, G.m, G.d].join('-'); } catch (e) { return ''; } };
function aiToday() { try { const v = JSON.parse(localStorage.getItem(DAY_KEY) || 'null'); if (G && G.p) { const q = G.p.masangjaeAi; if (q && q.day === dayKey()) return q.n | 0; if (q) return 0; } if (v && v.day === dayKey()) return v.n | 0; } catch (e) {} return 0; }
function aiBump() { try { const d = dayKey(), n = aiToday() + 1; if (G && G.p) G.p.masangjaeAi = { day: d, n }; localStorage.setItem(DAY_KEY, JSON.stringify({ day: d, n })); } catch (e) {} }
function menuScreen(s, level0, easy0) {
  return new Promise(res => {
    const scr = el('div', SCR_CSS + ';display:flex;align-items:center;justify-content:center'); scr.className = 'masangjae1211-menu';
    const box = el('div', 'width:min(640px,92vw);max-height:92vh;overflow:auto;background:rgba(251,244,226,.97);color:#2b1d10;border:3px solid #7a2a1a;border-radius:14px;padding:18px 22px;box-sizing:border-box');
    box.appendChild(el('div', 'font-size:24px;font-weight:bold;margin-bottom:8px', L('mj.title')));
    box.appendChild(el('div', 'font-size:15px;line-height:1.6;margin:6px 0 10px', L('mj.menu.desc'))); box.appendChild(el('div', 'font-weight:bold;margin:8px 0', L('mj.menu.pick')));
    let level = level0, easy = easy0;
    const BC = 'display:block;margin:6px 0;padding:11px 14px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;cursor:pointer;width:100%;text-align:left';
    const btns = [0, 1, 2].map(i => { const x = el('button', BC, L('mj.lv.' + i) + ' · ' + L('mj.npc.' + i)); x.type = 'button'; x.dataset.level = i; x.addEventListener('click', () => { level = i; paint(); }); box.appendChild(x); return x; });
    const eb = el('button', BC + ';font-size:15px', ''); eb.type = 'button'; eb.className = 'mj-easy'; box.appendChild(eb);
    const paint = () => { btns.forEach((x, i) => { x.style.background = i === level ? '#e8c98a' : '#fbf4e2'; x.style.borderColor = i === level ? '#7a2a1a' : '#a07850'; }); eb.textContent = (easy ? '☑ ' : '☐ ') + L('mj.menu.easy'); eb.style.background = easy ? '#e8c98a' : '#fbf4e2'; }; paint();
    eb.addEventListener('click', () => { easy = !easy; paint(); try { localStorage.setItem(EASY_KEY, easy ? '1' : '0'); } catch (e) {} });
    const rowb = el('div', 'display:flex;justify-content:space-between;margin-top:16px');
    const c = el('button', BTN_L, L('mj.close')), st2 = el('button', BTN_R, L('mj.start')); c.type = st2.type = 'button'; c.className = 'mj-menu-close'; st2.className = 'mj-menu-start'; rowb.appendChild(c); rowb.appendChild(st2); box.appendChild(rowb);
    scr.appendChild(box); document.body.appendChild(scr);
    const end = v => { try { scr.remove(); } catch (e) {} res(v ? { level, easy } : null); };
    c.addEventListener('click', () => end(false)); st2.addEventListener('click', () => end(true)); s.onAbort(() => end(false));
  });
}
async function start(o) {
  o = o || {}; const M = MG(); if (!M) return null;
  const s = M.session({ title: L('mj.title') }); if (!s) return null; hideSession(s);
  let level = o.level != null ? o.level : 1, easy = false, again = true, last = null;
  try { easy = localStorage.getItem(EASY_KEY) === '1'; } catch (e) {}
  try {
    while (again && !s.aborted()) {
      again = false; let go = o.level != null && o.quick;
      if (!go) { const r = await menuScreen(s, level, easy); if (!r) break; level = r.level; easy = r.easy; }
      if (s.aborted()) break;
      const played = aiToday(); let rw = null;
      last = await play(s, Object.assign({}, o, { level, easy, rewardFn: win => { rw = R.reward(level, win, played); if (rw.counted) { aiBump(); try { if (G && G.p) G.p.money = (G.p.money || 0) + rw.nyang; } catch (e) {} } window.__masangjaeReward1211 = { level, win, nyang: rw.nyang, counted: rw.counted, played }; return rw.counted ? L('mj.result.reward', { n: rw.nyang }) : L('mj.result.limit'); } }));
      if (last == null || s.aborted()) break;
      const r = window.__masangjae1211 && window.__masangjae1211.S.result; again = !!(r && r.again);
    }
  } finally { try { s.close(); } catch (e) {} }
  return last;
}

// 놀이판(mg_playground_1208.html)에 단추를 스스로 붙임 — 다른 언어 사본도 같은 줄
function addPlaygroundButton() {
  try { const p = document.getElementById('mgpg'); if (!p || p.querySelector('[data-g="masangjae1211"]')) return;
    const b = document.createElement('button'); b.dataset.g = 'masangjae1211'; b.textContent = '🐎 마상재'; b.addEventListener('click', async () => { const m = document.getElementById('mgpg-msg'); if (m) m.textContent = '마상재 시작 …'; try { const r = await api.start(); if (m) m.textContent = '마상재 → ' + (r == null ? '건너뜀' : '점수 ' + Math.round(r * 100)); } catch (e) { if (m) m.textContent = '오류: ' + e; console.error(e); } });
    const anchor = p.querySelector('[data-g="pabal1211"]') || p.querySelector('[data-g="gakjeo1211"]') || p.querySelector('[data-g="ssireum"]'); if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling); else p.appendChild(b); } catch (e) {}
}
const api = { play, start, Rules: R, TXT, L, OPP, version: '1211a' };
window.Masangjae1211 = api;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addPlaygroundButton); else setTimeout(addPlaygroundButton, 0);
window.addEventListener('load', () => setTimeout(addPlaygroundButton, 200));
})();
