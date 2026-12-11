# 새 js 를 웹 두 곳 index*.html 에 붙이기: python addjs_1126.py <새파일.js> <이 파일 뒤에> <버전>
import os, re, sys, glob, shutil
new, after, ver = sys.argv[1], sys.argv[2], sys.argv[3]
ROOTS = [r'C:\ai game\web', r'C:\game project\조선입지전']
BK = r'C:\이전판_보관\웹코드\1126addjs_' + new.replace('.js', '')
for R in ROOTS:
    if R != ROOTS[0]: shutil.copy2(os.path.join(ROOTS[0], new), os.path.join(R, new))
    n = 0
    for h in glob.glob(os.path.join(R, 'index*.html')):
        t = open(h, encoding='utf-8').read()
        if new in t: continue
        m = re.search(r'<script src="' + re.escape(after) + r'[^"]*"></script>', t)
        if not m: print('no anchor', h); continue
        b = os.path.join(BK, os.path.basename(R)); os.makedirs(b, exist_ok=True); shutil.copy2(h, os.path.join(b, os.path.basename(h)))
        t = t[:m.end()] + f'\n<script src="{new}?v={ver}"></script>' + t[m.end():]
        open(h, 'w', encoding='utf-8', newline='').write(t); n += 1
    print(R, n)
