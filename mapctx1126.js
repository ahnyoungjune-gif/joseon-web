/* ==== mapctx1126.js (11/26): 지역지도(밖)에서 오른쪽 클릭 → 그 자리에서 할 일 고르기
   사용자 11/26 08:09: 「(주변 탐색 단추를) 개인정보·도시경영에서 빼버려. 지역지도 눌러서 밖으로 나간 상태에서 우측클릭시
     위쪽메뉴에 넣어놓은 것들이 선택지로 떠서 주변탐색, 도시건설, 길닦기 등이 가능하게. 도시건설은 기존 도시의 5타일 옆에만 지을 수 있게」
   - 오른쪽 클릭 메뉴: 주변 탐색(지금 있는 고을 둘레) · 여기에 새 고을 · 길 닦기(켜기/끄기) · 소문 수첩.
   - 새 고을: 이미 있는 고을에서 FOUND_TILES 칸(육각 타일) 안에만. game.js foundCity 를 감싼다(지도 위쪽 「새 고을」 단추도 같은 규칙).
   - spsearch1126.js · rumor1126.js 가 개인정보/도시 메뉴에 단 단추는 여기서 치운다. */
(function () {
'use strict';
if (typeof foundCity !== 'function' || !window.M23 || window.M23_IS_DEMO) return;
const { L, addD } = window.M23;
const FOUND_TILES = 5;
addD({
  mc_search: '주변 탐색|Search the area', mc_found: '여기에 새 고을|Found a town here', mc_road: '길 닦기|Build roads', mc_road_off: '길 닦기 끝|Stop building roads',
  mc_rumor: '소문 수첩|Rumor notes', mc_far: '이미 있는 고을에서 {0}칸 안에만 세울 수 있다|Only within {0} tiles of an existing town',
  mc_here: '여기 · {0}칸|Here · {0} tiles'
});
const offset2cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, -x - r, r]; };
const hexDist = (a, b) => { const A = offset2cube(a[0], a[1]), B = offset2cube(b[0], b[1]); return Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]), Math.abs(A[2] - B[2])); };
function tilesToNearestCity(wx, wy) {
  if (typeof hexAt !== 'function' || typeof cityXY !== 'function') return 0;
  const h = hexAt(wx, wy); let best = 1e9;
  for (const c of Object.values(G.cities)) { if (typeof c.lat !== 'number') continue; const [cx, cy] = cityXY(c); const d = hexDist(h, hexAt(cx, cy)); if (d < best) best = d; }
  return best;
}
// 새 고을: 5칸 규칙
const _found = foundCity;
foundCity = async function (lon, lat) {
  try {
    if (typeof lonLatToXY === 'function' || typeof wx === 'function') {
      const x = typeof wx === 'function' ? wx(lon) : lonLatToXY(lon, lat)[0], y = typeof wy === 'function' ? wy(lat) : lonLatToXY(lon, lat)[1];
      const t = tilesToNearestCity(x, y);
      if (t > FOUND_TILES) { toast(L('mc_far', FOUND_TILES)); return; }
    }
  } catch (e) { console.error('[mapctx1126]', e); }
  return _found.apply(this, arguments);
};
// 오른쪽 클릭 메뉴
const st = document.createElement('style');
st.textContent = `#mc1126{position:fixed;z-index:9300;min-width:180px;background:#f3e6c4;border:2px solid #8a5a10;border-radius:10px;box-shadow:0 8px 22px #0007;padding:4px;font-size:14px}
#mc1126 button{display:block;width:100%;text-align:left;padding:7px 10px;border:0;background:none;color:#2a1e14;font:inherit;cursor:pointer;border-radius:7px}
#mc1126 button:hover{background:#8a5a10;color:#fff6df}#mc1126 button:disabled{opacity:.4;cursor:default;background:none;color:#2a1e14}
#mc1126 .h{padding:4px 10px;font-size:12px;color:#6b4a1a}`;
document.head.appendChild(st);
function closeMenu() { const m = document.getElementById('mc1126'); if (m) m.remove(); }
function openMenu(e, cv) {
  closeMenu();
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const [wx0, wy0] = screenToWorld(cv, x, y); const [lon, lat] = xyToLonLat(wx0, wy0);
  const tiles = tilesToNearestCity(wx0, wy0), land = typeof isLand === 'function' ? isLand(lon, lat) : true;
  const m = document.createElement('div'); m.id = 'mc1126';
  const items = [
    [L('mc_search'), () => window.SpSearch1126 && SpSearch1126.open(), !window.SpSearch1126],
    [L('mc_found') + (land ? '' : ' ✕'), () => { UI.found = [wx0, wy0]; foundCity(lon, lat); }, !land || tiles > FOUND_TILES],
    [UI.roadMode ? L('mc_road_off') : L('mc_road'), () => { if (typeof roadModeSet === 'function') roadModeSet(!UI.roadMode); }, typeof roadModeSet !== 'function'],
    [L('mc_rumor'), () => window.SpRumor1126 && SpRumor1126.notes(), !window.SpRumor1126]
  ];
  m.innerHTML = `<div class="h">${L('mc_here', tiles > 99 ? '–' : tiles)}</div>` + items.map((it, i) => `<button data-i="${i}"${it[2] ? ' disabled' : ''}>${it[0]}</button>`).join('');
  document.body.appendChild(m);
  const mw = m.offsetWidth, mh = m.offsetHeight;
  m.style.left = Math.min(e.clientX, innerWidth - mw - 6) + 'px'; m.style.top = Math.min(e.clientY, innerHeight - mh - 6) + 'px';
  m.querySelectorAll('button').forEach(b => b.onclick = ev => { ev.stopPropagation(); closeMenu(); try { items[+b.dataset.i][1](); } catch (er) { console.error('[mapctx1126]', er); } });
}
function hook() {
  const cv = document.getElementById('view'); if (!cv || cv.dataset.mc1126) return; cv.dataset.mc1126 = '1';
  cv.addEventListener('contextmenu', e => {
    if (typeof UI === 'undefined' || UI.mode !== 'map' || UI.busy) return;
    e.preventDefault(); openMenu(e, cv);
  });
  addEventListener('pointerdown', e => { const m = document.getElementById('mc1126'); if (m && !m.contains(e.target)) closeMenu(); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
}
// 개인정보·도시 메뉴에 달려 있던 주변 탐색·소문 수첩 단추는 치움(지도 오른쪽 클릭으로)
function tidy() { try { document.querySelectorAll('.ss1126, .rm1126b').forEach(b => b.remove()); } catch (e) { } }
window.M23.after.push(() => { hook(); tidy(); }); setTimeout(() => { hook(); tidy(); }, 1500);
window.MapCtx1126 = { tilesToNearestCity, FOUND_TILES };
})();
