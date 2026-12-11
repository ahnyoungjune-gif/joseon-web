# -*- coding: utf-8 -*-
# 체험판에 고증 글(evnote1126.js) 넣기: game_<언어>.js 뒤에 한 줄. 옛 html 은 C:\이전판_보관\웹코드\1126evnote 로.
import os, re, shutil
D = r'C:\시간여행조선전데모\체험판'; BK = r'C:\이전판_보관\웹코드\1126evnote'; os.makedirs(BK, exist_ok=True)
shutil.copy2(r'C:\ai game\web\evnote1126.js', os.path.join(D, 'evnote1126.js'))
for r in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    if os.path.abspath(r) != os.path.abspath(os.path.dirname(r'C:\ai game\web\evnote1126.js')): shutil.copy2(r'C:\ai game\web\evnote1126.js', os.path.join(r, 'evnote1126.js'))
TAG = '<script src="evnote1126.js?v=1126en2"></script>'
n = 0
for f in sorted(os.listdir(D)):
    if not (f.startswith('index') and f.endswith('.html')): continue
    p = os.path.join(D, f); s = open(p, encoding='utf-8').read()
    if 'evnote1126.js' in s: s2 = re.sub(r'<script src="evnote1126\.js[^"]*"></script>', TAG, s)
    else:
        m = re.search(r'<script[^>]*src="game_[A-Za-z-]+\.js[^"]*"[^>]*></script>', s)
        if not m: print('no game js', f); continue
        s2 = s[:m.end()] + '\n' + TAG + s[m.end():]
    if s2 != s: shutil.copy2(p, os.path.join(BK, f)); open(p, 'w', encoding='utf-8', newline='').write(s2); n += 1
print('demo html', n)
# 웹 두 곳 판 번호도 올림
for r in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    k = 0
    for f in os.listdir(r):
        if f.startswith('index') and f.endswith('.html'):
            p = os.path.join(r, f); s = open(p, encoding='utf-8').read()
            s2 = s.replace('evnote1126.js?v=1126en"', 'evnote1126.js?v=1126en2"')
            if s2 != s: open(p, 'w', encoding='utf-8', newline='').write(s2); k += 1
    print(r, k)
