# -*- coding: utf-8 -*-
# 체험판만: 파일 수(itch 1,000개) 때문에 stele1124.js 를 forest1123.js 뒤에 붙여 한 파일로 — 그리고 index 의 stele 줄을 뺀다
import os, re, sys, shutil
sys.stdout.reconfigure(encoding='utf-8')
for D in [r'C:\시간여행조선전데모\체험판']:
    s = os.path.join(D, 'stele1124.js'); f = os.path.join(D, 'forest1123.js')
    if os.path.exists(s):
        t = open(f, encoding='utf-8').read()
        if 'Stele1124' not in t:
            open(f, 'w', encoding='utf-8').write(t.rstrip() + '\n\n/* ---- stele1124.js (체험판은 파일 수 때문에 여기 붙임) ---- */\n' + open(s, encoding='utf-8').read())
        o = r'C:\이전판_보관\체험판\stele1124'; os.makedirs(o, exist_ok=True); shutil.move(s, os.path.join(o, 'stele1124.js'))
    n = 0
    for fn in os.listdir(D):
        if fn.endswith('.html'):
            p = os.path.join(D, fn); h = open(p, encoding='utf-8').read()
            h2 = re.sub(r'\n?<script src="stele1124\.js[^"]*"></script>', '', h)
            if h2 != h: open(p, 'w', encoding='utf-8').write(h2); n += 1
    print(D, 'index', n, 'files', sum(len(x) for _, _, x in os.walk(D)))
