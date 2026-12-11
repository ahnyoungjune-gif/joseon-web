# -*- coding: utf-8 -*-
# 11/24 명소 비석: stele1124.js 를 웹 4곳(체험판 포함)에 넣고, index*.html 에 붙이고, 명소 카드에 「○○ 왔다감」 한 줄
import os, re, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
SRC = r'C:\ai game\web\_tools_1123\stele1124.js'
DIRS = [r'C:\ai game\web', r'C:\game project\조선입지전', r'C:\시간여행조선전데모\체험판', r'C:\ai game\web\체험판_18개언어_1120']
BAK = r'C:\이전판_보관\웹판\stele1124'; os.makedirs(BAK, exist_ok=True)
A = '<div class="d">${has ? (ko() ? d[0] : d[1])'
B = '<div class="d">${has && window.Stele1124 ? `<b style="color:#6a4a20">${window.Stele1124.text(x[0])}</b><br>` : \'\'}${has ? (ko() ? d[0] : d[1])'
for d in DIRS:
    shutil.copyfile(SRC, os.path.join(d, 'stele1124.js'))
    n = 0
    for f in os.listdir(d):
        if re.fullmatch(r'index(_[A-Za-z-]+)?\.html', f) or f == '조선입지전_실행.html':
            p = os.path.join(d, f); h = open(p, encoding='utf-8').read()
            if 'stele1124.js' in h: continue
            h2 = re.sub(r'(<script src="cards1123\.js[^"]*"></script>)', r'\1\n<script src="stele1124.js?v=1124"></script>', h, count=1)
            if h2 != h: open(p, 'w', encoding='utf-8').write(h2); n += 1
    c = os.path.join(d, 'cards1123.js'); t = open(c, encoding='utf-8').read()
    if 'Stele1124' not in t and A in t:
        shutil.copy2(c, os.path.join(BAK, re.sub(r'[\\/:]', '_', d) + '_cards1123.js'))
        open(c, 'w', encoding='utf-8').write(t.replace(A, B, 1)); cs = 'card ok'
    else: cs = 'card ?' if 'Stele1124' not in t else 'card already'
    print(d, 'index', n, cs)
