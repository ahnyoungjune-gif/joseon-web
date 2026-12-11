# -*- coding: utf-8 -*-
# 1126 직업 일대기 묶음(18개 언어)을 체험판·웹 두 곳 memo1123.js 끝에 붙인다 (다시 돌리면 교체)
import os, re, shutil, glob, time, sys
SRC = r'C:\Users\Administrator\Downloads\life1126.js'
BK = r'C:\이전판_보관\life1126'
MARK = '/* ===== 1126 직업 일대기'
END = '/* ===== 1126 끝 ===== */'
VER = sys.argv[1] if len(sys.argv) > 1 else '1126P'
blk = open(SRC, encoding='utf-8').read().strip() + '\n' + END + '\n'
os.makedirs(BK, exist_ok=True)
stamp = time.strftime('%H%M%S')
for d, tag in [(r'C:\시간여행조선전데모\체험판', 'demo'), (r'C:\ai game\web', 'web'), (r'C:\game project\조선입지전', 'web2')]:
    f = os.path.join(d, 'memo1123.js')
    if not os.path.exists(f): print('없음', f); continue
    s = open(f, encoding='utf-8').read()
    shutil.copy2(f, os.path.join(BK, f'memo1123_{tag}_{stamp}.js'))
    if MARK in s:
        i = s.index(MARK); j = s.find(END, i)
        s = s[:i].rstrip() + '\n' + (s[j + len(END):].lstrip() if j >= 0 else '')
    s = s.rstrip() + '\n\n' + blk
    open(f, 'w', encoding='utf-8', newline='\n').write(s)
    n = 0
    for h in glob.glob(os.path.join(d, 'index*.html')):
        if '.bak' in h or 'before' in h: continue
        t = open(h, encoding='utf-8').read()
        t2 = re.sub(r'memo1123\.js(\?v=[^"\']*)?', 'memo1123.js?v=' + VER, t)
        if t2 != t:
            open(h, 'w', encoding='utf-8', newline='').write(t2); n += 1
    print(tag, len(s), 'html', n)
