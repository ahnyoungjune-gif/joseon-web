/* ==== labvs1211.js — 병영 「전투실험실 대전」 화면 (안드로이드판 2D 먼저, 12/11 설계2 전투실험실대전_1211 코딩 1차) ====
   설계: 설계2\전투실험실대전_1211\설계서.md (2절 들어가는 길·자격 · 3절 균형전 · 4절 붕괴전 · 5절 30초 편성 · 6절 AI · 7절 승패·점수)
         경기녹화_비석_공통.md (14절 6등급 짝짓기 · 15절 AI 대전 · 16절 대기실 규칙)
   - 계산은 labvs1211_sim.js(시드 난수 · 30Hz 고정 걸음). 이 파일은 그리기·단추·점수만.
   - 서버 없음: 짝짓기는 가짜 상대(시험용), 점수·하루 AI 판 수는 이 기기 localStorage('labvs1211'). 서버가 생기면 MM·Rank 자리를 바꿈.
   - 구매 확인: Ent.check() 자리만. 실제 확인(안드로이드 Google Play 구매 토큰 → Cloudflare Worker / PC Steam 소유 확인)은
     window.LabVsVerify1211.check(platform) 를 누가 붙이면 그것을 씀. 없으면 시험용 가짜 결제('labvs1211_fakepay'). 키·비밀번호는 이 파일에 없음.
   - 체험판(window.DEMO)에서는 아무것도 하지 않음(arch1211 방식). 끄기: ?labvs1211=0
   - 소리 없음. 글 = labvs1211_txt.js(ko·en, 26개 언어 파이프 형식). 확정 단추 오른쪽 · 취소 왼쪽 · 메시지 정중앙.
   시험 고리: window.LabVs1211.dbg (영상·캡처용 수동 진행) */
(function () {
'use strict';
if (window.LabVs1211 || window.DEMO || /[?&]labvs1211=0\b/.test(location.search)) return;
const SIM = () => window.LabVsSim1211;
const Q0 = (() => { try { return location.search || ''; } catch (e) { return ''; } })();   // 시험 주소값은 불러올 때 읽어 둠(게임이 주소를 바꿔도)
const KEY = 'labvs1211', PAY_KEY = 'labvs1211_fakepay', RP_KEY = 'labvs1211_rp';
const PREP_SEC = 30, BOTH_READY_SEC = 3, AI_DAY_MAX = 5;
/* 12/11 공통시스템 B1(공통시스템_설계서.md 3절·13절 B1-1): AI 판 = 순위 점수 0, 냥만. 이김 하수 30·중수 60·고수 100, 짐·무승부 10·20·30, 보상 하루 5판 → 대전 지갑(warwallet1211.js) */
const AI_PAY = { win: [30, 60, 100], lose: [10, 20, 30] };
/* 12/11 공통시스템 E1(7절): 편성 30초 — 기본 프리셋 3개(창방 중심·활 중심·기병 많이, 합 150 · 기병 상한은 fillComp 가 지킴), 실루엣 15초, 북 10초 */
const PRESET0 = [{ comp: [45, 40, 25, 25, 15], form: 0 }, { comp: [25, 25, 45, 40, 15], form: 1 }, { comp: [35, 30, 20, 20, 45], form: 2 }];
const SIL_SEC = 15, DRUM_SEC = 10;
const GRADES = [0, 1100, 1250, 1400, 1550, 1700];
const CW = 1280, CH = 720, TOP = 62, BOT = 8;
const COL = [{ main: '#3d6fd0', dark: '#1f3f80', light: '#a8c4ff' }, { main: '#c4402f', dark: '#7a1f14', light: '#ffb3a6' }];
const FONT = '"Gowun Batang","Nanum Myeongjo",serif';

/* ---------- 글 ---------- */
const LANGS = () => window.TJ_LANG_ORDER1210 || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
function L(k, o) {
  const row = (window.LABVS_TXT1211 || {})[k]; let s;
  if (!row) s = k; else { const a = String(row).split('|'); s = a[Math.max(0, LANGS().indexOf(lang()))] || a[1] || a[0]; }
  if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]);
  return s;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmtN = n => Math.round(n).toLocaleString('en-US');
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const hasG = () => { try { return typeof G !== 'undefined' && !!G && !!G.p; } catch (e) { return false; } };
const platform = () => (window.LABVS_PLATFORM1211 === 'android' || (window.LABVS_PLATFORM1211 !== 'pc' && (window.IS_MOBILE || /[?&]test=labvs_android\b/.test(Q0)))) ? 'android' : 'pc';   // 시험: window.LABVS_PLATFORM1211
const rating = () => (window.RATING1211 === 'adult' ? 'adult' : 'teen');
const nowMs = () => (typeof window.LABVS_NOW1211 === 'number' ? window.LABVS_NOW1211 : Date.now());   // 시험: 자정 넘김
const dayKST = () => { const d = new Date(nowMs() + 9 * 3600e3); return d.toISOString().slice(0, 10); };

/* ---------- 점수·등급(순위 설계 2·3절, 기기 안 임시 저장) ---------- */
const Rank = {
  load() { let d = null; try { d = JSON.parse(ls.get(KEY) || 'null'); } catch (e) { } d = d || {}; d.bal = d.bal || { elo: 1000, n: 0, hn: 0 }; d.col = d.col || { elo: 1000, n: 0, hn: 0 }; d.aiDay = d.aiDay || { d: '', n: 0 }; d.last = d.last || {}; d.aiLv = d.aiLv == null ? 1 : d.aiLv; return d; },
  save(d) { ls.set(KEY, JSON.stringify(d)); },
  grade(elo) { let g = 0; for (let i = 0; i < GRADES.length; i++) if (elo >= GRADES[i]) g = i; return g; },
  gName(g) { return L('lv.g' + g); },
  aiToday(d) { return d.aiDay.d === dayKST() ? d.aiDay.n : 0; },
  /* 사람 판 Elo: E = 1/(1+10^((상대-나)/400)), K 32(첫 20판 48), 기권 패배 ×1.5.
     AI 판(B1): 순위 점수 0 · 판 수도 안 셈. 냥 = 이김 AI_PAY.win[단계] · 짐·무승부 AI_PAY.lose[단계], 하루 5판(KST 자정 초기화), 6판째부터 연습(냥 0) */
  apply(mode, oppElo, res, o) {
    const d = this.load(), m = d[mode === 'collapse' ? 'col' : 'bal'];
    const before = m.elo;
    if (o.ai) {
      let aiN = this.aiToday(d), practice = false, nyang = 0;
      if (aiN >= AI_DAY_MAX) practice = true;
      else { const lv = clamp(o.lv | 0, 0, 2); nyang = res === 1 ? AI_PAY.win[lv] : AI_PAY.lose[lv]; }
      aiN++; d.aiDay = { d: dayKST(), n: aiN };
      d.aiLog = (d.aiLog || []).concat([{ at: nowMs(), lv: o.lv | 0, res, nyang, practice }]).slice(-30);
      this.save(d);
      if (nyang > 0) { try { if (window.WarWallet1211) window.WarWallet1211.add(nyang, 'labvs1211:ai' + (o.lv | 0) + ':' + (res === 1 ? 'win' : res === 0 ? 'lose' : 'draw')); } catch (e) { } }
      return { before, after: before, delta: 0, practice, aiN, nyang, ai: true };
    }
    const E = 1 / (1 + Math.pow(10, (oppElo - m.elo) / 400)), K = m.n < 20 ? 48 : 32;
    let delta = K * (res - E);
    if (o.quit && delta < 0) delta *= 1.5;
    delta = Math.round(delta); m.elo = Math.max(0, m.elo + delta); m.n++; m.hn++;
    this.save(d); return { before, after: m.elo, delta, practice: false, aiN: this.aiToday(d), nyang: 0, ai: false };
  }
};

/* ---------- 구매 확인(설계서 2-3) — 함수 자리 + 시험용 가짜 결제 ---------- */
const Ent = {
  /* 'ok' | 'no' | 'fail' | 'demo' */
  async check() {
    if (window.DEMO) return 'demo';
    if (window.LabVsVerify1211 && typeof window.LabVsVerify1211.check === 'function') {   // 실제 확인을 붙일 자리(서버 연결 뒤)
      try { const r = await window.LabVsVerify1211.check(platform()); return r === 'ok' ? 'ok' : r === 'no' ? 'no' : 'fail'; } catch (e) { return 'fail'; }
    }
    if (/[?&]test=labvs_fail\b/.test(Q0)) return 'fail';
    if (/[?&]test=labvs_pay\b/.test(Q0)) return 'ok';
    return ls.get(PAY_KEY) === '1' ? 'ok' : 'no';
  },
  /* 실제 확인 함수 자리(안 씀 — 서버 담당이 채움): 안드로이드 = Google Play 구매 토큰을 Cloudflare Worker 로 보냄, PC = Steam 앱 소유 확인 */
  verifyAndroid(purchaseToken) { return Promise.reject(new Error('server-not-connected')); },
  verifyPc() { return Promise.reject(new Error('server-not-connected')); },
  async fakeBuy() {
    const k = await modal(L('lv.pay.title'), '<p>' + esc(L('lv.pay.body')) + '</p>', [{ k: 'no', t: L('lv.cancel') }, { k: 'ok', t: L('lv.pay.ok'), main: 1 }]);
    if (k !== 'ok') return false; ls.set(PAY_KEY, '1'); return true;
  }
};

/* ---------- 화면 틀 ---------- */
let ROOT = null, STAGE = null, CV = null, G2 = null, PANEL = null;
function css() {
  if (document.getElementById('labvs1211-css')) return;
  const st = document.createElement('style'); st.id = 'labvs1211-css';
  st.textContent = [
    '#labvs1211{position:fixed;inset:0;z-index:2147483000;background:#120c08;display:flex;align-items:center;justify-content:center;font-family:' + FONT + ';color:#f3e7c9}',
    '#labvs1211 .lv-stage{position:relative;width:min(100vw,calc(100vh*16/9));aspect-ratio:16/9;background:#1d140d;overflow:hidden}',
    '#labvs1211 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '#labvs1211 .lv-panel{position:absolute;inset:0;pointer-events:none}',
    '#labvs1211 .lv-panel>*{pointer-events:auto}',
    '#labvs1211 button{font-family:inherit;font-size:clamp(11px,1.45vw,17px);font-weight:700;color:#f3e7c9;background:#3b2414;border:2px solid #c9a24a;border-radius:9px;padding:.45em .9em;cursor:pointer}',
    '#labvs1211 button.main{background:#7a4a14;border-color:#f3d27a}',
    '#labvs1211 button.on{background:#c9a24a;color:#1d140d}',
    '#labvs1211 button:disabled{opacity:.45;cursor:default}',
    '#labvs1211 .lv-row{position:absolute;left:2%;right:2%;bottom:2.5%;display:flex;justify-content:space-between;align-items:center;gap:1%}',
    '#labvs1211 .lv-mid{display:flex;gap:.6em;justify-content:center;flex:1}',
    '#labvs1211 .lv-box{position:absolute;background:rgba(30,18,10,.88);border:2px solid #8a6a3a;border-radius:10px;padding:.8% 1%;font-size:clamp(11px,1.35vw,16px)}',
    '#labvs1211 .lv-cards{position:absolute;left:8%;right:8%;top:22%;display:flex;gap:4%;justify-content:center}',
    '#labvs1211 .lv-card{flex:1;max-width:40%;min-height:34%;background:rgba(40,24,12,.92);border:3px solid #8a6a3a;border-radius:14px;padding:2.2% 2%;text-align:center;cursor:pointer}',
    '#labvs1211 .lv-spd{position:absolute;left:8%;right:8%;top:72%;display:flex;gap:1.2%;justify-content:center;align-items:center;flex-wrap:wrap}',
    '#labvs1211 .lv-spd small{flex-basis:100%;text-align:center;opacity:.8;margin-top:.4em;font-size:clamp(11px,1.3vw,16px)}',
    '#labvs1211 .lv-card.on{border-color:#f3d27a;box-shadow:0 0 0 3px rgba(243,210,122,.35)}',
    '#labvs1211 .lv-card b{display:block;font-size:clamp(18px,2.6vw,34px);margin-bottom:.4em;color:#f3d27a}',
    '#labvs1211 .lv-card small{display:block;opacity:.85;margin:.3em 0;font-size:clamp(11px,1.3vw,16px)}',
    '#labvs1211 .lv-title{position:absolute;left:0;right:0;top:5%;text-align:center;font-size:clamp(18px,2.4vw,30px);font-weight:700;color:#f3d27a}',
    '#labvs1211 .lv-sub{position:absolute;left:0;right:0;top:12%;text-align:center;font-size:clamp(11px,1.3vw,16px);opacity:.85}',
    '#labvs1211 .lv-cnt{display:grid;grid-template-columns:1fr auto auto auto;gap:.35em .4em;align-items:center}',
    '#labvs1211 .lv-cnt button{padding:.15em .55em;min-width:2.2em}',
    '#labvs1211 .lv-cnt span.n{min-width:2.4em;text-align:center;font-weight:700}',
    '#labvs1211 .lv-forms{display:grid;grid-template-columns:1fr 1fr;gap:.35em}',
    '#labvs1211 .lv-forms button{padding:.3em .3em;font-size:clamp(10px,1.2vw,15px)}',
    '#labvs1211 .lv-fbar{position:absolute;left:1%;right:1%;bottom:1.4%;display:flex;gap:.3%;justify-content:center;flex-wrap:nowrap}',
    '#labvs1211 .lv-fbar button{padding:.3em .45em;font-size:clamp(9px,1.08vw,14px)}',
    '.lv-modal{position:fixed;inset:0;z-index:2147483100;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:' + FONT + '}',
    '.lv-modal .w{will-change:transform;word-break:keep-all;width:min(560px,90vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:12px;padding:22px 22px 18px;color:#f3e7c9;text-align:center}',
    '.lv-modal .w h3{margin:0 0 10px;font-size:20px;color:#f3d27a}',
    '.lv-modal .w p{margin:6px 0;line-height:1.5}',
    '.lv-modal .bt{display:flex;justify-content:space-between;gap:10px;margin-top:16px}',
    '.lv-modal .bt .r{display:flex;gap:8px;margin-left:auto}',
    '.lv-modal button{font-family:inherit;font-size:16px;font-weight:700;color:#f3e7c9;background:#3b2414;border:2px solid #c9a24a;border-radius:9px;padding:8px 16px;cursor:pointer}',
    '.lv-modal button.main{background:#7a4a14;border-color:#f3d27a}',
    '.lv-modal button.on{background:#c9a24a;color:#1d140d}',
    '.lv-modal .lv-lv{display:flex;gap:10px;justify-content:center;margin-top:12px}',
    '.lv-modal .w.lv-wide{width:min(760px,94vw)}',
    '.lv-modal .lv-lv [data-lv]{flex:1 1 0;min-width:0;padding:8px 10px}',
    '.lv-modal .lv-lv .nm,.lv-modal .lv-lv .py{display:block;white-space:nowrap;overflow:hidden}',
    '.lv-modal .lv-lv .py{font-size:13px;font-weight:400;margin-top:3px}',
    '@media (max-width:600px){.lv-modal .lv-lv{flex-direction:column}.lv-modal .lv-lv [data-lv]{flex:none;width:100%}}'
  ].join('\n');
  document.head.appendChild(st);
}
function openRoot() {
  css(); closeRoot();
  ROOT = document.createElement('div'); ROOT.id = 'labvs1211';
  STAGE = document.createElement('div'); STAGE.className = 'lv-stage'; ROOT.appendChild(STAGE);
  CV = document.createElement('canvas'); CV.width = CW; CV.height = CH; STAGE.appendChild(CV); G2 = CV.getContext('2d');
  PANEL = document.createElement('div'); PANEL.className = 'lv-panel'; STAGE.appendChild(PANEL);
  document.body.appendChild(ROOT);
}
function closeRoot() { stopLoop(); clearTimers(); if (ROOT) ROOT.remove(); ROOT = STAGE = CV = G2 = PANEL = null; document.querySelectorAll('.lv-modal').forEach(m => m.remove()); }
function panel(html) { PANEL.innerHTML = html; return PANEL; }
const $p = sel => PANEL.querySelector(sel);
/* 메시지 정중앙. buttons: [{k,t,main}] — 앞(왼쪽) = 취소·뒤로, 끝(오른쪽) = 확정 */
function modal(title, bodyHtml, buttons, extra) {
  css();   // 자격 안내는 대전 화면을 열기 전에 뜸 → 모양을 먼저 넣음(12/11: 모양 없이 떠 게임 화면 뒤에 깔리던 문제)
  return new Promise(res => {
    const o = document.createElement('div'); o.className = 'lv-modal';
    const left = buttons.filter(b => b.left !== false && !b.main && !b.right), right = buttons.filter(b => b.main || b.right);
    o.innerHTML = '<div class="w">' + (title ? '<h3>' + esc(title) + '</h3>' : '') + bodyHtml + (extra || '') +
      '<div class="bt"><div>' + left.map(b => '<button data-k="' + b.k + '">' + esc(b.t) + '</button>').join('') + '</div><div class="r">' +
      right.map(b => '<button data-k="' + b.k + '" class="' + (b.main ? 'main' : '') + '">' + esc(b.t) + '</button>').join('') + '</div></div></div>';
    document.body.appendChild(o);
    o.__close = v => { o.remove(); res(v); };
    o.querySelectorAll('.bt button').forEach(b => b.onclick = () => o.__close(b.dataset.k));
    modal.last = o;
  });
}
const TIMERS = new Set();
function every(ms, fn) { const id = setInterval(fn, ms); TIMERS.add(id); return id; }
function clearTimers() { for (const id of TIMERS) clearInterval(id); TIMERS.clear(); }

/* ---------- 흐름 ---------- */
const ST = { mode: 'balance', opp: null, ai: -1, myComp: null, myForm: 0, sim: null, cfg: null, phase: '', manual: false, quit: false, speed: 1 };
/* 게임 속도 0.7배속·1배속(12/11 2차). 계산(30Hz 고정 걸음)은 그대로 두고 화면에서 1초에 도는 걸음 수만 바꿈 → 같은 시드·같은 입력이면 속도와 상관없이 같은 결과 */
const SPEEDS = [0.7, 1];
function speedName(v) { return L((v == null ? ST.speed : v) < 1 ? 'lv.speed.0' : 'lv.speed.1'); }
function loadSpeed() { const d = Rank.load(); ST.speed = SPEEDS.indexOf(+d.speed) >= 0 ? +d.speed : 1; }
async function open() {
  if (!SIM()) { console.warn('[labvs1211] labvs1211_sim.js 없음'); return; }
  const r = await Ent.check();
  if (r === 'demo') { await modal('', '<p>' + esc(L('lv.ent.demo')) + '</p>', [{ k: 'x', t: L('lv.close') }]); return; }
  if (r === 'fail') { const k = await modal('', '<p>' + esc(L('lv.ent.fail')) + '</p>', [{ k: 'x', t: L('lv.close') }, { k: 'retry', t: L('lv.ent.retry'), main: 1 }]); if (k === 'retry') return open(); return; }
  if (r === 'no') {
    const k = await modal('', '<p>' + esc(L(platform() === 'android' ? 'lv.ent.android' : 'lv.ent.pc')) + '</p>', [{ k: 'x', t: L('lv.close') }, { k: 'buy', t: L('lv.ent.buy'), main: 1 }]);
    if (k !== 'buy') return; if (!(await Ent.fakeBuy())) return;
  }
  sprLoad(); openRoot(); modeScreen();
}
function heroName() { try { return (hasG() && G.p.name) || '-'; } catch (e) { return '-'; } }
function modeScreen() {
  ST.phase = 'mode'; drawBg(L('lv.title'));
  const d = Rank.load(); loadSpeed();
  const card = (m, k) => { const r = d[k]; return '<div class="lv-card' + (ST.mode === m ? ' on' : '') + '" data-m="' + m + '"><b>' + esc(L(m === 'balance' ? 'lv.mode.bal' : 'lv.mode.col')) + '</b><small>' + esc(L(m === 'balance' ? 'lv.mode.bal.d' : 'lv.mode.col.d')) + '</small><small>' + esc(L('lv.mode.score', { s: fmtN(r.elo), g: Rank.gName(Rank.grade(r.elo)) })) + '</small>' + (m === 'collapse' ? '<small>' + esc(L('lv.mode.hero', { n: heroName() })) + '</small>' : '') + '</div>'; };
  panel('<div class="lv-cards">' + card('balance', 'bal') + card('collapse', 'col') + '</div>' +
    '<div class="lv-spd"><b>' + esc(L('lv.speed')) + '</b>' + SPEEDS.map(v => '<button data-sp="' + v + '" class="' + (v === ST.speed ? 'on' : '') + '">' + esc(speedName(v)) + '</button>').join('') + '<small>' + esc(L('lv.speed.d')) + '</small></div>' +
    '<div class="lv-row"><button data-a="back">' + esc(L('lv.back')) + '</button><button class="main" data-a="go">' + esc(L('lv.mode.go')) + '</button></div>');
  PANEL.querySelectorAll('.lv-card').forEach(c => c.onclick = () => { ST.mode = c.dataset.m; modeScreen(); });
  PANEL.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { const d2 = Rank.load(); d2.speed = +b.dataset.sp; Rank.save(d2); modeScreen(); });
  $p('[data-a=back]').onclick = () => closeRoot();
  $p('[data-a=go]').onclick = () => { if (fairBanned()) { showBan(); return; } if (ST.mode === 'collapse' && !saveMatchOk()) { cheatBlocked(); return; } lobby(); };   // D1 확정 정지: 모든 대전·대기실(혼자 하기는 됨)
}
/* 치트 꼬리표(공통 5-5): 붕괴전은 본편 저장 데이터를 가져가므로 꼬리표 저장·서버 표 saveId 면 막음. 균형전은 그대로 */
function saveMatchOk() { try { const C = window.CheatTag1211; return !C || !hasG() || C.canEnterSaveMatch(); } catch (e) { return true; } }
function cheatBlocked() { try { const C = window.CheatTag1211; if (C && C.showBlocked) return C.showBlocked(); } catch (e) { } }
function myElo() { const d = Rank.load(); return d[ST.mode === 'collapse' ? 'col' : 'bal'].elo; }
function modeName() { return L(ST.mode === 'collapse' ? 'lv.mode.col' : 'lv.mode.bal'); }

/* 대기실 + 짝짓기(서버 없음 — 가짜 대기열). 12/11 공통시스템 2절 정정: 실력 점수 하나로 ±100 → 15초마다 +100 → ±400 상한,
   서로의 폭 안에 둘 다 들 때만(matchq1211.js). 6등급은 짝짓기에 안 씀(이름·순위표만). 30초 AI 제안 — 계속 기다리면 폭 넓히기 계속 */
const MM = { t0: 0, on: false, sugg: false, me: null, q: null };
async function lobby() {
  ST.phase = 'lobby'; clearTimers(); MM.on = false;
  const d = Rank.load(), g = Rank.grade(myElo());
  drawBg(L('lv.lobby', { m: modeName(), g: Rank.gName(g) }), [L(platform() === 'android' ? 'lv.android' : 'lv.pc'), L(rating() === 'adult' ? 'lv.adult' : 'lv.teen'), speedName(), L('lv.lobby.noserver')].join(' · '));
  panel('<div class="lv-box" style="left:4%;top:20%;width:52%;height:52%;display:flex;flex-direction:column"><b>' + esc(L('lv.lobby.chat')) + '</b><div style="margin-top:.3em;opacity:.7;font-size:.85em">' + esc(L('lv.notice.1')) + '</div>' +
    '<div id="lv-chat" style="flex:1;overflow:auto;margin:.4em 0;line-height:1.6;font-size:.95em"></div>' +
    '<div style="display:flex;gap:.4em"><input id="lv-chat-in" maxlength="80" style="flex:1;font:inherit;padding:.3em .5em;border-radius:6px;border:1px solid #8a6a3a;background:#1d140d;color:#f3e7c9" placeholder="' + esc(L('lv.chat.ph')) + '"><button data-a="chat">' + esc(L('lv.chat.send')) + '</button></div></div>' +
    '<div class="lv-box" style="right:4%;top:20%;width:30%;height:52%"><b>' + esc(L('lv.lobby.list')) + '</b><div id="lv-plist" style="margin-top:.5em;line-height:1.7"></div></div>' +
    '<div class="lv-box" id="lv-mm" style="left:4%;right:4%;top:76%;text-align:center;display:none"></div>' +
    '<div class="lv-row"><button data-a="exit">' + esc(L('lv.lobby.exit')) + '</button><div class="lv-mid"><button data-a="ai">' + esc(L('lv.lobby.ai')) + '</button></div><button class="main" data-a="human">' + esc(L('lv.lobby.human')) + '</button></div>');
  $p('#lv-plist').innerHTML = esc(heroName()) + ' · ' + esc(Rank.gName(g)) + ' ' + fmtN(myElo());
  $p('[data-a=exit]').onclick = () => { MM.on = false; clearTimers(); modeScreen(); };
  $p('[data-a=ai]').onclick = async () => { MM.on = false; const lv = await aiPicker(false); if (lv >= 0) startPrep({ ai: lv }); else if (ST.phase === 'lobby') { /* 그대로 */ } };
  $p('[data-a=human]').onclick = () => searchHuman();
  chatInit();
  if (!d.notice) { d.notice = 1; Rank.save(d); await modal(L('lv.notice.title'), '<p style="text-align:left">· ' + esc(L('lv.notice.1')) + '<br>· ' + esc(L('lv.notice.2')) + '<br>· ' + esc(L('lv.notice.3')) + '</p>', [{ k: 'ok', t: L('lv.ok'), main: 1 }]); }
}
/* ---------- D2 대기실 대화(공통 5-4 · 16절): 금지어 필터 → 통과한 말만 보임. 신고 누적 3명 → 24시간 채팅만 금지(대전은 됨). 서버 없음: 내 말은 내 화면에만, 가짜 상대 말은 시험용 ---------- */
const CF = () => window.ChatFilter1211;
function acctId() { let id = ls.get('acct1211'); if (!id) { id = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); ls.set('acct1211', id); } return id; }
function chatLine(who, text, id, canReport) {
  const box = $p('#lv-chat'); if (!box) return; const d = document.createElement('div');
  d.innerHTML = '<b>' + esc(who) + '</b> · ' + esc(text) + (canReport ? ' <button data-rep="' + esc(id) + '" style="padding:0 .4em;font-size:.8em">' + esc(L('lv.chat.report')) + '</button>' : '');
  box.appendChild(d); box.scrollTop = box.scrollHeight;
  const rb = d.querySelector('[data-rep]'); if (rb) rb.onclick = async () => { rb.disabled = true; try { CF().mod.report(id, acctId(), text); } catch (e) { } await modal('', '<p>' + esc(L('lv.chat.reported')) + '</p>', [{ k: 'ok', t: L('lv.ok'), main: 1 }]); };
}
function chatInit() {
  const C = CF(), inp = $p('#lv-chat-in'), btn = $p('[data-a=chat]'); if (!inp || !btn) return;
  if (!C) { inp.disabled = btn.disabled = true; return; }
  const muted = C.mod.muted(acctId());
  if (muted) { inp.disabled = btn.disabled = true; inp.placeholder = L('lv.chat.muted'); }
  chatLine(L('lv.fake') + ' 7', L('lv.chat.fake1'), 'fake7', true);
  const send = async () => {
    const t = inp.value.trim(); if (!t || C.mod.muted(acctId())) return;
    const r = C.check(t, { teen: rating() === 'teen' });
    ST.chatLast = r;
    if (!r.ok) { inp.value = ''; await modal('', '<p>' + esc(L('lv.chat.blocked')) + '</p>', [{ k: 'ok', t: L('lv.ok'), main: 1 }]); return; }   // 청소년판·19금판 모두 걸린 말은 안 보임(서버 전)
    chatLine(heroName() || L('lv.b.me'), t, '', false); inp.value = '';
  };
  btn.onclick = send; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
}

/* ---------- D1 핵 두 단계(공통 5-1): 판 끝에 기기 검사 → 걸리면 그 판 무효 + 경고. 서버 재계산 어긋남 → 멀티 정지(fair1211.js) ---------- */
const FAIR = () => window.Fair1211;
function fairBanned() { try { return !!(FAIR() && FAIR().log.banned()); } catch (e) { return false; } }
function showBan() { const F = FAIR(); return modal(F.L('fair.ban.title'), '<p>' + esc(F.L('fair.ban.body')) + '</p>', [{ k: 'ok', t: F.L('fair.ok'), main: 1 }]); }
function fairCheck() {
  const F = FAIR(), S = SIM(); if (!F || !ST.sim) return { ok: true, why: [] };
  const integ = window.LABVS_INTEGRITY1211 || (/[?&]test=labvs_integrity_fail\b/.test(Q0) ? 'fail' : null);
  return F.deviceCheck({ cfg: ST.cfg, sideN: S.SIDE_N, cavMax: Math.floor(S.SIDE_N * S.CAV_MAX), steps: ST.sim.step, hz: S.HZ, wallMs: Date.now() - (ST.battleT0 || Date.now()), speed: ST.speed, manual: !!ST.manual, integrity: integ });
}
const MQ = () => window.MatchQ1211;
const NPC = () => window.AINpc1211;    // E2 AI 세 사람(ainpc1211.js)
const TN = () => window.Taunt1211;     // E4 정해진 문구(taunt1211_txt.js)
/* 가짜 대기열: 시험 = window.LABVS_FAKEQ1211 [{ elo, t0(내가 들어온 때 기준 초, 음수 = 먼저 옴), speed·platform·rating·game(빠지면 나와 같음) }]
   · ?test=labvs_found=N = 내 점수와 같은 가짜가 N초에 들어옴(예전 시험 고리) · 없으면 내 점수 둘레 가짜 6명 */
function fakeQ(me) {
  const fq = window.LABVS_FAKEQ1211, fa = window.LABVS_FOUND1211 != null ? window.LABVS_FOUND1211 : (/[?&]test=labvs_found=(\d+)/.exec(Q0) || [])[1];
  const fill = e => Object.assign({ platform: me.platform, rating: me.rating, speed: me.speed, game: me.game }, e, { t0: me.t0 + (+e.t0 || 0), fake: 1 });
  if (Array.isArray(fq)) return fq.map(fill);
  if (fa != null) return [fill({ elo: me.elo, t0: +fa })];
  return MQ().fakeQueue(me, Math.random, 6);
}
function searchHuman() {
  if (MM.on) return; MM.on = true; MM.t0 = nowMs(); MM.sugg = false;
  MM.me = { elo: myElo(), t0: 0, platform: platform(), rating: rating(), speed: ST.speed, game: 'labvs1211:' + ST.mode };
  MM.q = fakeQ(MM.me);
  const box = $p('#lv-mm'); box.style.display = 'block';
  $p('[data-a=human]').disabled = true;
  every(250, async () => {
    if (!MM.on) return; const t = (nowMs() - MM.t0) / 1000;
    box.textContent = L('lv.search', { t: mmss(t), d: MQ().span(t) }) + ' · ' + speedName();   // 같은 판·연령판·속도·모드끼리만
    const hit = MQ().pick(MM.me, MM.q, t);
    if (hit) { MM.on = false; if (modal.last && modal.last.isConnected) modal.last.__close('found'); return foundHuman(t, hit); }
    if (t >= 30 && !MM.sugg) {
      MM.sugg = true;
      const lv = await aiPicker(true);
      if (!MM.on && lv === 'found') return;
      if (lv >= 0) { MM.on = false; clearTimers(); startPrep({ ai: lv }); }   // 아니면 계속 기다리기
    }
  });
}
function foundHuman(t, hit) {
  clearTimers(); const g = Rank.grade(myElo()), oe = Math.round(MQ().eloOf(hit));
  const name = L('lv.fake') + ' ' + (hit.name || (1 + Math.floor(Math.random() * 90)));
  ST.lastMatch = { t, span: MQ().span(t), oppSpan: MQ().span(t - hit.t0), me: MM.me.elo, opp: oe };   // 시험 확인용
  startPrep({ ai: -1, opp: { name, elo: oe, human: true, wide: Rank.grade(oe) - g, speed: ST.speed } });   // 등급 위·아래는 보이기만(짝짓기에 안 씀)
}
/* AI 단계 고르기(정중앙). fromWait: 30초 제안이면 왼쪽 「계속 기다리기」 */
function aiPicker(fromWait) {
  const d = Rank.load(), n = Rank.aiToday(d); let pick = d.aiLv;
  const body = (fromWait ? '<p>' + esc(L('lv.ai.wait')) + '</p>' : '') + '<p>' + esc(L('lv.ai.pick', { n: Math.min(n, AI_DAY_MAX) })) + '</p>' + (n >= AI_DAY_MAX ? '<p style="color:#f3d27a">' + esc(L('lv.ai.practice')) + '</p>' : '');
  const lvBtns = '<div class="lv-lv">' + [0, 1, 2].map(i => '<button data-lv="' + i + '" class="' + (i === pick ? 'on' : '') + '">' + '<span class="nm">' + esc(L('lv.ai.' + i)) + (NPC() ? ' · ' + esc(NPC().name(i)) : '') + '</span><span class="py">' + esc(L('lv.ai.pay', { w: AI_PAY.win[i], l: AI_PAY.lose[i] })) + '</span></button>').join('') + '</div>';
  const p = modal('', body, [{ k: 'x', t: fromWait ? L('lv.ai.keep') : L('lv.cancel') }, { k: 'go', t: L('lv.start'), main: 1 }], lvBtns);
  const o = modal.last; const w0 = o.querySelector('.w'); if (w0) w0.classList.add('lv-wide');
  /* 이름 줄·상금 줄은 각각 한 줄(줄바꿈 금지) — 넘치면 글자 크기를 줄임 */
  const fit = () => o.querySelectorAll('.lv-lv .nm, .lv-lv .py').forEach(e => { e.style.fontSize = ''; let f = parseFloat(getComputedStyle(e).fontSize) || 14; while (e.scrollWidth > e.clientWidth + 1 && f > 9) { f -= 0.5; e.style.fontSize = f + 'px'; } });
  fit(); requestAnimationFrame(fit);
  o.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { pick = +b.dataset.lv; o.querySelectorAll('[data-lv]').forEach(x => x.classList.toggle('on', x === b)); });
  return p.then(k => { if (k === 'go') { const d2 = Rank.load(); d2.aiLv = pick; Rank.save(d2); return pick; } return k === 'found' ? 'found' : -1; });
}

/* ---------- 본편 값(붕괴전, 설계서 4-1) ---------- */
function mainVals() {
  const st = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
  let comp = [30, 30, 30, 30, 30], pw = 1;
  try {
    if (typeof army === 'function' && typeof UNITS !== 'undefined') {
      const a = army(), m = { spear: 0, shield: 1, bow: 2, xbow: 2, gun: 3, rifle: 3, cannon: 3, cav: 4 }; const c = [0, 0, 0, 0, 0]; let tot = 0, pp = 0;
      for (const u of UNITS) { const n = +a[u.k] || 0; if (n > 0 && m[u.k] != null) { c[m[u.k]] += n; tot += n; pp += n * (u.pow || 1); } }
      if (tot > 0) { comp = c.map(v => v * SIM().SIDE_N / tot); pw = pp / tot; }
    }
  } catch (e) { }
  let am = 1; try { if (typeof armyMult === 'function') am = armyMult(); } catch (e) { }
  let job = 1; try { if (typeof hasProf === 'function') { if (hasProf('sword')) job = 1.2; else if (hasProf('martial', 'fighter', 'boxer')) job = 1.15; else if (hasProf('captain')) job = 1.1; } } catch (e) { }
  return { comp: SIM().fillComp(comp), pow: clamp(pw * am, 0.5, 2.5), job, tong: st('tac'), mu: st('str'), kt: techMap(), hpS: 1 };
}
/* 본편 테크 → 실험실 KTECH 7개 — 임시 대응표(설계서 1절 「대응표 없음」). 이름 낱말로만 맞춤. master 확인 필요 */
function techMap() {
  const kt = { warcry: false, horse: false, hbow: false, mounted: false, ram: false, shield: false, paper: false };
  try {
    if (!hasG() || !Array.isArray(G.p.techs) || typeof TECH === 'undefined') return kt;
    const RX = { horse: /기마|마술|말 기르/, hbow: /궁기|기사|말 위 활/, mounted: /마상|무예/, warcry: /호령|군령|지휘/, ram: /충차|공성/, shield: /방패/, paper: /지갑|종이|갑옷/ };
    for (const t of G.p.techs) { const n = String((TECH[t] && (TECH[t].n || TECH[t].name)) || t); for (const k in RX) if (RX[k].test(n)) kt[k] = true; }
  } catch (e) { }
  return kt;
}

/* ---------- 30초 편성(설계서 5절) ---------- */
let PREP = null;
function startPrep(o) {
  clearTimers(); stopLoop();
  const S = SIM(), d = Rank.load(), mk = ST.mode === 'collapse' ? 'col' : 'bal';
  ST.ai = o.ai; ST.quit = false; ST.sim = null; ST.cfg = null;
  ST.opp = o.ai >= 0 ? { name: NPC() ? NPC().tag(o.ai, L('lv.ai.' + o.ai)) : L('lv.ai.tag', { l: L('lv.ai.' + o.ai) }), elo: null, ai: true, lv: o.ai } : o.opp;   // AI 는 순위 점수 없음(B1) · E2 이름 「AI · 고수 · 암행어사 이몽룡」
  const seed = ((/[?&]test=labvs_seed=(\d+)/.exec(Q0) || [])[1] >>> 0) || ((Date.now() ^ (Math.random() * 4294967296)) >>> 0);
  const mv = ST.mode === 'collapse' ? mainVals() : null;
  const last = d.last[mk];
  PREP = { t0: Date.now(), seed, mv, ready: false, both: 0, comp: mv ? mv.comp.slice() : (last && last.comp ? last.comp.slice() : [30, 30, 30, 30, 30]), form: last ? last.form | 0 : 0, locked: !!mv };
  ST.phase = 'prep';
  const cavMax = Math.floor(S.SIDE_N * S.CAV_MAX);
  const cnt = [0, 1, 2, 3, 4].map(i => '<span>' + esc(L('lv.u' + i)) + '</span><button data-d="-5" data-i="' + i + '">-</button><span class="n" id="lv-n' + i + '"></span><button data-d="5" data-i="' + i + '">+</button>').join('');
  panel('<div class="lv-box" style="left:1%;top:12%;width:19%"><b>' + esc(L('lv.prep.troops', { n: S.SIDE_N })) + '</b><div class="lv-cnt" style="margin-top:.5em">' + cnt + '</div><div id="lv-left" style="margin-top:.5em"></div>' +
    (PREP.locked ? '<div style="margin-top:.4em;font-size:.85em;opacity:.85">' + esc(L('lv.prep.locked')) + '</div>' : '<div style="margin-top:.3em;font-size:.8em;opacity:.75">' + esc(L('lv.cavmax', { n: cavMax })) + '</div>') +
    '<div class="lv-ps" style="margin-top:.6em;display:flex;gap:.3em;flex-wrap:wrap">' + [0, 1, 2].map(i => '<button data-ps="' + i + '" style="padding:.2em .5em">' + esc(L('lv.ps', { n: i + 1 })) + '</button>').join('') + '<button data-a="pssave" style="padding:.2em .5em">' + esc(L('lv.ps.save')) + '</button></div></div>' +
    '<div class="lv-box" style="right:1%;top:12%;width:17%"><b>' + esc(L('lv.prep.form')) + '</b><div class="lv-forms" style="margin-top:.5em">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => '<button data-f="' + i + '">' + esc(L('lv.f' + i)) + '</button>').join('') + '</div>' +
    (mv ? '<div style="margin-top:.6em;font-size:.82em;opacity:.9">' + esc(L('lv.prep.sum', { j: mv.job.toFixed(2), p: mv.pow.toFixed(2), t: Math.round(mv.tong), m: Math.round(mv.mu), k: Object.values(mv.kt).filter(Boolean).length })) + '</div>' : '') + '</div>' +
    '<div class="lv-row"><button data-a="quit">' + esc(L('lv.prep.quit')) + '</button><div class="lv-mid"><button data-a="last">' + esc(L('lv.prep.last')) + '</button><button data-a="reset">' + esc(L('lv.prep.reset')) + '</button></div><button class="main" data-a="ready">' + esc(L('lv.prep.ready')) + '</button></div>');
  const refresh = () => {
    let tot = 0; for (let i = 0; i < 5; i++) { $p('#lv-n' + i).textContent = PREP.comp[i]; tot += PREP.comp[i]; }
    $p('#lv-left').textContent = L('lv.prep.left', { n: S.SIDE_N - tot });
    PANEL.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', +b.dataset.f === PREP.form));
    PANEL.querySelectorAll('[data-d]').forEach(b => b.disabled = PREP.locked || PREP.ready);
    $p('[data-a=last]').disabled = PREP.locked || PREP.ready || !last; $p('[data-a=reset]').disabled = PREP.locked || PREP.ready; $p('[data-a=ready]').disabled = PREP.ready;
    prepPreview();
  };
  PANEL.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, dd = +b.dataset.d; const tot = PREP.comp.reduce((a, c) => a + c, 0);
    let v = PREP.comp[i] + dd; if (dd > 0) v = Math.min(v, PREP.comp[i] + (S.SIDE_N - tot)); if (i === 4 && ST.mode !== 'collapse') v = Math.min(v, cavMax);
    PREP.comp[i] = clamp(v, 0, S.SIDE_N); refresh();
  });
  PANEL.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if (PREP.ready) return; PREP.form = +b.dataset.f; refresh(); });
  $p('[data-a=last]').onclick = () => { if (last) { PREP.comp = last.comp.slice(); PREP.form = last.form | 0; refresh(); } };
  $p('[data-a=reset]').onclick = () => { PREP.comp = [30, 30, 30, 30, 30]; PREP.form = 0; refresh(); };
  /* E1 프리셋 3개: 한 번 누르면 병과 비율 + 진형(붕괴전은 병력이 본편 값이라 진형만) · [프리셋 저장] = 지금 편성을 칸에 */
  const presets = () => { const d2 = Rank.load(); const a = (d2.presets || {})[mk]; return Array.isArray(a) && a.length === 3 ? a : PRESET0.map(x => ({ comp: x.comp.slice(), form: x.form })); };
  PANEL.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => {
    if (PREP.ready) return; const ps = presets()[+b.dataset.ps]; if (!ps) return;
    if (!PREP.locked) PREP.comp = S.fillComp(ps.comp, S.SIDE_N, ST.mode === 'collapse' ? null : S.CAV_MAX).slice();
    PREP.form = ps.form | 0; refresh();
  });
  $p('[data-a=pssave]').onclick = async () => {
    if (PREP.ready) return;
    const p = modal('', '<p>' + esc(L('lv.ps.save.q')) + '</p>', [{ k: 'x', t: L('lv.cancel') }], '<div class="lv-lv">' + [0, 1, 2].map(i => '<button data-pss="' + i + '">' + esc(L('lv.ps', { n: i + 1 })) + '</button>').join('') + '</div>');
    const o = modal.last; o.querySelectorAll('[data-pss]').forEach(b => b.onclick = () => o.__close('s' + b.dataset.pss));
    const k = await p; if (!/^s\d$/.test(k)) return;
    const d2 = Rank.load(); d2.presets = d2.presets || {}; const a = presets(); a[+k[1]] = { comp: PREP.comp.slice(), form: PREP.form }; d2.presets[mk] = a; Rank.save(d2);
  };
  $p('[data-a=ready]').onclick = () => { PREP.ready = true; PREP.both = Date.now(); refresh(); };   // AI·가짜 상대는 처음부터 준비 완료 → 3초 뒤 시작
  $p('[data-a=quit]').onclick = async () => { const k = await modal('', '<p>' + esc(L('lv.prep.quit.q')) + '</p>', [{ k: 'x', t: L('lv.cancel') }, { k: 'quit', t: L('lv.lobby.exit'), main: 1 }]); if (k === 'quit') { ST.quit = true; finishQuit(); } };
  refresh();
  PREP.tick = () => {
    if (ST.phase !== 'prep') return;
    const left = PREP_SEC - (Date.now() - PREP.t0) / 1000;
    const bothLeft = PREP.ready ? BOTH_READY_SEC - (Date.now() - PREP.both) / 1000 : 99;
    if (left <= SIL_SEC && !PREP.oppFront) { PREP.oppFront = oppFrontRow(); PREP.silRows = 1; }   // E1: 남은 15초가 되는 순간 상대 앞줄 1줄만(서버도 이때만 보냄)
    if (left <= DRUM_SEC && left > 0) {   // E1: 북 — 남은 10초부터 점점 빨라짐(1초 → 0.25초 간격). 소리 0: 소리 자리만, 화면은 박동
      const gap = 250 + 750 * Math.max(0, left) / DRUM_SEC, now = Date.now();
      if (!PREP.beatAt || now - PREP.beatAt >= gap) { PREP.beatAt = now; PREP.drumN = (PREP.drumN || 0) + 1; try { if (window.LabVsSfx1211 && window.LabVsSfx1211.drum) window.LabVsSfx1211.drum(PREP.drumN); } catch (e) { } }
    }
    prepPreview(left, PREP.ready ? bothLeft : null);
    if (left <= 0 || bothLeft <= 0) beginBattle();
  };
  every(100, () => PREP.tick());
}
function prepPreview(left, bothLeft) {
  if (!G2 || !PREP) return; const S = SIM();
  const comp = S.fillComp(PREP.comp, S.SIDE_N, ST.mode === 'collapse' ? null : S.CAV_MAX);
  const sim = S.create({ seed: 1, mode: ST.mode, sides: [{ comp, form: PREP.form }, { comp: [30, 30, 30, 30, 30] }] });
  drawField(sim, { hideEnemy: true });
  if (PREP.oppFront) drawSilhouettes(PREP.oppFront);
  hud(sim, { timer: left == null ? PREP_SEC - (Date.now() - PREP.t0) / 1000 : left, prep: true });
  if (PREP.beatAt && Date.now() - PREP.beatAt < 260) drumPulse((Date.now() - PREP.beatAt) / 260);
  if (bothLeft != null && bothLeft < 9) bigText(L('lv.prep.both', { n: Math.max(0, Math.ceil(bothLeft)) }), CH * 0.5, 30);
}
/* E1 실루엣: 상대 편성을 15초 순간에 정함(beginBattle 과 같은 씨앗 줄 → 실제 상대와 같은 자리). 앞줄 = 가운데 선에 가장 가까운 줄 하나(병과 모양만) */
function oppFrontRow() {
  try {
    const S = SIM(), mv = PREP.mv, comp = S.fillComp(PREP.comp, S.SIDE_N, ST.mode === 'collapse' ? null : S.CAV_MAX);
    const oppLv = ST.opp && ST.opp.ai ? ST.opp.lv : 1, r = S.mulberry32(PREP.seed ^ 0x5bd1e995);
    const opComp = mv ? comp.slice() : S.aiComp(oppLv, r);
    const sim = S.create({ seed: PREP.seed, mode: ST.mode, sides: [{ comp, form: PREP.form }, { comp: opComp, form: 0, ai: oppLv }] });
    const us = sim.U.filter(u => u.side === 1 && u.alive && u.t !== S.HERO), mid = S.FH / 2;
    if (!us.length) return [];
    const dmin = Math.min.apply(null, us.map(u => Math.abs(u.y - mid)));
    return us.filter(u => Math.abs(u.y - mid) <= dmin + 1.2).map(u => ({ x: u.x, y: u.y, t: u.t, face: u.face }));
  } catch (e) { return []; }
}
function drawSilhouettes(list) {
  const g = G2, sc = VIEW.sc; if (!g) return;
  g.save(); g.filter = 'blur(1px) grayscale(1) brightness(2.6)'; g.globalAlpha = 0.6;   // 어두운 가림막 위 흐린 밝은 그림자(병과 모양만)
  for (const u of list) {
    const x = wx(u.x), y = wy(u.y), im = spr(SPR_K[u.t]);
    if (im) { const h = SPR_H[u.t] * sc, w = h * (im.naturalWidth || im.width) / (im.naturalHeight || im.height); g.save(); g.translate(x, y); if (Math.cos(u.face) < 0) g.scale(-1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); }
    else { g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, 0.8 * sc, 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
  g.fillStyle = 'rgba(243,231,201,.75)'; g.font = '16px ' + FONT; g.textAlign = 'center'; g.fillText(L('lv.prep.sil'), CW / 2, wy(SIM().FH * 0.44));
}
function drumPulse(k) {   // 북 박동: 화면 테두리 빛 + 북 표(소리 0)
  const g = G2; if (!g) return; const a = 0.55 * (1 - k);
  g.save(); g.strokeStyle = 'rgba(196,64,47,' + a + ')'; g.lineWidth = 10 + 10 * (1 - k); g.strokeRect(4, TOP + 2, CW - 8, CH - TOP - 6);
  g.fillStyle = 'rgba(243,210,122,' + (0.35 + a) + ')'; g.beginPath(); g.ellipse(CW / 2 + 90, 30, 14 + 6 * (1 - k), 10 + 4 * (1 - k), 0, 0, Math.PI * 2); g.fill(); g.restore();
}
function finishQuit() { stopLoop(); clearTimers(); ST.voided = null; const res = { win: 1, why: 'quit', f: [0, 1], alive: [0, 0] }; ST.phase = 'result'; resultScreen(res, true); }

/* ---------- 전투 ---------- */
let RAF = 0, ACC = 0, LAST = 0, FX = [], EVI = 0, LEADS = -1e9, VACC = 0;
function stopLoop() { if (RAF) cancelAnimationFrame(RAF); RAF = 0; }
function beginBattle() {
  clearTimers(); const S = SIM(), d = Rank.load(), mk = ST.mode === 'collapse' ? 'col' : 'bal';
  const comp = S.fillComp(PREP.comp, S.SIDE_N, ST.mode === 'collapse' ? null : S.CAV_MAX);
  d.last[mk] = { comp, form: PREP.form }; Rank.save(d);
  const r = S.mulberry32(PREP.seed ^ 0x5bd1e995);
  const oppLv = ST.opp.ai ? ST.opp.lv : 1;       // 가짜 사람 상대는 서버가 없어 중수 AI 가 대신 둠(시험용)
  const mv = PREP.mv;
  const me = Object.assign({ comp, form: PREP.form, name: heroName() }, mv ? { pow: mv.pow, job: mv.job, tong: mv.tong, mu: mv.mu, kt: mv.kt, hpS: mv.hpS } : {});
  const op = Object.assign({ comp: mv ? comp.slice() : S.aiComp(oppLv, r), form: 0, ai: oppLv, name: ST.opp.name }, mv ? { pow: mv.pow, job: mv.job, tong: mv.tong, mu: mv.mu, kt: mv.kt, hpS: mv.hpS } : {});   // 붕괴전 AI = 사람 값 거울(설계서 6-2)
  ST.cfg = { seed: PREP.seed, mode: ST.mode, speed: ST.speed, sides: [me, op] };   // speed: 리플레이·영상은 이 속도 그대로 다시 봄(계산에는 안 씀)
  ST.sim = S.create(ST.cfg); ST.phase = 'battle'; FX = []; EVI = 0; LEADS = -1e9; ST.taunts = []; TNT = -1e9; CHEERS = -1e9; ST.voided = null; ST.battleT0 = Date.now();
  if (ST.opp.ai && NPC()) FX.push({ k: 'text', s: NPC().name(ST.opp.lv) + ' · ' + NPC().start(ST.opp.lv), t: 0, dur: 3.2, small: 1 });   // E2 시작 기합(글만, 소리 0)
  panel('<div class="lv-fbar">' + (TN() ? '<button data-a="taunt">' + esc(TN().L('tn.btn')) + '</button>' : '') + '<button data-o="back">' + esc(L('lv.b.back')) + '</button><button data-o="hold">' + esc(L('lv.b.hold')) + '</button>' +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => '<button data-f="' + i + '">' + esc(L('lv.f' + i)) + '</button>').join('') +
    '<button data-o="rally">' + esc(L('lv.b.rally')) + '</button><button class="main" data-o="adv">' + esc(L('lv.b.adv')) + '</button></div>');
  PANEL.querySelectorAll('[data-f]').forEach(b => b.onclick = () => cmd('form', +b.dataset.f));
  PANEL.querySelectorAll('[data-o]').forEach(b => b.onclick = () => b.dataset.o === 'rally' ? cmd('rally') : cmd('order', b.dataset.o));
  const tb = $p('[data-a=taunt]'); if (tb) tb.onclick = () => tauntPick();
  syncBar(); LAST = performance.now(); ACC = 0;
  if (!ST.manual) RAF = requestAnimationFrame(loop); else drawBattle();
}
/* E4 정해진 문구: 목록에서 골라 말풍선. 계산(시뮬) 입력이 아니라 ST.taunts 에 걸음·번호만 적음 → 같은 시드 결과·Unity 리플레이 형식과 무관. 서버로는 번호만 */
let TNT = -1e9, CHEERS = -1e9;
async function tauntPick() {
  const T = TN(); if (!T || !ST.sim || ST.sim.done) return;
  const p = modal(T.L('tn.title'), '', [{ k: 'x', t: T.L('tn.cancel') }], '<div class="lv-tn" style="display:grid;grid-template-columns:1fr 1fr;gap:.4em;margin:.6em 0">' + T.LIST.filter(x => x.where === 'match').map(x => '<button data-tn="' + x.n + '" style="text-align:center">' + esc(T.text(x.n)) + '</button>').join('') + '</div>');
  const o = modal.last; o.querySelectorAll('[data-tn]').forEach(b => b.onclick = () => o.__close('t' + b.dataset.tn));
  const k = await p; if (!/^t\d+$/.test(k)) return; sayTaunt(0, +k.slice(1));
}
function sayTaunt(side, n) {
  const T = TN(), S = SIM(); if (!T || !T.valid(n) || !ST.sim) return false;
  if (side === 0 && ST.sim.step - TNT < T.COOL_SEC * S.HZ) return false; if (side === 0) TNT = ST.sim.step;
  ST.taunts.push({ s: ST.sim.step, side, n });
  FX.push({ k: 'text', s: (side === 0 ? L('lv.b.me') : (ST.opp ? ST.opp.name : '')) + ' · ' + T.text(n), t: 0, dur: 2.6, small: 1 });
  if (ST.manual) drawBattle(); return true;
}
function cmd(k, v) { if (!ST.sim || ST.sim.done) return; SIM().input(ST.sim, 0, k, v); syncBar(); }
function syncBar() {
  if (!ST.sim || !PANEL) return;
  PANEL.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', +b.dataset.f === ST.sim.form[0]));
  PANEL.querySelectorAll('[data-o]').forEach(b => b.classList.toggle('on', b.dataset.o === ST.sim.order[0]));
}
function loop(now) {
  RAF = 0; if (!ST.sim || ST.phase !== 'battle') return;
  const S = SIM(); ACC += Math.min(0.1, (now - LAST) / 1000) * (ST.speed || 1); LAST = now; let n = 0;
  while (ACC >= S.DT && n < 4 && !ST.sim.done) { S.stepOnce(ST.sim); ACC -= S.DT; n++; }
  drawBattle(); syncBar();
  if (ST.sim.done) { setTimeout(() => endBattle(), 1200); return; }
  RAF = requestAnimationFrame(loop);
}
function advance(steps) { const S = SIM(); for (let i = 0; i < steps && ST.sim && !ST.sim.done; i++) S.stepOnce(ST.sim); drawBattle(); }
function endBattle() {
  if (ST.phase !== 'battle') return; ST.phase = 'result';
  const r = ST.sim.result; const fc = fairCheck(); ST.voided = fc.ok ? null : fc.why;   // D1 1차: 기기 검사에 걸리면 그 판 무효
  saveReplay(); resultScreen(r, false);
}
function saveReplay() {
  try { const a = JSON.parse(ls.get(RP_KEY) || '[]'); const cfg = JSON.parse(JSON.stringify(ST.cfg)); a.unshift({ v: SIM().VER, at: Date.now(), cfg, inputs: ST.sim.inputs.filter(e => e.side === 0), taunts: (ST.taunts || []).slice(), res: ST.sim.result, hash: SIM().stateHash(ST.sim), voided: ST.voided || null, opp: ST.opp }); ls.set(RP_KEY, JSON.stringify(a.slice(0, 5))); } catch (e) { }
}
/* 끝난 이유를 이긴 쪽·진 쪽에 맞게(12/11 2차: 지고도 「상대 전멸」이 뜨던 문제). 0쪽 = 우리 편 */
function whyKey(r, quit) {
  if (quit) return 'quit';
  if (r.why === 'wipe' || r.why === 'hero') return r.why + '.' + (r.win === 0 ? 'op' : r.win === 1 ? 'me' : 'both');
  return r.why === 'time' ? 'time' : String(r.why);
}
function resultScreen(r, quit) {
  stopLoop(); clearTimers();
  const res = r.win === 0 ? 1 : r.win === 1 ? 0 : 0.5;
  const voided = !quit && !!ST.voided;
  const rk = voided ? { before: myElo(), after: myElo(), delta: 0, practice: false, aiN: Rank.aiToday(Rank.load()), nyang: 0, ai: !!ST.opp.ai, voided: true }   // 무효: 순위 점수·냥·AI 판 수 모두 그대로
    : Rank.apply(ST.mode, ST.opp.elo, res, { ai: !!ST.opp.ai, lv: ST.opp.lv, quit });
  if (ST.sim && !quit) { FX = FX.filter(f => f.k !== 'text'); drawBattle(); } else drawBg('');
  const g = Rank.grade(rk.after), ttl = r.win === 0 ? L('lv.r.win') : r.win === 1 ? L('lv.r.lose') : L('lv.r.draw');
  const lines = [
    L('lv.r.why.' + whyKey(r, quit)),
    !quit && r.why === 'wipe' && r.win >= 0 && ST.sim && ST.sim.U[ST.sim.hero[r.win === 0 ? 1 : 0]].alive ? L('lv.r.why.flee.' + (r.win === 0 ? 'op' : 'me')) : '',
    r.f ? L('lv.r.alive', { a: Math.round(r.f[0] * 100), b: Math.round(r.f[1] * 100) }) : '',
    voided ? FAIR().L('fair.r.void') : '',
    voided ? '' : ST.opp.ai ? '' : L('lv.r.score', { a: fmtN(rk.before), b: fmtN(rk.after), d: (rk.delta >= 0 ? '+' : '') + rk.delta }) + ' · ' + Rank.gName(g),
    voided ? '' : ST.opp.ai ? (rk.practice ? L('lv.r.practice') : L('lv.r.ai', { y: rk.nyang, n: Math.min(rk.aiN, AI_DAY_MAX) })) : (ST.opp.wide > 0 ? L('lv.vs.up') : ST.opp.wide < 0 ? L('lv.vs.down') : L('lv.lobby.noserver')),
    !voided && ST.opp.ai && !rk.practice && window.WarWallet1211 ? L('lv.r.wallet', { n: fmtN(window.WarWallet1211.balance()) }) : '',
    ST.sim && !quit ? L('lv.r.saved', { s: ST.cfg.seed, n: ST.sim.inputs.filter(e => e.side === 0).length }) : ''
  ].filter(Boolean);
  panel('<div class="lv-box" style="left:25%;right:25%;top:22%;text-align:center;padding:2% 2%"><div style="font-size:clamp(22px,3.4vw,44px);font-weight:700;color:#f3d27a">' + esc(ttl) + '</div>' +
    '<div style="margin:.3em 0 .6em;opacity:.9">' + esc(ST.opp.name) + ' · ' + esc(modeName()) + ' · ' + esc(speedName(ST.cfg && ST.cfg.speed)) + '</div>' + lines.map(s => '<div style="margin:.25em 0">' + esc(s) + '</div>').join('') + '</div>' +
    '<div class="lv-row"><button data-a="home">' + esc(L('lv.r.home')) + '</button><button class="main" data-a="again">' + esc(L('lv.r.again')) + '</button></div>');
  ST.lastResult = { r, rk };
  if (voided) {   // 정중앙 경고(처벌 없음). 30일 안 3번이면 서버 검토 우선순위만 올림
    const F = FAIR(), w = F.log.warn(ST.voided, ST.cfg && ST.cfg.seed); ST.lastResult.warn = w;
    modal(F.L('fair.void.title'), '<p>' + esc(F.L('fair.void.body')) + '</p><p>' + esc(F.L('fair.void.tip')) + '</p><p style="opacity:.75;font-size:.9em">' + esc(F.L('fair.void.count', { n: w.n })) + '</p>', [{ k: 'ok', t: F.L('fair.ok'), main: 1 }]);
  }
  $p('[data-a=home]').onclick = () => closeRoot();
  $p('[data-a=again]').onclick = () => lobby();
}

/* ---------- 그리기 ---------- */
let VIEW = null;
let ZOOM = null;   // 확대 캡처용 { z, cx, cy } (화면 그리기만 — 계산과 무관)
function view() {
  const S = SIM(); const avail = CH - TOP - BOT - 48; const sc = Math.min((CW - 40) / S.FW, avail / S.FH);
  const w = S.FW * sc, h = S.FH * sc;
  if (ZOOM) { const z = sc * ZOOM.z; return VIEW = { sc: z, x0: CW / 2 - ZOOM.cx * z, y0: TOP + 4 + avail / 2 - ZOOM.cy * z, w: S.FW * z, h: S.FH * z }; }
  return VIEW = { sc, x0: (CW - w) / 2, y0: TOP + 4, w, h };
}
/* 병사 그림: 기존 2D 전투(corps.js · vsbattle.js)가 쓰는 병과별 그림 img/u_*.webp · 공격 틀 a_*.webp 를 그대로 씀(새로 그리지 않음) */
const SPR_K = ['u_spear', 'u_shield', 'u_bow', 'u_gun', 'u_cav', 'u_gen'], SPR_H = [3.9, 3.9, 3.9, 3.9, 5.0, 6.6];
const SPR = {};
function spr(k) {
  const G0 = window.IMG; if (G0 && G0[k] && G0[k].complete && G0[k].naturalWidth) return G0[k];
  let im = SPR[k]; if (!im) { im = SPR[k] = new Image(); im.decoding = 'async'; im.src = 'img/' + k + '.webp'; }
  return im.complete && im.naturalWidth ? im : null;
}
/* 쪽 색 틴트(12/11 3차): 같은 그림을 쓰면 두 쪽이 모두 붉은 옷 → 파랑 쪽(우리 편) 그림의 붉은 옷 색만 푸른색으로 바꿔 옷으로도 갈리게.
   새로 그리지 않고 기존 그림 화소의 색상(hue)만 돌림. 얼굴·말·나무 같은 붉은 기 적은 색은 그대로(채도·밝기 조건). 그림마다 한 번 만들어 둠 */
const TINT = new Map();
function tinted(im) {
  let c = TINT.get(im); if (c !== undefined) return c || im;
  try {
    c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 10) continue; const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx, s = mx ? (mx - mn) / mx : 0;
      if (mx !== r || s <= 0.42 || v <= 0.3) continue;                 // 붉은 계열만(가장 센 빛이 빨강)
      let h = 60 * ((g - b) / ((mx - mn) || 1)); if (h < 0) h += 360;     // 0~360
      if (!(h >= 345 || h <= 12)) continue;
      const ns = Math.min(1, s * 0.95), nv = Math.min(1, v * 1.05), H = 215 / 60, f = H - 3, p = nv * (1 - ns), q = nv * (1 - ns * f), t = nv * (1 - ns * (1 - f));   // 색상 215도(푸른색)
      a[i] = p * 255; a[i + 1] = q * 255; a[i + 2] = nv * 255; void t;
    }
    x.putImageData(d, 0, 0);
  } catch (e) { c = null; }   // 그림을 읽을 수 없으면 원래 그림 그대로
  TINT.set(im, c); return c || im;
}
function sprLoad() { SPR_K.forEach(k => { spr(k); spr('a_' + k.slice(2)); }); }
const wx = x => VIEW.x0 + x * VIEW.sc, wy = y => VIEW.y0 + y * VIEW.sc;
function drawBg(title, sub) {
  if (!G2) return; const g = G2;
  const grd = g.createLinearGradient(0, 0, 0, CH); grd.addColorStop(0, '#2a1a10'); grd.addColorStop(1, '#120c08'); g.fillStyle = grd; g.fillRect(0, 0, CW, CH);
  g.strokeStyle = 'rgba(201,162,74,.25)'; g.lineWidth = 2; g.strokeRect(14, 14, CW - 28, CH - 28);
  if (title) { g.fillStyle = '#f3d27a'; g.font = '700 34px ' + FONT; g.textAlign = 'center'; g.fillText(title, CW / 2, 60); }
  if (sub) { g.fillStyle = 'rgba(243,231,201,.8)'; g.font = '18px ' + FONT; g.textAlign = 'center'; g.fillText(sub, CW / 2, 92); }
}
function drawField(sim, o) {
  const g = G2, S = SIM(); if (!g) return; view();
  g.fillStyle = '#16100a'; g.fillRect(0, 0, CW, CH);
  const grd = g.createLinearGradient(0, VIEW.y0, 0, VIEW.y0 + VIEW.h); grd.addColorStop(0, '#4b5a2c'); grd.addColorStop(0.5, '#5a6a33'); grd.addColorStop(1, '#4e5e2e');
  g.fillStyle = grd; g.fillRect(VIEW.x0, VIEW.y0, VIEW.w, VIEW.h);
  // 들판 결(시드 없이 고정 무늬 — 계산과 무관)
  g.globalAlpha = 0.08; g.fillStyle = '#1d2a10';
  for (let i = 0; i < 90; i++) { const x = (i * 97.3) % S.FW, y = (i * 53.7) % S.FH; g.beginPath(); g.ellipse(wx(x), wy(y), 26, 9, 0.3, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(VIEW.x0, wy(S.FH / 2)); g.lineTo(VIEW.x0 + VIEW.w, wy(S.FH / 2)); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.strokeRect(VIEW.x0, VIEW.y0, VIEW.w, VIEW.h);
  // 쓰러진 병사(흐린 표)
  for (const u of sim.U) if (!u.alive && !(o && o.hideEnemy && u.side === 1)) { g.strokeStyle = u.side ? 'rgba(122,31,20,.45)' : 'rgba(31,63,128,.45)'; g.lineWidth = 1.5; const x = wx(u.x), y = wy(u.y); g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x + 3, y + 3); g.moveTo(x + 3, y - 3); g.lineTo(x - 3, y + 3); g.stroke(); }
  const live = sim.U.filter(u => u.alive && !(o && o.hideEnemy && u.side === 1)).sort((a, b) => a.y - b.y || a.id - b.id);   // 뒤(위)부터 그려 겹침이 자연스럽게
  for (const u of live) drawUnit(u, sim);
  if (o && o.hideEnemy) {
    g.fillStyle = 'rgba(14,10,6,.78)'; g.fillRect(VIEW.x0, VIEW.y0, VIEW.w, VIEW.h / 2);
    g.fillStyle = 'rgba(243,231,201,.65)'; g.font = '22px ' + FONT; g.textAlign = 'center'; g.fillText(L('lv.prep.hidden'), CW / 2, wy(S.FH * (PREP && PREP.oppFront && ST.phase === 'prep' ? 0.08 : 0.25)));   // 실루엣이 보이면 글을 위로(앞줄과 겹치지 않게)
    g.fillStyle = 'rgba(168,196,255,.75)'; g.font = '18px ' + FONT; g.fillText(L('lv.prep.drag'), CW / 2, wy(S.FH * 0.56));
  }
}
function drawUnit(u, sim) {
  const g = G2, S = SIM(), c = COL[u.side], x = wx(u.x), y = wy(u.y), sc = VIEW.sc;
  const ti = u.t === S.HERO ? 5 : u.t, base = SPR_K[ti], im0 = (u.atkT > 0 && spr('a_' + base.slice(2))) || spr(base), im = im0 && u.side === 0 ? tinted(im0) : im0;
  if (im) {   // 기존 2D 병과 그림 + 발밑 쪽 색 고리(파랑 = 우리 편 · 빨강 = 상대)
    const h = SPR_H[ti] * sc, w = h * (im.naturalWidth || im.width) / (im.naturalHeight || im.height), rr = (ti >= 4 ? 1.5 : 0.95) * sc;
    g.fillStyle = c.main; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(x, y, rr * 1.15, rr * 0.5, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = u.t === S.HERO ? '#f3d27a' : c.dark; g.lineWidth = u.t === S.HERO ? 2 : 1; g.stroke();
    if (u.t === S.HERO && sim.rallyT[u.side] > 0) { g.strokeStyle = 'rgba(243,210,122,' + (0.25 + 0.25 * Math.sin(sim.step * 0.4)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 22 * sc * 0.9, 0, Math.PI * 2); g.stroke(); }
    g.save(); g.translate(x, y + rr * 0.2); if (Math.cos(u.face) < 0) g.scale(-1, 1);
    if (ST.phase === 'prep') {   // E1 대기 모션(편성 화면 그림만): 숨 고르기 + 가끔 창 고쳐 쥐기·투구 끈 조이기처럼 몸을 짧게 기울임
      const tt = performance.now() / 1000 + u.id * 0.37, grip = Math.sin(tt * 0.9 + u.id) > 0.93;
      g.translate(0, Math.sin(tt * 2.2) * 0.35 * sc); if (grip) g.rotate(0.07 * Math.sin(tt * 10));
    }
    if (u.hitT > 0) g.globalAlpha = 0.55;
    g.drawImage(im, -w / 2, -h, w, h); g.restore(); g.globalAlpha = 1;
    if (u.t === S.HERO) {   // 총대장 깃발(쪽 색) + 체력
      const fx0 = x + w * 0.42, fy0 = y - h * 1.05; g.strokeStyle = '#3a2410'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx0, y - h * 0.4); g.lineTo(fx0, fy0); g.stroke();
      g.fillStyle = c.main; g.beginPath(); g.moveTo(fx0, fy0); g.lineTo(fx0 + h * 0.38, fy0 + h * 0.12); g.lineTo(fx0, fy0 + h * 0.24); g.fill();
      if (u.hp < u.hpMax) { g.fillStyle = '#2a1a10'; g.fillRect(x - 14, y + rr + 3, 28, 4); g.fillStyle = '#e9c46a'; g.fillRect(x - 14, y + rr + 3, 28 * u.hp / u.hpMax, 4); }
    }
    return;
  }
  // 그림이 아직 안 왔으면 예전 점 표시
  const r = (u.t === S.HERO ? 1.45 : u.t === 4 ? 0.95 : 0.62) * sc;
  if (u.t === S.HERO) {   // 총대장: 깃발 + 금테
    g.strokeStyle = '#3a2410'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + r * 0.6, y); g.lineTo(x + r * 0.6, y - r * 3.2); g.stroke();
    g.fillStyle = c.main; g.beginPath(); g.moveTo(x + r * 0.6, y - r * 3.2); g.lineTo(x + r * 2.4, y - r * 2.7); g.lineTo(x + r * 0.6, y - r * 2.2); g.fill();
    if (sim.rallyT[u.side] > 0) { g.strokeStyle = 'rgba(243,210,122,' + (0.25 + 0.25 * Math.sin(sim.step * 0.4)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 22 * sc * 0.9, 0, Math.PI * 2); g.stroke(); }
  }
  g.fillStyle = u.hitT > 0 ? '#fff4d8' : c.main; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = u.t === S.HERO ? '#f3d27a' : c.dark; g.lineWidth = u.t === S.HERO ? 2.5 : 1; g.stroke();
  // 병과 표시: 창=앞으로 선 · 검방=네모 · 궁=호 · 조총=점 · 기병=고리
  const fx = Math.cos(u.face), fy = Math.sin(u.face); g.strokeStyle = c.light; g.fillStyle = c.light; g.lineWidth = 1.3;
  if (u.t === 0) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + fx * r * 2.3, y + fy * r * 2.3); g.stroke(); }
  else if (u.t === 1) { g.fillRect(x + fx * r * 0.9 - 1.6, y + fy * r * 0.9 - 1.6, 3.2, 3.2); }
  else if (u.t === 2) { g.beginPath(); g.arc(x + fx * r * 0.6, y + fy * r * 0.6, r * 0.9, u.face - 1.1, u.face + 1.1); g.stroke(); }
  else if (u.t === 3) { g.beginPath(); g.arc(x + fx * r * 1.2, y + fy * r * 1.2, 1.4, 0, Math.PI * 2); g.fill(); }
  else if (u.t === 4) { g.beginPath(); g.arc(x, y, r * 0.55, 0, Math.PI * 2); g.stroke(); }
  if (u.t === S.HERO && u.hp < u.hpMax) { g.fillStyle = '#2a1a10'; g.fillRect(x - 12, y + r + 3, 24, 3); g.fillStyle = '#e9c46a'; g.fillRect(x - 12, y + r + 3, 24 * u.hp / u.hpMax, 3); }
}
function hud(sim, o) {
  const g = G2, S = SIM(), n = S.counts(sim);
  g.fillStyle = 'rgba(20,12,6,.92)'; g.fillRect(0, 0, CW, TOP); g.fillStyle = '#c9a24a'; g.fillRect(0, TOP - 2, CW, 2);
  const nameMe = heroName(), nameOp = ST.opp ? ST.opp.name : '';
  const bar = (x, w, f, col, right) => { g.fillStyle = '#2a1a10'; g.fillRect(x, 38, w, 10); g.fillStyle = col; if (right) g.fillRect(x + w * (1 - f), 38, w * f, 10); else g.fillRect(x, 38, w * f, 10); };
  g.textAlign = 'left'; g.font = '700 20px ' + FONT; g.fillStyle = COL[0].light; g.fillText(L('lv.b.me') + (nameMe && nameMe !== '-' ? ' · ' + nameMe : '') + (o.prep ? '' : '  ' + n[0]), 20, 27);
  bar(20, 360, o.prep ? 1 : n[0] / sim.start[0], COL[0].main, false);
  g.textAlign = 'right'; g.fillStyle = COL[1].light;
  const opTxt = !ST.opp ? '' : (ST.opp.ai ? L('lv.ai.' + ST.opp.lv) + (NPC() ? ' · ' + NPC().name(ST.opp.lv) : '') : nameOp + ' ' + Rank.gName(Rank.grade(ST.opp.elo)) + ' ' + fmtN(ST.opp.elo)) + (o.prep ? '' : '  ' + n[1]);   // AI 는 빨간 「AI」 + 단계(공통 15-4)
  g.fillText(opTxt, CW - 20, 27);
  if (ST.opp && ST.opp.ai) { const w = g.measureText(opTxt).width; g.fillStyle = '#c4402f'; g.fillRect(CW - 20 - w - 46, 9, 38, 24); g.fillStyle = '#fff'; g.font = '700 16px ' + FONT; g.textAlign = 'center'; g.fillText('AI', CW - 20 - w - 27, 27); }
  bar(CW - 380, 360, o.prep ? 1 : n[1] / sim.start[1], COL[1].main, true);
  g.textAlign = 'center'; g.fillStyle = '#f3d27a'; g.font = '700 28px ' + FONT; g.fillText(mmss(o.timer), CW / 2, 32);
  g.font = '15px ' + FONT; g.fillStyle = 'rgba(243,231,201,.8)';
  g.fillText(modeName() + ' · ' + Rank.gName(Rank.grade(myElo())) + ' · ' + L(platform() === 'android' ? 'lv.android' : 'lv.pc') + ' · ' + L(rating() === 'adult' ? 'lv.adult' : 'lv.teen') + ' · ' + speedName() + (o.prep ? '' : ' · ' + L('lv.f' + sim.form[0])), CW / 2, 54);
}
function bigText(t, y, size, alpha) { const g = G2; g.save(); g.globalAlpha = alpha == null ? 1 : alpha; g.font = '700 ' + (size || 34) + 'px ' + FONT; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = 'rgba(20,12,6,.85)'; g.strokeText(t, CW / 2, y); g.fillStyle = '#f3d27a'; g.fillText(t, CW / 2, y); g.restore(); }
function drawBattle() {
  const sim = ST.sim; if (!sim || !G2) return; const S = SIM();
  // 새 사건 → 그림 효과(계산과 무관)
  for (; EVI < sim.ev.length; EVI++) {
    const e = sim.ev[EVI];
    if (e.k === 'arrow' || e.k === 'shot') { const a = sim.U[e.a], b = sim.U[e.b]; FX.push({ k: e.k, x0: a.x, y0: a.y, x1: b.x, y1: b.y, t: 0, dur: e.k === 'shot' ? 0.12 : 0.3, side: a.side }); }
    else if (e.k === 'heroDown') FX.push({ k: 'text', s: L('lv.b.heroDown'), t: 0, dur: 2 });
    else if (e.k === 'lead' && sim.step > S.HZ * 5 && sim.step - LEADS > S.HZ * 3) {
      LEADS = sim.step; FX.push({ k: 'text', s: L('lv.b.lead'), t: 0, dur: 1.5 });   // 역전이 잇따라도 3초에 한 번만(글자가 겹쳐 보이던 문제)
      const cn = S.counts(sim); if (ST.opp && ST.opp.ai && NPC() && cn[1] > cn[0] && sim.step - CHEERS > S.HZ * 10) { CHEERS = sim.step; FX.push({ k: 'text', s: NPC().name(ST.opp.lv) + ' · ' + NPC().cheer(ST.opp.lv), t: 0, dur: 2.2, small: 1 }); }   // E2 AI 가 앞설 때 추임새(10초에 한 번)
    }
    else if (e.k === 'rally') FX.push({ k: 'text', s: L('lv.b.rally'), t: 0, dur: 1, small: 1, side: e.side });
  }
  drawField(sim);
  const g = G2;
  for (const f of FX) {
    f.t += 1 / 30;
    if (f.k === 'arrow' || f.k === 'shot') { const k = Math.min(1, f.t / f.dur); const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k; g.strokeStyle = f.k === 'shot' ? 'rgba(255,230,160,.9)' : 'rgba(40,30,20,.85)'; g.lineWidth = f.k === 'shot' ? 2 : 1.4; g.beginPath(); g.moveTo(wx(x), wy(y)); g.lineTo(wx(x - (f.x1 - f.x0) * 0.08), wy(y - (f.y1 - f.y0) * 0.08)); g.stroke(); }
  }
  FX = FX.filter(f => f.t < f.dur);
  hud(sim, { timer: S.MAX_SEC - sim.step / S.HZ });
  const txt = FX.filter(f => f.k === 'text'); txt.forEach((f, i) => bigText(f.s, f.small ? CH - 110 - i * 34 : CH - 120 - i * 40, f.small ? 22 : 32, f.t > f.dur - 0.4 ? (f.dur - f.t) / 0.4 : 1));
  if (sim.done && ST.phase === 'battle') { const r = sim.result; bigText(r.win === 0 ? L('lv.r.win') : r.win === 1 ? L('lv.r.lose') : L('lv.r.draw'), CH * 0.45, 56); }
}

/* ---------- 병영 단추(navy.js bActions('barracks') 감싸기 — seokjeon1211 방식) ---------- */
function install() {
  if (typeof bActions === 'function' && !bActions.__lv1211) {
    const _ba = bActions;
    const w = function (id) { const A = _ba.apply(this, arguments); try { if (id === 'barracks' && Array.isArray(A) && !A.some(a => a && a.lv1211)) A.push({ l: L('lv.btn'), fn: () => open(), lv1211: 1 }); } catch (e) { } return A; };
    w.__lv1211 = true; window.bActions = bActions = w;
  }
}
try { install(); } catch (e) { console.error(e); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { try { install(); } catch (e) { } });
/* 뒤에 불리는 모듈이 bActions 를 다시 감싸면 바깥 표시(__lv1211)가 사라짐 → load·2초 뒤 한 번 더(단추는 lv1211 표로 하나만) */
window.addEventListener('load', () => { try { install(); } catch (e) { } setTimeout(() => { try { install(); } catch (e) { } }, 2000); });

/* ---------- 시험 고리(영상·캡처) ---------- */
const dbg = {
  manual(v) { ST.manual = !!v; if (v) stopLoop(); },
  /* 전투 바로 시작(편성 화면 건너뜀): { mode, ai(상대 단계), meAi(내 쪽도 AI 로 — 영상용), comp, form, seed } */
  quick(o) {
    o = o || {}; sprLoad(); openRoot(); ST.mode = o.mode === 'collapse' ? 'collapse' : 'balance'; ST.speed = o.speed != null ? (+o.speed < 1 ? 0.7 : 1) : (loadSpeed(), ST.speed); VACC = 0;
    startPrep({ ai: o.ai == null ? 1 : o.ai }); if (o.seed != null) PREP.seed = o.seed >>> 0; if (o.mv && PREP.mv) { Object.assign(PREP.mv, o.mv); if (o.mv.comp) PREP.comp = SIM().fillComp(o.mv.comp); } if (o.comp) PREP.comp = o.comp.slice(); if (o.form != null) PREP.form = o.form;
    clearTimers(); beginBattle();
    if (o.meAi != null) { const S = SIM(); ST.cfg.sides[0].ai = o.meAi; ST.sim = S.create(ST.cfg); EVI = 0; FX = []; LEADS = -1e9; }
    return ST.sim;
  },
  /* 영상 한 틀(30fps): 고른 속도대로 걸음을 진행(0.7배속이면 한 틀에 0.7걸음) → 리플레이·영상이 그 속도 그대로 */
  vframe(w, q) { VACC += ST.speed || 1; const n = Math.floor(VACC + 1e-9); VACC -= n; advance(n); return this.frame(w, q); },
  /* 확대 캡처: 살아 있는 병사 무게중심을 가운데로 z배 */
  zoom(z, w, q) {   // 가장 가까운 우리 편·상대 한 쌍의 가운데를 화면 가운데로(두 쪽이 함께 보이게). 쌍이 없으면 살아 있는 병사 무게중심
    const sim = ST.sim; let x = 0, y = 0, n = 0, bd = 1e18, px = 0, py = 0;
    for (const u of sim.U) if (u.alive) { x += u.x; y += u.y; n++; if (u.side === 0) for (const v of sim.U) if (v.alive && v.side === 1) { const d = (u.x - v.x) ** 2 + (u.y - v.y) ** 2; if (d < bd) { bd = d; px = (u.x + v.x) / 2; py = (u.y + v.y) / 2; } } }
    ZOOM = bd < 1e18 ? { z: z || 4, cx: px, cy: py } : { z: z || 4, cx: n ? x / n : SIM().FW / 2, cy: n ? y / n : SIM().FH / 2 }; const keep = FX; FX = FX.map(f => Object.assign({}, f)); drawBattle(); const u = this.frame(w || CW, q || 0.92); ZOOM = null; FX = keep; drawBattle(); return u; },
  input(side, k, v) { if (ST.sim && !ST.sim.done) { SIM().input(ST.sim, side, k, v); syncBar(); } },
  prepTick() { if (PREP && PREP.tick) PREP.tick(); },
  adv(n, w, q) { advance(n); if (!w) return null; const c2 = document.createElement('canvas'); c2.width = w; c2.height = Math.round(w * CH / CW); c2.getContext('2d').drawImage(CV, 0, 0, c2.width, c2.height); return c2.toDataURL('image/jpeg', q || 0.88); },
  frame(w, q) { const c2 = document.createElement('canvas'); c2.width = w; c2.height = Math.round(w * CH / CW); c2.getContext('2d').drawImage(CV, 0, 0, c2.width, c2.height); return c2.toDataURL('image/jpeg', q || 0.88); },
  end() { endBattle(); return ST.lastResult; },
  get sim() { return ST.sim; }, get phase() { return ST.phase; }, get st() { return ST; }, get prep() { return PREP; }, mm: MM, Rank, Ent,
  lobby: () => lobby(), search: () => searchHuman(), mode: () => modeScreen(), AI_PAY, taunt: (side, n) => sayTaunt(side, n), fairCheck: () => fairCheck(), lastReplay: () => { try { return JSON.parse(ls.get(RP_KEY) || '[]')[0] || null; } catch (e) { return null; } }
};
window.LabVs1211 = { open, close: closeRoot, install, L, dbg, Ent, Rank, aiPicker, version: '1211i' };
})();
