# 유니티: 명소·생물 카드 얻는 순간 Town.Toast 글 대신 JCardPop1126(화면 가운데 카드 1.5초, 누르면 카드 보기)
import os, shutil
P = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JTownMemo1123.cs'
BK = r'C:\이전판_보관\유니티\1126cardpop'; os.makedirs(BK, exist_ok=True)
s = open(P, encoding='utf-8-sig', newline='').read(); o = s
A1 = 'foreach (var n in LANDMARK.Check(p, w.lat, w.lon, LANDMARK.NEAR_DEG, G.y)) { Town.Toast($"명소 카드: {n}");'
B1 = ('foreach (var n in LANDMARK.Check(p, w.lat, w.lon, LANDMARK.NEAR_DEG, G.y)) { var lc = LANDMARK.Cards(p); int li = lc.FindIndex(cd => cd.title == n); '
      'if (li >= 0) JMain.View.JCardPop1126.Push(lc, li, JLoc.Lang == "ko" ? "명소 카드" : "Landmark Card"); else Town.Toast($"명소 카드: {n}");')
A2 = 'foreach (var n in SPECIES.Check(p, w2.lat, w2.lon, G.y, G.m, p.city, nw2)) { Town.Toast(SPECIES.U(2, n));'
B2 = ('foreach (var n in SPECIES.Check(p, w2.lat, w2.lon, G.y, G.m, p.city, nw2)) { var sc = SPECIES.Cards(p); int si = sc.FindIndex(cd => cd.title == n); '
      'if (si >= 0) JMain.View.JCardPop1126.Push(sc, si, JLoc.Lang == "ko" ? "생물 카드" : "Species Card"); else Town.Toast(SPECIES.U(2, n));')
for a, b in ((A1, B1), (A2, B2)):
    if b in s: continue
    if a not in s: print('NO MATCH', a[:60]); continue
    s = s.replace(a, b, 1)
if s != o:
    shutil.copy2(P, os.path.join(BK, 'JTownMemo1123.cs'))
    open(P, 'w', encoding='utf-8-sig', newline='').write(s); print('patched')
