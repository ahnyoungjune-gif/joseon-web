/* ==== pets1126.js (11/26): 자택에서 기르는 반려짐승 (10마리 안팎, 물짐승 빼고)
   사용자 11/26 02:45: 「내 집에서는 개나 고양이 등 10마리 내외의 짐승을 집에서 기를수있게 해주고(물짐승제외)
     간단한 동영상으로 이리저리 왔다갔다하고 울음소리를 가끔 내는식으로 해주고」
   - 자택(home) 건물 행동에 「반려짐승」 → 마당 창: 작은 영상이 좌우로 오가고(방향 따라 뒤집힘), 가끔 한 마리씩 운다(snd/sp_call).
   - 들이기: 돈을 내고 한 마리. 다 합쳐 MAX_PETS 마리까지. 매달 먹이값(FEED). 내보내기 가능.
   - 영상: video/sp/<id>.mp4 (생물 카드 영상), 고양이는 video/pet/cat.mp4. 없으면 카드 그림.
   - 숫자는 맨 위에서만. bld1125.js(bActions) 뒤에 불러야 한다. */
(function () {
'use strict';
if (typeof bActions !== 'function' || window.M23_IS_DEMO) return;
const MAX_PETS = 10;          // 집에서 기를 수 있는 마릿수
const FEED = 3;               // 한 마리 매달 먹이값(냥)
const CRY_MIN = 6000, CRY_MAX = 14000;   // 우는 간격(ms)
const MOVE_PX = 60;           // 한 번에 걷는 거리(px) 최대
const PET_W = 120;            // 마당 속 영상 폭(px)
const YARD_W = 640, YARD_H = 300;
const CALL_VOL = 0.5;
// [id, 이름(ko|en), 값]
const KINDS = [
  ['jindo', '진돗개|Jindo dog', 30], ['sapsal', '삽살개|Sapsali dog', 30], ['cat', '고양이|Cat', 20],
  ['ogolgye', '오계|Black chicken', 8], ['poponejo', '토끼|Rabbit', 6], ['crane', '두루미|Crane', 80],
  ['rockdove', '비둘기|Pigeon', 5], ['mandarin', '원앙|Mandarin duck', 25], ['budgerigar', '잉꼬|Budgerigar', 40],
  /* 1207 보강안 §1-5: 토종개·매·제주마 등(이름은 Species1124.name 으로 각 나라 말) */
  ['donggyeongi', '동경이|Donggyeongi', 30], ['pungsandog', '풍산개|Pungsan dog', 45], ['goshawk', '참매(보라매)|Northern goshawk', 90], ['jejuhorse', '제주마|Jeju horse', 120], ['eurasianmagpie', '까치|Eurasian magpie', 15]];
const T = {
  title: '반려짐승|Pets', yard: '마당|Yard', adopt: '들이기|Adopt', free: '내보내기|Let go', none: '아직 기르는 짐승 없음|No pets yet',
  cnt: '{0} / {1}마리|{0} / {1}', feed: '먹이 매달 {0}냥|Feed {0}/month', full: '더 기를 자리가 없다|No more room', poor: '돈이 모자란다|Not enough money',
  btn: '반려짐승 ({0})|Pets ({0})', cat: '고양이|Cat', fed: '반려짐승 먹이값 {0}냥|Pet food {0}'
};
const lgI = () => (String(window.LANG1123 || window.LANG || 'ko') === 'ko' ? 0 : 1);
const tx = (k, ...a) => { if (window.M23 && window.M23.D && window.M23.D['pt_' + k]) return window.M23.L('pt_' + k, ...a); let s = (T[k] || k).split('|')[lgI()]; a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); }); return s; };   // 18개 언어는 i18n1126.js
const nm0 = id => { const k = KINDS.find(x => x[0] === id); if (!k) return id; if (id === 'cat') return tx('cat'); try { if (window.Species1124) return Species1124.name(id) || k[1].split('|')[0]; } catch (e) { } return k[1].split('|')[lgI()]; };
// 12/09 설계7c(마스터봇): 단추 괄호 금지 — 도감 이름 끝 괄호(예: 참매(보라매))는 떼어 이름만, 괄호 안 말은 단추 아래 설명줄로
const PAREN_END = /\s*[(（]([^()（）]+)[)）]\s*$/;
const nmSub = id => { const m = String(nm0(id)).match(PAREN_END); return m ? m[1].trim() : ''; };
const nm = id => String(nm0(id)).replace(PAREN_END, '');
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PS = () => { const p = G.p; if (!p.pets1126) p.pets1126 = []; return p.pets1126; };   // [{id, y, m}]
const vidOf = id => id === 'cat' ? 'video/pet/cat.mp4' : `video/sp/${id}.mp4`;
const imgOf = id => id === 'cat' ? 'img/pet/cat.webp' : `img/spcard/${id}.webp`;
let CALLS = null; fetch('snd/sp_call/list.json').then(r => r.ok ? r.json() : []).then(j => { CALLS = new Set(j || []); }).catch(() => { CALLS = new Set(); });
const callOf = id => ((CALLS && CALLS.has(id) ? `snd/sp_call/${id}.mp3` : null));

const st = document.createElement('style');
st.textContent = `#pet1126 .yd{position:relative;width:${YARD_W}px;max-width:100%;height:${YARD_H}px;margin:6px auto;border-radius:12px;overflow:hidden;
background:linear-gradient(#cfe3a8,#a9c97a 60%,#8fb35f);box-shadow:inset 0 0 0 3px #8a5a10}
#pet1126 .pt{position:absolute;width:${PET_W}px;transition:left 2.2s ease-in-out,top 2.2s ease-in-out}
#pet1126 .pt .v{width:100%;aspect-ratio:16/9;border-radius:50%;overflow:hidden;box-shadow:0 6px 10px #0004;transition:transform .3s}
#pet1126 .pt video,#pet1126 .pt img{width:100%;height:100%;object-fit:cover;display:block}
#pet1126 .pt.l .v{transform:scaleX(-1)}#pet1126 .pt b{display:block;text-align:center;font-size:12px;color:#2a1e14;text-shadow:0 1px 0 #fff8}
#pet1126 .pt.cry .v{box-shadow:0 0 0 3px #ffd34a,0 6px 10px #0004}
#pet1126 .sh{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px}
#pet1126 .sh button{padding:5px 8px;border:1.5px solid #8a5a10;border-radius:8px;background:#fff6df;color:#2a1e14;font:inherit;font-size:13px;cursor:pointer}
#pet1126 .sh button small{display:block;font-size:11px;color:#6b4a1a;line-height:1.2}#pet1126 .sh button:disabled{opacity:.4}#pet1126 .sub{text-align:center;color:#6b4a1a;font-size:13px}`;
document.head.appendChild(st);

let timers = [];
function stopYard() { timers.forEach(t => clearTimeout(t)); timers = []; }
function petWin() {
  stopYard();
  const draw = () => {
    const L = PS();
    openWin(tx('title'), `<div id="pet1126"><p class="sub">${esc(tx('cnt', L.length, MAX_PETS))} · ${esc(tx('feed', L.length * FEED))}</p>
      <div class="yd">${L.length ? '' : `<p class="sub" style="padding-top:130px">${esc(tx('none'))}</p>`}</div>
      <div class="sh">${KINDS.map(k => `<button data-a="${k[0]}"${L.length >= MAX_PETS || G.p.money < k[2] ? ' disabled' : ''}>${esc(tx('adopt'))} · ${esc(nm(k[0]))} ${k[2]}${lgI() ? '' : '냥'}${nmSub(k[0]) ? `<small>${esc(nmSub(k[0]))}</small>` : ''}</button>`).join('')}</div>
      <div class="sh">${L.map((p, i) => `<button data-f="${i}">${esc(tx('free'))} · ${esc(nm(p.id))}</button>`).join('')}</div></div>`, w => { try { w.classList.add('wide'); } catch (e) { } });
    const box = document.querySelector('#pet1126'); if (!box) return;
    box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const k = KINDS.find(x => x[0] === b.dataset.a); if (!k) return;
      if (PS().length >= MAX_PETS) return toast(tx('full')); if (G.p.money < k[2]) return toast(tx('poor'));
      G.p.money -= k[2]; PS().push({ id: k[0], y: G.y, m: G.m }); try { sfx('coins'); } catch (e) { } try { refresh(); } catch (e) { } stopYard(); draw();
    });
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { PS().splice(+b.dataset.f, 1); stopYard(); draw(); });
    yard(box.querySelector('.yd'), L);
  };
  draw();
}
// 참매 횃대 연출 — img/pet/goshawk_perch.webp(횃대) + goshawk_sit/wing/look.webp(자세 2~3장)가 있을 때만 켜진다. 하나라도 없으면 기존 동작 그대로
const PERCH_POSES = ['sit', 'wing', 'look'], PERCH_PATH = 'img/pet/goshawk_';
const _pimg = {};
const probe = n => _pimg[n] || (_pimg[n] = new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); i.src = PERCH_PATH + n + '.webp'; }));
function perch(o, el, W, H) {
  Promise.all(['perch', ...PERCH_POSES].map(probe)).then(ok => {
    if (!ok[0] || ok.slice(1).filter(Boolean).length < 2) return;   // 횃대 + 자세 2장 이상
    if (!document.body.contains(o.d)) return;
    const poses = PERCH_POSES.filter((n, i) => ok[i + 1]);
    o.perched = true; o.d.style.transition = 'none'; o.d.style.left = Math.round(W * 0.78 - PET_W / 2) + 'px'; o.d.style.top = (H - 190) + 'px'; o.d.style.zIndex = 5;
    o.d.innerHTML = `<div style="position:relative;width:${PET_W}px"><img class="pr" src="${PERCH_PATH}perch.webp" style="width:100%;display:block"><img class="ps" src="${PERCH_PATH}${poses[0]}.webp" style="position:absolute;left:0;bottom:55%;width:100%;display:block"></div><b>${esc(nm('goshawk'))}</b>`;
    const im = o.d.querySelector('.ps'); let k = 0;
    const next = () => { if (!document.body.contains(o.d)) return; k = (k + 1) % poses.length; im.src = PERCH_PATH + poses[k] + '.webp'; timers.push(setTimeout(next, 2500 + Math.random() * 3500)); };
    timers.push(setTimeout(next, 2500));
  });
}
function yard(el, L) {
  if (!el || !L.length) return;
  const W = el.clientWidth || YARD_W, H = YARD_H;
  const pets = L.map((p, i) => {
    const d = document.createElement('div'); d.className = 'pt';
    let x = Math.random() * (W - PET_W), y = 20 + Math.random() * (H - 110);
    d.style.left = x + 'px'; d.style.top = y + 'px';
    const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'metadata';
    v.src = vidOf(p.id); v.onerror = () => { const im = document.createElement('img'); im.src = imgOf(p.id); v.replaceWith(im); };
    v.addEventListener('loadedmetadata', () => { try { v.currentTime = Math.random() * Math.max(0, v.duration - 1); } catch (e) { } });
    const vv = document.createElement('div'); vv.className = 'v'; vv.appendChild(v); d.appendChild(vv);
    const b = document.createElement('b'); b.textContent = nm(p.id); d.appendChild(b); el.appendChild(d);
    const o = { p, d, x, y };
    if (p.id === 'goshawk') { try { perch(o, el, W, H); if (o.perched) return o; } catch (e) { } }   // 참매 횃대: 그림이 있으면 앉혀 둔다(없으면 아래 기존 걷기)
    const walk = () => {   // 이리저리: 좌우로 몇 걸음, 위아래 조금
      if (!document.body.contains(d) || o.perched) return;
      const nx = Math.max(0, Math.min(W - PET_W, o.x + (Math.random() * 2 - 1) * MOVE_PX * 2));
      const ny = Math.max(10, Math.min(H - 100, o.y + (Math.random() * 2 - 1) * MOVE_PX * 0.5));
      d.classList.toggle('l', nx < o.x); o.x = nx; o.y = ny; d.style.left = nx + 'px'; d.style.top = ny + 'px'; d.style.zIndex = Math.round(ny);
      timers.push(setTimeout(walk, 1800 + Math.random() * 2600));
    };
    timers.push(setTimeout(walk, 300 + i * 200));
    return o;
  });
  const cry = () => {   // 가끔 한 마리씩 운다
    if (!document.body.contains(el)) return stopYard();
    const can = pets.filter(o => callOf(o.p.id));
    if (can.length) {
      const o = can[Math.floor(Math.random() * can.length)];
      try { const a = new Audio(callOf(o.p.id)); a.volume = CALL_VOL * ((typeof SND !== 'undefined' && SND.vol && SND.vol.sfx != null) ? SND.vol.sfx * 2 : 1);
        a.play().catch(() => { }); o.d.classList.add('cry'); timers.push(setTimeout(() => o.d.classList.remove('cry'), 1800)); } catch (e) { }
    }
    timers.push(setTimeout(cry, CRY_MIN + Math.random() * (CRY_MAX - CRY_MIN)));
  };
  timers.push(setTimeout(cry, 2500));
}
// 자택 건물 행동에 붙이기
const _ba = bActions;
bActions = function (id, c) {
  const A = _ba.apply(this, arguments);
  try { if (id === 'home' && G && G.p) A.push({ l: tx('btn', PS().length), fn: () => petWin() }); } catch (e) { }
  return A;
};
// 매달 먹이값
if (window.M23 && window.M23.monthly) window.M23.monthly.push(() => {
  try { const n = PS().length; if (!n) return; const f = n * FEED; G.p.money = Math.max(0, G.p.money - f); G.news.push(tx('fed', f)); } catch (e) { }
});
window.Pets1126 = { open: petWin, list: () => PS().slice() };
})();
