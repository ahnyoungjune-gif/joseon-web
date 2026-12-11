/* ==== rumor1126.js (11/26): 생물 소문은 고을을 돌아다니는 사람을 눌러서 듣는다 — 들을수록 정확해짐
   사용자 11/26 08:06: 「마을에서 돌아다니는 사람에게 클릭시 정보를 더 얻어서 부정확한 정보가 점점 정확하게 되는 과정으로 바꿔줘.
     그래야 돌아다니는 애들 클릭의 이유가 생기니까」
   - 고을 3D 화면(town3d.js)에서 걷는 사람(T3.walkers)을 누르면 말풍선으로 소문 한 마디.
   - 한 짐승의 소문은 3단계: 1 「동쪽 어디쯤 새가 산다던데」 → 2 「북동, 좀 멀리 — 두○○ 라던가」 → 3 「두루미! 북동 40리쯤」.
     2단계부터 주변 탐색 레이더에 「?」(2단계는 흐린 원), 단계가 높을수록 찾을 확률 ↑ (spsearch1126.js rmul).
   - 같은 사람은 하루에 한 번만 말해 준다. 모르는 사람도 있다(KNOW_P). 보부상·사냥꾼은 더 잘 안다.
   - spsearch1126.js 뒤에 불러야 한다. 숫자는 맨 위에서만. */
(function () {
'use strict';
if (!window.SpSearch1126 || !window.M23 || window.M23_IS_DEMO) return;
const S = window.SpSearch1126, { L, addD } = window.M23;
const KNOW_P = 0.72;          // 아는 게 있을 확률
const REFINE_P = 0.6;         // 이미 들은 소문을 더 자세히 알려 줄 확률(없으면 새 소문)
const PICK_PX = 46;           // 사람 둘레 이만큼(px) 안을 누르면 말 걸기
const BUBBLE_MS = 4200;
const SAVVY = { p_porter: 1, p_merchant: 1 };   // 보부상·상인은 한 단계 더 알려 줄 때가 있음
addD({
  rm_none: '「글쎄, 짐승 얘기는 잘 모르겠소.」|"Animals? Can\'t say I know."',
  rm_done: '「아까 다 말했잖소.」|"I already told you."',
  rm_l1: '「{0}쪽 어디에 {1} 산다던데…」|"Heard some {1} lives somewhere {0}…"',
  rm_l2: '「{0}, {1} — {2} 라던가?」|"{0}, {1} — something like {2}?"',
  rm_l3: '「{0}! {1} {2}쯤에서 봤다오.」|"A {0}! Saw it {1}, about {2} away."',
  rm_news: '소문 · {0} · {1}|Rumor · {0} · {1}',
  rm_btn: '소문 수첩|Rumor notes', rm_empty: '아직 들은 소문 없음 — 고을 사람을 눌러 보자|No rumors yet — click townsfolk',
  rm_near: '가까이|nearby', rm_mid: '조금 멀리|a bit far', rm_far: '멀리|far away',
  rm_bird: '새|a bird', rm_beast: '짐승|a beast', rm_water: '물짐승|a water creature', rm_plant: '풀|a plant', rm_bug: '벌레|a bug',
  rm_dir4: '북,동,남,서|north,east,south,west'
});
const G_ = () => (typeof G !== 'undefined' ? G : null);
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bat = w => { const ch = String(w).slice(-1); return ch >= '가' && ch <= '힣' && (ch.charCodeAt(0) - 0xAC00) % 28 !== 0; };
const ko = () => (window.M23.LG || 'ko') === 'ko';
function cat(id, k) {
  if (k === 'p') return L('rm_plant');
  const n = (S && window.Species1124) ? Species1124.name(id) : '';
  if (/새$|수리|오리|매$|올빼미|부엉이|갈매기|두루미|황새|백로|왜가리|제비|참새|까치|까마귀|비둘기|딱따구리|꾀꼬리|기러기|고니|따오기|펭귄|앵무|도요|물떼새|할미새|종다리|박새|굴뚝새|타조|에뮤|콘도르|독수리|꿩|메추라기|홍학|사다새|가마우지|뜸부기|쏙독새|칼새|파랑새|직박구리|동고비|딱새|솔새|멧새|촉새|되새|방울새|양진이|팔색조|물총새|후투티/.test(n)) return L('rm_bird');
  if (/고래|돌고래|물범|바다사자|강치|물개|상어|물고기|잉어|붕어|송어|연어|거북|가오리|참치|다랑어|고등어|대구|청어|정어리|멸치|복|문어|해마|매너티|듀공|해달|수달|악어|민물|피라미|가물치|메기|쏘가리|모래무지/.test(n)) return L('rm_water');
  if (/나비|벌$|꿀벌|사마귀|하늘소|딱정벌레|잠자리|매미|개미|거머리|달팽이/.test(n)) return L('rm_bug');
  return L('rm_beast');
}
const R = () => { const g = G_(); if (!g.p.rum1126) g.p.rum1126 = {}; return g.p.rum1126; };   // {id: {city, lv}} 들은 곳
function talkFor(key) {
  const g = G_(); const c = g.cities[g.p.city]; if (!c) return L('rm_none');
  const said = (g.p.rumSaid1126 = g.p.rumSaid1126 || {}); const k = `${g.y}.${g.m}.${g.d}|${g.p.city}|${key}`;
  if (said[k]) return L('rm_done');
  said[k] = 1; for (const x in said) if (!x.startsWith(`${g.y}.${g.m}.${g.d}|`)) delete said[x];
  if (Math.random() > KNOW_P) return L('rm_none');
  const pool = S.cands(c, S.RUMOR_PAD).filter(o => S.rlv(o.x[0]) < 3);
  if (!pool.length) return L('rm_none');
  const part = pool.filter(o => S.rlv(o.x[0]) >= 1);
  let o;
  if (part.length && Math.random() < REFINE_P) o = part[Math.floor(Math.random() * part.length)];
  else { const fresh = pool.filter(o => !S.rlv(o.x[0])).sort((a, b) => a.d - b.d); o = fresh.length ? fresh[Math.min(fresh.length - 1, Math.floor(Math.random() * Math.min(5, fresh.length)))] : part[0]; }
  if (!o) return L('rm_none');
  const id = o.x[0]; let lv = Math.min(3, S.rlv(id) + 1);
  if (SAVVY[key.split(':')[1]] && lv < 3 && Math.random() < 0.35) lv++;
  S.RS()[id] = lv; R()[id] = { city: g.p.city, lv };
  const nm = Species1124.name(id), d4 = L('rm_dir4').split(',')[((Math.round(o.ang / (Math.PI / 2)) % 4) + 4) % 4];
  const near = o.d < 0.25 ? L('rm_near') : o.d < 0.8 ? L('rm_mid') : L('rm_far');
  let msg;
  if (lv === 1) { const cw = cat(id, o.x[4]); msg = L('rm_l1', d4, ko() ? cw + (bat(cw) ? '이' : '가') : cw); }
  else if (lv === 2) { const mask = ko() ? nm[0] + '○'.repeat(Math.max(1, nm.length - 1)) : nm.slice(0, 2) + '…'; msg = L('rm_l2', S.dirName(o.ang), near, mask); }
  else msg = L('rm_l3', nm, S.dirName(o.ang), S.distName(o.d));
  try { g.news.push(L('rm_news', lv >= 3 ? nm : (lv === 2 ? nm[0] + '○○' : '?'), msg.replace(/[「」"]/g, ''))); } catch (e) { }
  return msg;
}
// 말풍선
const st = document.createElement('style');
st.textContent = `.rm1126{position:fixed;z-index:9200;max-width:280px;padding:8px 12px;background:#fff6df;border:2px solid #8a5a10;border-radius:12px;color:#2a1e14;font-size:14px;
box-shadow:0 6px 18px #0006;transform:translate(-50%,-100%);pointer-events:none;transition:opacity .4s}.rm1126:after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-8px;border:8px solid transparent;border-top-color:#8a5a10;border-bottom:0}`;
document.head.appendChild(st);
function bubble(x, y, text) {
  const b = document.createElement('div'); b.className = 'rm1126'; b.textContent = text; b.style.left = x + 'px'; b.style.top = (y - 12) + 'px';
  document.body.appendChild(b); setTimeout(() => { b.style.opacity = '0'; }, BUBBLE_MS - 400); setTimeout(() => b.remove(), BUBBLE_MS);
}
// 고을 3D: 누른 자리 가까이 걷는 사람이 있으면 말 걸기 (아니면 원래대로 걷기·건물 들어가기)
if (typeof t3Click === 'function' && typeof T3 !== 'undefined') {
  const _c = t3Click;
  t3Click = function (e) {
    try {
      const g = G_(); if (g && g.p && T3.walkers && T3.cam && typeof THREE !== 'undefined') {
        const r = T3.cv.getBoundingClientRect(); let best = null, bd = PICK_PX;
        T3.walkers.forEach((w, i) => {
          if (!w || !w.c || !w.c.visible) return;
          const v = w.c.getWorldPosition(new THREE.Vector3()); v.y += 1.0; v.project(T3.cam); if (v.z > 1) return;
          const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height, d = Math.hypot(sx - e.clientX, sy - e.clientY);
          if (d < bd) { bd = d; best = { w, i, sx, sy }; }
        });
        if (best) { const job = best.w.job || best.w.kind || best.w.look || ''; bubble(best.sx, best.sy, talkFor(best.i + ':' + job)); return; }
      }
    } catch (er) { console.error('[rumor1126]', er); }
    return _c.apply(this, arguments);
  };
}
// 고을 그림(2D, render.js drawTown · UIST.walkers): 걷는 사람을 누르면 말 걸기. 사람 자리는 drawTown 과 같은 식으로 다시 셈.
function walkerAt(cv, e) {
  // assets.js drawTown 이 그릴 때 남기는 발 자리 w.sx, w.sy (캔버스 픽셀). 발~머리(BODY_PX) 선분까지 거리로 고름.
  if (typeof UI === 'undefined' || UI.mode !== 'town' || !UI.walkers) return null;
  const r = cv.getBoundingClientRect(), kx = cv.width / r.width, ky = cv.height / r.height;
  const mx = (e.clientX - r.left) * kx, my = (e.clientY - r.top) * ky, BODY_PX = 34 * ky;
  let best = null, bd = PICK_PX * kx * 0.7;
  UI.walkers.forEach((w, i) => {
    if (typeof w.sx !== 'number') return;
    const yy = Math.max(w.sy - BODY_PX, Math.min(w.sy, my)), d = Math.hypot(w.sx - mx, yy - my);
    if (d < bd) { bd = d; best = { i, sx: r.left + w.sx / kx, sy: r.top + (w.sy - BODY_PX) / ky, w }; }
  });
  return best;
}
function hook2D() {
  const cv = document.getElementById('view'); if (!cv || cv.dataset.rm1126) return; cv.dataset.rm1126 = '1';
  cv.addEventListener('click', e => {
    try {
      const g = G_(); if (!g || !g.p) return; const b = walkerAt(cv, e); if (!b) return;
      e.stopImmediatePropagation(); e.preventDefault(); bubble(b.sx, b.sy, talkFor('2d' + b.i + ':' + ((b.w.k && (b.w.k.id || b.w.k.job || b.w.k)) || '')));
    } catch (er) { console.error('[rumor1126]', er); }
  }, true);
  cv.addEventListener('mousemove', e => { try { const b = walkerAt(cv, e); if (b) cv.style.cursor = 'help'; else if (cv.style.cursor === 'help') cv.style.cursor = ''; } catch (er) { } });
}
window.M23.after.push(hook2D); setTimeout(hook2D, 1500);
// 소문 수첩
function notes() {
  const g = G_(); if (!g || !g.p) return; const r = R(); const ids = Object.keys(r).filter(id => !(window.Species1124 && Species1124.has(id)));
  const star = lv => '●'.repeat(lv) + '○'.repeat(3 - lv);
  openWin(L('rm_btn'), ids.length ? `<table class="tbl">${ids.map(id => { const x = r[id], c = g.cities[x.city] || {}, lv = S.rlv(id) || x.lv;
    const nm = lv >= 3 ? Species1124.name(id) : lv === 2 ? Species1124.name(id)[0] + '○○' : '?';
    return `<tr><td>${star(lv)}</td><td><b>${esc(nm)}</b></td><td><small>${esc(c.name || c.n || '')}</small></td></tr>`; }).join('')}</table>` : `<p>${esc(L('rm_empty'))}</p>`);
}
window.SpRumor1126 = { notes, talk: talkFor };
window.M23.after.push(() => {
  if (typeof COMMAND_DOM === 'undefined' || typeof commandButton !== 'function') return;
  const host = null; if (!host) return;   // 지역지도 오른쪽 클릭으로(mapctx1126.js)
  const b = commandButton(L('rm_btn'), () => notes()); b.classList.add('rm1126b');
  const ss = host.querySelector('.ss1126'); if (ss && ss.nextSibling) host.insertBefore(b, ss.nextSibling); else host.appendChild(b);
});
})();
