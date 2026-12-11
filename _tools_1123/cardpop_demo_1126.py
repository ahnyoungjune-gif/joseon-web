# 체험판: 카드 얻는 순간 화면 가운데 카드 1.5초(+누르면 카드 보기). 파일 수 그대로 — cardpop1126.js 내용을 cards1123.js 끝에 붙임(사용자 승인 11/26 02:08).
import os, shutil, re
D = r'C:\시간여행조선전데모\체험판'; BK = r'C:\이전판_보관\체험판코드\1126cardpop'; os.makedirs(BK, exist_ok=True)
pop = open(r'C:\ai game\web\cardpop1126.js', encoding='utf-8').read()
def edit(fn, pairs, append=None):
    p = os.path.join(D, fn); s = open(p, encoding='utf-8', newline='').read(); o = s
    for a, b in pairs:
        if b in s: continue
        if a not in s: print('NO MATCH', fn, a[:50]); continue
        s = s.replace(a, b, 1)
    if append and 'CardPop1126' not in o: s = s.rstrip() + '\n\n' + append + '\n'
    if s != o: shutil.copy2(p, os.path.join(BK, fn)); open(p, 'w', encoding='utf-8', newline='').write(s); print('ok', fn)
edit('cards1123.js', [("window.m23CardView = view;", "window.m23CardView = view; window.lmArt1123 = lmArt1123;")], append=pop)
edit('memo1123.js', [("try { toast(L('lmGot', lmName(x)), 4000); } catch (e) { }",
                      "try { const _i = (window.M23_LM || LM).indexOf(x); if (window.CardPop1126) CardPop1126('lm', lmName(x), window.lmArt1123 ? lmArt1123(x[0], _i) : '', () => { if (window.m23CardView) m23CardView(window.M23_LM || LM, _i, y => lmName(y), () => true); }); else toast(L('lmGot', lmName(x)), 4000); } catch (e) { }")])
# 캐시: index*.html 의 cards1123.js·memo1123.js 버전 올림
n = 0
for f in os.listdir(D):
    if not (f.startswith('index') and f.endswith('.html')): continue
    p = os.path.join(D, f); s = open(p, encoding='utf-8', newline='').read()
    t = re.sub(r'((?:memo1123|cards1123)\.js)(\?v=[\w.]+)?"', r'\1?v=1126cp"', s)
    if t != s: open(p, 'w', encoding='utf-8', newline='').write(t); n += 1
print('html', n)
