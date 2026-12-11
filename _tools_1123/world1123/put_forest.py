# -*- coding: utf-8 -*-
# 1123: forest1123.js (나무꾼 나무 심기) 를 웹 네 곳에 두고 index 에 붙인다 (ach1123.js 뒤). 여러 번 돌려도 같은 결과.
import os, re, shutil, sys, time
sys.stdout.reconfigure(encoding='utf-8')
WEB = r'C:\ai game\web'; SRC = os.path.join(WEB, '_tools_1123', 'forest1123.js')
for _ in range(10):
    if os.path.exists(SRC) and 'WOOD_IDX' in open(SRC, encoding='utf-8').read(): break
    time.sleep(1)
else: sys.exit('forest1123.js 가 아직 안 옴')
DIRS = [WEB, r'C:\game project\조선입지전', r'C:\시간여행조선전데모\체험판', os.path.join(WEB, '체험판_18개언어_1120')]
for d in DIRS:
    shutil.copyfile(SRC, os.path.join(d, 'forest1123.js')); n = 0
    for f in os.listdir(d):
        if re.fullmatch(r'index(_[A-Za-z-]+)?\.html', f) or f == '조선입지전_실행.html':
            p = os.path.join(d, f); h = open(p, encoding='utf-8').read()
            if 'forest1123.js' in h or 'ach1123.js' not in h: continue
            h = re.sub(r'(<script src="ach1123\.js[^"]*"></script>)', r'\1\n<script src="forest1123.js?v=1123"></script>', h, count=1)
            open(p, 'w', encoding='utf-8').write(h); n += 1
    print(d, 'index', n)
