/* ==== rabies1211.js (12/11 설계2 → 워커, 오너 확정 2026-12-11) — 광견병 짐승 「미친 짐승」 이벤트 + 물림 상태
   설계: D:\조선입지전_새프로젝트\설계2\광견병_1211\광견병_짐승_설계서.md  (livestock1211.js 와 같은 틀: 옛 이름 → 테크 뒤 진짜 이름, 방역 테크 vet 합)
   · 어디: 사냥터 행동(bActions 'hunt')과 산길·고을 사이 이동(travel). 사냥터 약 1.5%, 이동 약 0.8%. 짐승: 너구리·들개·여우 > 늑대 > 호랑이(가장 드묾, 「전해지는 이야기」 표시).
   · 확률은 방역 몫(vet_rabies·vet_station 등 vet 합, 'all'·'rabies')이 클수록 ×(1−0.5×몫).
   · 카드: 기존 img/roam/{fox,wolf,tiger}.webp 한 칸 + 캔버스 효과(침 방울·번들거리는 눈). 너구리·들개는 전용 그림이 없어 끔(ART 플래그). 옛 기록 미확인(조선 시대 미친개 기록 출처 없음)은 화면에 쓰지 않고 설계서에만 둔다.
     수위(RATING, fist1211.js 와 같은 자리): 'teen' 침 조금·눈 번들 / 'adult' 침 줄줄·거품 조금·눈 충혈·흐림. 피·상처 장면은 어느 판에도 없음.
   · 물림(G.p.rab1211): 바로 치료하면 낫고 늦으면 단계 상승(0 물림 → 1 열·두려움 → 2 물 피함 → 3 마지막은 글 한 줄). 백신 전엔 낫는 확률 낮음, vet_rabies 뒤 높음. 진행은 방역 몫이 클수록 느림.
   · 병 이름: vet_isolate_virus 또는 vet_rabies 뒤 「광견병」(동물)·「공수병」(사람), 그 전엔 「미친 짐승」. 옛 기록은 확인 못 해 「미친 짐승」만 쓴다.
   · 글(TX): ko·en 만 직접 썼다. 나머지 24개 언어는 번역 봇 몫(비어 있으면 영어로 보이게 함 — 영어가 최종이 아님). 소리 없음. 체험판(DEMO years≤2)에는 넣지 않는다. */
(function () {
'use strict';
if (window.Rabies1211) return;
if (window.M23_IS_DEMO || (window.DEMO && +window.DEMO.years <= 2)) return;

/* ---------- 숫자 (한 곳) ---------- */
const CFG = { hunt: 0.015, road: 0.008 };         // 사냥터 한 번 · 이동 한 번 (시험에서 바꿀 수 있게 객체)
const GAP_D = 20;                                 // 사건 사이 최소 날수
const PREV_CAP = 0.8, PREV_P = 0.5;
const BEAST = {                                   // w 가중치 · pow 싸움 세기 · spr 그림 · eye/mouth 128칸 안 좌표(첫 칸, 오른쪽을 봄) · flt 임시 색
  raccoon: { w: 1.0,  pow: 24, spr: 'fox',   eye: [101, 57], mouth: [106, 75], flt: 'grayscale(.75) brightness(.62) contrast(1.1)' },
  dog:     { w: 1.0,  pow: 30, spr: 'wolf',  eye: [101, 58], mouth: [110, 76], flt: 'sepia(.65) saturate(1.3) brightness(.9)' },
  fox:     { w: 0.9,  pow: 26, spr: 'fox',   eye: [101, 57], mouth: [106, 75], flt: 'none' },
  wolf:    { w: 0.35, pow: 46, spr: 'wolf',  eye: [101, 58], mouth: [110, 76], flt: 'none' },
  tiger:   { w: 0.12, pow: 80, spr: 'tiger', eye: [98, 62], mouth: [107, 81], flt: 'none', legend: true }
};
const BITE_LOSE = 0.9, BITE_WIN = 0.18;          // 진 뒤 · 이겨도 물릴 확률
const STAGE_D = [4, 9, 15];                       // 단계 1·2·3 이 되는 날(방역 몫 없을 때)
/* 너구리·들개는 전용 그림이 없어(여우·늑대 재색은 다른 짐승으로 보임) 그림봇 그림이 올 때까지 끈다. 켜려면 window.RABIES_ART1211 = { raccoon: true, dog: true } (또는 아래 값을 true) */
const ART = Object.assign({ raccoon: false, dog: false }, window.RABIES_ART1211 || {});
// 격투 4차(12/11): 19금 표현 값은 _adult19 폴더의 광견병 확장 파일만(19금판 빌드에만). 켜짐 = 그 파일 빌드 상수 + 성인 인증 계정. window 변수 하나로는 안 켜짐
let EXT = null;
const RATING = () => { try { return EXT && EXT.on() ? 'adult' : 'teen'; } catch (e) { return 'teen'; } };
const COST = 40, COST_VAC = 60;

/* ---------- 글 (ko·en 직접 / 나머지 24개 언어는 번역 봇 몫, 없으면 영어) ---------- */
const TX = {
  'rabies.beast.raccoon': { ko: '너구리', en: 'raccoon dog' },
  'rabies.beast.dog': { ko: '들개', en: 'wild dog' },
  'rabies.beast.fox': { ko: '여우', en: 'fox' },
  'rabies.beast.wolf': { ko: '늑대', en: 'wolf' },
  'rabies.beast.tiger': { ko: '호랑이', en: 'tiger' },
  'rabies.old.1': { ko: '미친 짐승', en: 'Mad beast' },
  'rabies.old.2': { ko: '침을 질질 흘리는 {0}이(가) 비틀비틀 다가온다. 눈이 풀려 번들거린다. 미친 짐승이다!', en: 'A {0} lurches toward you, drooling, its eyes glazed and glassy. A mad beast!' },
  'rabies.old.3': { ko: '이 병은 아직 이름을 모른다 — 연구하면 알 수 있다: {0}', en: 'The sickness has no name yet — research to identify it: {0}' },
  'rabies.real.1': { ko: '광견병', en: 'Rabies' },
  'rabies.real.2': { ko: '공수병', en: 'Hydrophobia (rabies in people)' },
  'rabies.real.3': { ko: '광견병에 걸린 {0}이(가) 침을 질질 흘리며 비틀비틀 다가온다. 침 속 바이러스는 물리면 옮는다.', en: 'A rabid {0} staggers toward you, drooling. The virus in its saliva spreads through a bite.' },
  'rabies.real.4': { ko: '물린 사람은 바로 상처를 씻고 백신을 맞아야 한다. 발병하면 거의 살지 못한다.', en: 'A bitten person must wash the wound and be vaccinated at once. Once it breaks out, it is almost always fatal.' },
  'rabies.src.2': { ko: '전해지는 이야기 — 호랑이가 광견병에 걸렸다는 근거는 찾지 못했다.', en: 'A tale handed down — no evidence found of rabid tigers.' },
  'rabies.src.3': { ko: '1885년 7월 6일 파스퇴르가 처음으로 사람에게 광견병 백신을 놓았고 소년이 살았다.', en: 'On 6 July 1885 Pasteur first gave the rabies vaccine to a person; the boy lived.' },
  'rabies.bite.0': { ko: '물렸다! 바로 상처를 씻고 치료받아야 한다.', en: 'Bitten! Wash the wound and get treated at once.' },
  'rabies.bite.1': { ko: '열이 나고 자꾸 두려운 마음이 든다. 아직 늦지 않았을지도 모른다.', en: 'Fever, and a creeping dread. It may not be too late yet.' },
  'rabies.bite.2': { ko: '물을 보기만 해도 몸이 떨린다. 마시지도 못하고 피하게 된다.', en: 'Even the sight of water makes the body shudder. You can neither drink nor go near it.' },
  'rabies.bite.3': { ko: '그날 밤이 마지막이었다.', en: 'That night was the last.' },
  'rabies.bite.old2': { ko: '물을 피하는 병이 깊어졌다.', en: 'The water-shunning sickness has deepened.' },
  'rabies.ui.title': { ko: '미친 짐승', en: 'Mad beast' },
  'rabies.ui.fight': { ko: '맞선다', en: 'Fight it' },
  'rabies.ui.flee': { ko: '피한다', en: 'Back away' },
  'rabies.ui.treat': { ko: '치료받는다', en: 'Get treated' },
  'rabies.ui.wait': { ko: '미룬다', en: 'Wait' },
  'rabies.ui.cost': { ko: '치료비 {0}냥', en: 'Treatment {0} nyang' },
  'rabies.ui.stage': { ko: '물림 단계 {0}/3', en: 'Bite stage {0}/3' },
  'rabies.ui.guard': { ko: '방역 몫 {0}% — 치료가 잘 되고 병이 천천히 번진다.', en: 'Disease control {0}% — better treatment, slower illness.' },
  'rabies.ui.noguard': { ko: '백신이 없어 씻고 약을 쓰는 것이 전부다.', en: 'No vaccine: washing and herbal care is all there is.' },
  'rabies.ui.hint': { ko: '병 이름은 아직 모른다 — 연구하면 알 수 있다: {0}', en: 'The sickness has no name yet — research to identify it: {0}' },
  'rabies.res.fled': { ko: '뒷걸음쳐 간신히 피했다.', en: 'You backed away and slipped off.' },
  'rabies.res.won': { ko: '쓰러뜨렸다. 몸에 침이 닿지 않았는지 살폈다.', en: 'You brought it down and checked that no saliva touched you.' },
  'rabies.res.clear': { ko: '다행히 물리지 않았다.', en: 'Luckily, you were not bitten.' },
  'rabies.res.cured': { ko: '치료가 통했다. 몸이 낫는다.', en: 'The treatment worked. You are recovering.' },
  'rabies.res.cured2': { ko: '백신이 듣는다. 병이 번지지 않고 가라앉았다.', en: 'The vaccine took hold. The illness subsided.' },
  'rabies.res.failed': { ko: '치료했지만 아직 안심할 수 없다.', en: 'You were treated, but it is not over yet.' },
  'rabies.res.nomoney': { ko: '치료비가 모자라 간단한 처치만 받았다.', en: 'Not enough money — only basic care.' },
  'rabies.res.wait': { ko: '치료를 미뤘다. 시간이 간다.', en: 'You put off treatment. Time passes.' },
  'rabies.ui.ok': { ko: '확인', en: 'OK' },
  'rabies.hdr': { ko: '물림', en: 'Bitten' }
};
const _L = () => { try { return (window.TJ_LANG1210 && TJ_LANG1210.cur()) || window.LANG || 'ko'; } catch (e) { return 'ko'; } };
function tr(k, ...a) { const e = TX[k] || {}; const l = _L(); let t = e[l] || e.en || e.ko || k; a.forEach((x, j) => { t = t.split('{' + j + '}').join(x); });
  // 12/11 조사: 「이(가)」를 그대로 두지 않고 앞 글자 받침을 보고 이/가를 고른다(괄호 다듬기가 「이, 가,」로 바꾸는 것도 막음)
  if (t.indexOf('이(가)') >= 0) t = t.replace(/([가-힣])이\(가\)/g, (m, c) => c + (((c.charCodeAt(0) - 0xAC00) % 28) ? '이' : '가'));
  return t; }
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- 상태 ---------- */
const hasG = () => typeof G !== 'undefined' && G && G.p && G.cities;
function S() { if (!hasG()) return null; let s = G.rab1211; if (!s || typeof s !== 'object') s = G.rab1211 = {}; const d = { v: 1, last: -999, n: 0, hist: [], bite: null }; for (const k in d) if (s[k] == null && k !== 'bite') s[k] = d[k]; if (!('bite' in s)) s.bite = null; return s; }
const has = id => !!(G.p.techs && G.p.techs.includes(id));
const NAME_TECH = ['vet_isolate_virus', 'vet_rabies'];
const named = () => NAME_TECH.some(has);
function prevShare() {   // 방역 몫 0~0.8 ('all'·'rabies' 인 vet)
  let s = 0; for (const id of (G.p.techs || [])) { const t = typeof TECH !== 'undefined' && TECH[id]; if (t && typeof t.vet === 'number') { const k = t.vetKind || ['all']; if (k.includes('all') || k.includes('rabies')) s += t.vet; } }
  return Math.min(PREV_CAP, s);
}
const isMed = () => /^(doctor|physio)$/.test(String(G.p.prof || ''));
const beastName = b => tr('rabies.beast.' + b);
function pickBeast(rnd) { const ks = Object.keys(BEAST).filter(k => ART[k] !== false); let tot = 0; ks.forEach(k => tot += BEAST[k].w); let r = (rnd == null ? Math.random() : rnd) * tot; for (const k of ks) { r -= BEAST[k].w; if (r <= 0) return k; } return 'fox'; }
const news = t => { try { G.news.push(t); } catch (e) { } };

/* ---------- 카드 (그림 + 캔버스 효과) ---------- */
const IMG = {};
function img(n) { let e = IMG[n]; if (e) return e.ok ? e.im : null; e = IMG[n] = { ok: false, im: new Image() }; e.im.onload = () => { e.ok = true; }; e.im.onerror = () => { if (!e.t) { e.t = 1; e.im.src = 'img/roam/' + n + '.png'; } }; e.im.src = 'img/roam/' + n + '.webp'; return null; }
function drawCard(cv, beast, t) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, B = BEAST[beast], X = RATING() === 'adult' ? EXT : null;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2a22'); g.addColorStop(1, '#3d4a30'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < 6; i++) { const x = (i * 71 + 20) % W; c.fillRect(x, 0, 5 + i % 3 * 3, H * 0.75); }   // 나무 줄기
  c.fillStyle = '#2b3524'; c.fillRect(0, H * 0.78, W, H * 0.22);
  const im = img(B.spr), S2 = 2.5, dw = 128 * S2, dh = 128 * S2, wob = Math.sin(t / 380) * 3, ox = (W - dw) / 2 - 10 + Math.sin(t / 900) * 5, oy = H - dh + 6 + wob;
  if (im) { c.save(); c.filter = B.flt; c.imageSmoothingEnabled = true; c.drawImage(im, 0, 0, 128, 128, ox, oy, dw, dh); c.restore(); }
  const ex = ox + B.eye[0] * S2, ey = oy + B.eye[1] * S2, mx = ox + B.mouth[0] * S2, my = oy + B.mouth[1] * S2;
  /* 눈(12/11 5차 master 「풀린 눈」): 눈 위에 탁한 우윳빛 막(가운데 동공 자리는 흐린 회색), 둘레는 붉게 짓무른 눈가(19금 진하게·청소년 옅게) + 작은 젖은 번들거림. 과녁 같은 선명한 원·피 없음 */
  const er = X ? X.eyeR : 6, pulse = 0.5 + 0.15 * Math.sin(t / 420);
  const fg = c.createRadialGradient(ex, ey, 0.5, ex, ey, er * 1.55);
  if (X) X.eyeStops(fg);
  else { fg.addColorStop(0, 'rgba(132,138,142,.66)'); fg.addColorStop(.22, 'rgba(170,176,180,.7)'); fg.addColorStop(.44, 'rgba(218,222,224,.76)'); fg.addColorStop(.64, 'rgba(206,200,196,.62)'); fg.addColorStop(.78, 'rgba(184,108,100,.45)'); fg.addColorStop(.92, 'rgba(170,96,90,.2)'); fg.addColorStop(1, 'rgba(170,96,90,0)'); }
  c.fillStyle = fg; c.beginPath(); c.arc(ex, ey, er * 1.55, 0, 7); c.fill();
  const rg = c.createRadialGradient(ex - er * 0.25, ey - er * 0.3, 0.2, ex - er * 0.25, ey - er * 0.3, er * 0.5); rg.addColorStop(0, 'rgba(255,255,250,' + pulse + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = rg; c.beginPath(); c.arc(ex - er * 0.25, ey - er * 0.3, er * 0.5, 0, 7); c.fill();   // 젖은 번들거림(작게)
  /* 침(12/11 4차 master): 입꼬리에서 가늘고 반투명한 줄이 주둥이 아래 5~10 cm 쯤(그림 크기로 약 16~28 px)까지 자라다가 가끔 끊어져 방울로 떨어짐.
     거품은 19금만, 입꼬리에만 작게. 떠 있는 점·막대 없음 */
  const P = X ? X.droolP : 3100, ph = (t % P) / P, tc = (t % P) / 1000, full = X ? X.droolFull : 18, len = full * (0.12 + 0.88 * Math.min(1, ph / 0.92)), sw = Math.sin(t / 700) * 1.2, w0 = X ? X.droolW : 1.9, N = 10;   // 5차: 보통 크기에서도 보이게 굵게
  const pt = u => ({ x: mx + 4 * Math.sin(u * 2.4) * u + sw * u * u, y: my + len * u });     // 살짝 휘었다가 아래로
  const seg = (i, wd, col) => { const p0 = pt(i / N), p1 = pt((i + 1) / N); c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); };
  c.lineCap = 'round';
  for (let i = 0; i < N; i++) seg(i, w0 * (1 - i / N * 0.5) + 1.0, 'rgba(25,40,55,.42)');          // 어두운 테두리(배경과 갈라 보이게)
  for (let i = 0; i < N; i++) seg(i, w0 * (1 - i / N * 0.5), 'rgba(222,238,248,' + (0.72 - 0.2 * i / N) + ')');   // 반투명 침줄
  c.save(); c.translate(-w0 * 0.25, 0); for (let i = 0; i < N; i++) seg(i, Math.max(0.6, w0 * 0.35 * (1 - i / N * 0.5)), 'rgba(255,255,255,' + (0.85 - 0.3 * i / N) + ')'); c.restore();   // 빛 받는 밝은 가장자리
  const e = pt(1); c.fillStyle = 'rgba(25,40,55,.35)'; c.beginPath(); c.ellipse(e.x, e.y + 0.9, 2.3, 2.9, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(232,244,252,.85)'; c.beginPath(); c.ellipse(e.x, e.y + 0.9, 1.7, 2.3, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(e.x - 0.6, e.y, 0.6, 0, 7); c.fill();   // 끝 방울 + 반짝
  if (tc < 0.35) { const dy = full + 0.5 * 900 * tc * tc; c.fillStyle = 'rgba(232,244,252,' + (0.85 * (1 - tc / 0.35)) + ')'; c.beginPath(); c.ellipse(pt(0).x + 4 * Math.sin(2.4) + sw, my + dy, 1.7, 2.4, 0, 0, 7); c.fill(); }   // 막 끊어진 방울이 떨어짐
  if (X && X.foam) X.foam(c, mx, my);   // 입꼬리 거품(19금판 빌드만)
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 0, W, 6); c.fillRect(0, H - 6, W, 6);
}
function startCanvas(w, beast) {
  const cv = w.querySelector('canvas[data-rab]'); if (!cv) return; let alive = true;
  const loop = t => { if (!alive || !document.body.contains(cv)) return; try { drawCard(cv, beast, t); } catch (e) { console.error('[rabies1211]', e); alive = false; return; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

/* ---------- 창 ---------- */
const btn = (id, l) => `<button class="act" style="flex:1;margin:0" data-rb="${id}"><span>${esc(l)}</span></button>`;
function cardHtml(beast) {
  const nm = beastName(beast), nmd = named(), B = BEAST[beast], L = [];
  L.push(`<canvas data-rab="1" width="360" height="230" style="width:100%;max-width:360px;display:block;margin:0 auto 8px;border-radius:6px;background:#222"></canvas>`);
  L.push(`<p style="line-height:1.6;font-size:15px">${esc(nmd ? tr('rabies.real.3', nm) : tr('rabies.old.2', nm))}</p>`);
  if (nmd) L.push(`<p class="sub">${esc(tr('rabies.real.4'))}</p>`);
  else L.push(`<p class="sub" style="color:#7a5a20">${esc(tr('rabies.ui.hint', (typeof TECH !== 'undefined' && TECH[NAME_TECH[0]] && TECH[NAME_TECH[0]].n) || NAME_TECH[0]))}</p>`);
  if (B.legend) L.push(`<p class="sub" style="color:#a05a30">${esc(tr('rabies.src.2'))}</p>`);
  if (has('vet_rabies')) L.push(`<p class="sub" style="color:#4a7a3a">${esc(tr('rabies.src.3'))}</p>`);
  return L.join('');
}
function winOpen(title, html, cb, onclose) {
  return new Promise(res => {
    if (typeof openWin !== 'function') { res(null); return; }
    openWin(title, html, w => { try { cb && cb(w, res); } catch (e) { console.error('[rabies1211]', e); res(null); } const ww = document.getElementById('win'); if (ww) ww._onclose = () => res(onclose === undefined ? null : onclose); });
    try { const ci = document.getElementById('ci8-intro'); if (ci) ci.click(); } catch (e) { }   // 12/11: 하루 넘김 뒤 고을 소개(cityinfo8 #ci8-intro, z 9999)가 이 창을 가리지 않게 — 소개는 제 닫기(클릭)로 닫음
  });
}
const closeW = () => { try { const ww = document.getElementById('win'); if (ww) ww._onclose = null; closeWin(); } catch (e) { } };
async function showCard(beast) {
  const nmd = named(), title = (nmd ? tr('rabies.real.1') : tr('rabies.old.1'));
  return winOpen(title, `<div class="rab1211">${cardHtml(beast)}<div style="display:flex;gap:8px;margin-top:8px">${btn('flee', '◀ ' + tr('rabies.ui.flee'))}${btn('fight', tr('rabies.ui.fight') + ' ▶')}</div></div>`,
    (w, res) => { startCanvas(w, beast); w.querySelectorAll('[data-rb]').forEach(b => b.addEventListener('click', () => { const v = b.dataset.rb; closeW(); res(v); })); }, 'flee');
}
async function showText(title, lines, okLabel) {
  return winOpen(title, `<div class="rab1211">${lines.map(l => `<p style="line-height:1.6">${esc(l)}</p>`).join('')}<div style="display:flex;justify-content:flex-end">${btn('ok', (okLabel || tr('rabies.ui.ok')))}</div></div>`,
    (w, res) => { w.querySelector('[data-rb]').addEventListener('click', () => { closeW(); res('ok'); }); }, 'ok');
}

/* ---------- 물림 ---------- */
const slow = () => (1 + 1.5 * prevShare()) * (has('vet_rabies') ? 1.4 : 1);
function treatP(stage) {
  const vac = has('vet_rabies'); let p = vac ? 0.92 : 0.30;
  p += (isMed() ? 0.10 : 0) + ((G.cities[G.p.city] && (G.cities[G.p.city].bld || []).includes('hospital')) ? 0.08 : 0) + prevShare() * 0.15;
  p *= [1, vac ? 0.6 : 0.3, vac ? 0.2 : 0.08, 0][clamp(stage, 0, 3)];
  return clamp(p, 0, 0.98);
}
const diseaseName = () => named() ? tr('rabies.real.2') : tr('rabies.old.1');
function biteLine(stage) { return stage === 2 && !named() ? tr('rabies.bite.old2') : tr('rabies.bite.' + stage); }
function biteHtml(b) {
  const pv = prevShare(), cost = COST + (has('vet_rabies') ? COST_VAC : 0), L = [];
  L.push(`<p style="line-height:1.6;font-size:15px">${esc(biteLine(b.stage))}</p>`);
  L.push(`<p class="sub">${esc(tr('rabies.ui.stage', b.stage))} · ${esc(diseaseName())}</p>`);
  L.push(`<p class="sub">${esc(pv > 0 ? tr('rabies.ui.guard', Math.round(pv * 100)) : tr('rabies.ui.noguard'))}</p>`);
  L.push(`<p class="sub">${esc(tr('rabies.ui.cost', cost))}</p>`);
  return L.join('');
}
function setBite(beast) {
  const s = S(); if (!s || s.bite) return null;
  s.bite = { d0: G.p.days, stage: 0, beast, prompt: 1, tried: 0 };
  s.hist.push({ y: G.y, m: G.m, beast, ev: 'bite' }); news('!' + tr('rabies.bite.0'));
  return s.bite;
}
function cure(b) { const s = S(); s.bite = null; s.hist.push({ y: G.y, m: G.m, beast: b.beast, ev: 'cured', st: b.stage }); }
async function treat() {
  const s = S(), b = s && s.bite; if (!b) return null;
  const cost = COST + (has('vet_rabies') ? COST_VAC : 0); let p = treatP(b.stage), note = '';
  if ((+G.p.money || 0) >= cost) G.p.money -= cost; else { p *= 0.5; note = tr('rabies.res.nomoney') + ' '; }
  const ok = Math.random() < p; b.tried++; b.prompt = 0;
  if (ok) { cure(b); const t = note + (has('vet_rabies') ? tr('rabies.res.cured2') : tr('rabies.res.cured')); news('' + t); return { ok: true, text: t, p }; }
  const t = note + tr('rabies.res.failed'); news('' + t); return { ok: false, text: t, p };
}
async function biteDialog() {
  const s = S(), b = s && s.bite; if (!b) return null;
  b.prompt = 0;
  const r = await winOpen('' + tr('rabies.hdr'), `<div class="rab1211">${biteHtml(b)}<div style="display:flex;gap:8px;margin-top:8px">${btn('wait', '◀ ' + tr('rabies.ui.wait'))}${btn('treat', tr('rabies.ui.treat') + ' ▶')}</div></div>`,
    (w, res) => { w.querySelectorAll('[data-rb]').forEach(x => x.addEventListener('click', () => { const v = x.dataset.rb; closeW(); res(v); })); }, 'wait');
  if (r === 'treat') { const o = await treat(); if (o) await showText('' + tr('rabies.hdr'), [o.text]); } else news('' + tr('rabies.res.wait'));
  try { refresh(); } catch (e) { }
  return r;
}
async function finalStage(b) {   // 마지막 단계: 글 한 줄만(장면 없음)
  const s = S(); s.bite = null; s.died = (s.died || 0) + 1; s.hist.push({ y: G.y, m: G.m, beast: b.beast, ev: 'last' });
  news('' + tr('rabies.bite.3'));
  G.p.sta = 0; G.p.fame = Math.max(0, (G.p.fame || 0) - 10);
  await showText('' + tr('rabies.hdr'), [tr('rabies.bite.3')]);
}
function progress() {
  const s = S(), b = s && s.bite; if (!b) return null; const el = (G.p.days - b.d0) / slow(); let st = 0;
  STAGE_D.forEach((d, i) => { if (el >= d) st = i + 1; });
  if (st > b.stage) { b.stage = st; b.prompt = st < 3 ? 1 : 0; news('' + biteLine(st)); return st; }
  return null;
}

/* ---------- 만남 ---------- */
let BUSY = false;
async function meet(beast, why) {
  const s = S(); if (!s || BUSY) return null; BUSY = true;
  try {
    s.last = G.p.days; s.n++; s.hist.push({ y: G.y, m: G.m, beast, ev: 'meet', why: why || 'rnd' }); if (s.hist.length > 30) s.hist.splice(0, s.hist.length - 30);
    news('!' + tr('rabies.old.1') + ' — ' + beastName(beast));
    let ch = await showCard(beast), lines = [], bitten = false;
    const tac = (() => { try { return (eff('tac') + eff('str')) / 300; } catch (e) { return 0; } })();
    if (ch === 'flee' && Math.random() < clamp(0.35 + tac, 0.2, 0.8)) { lines.push(tr('rabies.res.fled')); }
    else {
      let win = false;
      try { if (typeof fight === 'function') win = await fight(BEAST[beast].pow, beastName(beast)); else win = Math.random() < 0.5; } catch (e) { win = false; }
      const pb = (win ? BITE_WIN : (ch === 'flee' ? 1 : BITE_LOSE)) * (1 - PREV_P * 0.5 * prevShare());
      if (win) lines.push(tr('rabies.res.won'));
      bitten = Math.random() < pb;
      if (!bitten) lines.push(tr('rabies.res.clear'));
    }
    if (lines.length && !bitten) await showText((named() ? tr('rabies.real.1') : tr('rabies.old.1')), lines);
    if (bitten && setBite(beast)) await biteDialog();
    return { beast, bitten };
  } finally { BUSY = false; try { refresh(); } catch (e) { } }
}
function chance(base) { const s = S(); if (!s || s.bite) return 0; if (G.p.days - s.last < GAP_D) return 0; return base * (1 - PREV_P * prevShare()); }
async function maybe(where) {
  try {
    if (!hasG() || BUSY) return null; const p = chance(where === 'road' ? CFG.road : CFG.hunt); if (!(p > 0) || Math.random() >= p) return null;
    return await meet(pickBeast(), where);
  } catch (e) { console.error('[rabies1211]', e); BUSY = false; return null; }
}

/* ---------- 끼워 넣기 (additive: 원래 함수를 감싼다) ---------- */
function install() {
  if (typeof bActions === 'function' && !bActions.__rb1211) {
    const _ba = bActions;
    const w = function (id, c) {
      const A = _ba.apply(this, arguments) || [];
      try { if (id === 'hunt') A.forEach(a => { if (a && typeof a.fn === 'function' && !a.__rb1211) { const f = a.fn; a.fn = async function () { await maybe('hunt'); return f.apply(this, arguments); }; a.__rb1211 = 1; } }); } catch (e) { }
      return A;
    };
    w.__rb1211 = true; bActions = w;
  }
  if (typeof travel === 'function' && !travel.__rb1211) {
    const _tr = travel;
    const w = async function () { await maybe('road'); return _tr.apply(this, arguments); };
    w.__rb1211 = true; travel = w;
  }
  if (typeof passDays === 'function' && !passDays.__rb1211) {
    const _pd = passDays;
    const w = async function () { const out = await _pd.apply(this, arguments); try { const st = progress(); if (st === 3) { const b = S().bite; await finalStage(b); try { refresh(); } catch (e) { } } } catch (e) { console.error('[rabies1211]', e); } return out; };
    w.__rb1211 = true; passDays = w;
  }
}
try { install(); } catch (e) { console.error('[rabies1211] install', e); }
// 단계가 올랐는데 결정을 못 보았으면 창이 비었을 때 다시 묻는다
const BUSYQ = '#win:not([hidden]), .mg1207, #ws1210, .mg-stage, [data-mg-open], #evs:not([hidden])';
setInterval(() => { try { if (!hasG() || BUSY) return; const s = S(), b = s && s.bite; if (!b || !b.prompt || document.querySelector(BUSYQ)) return; const g = document.getElementById('game'); if (g && g.hidden) return; BUSY = true; biteDialog().finally(() => { BUSY = false; }); } catch (e) { BUSY = false; } }, 2500);

/* 오너 규칙(msgcenter1126.js 와 같은 방식, CSS 주입): 광견병 카드·물림 창은 화면 정중앙 */
try { if (!document.getElementById('rab1211css')) { const st = document.createElement('style'); st.id = 'rab1211css'; st.textContent = '#win:has(.rab1211){left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;max-height:92%!important;z-index:10001!important}'; document.head.appendChild(st); } } catch (e) { }
const KEYS = Object.keys(TX);
window.Rabies1211 = {
  useExt(x) { EXT = x || null; },
  pickBeast, CFG, ART, BEAST, TX, KEYS, state: S, chance, prevShare, treatP, named, slow, progress, drawCard,
  force(beast) { return meet(beast && ART[beast] !== false ? beast : pickBeast(), 'force'); },                 // 시험: 카드부터 싸움·물림까지
  showCard, bite(beast) { const b = setBite(beast || 'fox'); return b; },        // 시험: 바로 물림
  dialog: biteDialog, treat, setStage(n) { const s = S(); if (!s || !s.bite) return null; s.bite.stage = n; s.bite.prompt = 1; return s.bite; },
  age(d) { const s = S(); if (s && s.bite) { s.bite.d0 -= d; G.p.days += 0; } return progress(); }
};
})();
