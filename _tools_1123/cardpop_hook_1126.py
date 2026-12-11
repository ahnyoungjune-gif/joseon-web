# 카드 얻는 순간: 글 알림(toast) 대신 화면 가운데 카드 1.5초(cardpop1126.js), 누르면 카드 보기(영상+해설). 웹판 두 곳.
import os, re, glob, shutil
BK = r'C:\이전판_보관\웹코드\1126cardpop'; os.makedirs(BK, exist_ok=True)
EDITS = {
 'cards1123.js': [("window.m23CardView = view;", "window.m23CardView = view; window.lmArt1123 = lmArt1123;   // 1126 cardpop 이 카드 그림에 씀")],
 'memo1123.js': [("try { toast(L('lmGot', lmName(x)), 4000); } catch (e) { }",
                  "try { const _i = (window.M23_LM || LM).indexOf(x); if (window.CardPop1126) CardPop1126('lm', lmName(x), window.lmArt1123 ? lmArt1123(x[0], _i) : '', () => { if (window.m23CardView) m23CardView(window.M23_LM || LM, _i, y => lmName(y), () => true); }); else toast(L('lmGot', lmName(x)), 4000); } catch (e) { }")],
 'species1124.js': [("G.news.push('!' + U(2, nm)); try { toast(U(2, nm)); } catch (e) { }",
                     "G.news.push('!' + U(2, nm)); try { if (window.CardPop1126) { const _i = SP.indexOf(x); CardPop1126('sp', nm, `background-image:url(img/spcard/${x[0]}.webp);background-size:cover;background-position:center`, () => view(_i)); } else toast(U(2, nm)); } catch (e) { }")],
}
TAG = '<script src="cardpop1126.js?v=1126"></script>'
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    if R != r'C:\ai game\web': shutil.copy2(r'C:\ai game\web\cardpop1126.js', os.path.join(R, 'cardpop1126.js'))
    for fn, reps in EDITS.items():
        p = os.path.join(R, fn); s = open(p, encoding='utf-8', newline='').read(); o = s
        for a, b in reps:
            if b in s: continue
            if a not in s: print('NO MATCH', R, fn, a[:40]); continue
            s = s.replace(a, b, 1)
        if s != o:
            shutil.copy2(p, os.path.join(BK, R.replace(':', '').replace('\\', '_')[-14:] + '_' + fn)); open(p, 'w', encoding='utf-8', newline='').write(s); print('ok', R, fn)
    n = 0
    for f in glob.glob(os.path.join(R, 'index*.html')):
        if 'before' in f: continue
        s = open(f, encoding='utf-8', newline='').read()
        if 'cardpop1126.js' in s: continue
        m = list(re.finditer(r'<script src="res1123\.js[^"]*"></script>', s))
        if not m: continue
        e = m[-1].end(); s = s[:e] + '\n' + TAG + s[e:]; open(f, 'w', encoding='utf-8', newline='').write(s); n += 1
    print(R, 'html', n)
