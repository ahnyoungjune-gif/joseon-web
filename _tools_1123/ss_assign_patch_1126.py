# 11/26 08:12 사용자: 「원주 주변에 58마리나? 한 도시에서 탐색되는 생물·명소는 5개 정도만 나오게 분포시켜」
# spsearch1126.js: 생물마다 가장 가까운 고을(3도 안)에 나눠 두고, 한 고을에 CITY_CAP(5)까지만(넘치면 다음 가까운 고을로).
# memo1123.js: 고을에 들어가면 받는 명소 카드도 같은 방식으로 고을마다 5곳까지만(LmFor1126).
import os, shutil
F = r'C:\ai game\web\spsearch1126.js'
s = open(F, encoding='utf-8').read()
OLD = s[s.index('function cands(c, pad) {'):s.index('const dirName = ')]
NEW = '''// 고을마다 몇 마리씩 나눠 두기 (사는 자리에서 가장 가까운 고을부터, 넘치면 다음 고을)
const CITY_CAP = 5, ASSIGN_MAX_DEG = 3.0;
function assignNearest(items, cap) {   // items: [{id, lat, lon}] → {cityId: [id…]}
  const cs = Object.values(G.cities).filter(c => typeof c.lat === 'number' && typeof c.lon === 'number');
  const out = {}, n = {};
  for (const it of items) {
    const near = cs.map(c => [Math.hypot(it.lat - c.lat, (it.lon - c.lon) * Math.cos(c.lat * Math.PI / 180)), c]).filter(a => a[0] <= ASSIGN_MAX_DEG).sort((a, b) => a[0] - b[0]);
    for (const [, c] of near) { if ((n[c.id] || 0) >= cap) continue; n[c.id] = (n[c.id] || 0) + 1; (out[c.id] = out[c.id] || []).push(it.id); break; }
  }
  return out;
}
let ASG = null;
function asg() {
  if (ASG && ASG.g === G && ASG.n === Object.keys(G.cities).length) return ASG;
  const sp = Species1124.list().map(x => ({ id: x[0], lat: x[1], lon: x[2] }));
  const lm = (window.M23_LM || []).filter(x => !/^hQ\\d+$/.test(x[0])).map(x => ({ id: x[0], lat: +x[2], lon: +x[3] }));
  ASG = { g: G, n: Object.keys(G.cities).length, sp: assignNearest(sp, CITY_CAP), lm: assignNearest(lm, CITY_CAP) };
  return ASG;
}
window.LmFor1126 = c => { try { return new Set((asg().lm[c.id]) || []); } catch (e) { return null; } };
function cands(c, pad) {
  const out = [], mine = new Set(asg().sp[c.id] || []);
  for (const x of Species1124.list()) {
    if (!mine.has(x[0]) || Species1124.has(x[0])) continue;
    const [dx, dy] = rel(c, x), d = Math.hypot(dx, dy);
    out.push({ x, dx, dy, d, ang: Math.atan2(dx, dy) });   // ang: 북=0, 시계 방향
  }
  return out;
}
'''
s = s.replace(OLD, NEW)
open(F, 'w', encoding='utf-8', newline='\n').write(s)
# memo1123: 고을 도착 명소 → LmFor1126 로 정해 둔 것만
A = "function lmCheck(lat, lon, rad) { if (!G || !G.p) return; const S = lmS(); for (const x of LM) { if (S[x[0]] || !lmOk(x)) continue;"
B = "function lmCheck(lat, lon, rad, only) { if (!G || !G.p) return; const S = lmS(); for (const x of LM) { if (S[x[0]] || !lmOk(x)) continue; if (only) { if (only.has(x[0])) { S[x[0]] = { y: G.y, m: G.m }; G.news.push('!' + L('lmGot', lmName(x))); try { const _i = (window.M23_LM || LM).indexOf(x); if (window.CardPop1126) CardPop1126('lm', lmName(x), window.lmArt1123 ? lmArt1123(x[0], _i) : '', () => { if (window.m23CardView) m23CardView(window.M23_LM || LM, _i, y => lmName(y), () => true); }); } catch (e) { } } continue; }"
A2 = "if (c) lmCheck(c.lat, c.lon, 0.45); }"
B2 = "if (c) { const o = window.LmFor1126 ? LmFor1126(c) : null; lmCheck(c.lat, c.lon, 0.45, o); } }"
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    f = os.path.join(R, 'memo1123.js'); t = open(f, encoding='utf-8').read()
    if B2 in t: print('memo already', R); continue
    if A not in t or A2 not in t: print('NO ANCHOR memo', R); continue
    bk = os.path.join(r'C:\이전판_보관\웹코드\1126assign', os.path.basename(R)); os.makedirs(bk, exist_ok=True); shutil.copy2(f, os.path.join(bk, 'memo1123.js'))
    open(f, 'w', encoding='utf-8', newline='').write(t.replace(A, B, 1).replace(A2, B2, 1)); print('memo patched', R)
print('ok')
