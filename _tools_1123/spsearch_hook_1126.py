# species1124.js: 도시에 들어가면 바로 카드 대신 소문(SpSearch1126.arrive), Species1124.find(id) 추가. spsearch1126.js 를 html 에 붙임. 웹 두 곳.
import os, re, shutil, glob
ROOTS = [r'C:\ai game\web', r'C:\game project\조선입지전']
BK = r'C:\이전판_보관\웹코드\1126spsearch'
OLD_ARR = "const c = G.cities[p.city]; if (c && typeof c.lat === 'number') check(c.lat, c.lon, 0); }"
NEW_ARR = "const c = G.cities[p.city]; if (c && typeof c.lat === 'number') { if (window.SpSearch1126) SpSearch1126.arrive(c); else check(c.lat, c.lon, 0); } }"
OLD_W = "for (const w of WCITIES) if (wcState(w.id).vis || wcState(w.id).trips) check(w.lat, w.lon, WORLD_EXTRA); }"
NEW_W = "for (const w of WCITIES) if (wcState(w.id).vis || wcState(w.id).trips) { if (window.SpSearch1126) SpSearch1126.arrive(w); else check(w.lat, w.lon, WORLD_EXTRA); } }"
OLD_API = "window.Species1124 = { open: win,"
NEW_API = ("window.Species1124 = { find: id => { const _i = SP.findIndex(y => y[0] === id), x = SP[_i]; if (!x || !hasG() || S()[id]) return; "   # 1126 주변 탐색으로 찾음 → 카드 + 동물원(주인공이 찾은 짐승)
           "S()[id] = { y: G.y, m: G.m, srch: 1 }; const nm = N(id)[0]; G.news.push('!' + U(2, nm)); "
           "try { if (window.CardPop1126) CardPop1126('sp', nm, `background-image:url(img/spcard/${id}.webp);background-size:cover;background-position:center`, () => view(_i)); else toast(U(2, nm)); } catch (e) { } "
           "if (x[4] === 'a') { zooReg(); toZoo(id); } }, open: win,")
for R in ROOTS:
    os.makedirs(os.path.join(BK, os.path.basename(R)), exist_ok=True)
    f = os.path.join(R, 'species1124.js')
    s = open(f, encoding='utf-8').read()
    if 'SpSearch1126' not in s:
        shutil.copy2(f, os.path.join(BK, os.path.basename(R), 'species1124.js'))
        for a, b in [(OLD_ARR, NEW_ARR), (OLD_W, NEW_W), (OLD_API, NEW_API)]:
            assert a in s, (R, a[:40]); s = s.replace(a, b)
        open(f, 'w', encoding='utf-8', newline='\n').write(s)
    if R != ROOTS[0]: shutil.copy2(os.path.join(ROOTS[0], 'spsearch1126.js'), os.path.join(R, 'spsearch1126.js'))
    n = 0
    for h in glob.glob(os.path.join(R, 'index*.html')):
        t = open(h, encoding='utf-8').read()
        if 'spsearch1126.js' in t: continue
        m = re.search(r'<script src="species1124\.js[^"]*"></script>', t)
        if not m: continue
        shutil.copy2(h, os.path.join(BK, os.path.basename(R), os.path.basename(h)))
        t = t[:m.end()] + '\n<script src="spsearch1126.js?v=1126ss"></script>' + t[m.end():]
        t = re.sub(r'species1124\.js(\?v=[^"]*)?"', 'species1124.js?v=1126ss"', t)
        open(h, 'w', encoding='utf-8', newline='').write(t); n += 1
    print(R, 'html', n)
