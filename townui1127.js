/* ==== townui1127.js (설계3 11/27, 오너 승인 「전부 넣어」 — 마을 화면 개선안 https://claude.ai/artifact/NT4b4HdSkeEYMXssQG8tFE)
   town3d 폴더(설계4 담당)는 건드리지 않고 바깥에서 입힌다.
   ⑥ 메시지창: 먹 반투명(5번) — 모든 화면 공통. 화면 정중앙(msgcenter1126), 뒤 화면 어둡게 하지 않음.
      대사 = 초상 + 금색 이름 + 본문 + 작은 둘째 줄(끝의 「(…숫자…)」를 떼어 시간·수치 줄로), 안내 = 초상 없이 조금 작게, ▼ 넘김.
   ⑤ 왼쪽 아래 「진시」 칩(world2.js 의 #envfx 위 시계)을 3D 고을에서는 지우고 상태 묶음 둘째 줄 「진시 오전 8시」로 합침.
   ② 안내 줄(#viewlabel)은 마을에 들어올 때 아래 가운데 먹색 알림으로 8초 → 흐려짐. 다시 보기 = 오른쪽 위 물음표.
   ① 위 띠(#topbar) 대신 세 묶음: 왼쪽 위(초상·날짜·「시진 시각 · 날씨 · 장소」·짧은 체력 막대+숫자) / 가운데 위 일대기 / 오른쪽 위 엽전 + 소리·설정·물음표.
   ①②⑤ 는 3D 고을이 보일 때(body.tui3d)만. 오른쪽 메뉴·오른쪽 클릭·Ctrl 시점·건물 이름표(town3d 안)는 여기서 하지 않는다.
   끄기: localStorage.setItem('townui','0') 또는 주소에 ?townui=0 */
(function () {
'use strict';
function off() { try { if (/[?&]townui=0\b/.test(location.search)) return true; if (localStorage.getItem('townui') === '0') return true; } catch (e) {} return false; }
if (off()) return;
const $ = s => document.querySelector(s);
const LANG = () => (document.documentElement.lang || 'ko').slice(0, 2);
const TX = { hp: { ko: '체력', en: 'HP', ja: '体力', zh: '体力' }, coin: { ko: '엽전', en: '', ja: '', zh: '' },
  snd: { ko: '소리', en: 'Sound', ja: '音', zh: '声音' }, set: { ko: '설정', en: 'Settings', ja: '設定', zh: '设置' }, help: { ko: '안내 다시 보기', en: 'Show tip again', ja: '案内をもう一度', zh: '再看提示' } };
const tx = k => (TX[k][LANG()] != null ? TX[k][LANG()] : TX[k].en);

/* ---------- 공통 색·글꼴 ---------- */
const css = `
:root{--tui-muk:rgba(12,10,8,.72);--tui-muk2:rgba(12,10,8,.86);--tui-fg:#f6efe0;--tui-gold:#e8c98a;--tui-mute:#bfb39b;--tui-line:rgba(232,201,138,.28);--tui-hp:#7fae7a;--tui-danger:#d0563b;
  --tui-serif:"Gowun Batang","Nanum Myeongjo",serif;--tui-sans:"Gowun Dodum","Nanum Gothic","Malgun Gothic",sans-serif}
/* ⑥ 메시지창 (모든 화면) */
#msg{background:var(--tui-muk)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:var(--tui-fg)!important;border:0!important;outline:0!important;border-radius:14px!important;
  box-shadow:0 8px 28px rgba(0,0,0,.35)!important;padding:20px 26px 22px!important;gap:20px!important;align-items:center}
#msg .msg-face canvas{width:110px!important;height:134px!important;border:0!important;border-radius:10px}
#msg .msg-name{background:none!important;padding:0!important;color:var(--tui-gold)!important;font:700 18px/1.3 var(--tui-serif)!important;letter-spacing:.1em;margin-bottom:6px!important}
#msg .msg-text{font:21px/1.65 var(--tui-serif)!important;color:var(--tui-fg)!important;min-height:0!important}
#msg .tui-sub{display:block;font:15px/1.5 var(--tui-sans);color:var(--tui-mute);margin-top:6px;font-variant-numeric:tabular-nums}
#msg .tui-sub[hidden]{display:none}
#msg .msg-next{color:var(--tui-gold)!important;font-size:14px!important;right:-8px!important;bottom:-10px!important}
#msg.tui-info:not(.m23-ask){width:min(640px,80%)!important;padding:16px 24px 18px!important}
#msg.tui-info .msg-text{font-size:19px!important}
#msg .choice{background:rgba(255,255,255,.06)!important;color:var(--tui-fg)!important;border:1px solid var(--tui-line)!important;border-radius:8px;font-family:var(--tui-serif)!important}
#msg .choice:hover:not(:disabled){background:rgba(232,201,138,.18)!important;border-color:var(--tui-gold)!important;color:var(--tui-gold)!important}
#msg .choice small{color:var(--tui-mute)!important;font-family:var(--tui-sans)!important}
#msg.m23-ask .m23-vs{color:var(--tui-gold)!important}
/* ①②⑤ 3D 고을에서만 */
body.tui3d #topbar{height:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;overflow:hidden!important;visibility:hidden}
body.tui3d #viewlabel{display:none!important}
/* 11/30 오너 확정 「메뉴: 평소에는 숨긴다」 — 3D 마을에서만 오른쪽 단추판을 지도 위 오른쪽에 겹쳐 두고 보이지 않게(지우지 않음: 오른쪽 클릭 메뉴가 그 글을 읽는다) */
body.tui3d #main{grid-template-columns:minmax(0,1fr)!important;position:relative}
body.tui3d #cmd{position:absolute!important;right:0;top:0;bottom:0;width:136px;z-index:7;visibility:hidden}
body.tui3d.tui-cmdmeasure #cmd,body.tui3d.tui-cmdshow #cmd{visibility:visible}
#tui{position:absolute;inset:0;pointer-events:none;z-index:6;display:none;font-family:var(--tui-sans);color:var(--tui-fg)}
body.tui3d #tui{display:block}
#tui .m{position:absolute;background:var(--tui-muk);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:var(--tui-fg);pointer-events:auto}
#tui .st{left:14px;top:14px;display:flex;gap:12px;align-items:center;padding:9px 18px 9px 9px;border-radius:12px}
#tui .st canvas{width:52px;height:63px;border-radius:7px;display:block;cursor:pointer;background:#2a2118}
#tui .l1{font:700 19px/1.3 var(--tui-serif);white-space:nowrap}
#tui .l2{font:14px/1.45 var(--tui-sans);color:var(--tui-mute);white-space:nowrap;font-variant-numeric:tabular-nums}
#tui .l2 em{font-style:normal;color:var(--tui-gold)}
#tui .hpw{display:flex;align-items:center;gap:7px;margin-top:4px;font:13px var(--tui-sans);color:var(--tui-mute);font-variant-numeric:tabular-nums}
#tui .hpw i{display:block;width:104px;height:6px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden}
#tui .hpw i b{display:block;height:100%;background:var(--tui-hp)}
#tui .hpw.low i b{background:var(--tui-danger)}#tui .hpw.low span{color:var(--tui-danger)}
#tui .tr{position:absolute;right:14px;top:14px;display:flex;gap:6px;align-items:center;pointer-events:auto}
#tui .chip{background:var(--tui-muk);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border-radius:20px;padding:6px 15px;font-size:15px;font-variant-numeric:tabular-nums;white-space:nowrap}
#tui .chip b{color:var(--tui-gold);font-weight:400}
#tui .ib{width:36px;height:36px;border-radius:50%;border:0;padding:0;background:var(--tui-muk);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:grid;place-items:center;cursor:pointer;color:var(--tui-fg);font:700 16px var(--tui-sans)}
#tui .ib:hover,#tui .ib:focus-visible{outline:1px solid var(--tui-gold);color:var(--tui-gold)}
#tui .ib svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#tui .ib.mute .wave{display:none}#tui .ib.mute .x{display:inline}#tui .ib .x{display:none}
#tui .toast{left:50%;bottom:18px;transform:translateX(-50%);padding:8px 22px;font-size:15px;border-radius:22px;white-space:nowrap;max-width:calc(100% - 40px);overflow:hidden;text-overflow:ellipsis;opacity:0;transition:opacity 1.2s ease;pointer-events:none}
#tui .toast.on{opacity:1;transition:opacity .25s ease}
#tui .toast b{color:var(--tui-gold);font-weight:400}
body.tui3d #lifeChip{background:var(--tui-muk)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border:0!important;color:var(--tui-fg)!important;font:14px var(--tui-sans)!important;font-variant-numeric:tabular-nums;border-radius:18px!important;padding:5px 18px!important;top:14px!important}
@media (max-width:700px){#tui .st canvas{width:40px;height:48px}#tui .l1{font-size:15px}#tui .l2{font-size:12px}#tui .hpw i{width:70px}#tui .chip{font-size:13px;padding:5px 11px}#tui .ib{width:32px;height:32px}
  #msg .msg-face canvas{width:72px!important;height:88px!important}#msg .msg-text{font-size:16px!important}#msg{padding:14px 16px 16px!important;gap:12px!important}}
`;
function addCss() { if (document.getElementById('tui1127css')) return; const s = document.createElement('style'); s.id = 'tui1127css'; s.textContent = css; document.head.appendChild(s); }

/* ---------- ⑥ 메시지창: 끝의 「(…숫자…)」 → 작은 둘째 줄, 이름 없으면 안내 모양 ---------- */
function splitSub(text) {
  if (typeof text !== 'string') return [text, ''];
  const m = text.match(/^([\s\S]*\S)\s*[(（]([^()（）]*\d[^()（）]*)[)）]\s*$/);
  if (!m || m[1].length < 2) return [text, ''];
  if (!/[·+\-−]|지났|分|min|分钟|분|시간|hour/i.test(m[2])) return [text, ''];   // 시간·수치 줄만 (연도 같은 괄호는 그대로)
  return [m[1], m[2].trim()];
}
function hookMsg() {
  if (typeof showMsg !== 'function' || window.__tui1127msg) return typeof showMsg === 'function';
  window.__tui1127msg = 1; const _show = showMsg;
  showMsg = function (text, who, options) {
    let sub = ''; try { [text, sub] = splitSub(text); } catch (e) {}
    const r = _show.call(this, text, who, options);
    try {
      const box = $('#msg'), t = $('#msgtext'); box.classList.toggle('tui-info', !who);
      let s = document.getElementById('tuisub');
      if (!s) { s = document.createElement('div'); s.id = 'tuisub'; s.className = 'tui-sub'; t.insertAdjacentElement('afterend', s); }
      s.textContent = sub; s.hidden = !sub;
    } catch (e) {}
    return r;
  };
  return true;
}

/* ---------- ①②⑤ 3D 고을 위 묶음 ---------- */
const UIX = { el: null, on: false, lastKey: '', toastT: 0, faceT: 0 };
const ICON_SND = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="wave" d="M16.5 8.5a5 5 0 0 1 0 7"/><path class="x" d="M16 9l5 6M21 9l-5 6"/></svg>';
const ICON_SET = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>';
function build() {
  if (UIX.el) return UIX.el; const host = $('#center'); if (!host) return null;
  const d = document.createElement('div'); d.id = 'tui';
  d.innerHTML = `<div class="m st"><canvas width="104" height="126" title=""></canvas><div><div class="l1"></div><div class="l2"></div><div class="hpw"><span class="hl"></span><i><b></b></i><span class="hv"></span></div></div></div>
    <div class="tr"><span class="chip"></span><button type="button" class="ib snd">${ICON_SND}</button><button type="button" class="ib set">${ICON_SET}</button><button type="button" class="ib hlp">?</button></div>
    <div class="m toast" role="status" aria-live="polite"></div>`;
  host.appendChild(d); UIX.el = d;
  const face = d.querySelector('.st canvas');
  face.addEventListener('click', () => { const f = $('#tb-face'); if (f) f.click(); });
  d.querySelector('.snd').addEventListener('click', () => { const b = $('#snd-btn'); if (b) b.click(); setTimeout(fill, 50); });
  d.querySelector('.set').addEventListener('click', () => { const b = $('#btn-save'); if (b) b.click(); });
  d.querySelector('.hlp').addEventListener('click', () => showToast(true));
  return d;
}
function txt(id) { const e = document.getElementById(id); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
function fill() {
  const d = UIX.el; if (!d) return;
  // 날짜 / 시각: 「세종 14년 · 1432년 3월 1일 · 오전 8시」 → 「세종 14년 3월 1일」 + 「오전 8시」
  const parts = txt('tb-date').split(/\s*·\s*/).filter(Boolean);
  let time = ''; if (parts.length > 1 && /\d/.test(parts[parts.length - 1]) && /(시|時|:|[AP]M|h\b|ч|น\.|giờ|Uhr|saat)/i.test(parts[parts.length - 1])) time = parts.pop();
  let date = parts.join(' · ');
  if (LANG() === 'ko') date = date.replace(/\s*·\s*\d{3,4}년\s*/, ' ');
  let sj = ''; try { if (typeof sijin === 'function') sj = sijin(); } catch (e) {}
  const wea = txt('tb-season').replace(/^[^\p{L}\d]+/u, '').trim();
  const place = txt('tb-place').replace(/\s*[(（].*$/, '').trim();
  d.querySelector('.l1').textContent = date;
  const l2 = d.querySelector('.l2'); l2.textContent = '';
  if (sj) { const em = document.createElement('em'); em.textContent = sj; l2.appendChild(em); l2.appendChild(document.createTextNode(' ')); }
  l2.appendChild(document.createTextNode([time, wea, place].filter(Boolean).join(' · ')));
  // 체력
  const sta = document.getElementById('tb-sta'); let hv = '', pct = 100;
  if (sta) { const b = sta.querySelector('b'); hv = b ? b.textContent.trim() : ''; const i = sta.querySelector('.bar i'); if (i && i.style.width) pct = parseFloat(i.style.width) || 0;
    const lab = sta.querySelector('span'); d.querySelector('.hl').textContent = lab ? lab.textContent.trim() : tx('hp'); }
  d.querySelector('.hpw i b').style.width = Math.max(0, Math.min(100, pct)) + '%'; d.querySelector('.hv').textContent = hv;
  d.querySelector('.hpw').classList.toggle('low', pct < 30);
  // 엽전
  const chip = d.querySelector('.chip'); let money = null; try { money = Math.round(G.p.money); } catch (e) {}
  if (LANG() === 'ko' && money != null) chip.innerHTML = `엽전 <b>${money.toLocaleString()}</b>냥`;
  else chip.textContent = txt('tb-money');
  // 소리
  const sb = $('#snd-btn'); const sbt = d.querySelector('.snd');
  if (sb) { sbt.title = sb.textContent.trim() || tx('snd'); sbt.setAttribute('aria-label', sbt.title); let on = true; try { on = !!AUD.on; } catch (e) {} sbt.classList.toggle('mute', !on); }
  const st = d.querySelector('.set'); st.title = (($('#btn-save') || {}).textContent || '').trim() || tx('set'); st.setAttribute('aria-label', st.title);
  const hl = d.querySelector('.hlp'); hl.title = tx('help'); hl.setAttribute('aria-label', hl.title);
  const lc = $('#lifeChip'), cen = $('#center'); if (lc && cen) { const r = cen.getBoundingClientRect(); lc.style.left = Math.round(r.left + r.width / 2) + 'px'; lc.style.right = 'auto'; }   // 일대기: 지도 가운데 위
  const fc = d.querySelector('.st canvas'); const tf = $('#tb-face'); if (tf) { fc.title = tf.title || ''; }
}
function copyFace() {
  const d = UIX.el, tf = $('#tb-face'); if (!d || !tf) return; const c = d.querySelector('.st canvas');
  try { if (tf.width && tf.height) { c.width = tf.width; c.height = tf.height; c.getContext('2d').drawImage(tf, 0, 0); } } catch (e) {}
}
function toastText() {
  const t = txt('viewlabel'); if (!t) return '';
  const m = t.match(/^(.*?)\s*[(（]([^()（）]*\d[^()（）]*)[)）]\s*$/);
  return m ? { a: m[1].replace(/^[^—-]*[—-]\s*/, ''), b: m[2] } : { a: t.replace(/^[^—-]*[—-]\s*/, ''), b: '' };
}
function showToast(force) {
  const d = UIX.el; if (!d) return; const tt = toastText(); if (!tt) return; const el = d.querySelector('.toast');
  el.textContent = tt.a; if (tt.b) { el.appendChild(document.createTextNode(' · ')); const b = document.createElement('b'); b.textContent = tt.b; el.appendChild(b); }
  el.classList.add('on'); clearTimeout(UIX.toastT); UIX.toastT = setTimeout(() => el.classList.remove('on'), 8000);
}
function town3dOn() {
  try { if (!G || !G.p || typeof UI === 'undefined' || UI.mode !== 'town') return false; const g = $('#game'); if (!g || g.hidden) return false;
    const f = document.getElementById('town3d'); return !!(f && f.style.display !== 'none'); } catch (e) { return false; }
}
function tick() {
  const on = town3dOn();
  if (on !== UIX.on) { UIX.on = on; window.TUI_NOCLOCK = on; document.body.classList.toggle('tui3d', on); if (on) build(); try { dispatchEvent(new Event('resize')); } catch (e) {} if (!on) { cmdShowOff(); UIX.lastKey = ''; const lc = $('#lifeChip'); if (lc) lc.style.left = '50%'; } }
  if (!on) return; build(); fill();
  try { const fw = document.getElementById('town3d').contentWindow; if (fw && !fw.__tuiCmdOff) { fw.__tuiCmdOff = 1; fw.addEventListener('pointerdown', cmdShowOff, true); } } catch (e) {}   // 3D 지도를 누르면 펼친 단추판 닫기
  const cityKey = String(G.p.city || ''); if (cityKey !== UIX.lastKey) { UIX.lastKey = cityKey; /* 1209 설계8c: 마을 들어올 때 안내 알림(8초)은 사용자 지시로 없앰 — 고을 이름 옆 물음표 다시 보기(showToast)만 남김 */ }
  if (performance.now() - UIX.faceT > 1000) { UIX.faceT = performance.now(); copyFace(); }
}
// ⑤ 왼쪽 아래 시계 칩: world2.js(언어판 game_xx.js) envLoop 가 window.TUI_NOCLOCK 이면 마을에서 그리지 않는다

/* ---------- ③ 3D 고을 건물 카드 데이터 (town3d 의 label_in.js 가 부른다) — 게임 데이터만 쓴다 ----------
   할 수 있는 일 = bActions(id, 고을) 중 지금 누를 수 있는 것(이름 그대로, 하루 걸리는 일은 건물 창처럼 「1일」),
   열림/닫힘 = navy.js 밤 규칙(isNightT: 21~6시, NIGHT_OPEN 밖은 닫힘), 금색 점 = 관아 민원(c.issues). 들어가기 자체는 시간이 가지 않는다(openBuilding). */
const CT = { open: { ko: '열림', en: 'Open', ja: '営業中', zh: '营业' }, closed: { ko: '닫힘', en: 'Closed', ja: '閉店', zh: '关门' },
  day1: { ko: '1일', en: '1 day', ja: '1日', zh: '1天' }, more: { ko: '그 밖에 {n}가지', en: '+{n} more', ja: 'ほか{n}件', zh: '另有{n}项' },
  enterFt: { ko: '들어가는 데는 시간이 들지 않는다', en: 'Entering takes no time', ja: '入るのに時間はかからない', zh: '进入不花时间' },
  closedFt: { ko: '밤(21시~6시)에는 문을 닫는다', en: 'Closed at night (21:00–6:00)', ja: '夜(21時～6時)は閉まる', zh: '夜里(21点～6点)关门' },
  dayFt: { ko: '「1일」 표시는 하루가 걸리는 일', en: '"1 day" marks a day-long task', ja: '「1日」は一日かかる仕事', zh: '「1天」表示要花一天' },
  qFt: { ko: '금색 점: 민원 {n}건', en: 'Gold dot: {n} petitions', ja: '金の点: 陳情 {n}件', zh: '金点: 民怨 {n}件' } };
const ct = k => { const e = CT[k]; if (!e) return k; const l = LANG(); return e[l] != null ? e[l] : (l === 'zh' ? e.zh : e.en); };
function binfo(id, full) {
  try {
    if (typeof G === 'undefined' || !G || !G.p || typeof BUILD === 'undefined' || !BUILD[id]) return null; const c = G.cities[G.p.city]; if (!c) return null;
    let closed = false; try { closed = typeof isNightT === 'function' && isNightT() && typeof NIGHT_OPEN !== 'undefined' && !NIGHT_OPEN.includes(id); } catch (e) {}
    let acts = []; if (full) try { acts = (typeof bActions === 'function' ? bActions(id, c) : []) || []; } catch (e) {}
    const L = acts.filter(a => a && a.l && !a.dis).map(a => ({ l: String(a.l).replace(/<[^>]*>/g, '').trim(), day: !!a.day }));
    const issues = id === 'gwana' && Array.isArray(c.issues) ? c.issues.length : 0;
    let n = BUILD[id].n; if (id === 'gwana' && c.nation === 'japan') n += '(城)';
    return { n, closed, acts: L, q: issues > 0, issues };
  } catch (e) { return null; }
}
// 메뉴에서 묶음 제목을 골라 잠시 펼친 단추판: 단추를 누르거나 바깥을 누르거나 Esc 면 다시 숨김
function cmdShowOff() { document.body.classList.remove('tui-cmdshow'); }
document.addEventListener('pointerdown', e => { if (!document.body.classList.contains('tui-cmdshow')) return; const c = document.getElementById('cmd'); if (c && c.contains(e.target)) { if (e.target.closest('button')) setTimeout(cmdShowOff, 0); return; } cmdShowOff(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') cmdShowOff(); }, true);
addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (a && a.id === 'town3d') cmdShowOff(); }, 0));   // 3D 지도(iframe 안을 누르면 부모엔 pointerdown 이 안 옴)
function start() {
  addCss();
  if (!hookMsg()) { let n = 0; const iv = setInterval(() => { if (hookMsg() || ++n > 80) clearInterval(iv); }, 250); }
  setInterval(() => { try { tick(); } catch (e) { console.error('[townui1127]', e); } }, 250);
  window.TownUI1127 = { show: showToast, state: () => ({ on: UIX.on }), splitSub, binfo, t: ct };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
