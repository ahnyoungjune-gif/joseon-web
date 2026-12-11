# -*- coding: utf-8 -*-
# 웹 js 찾기: python grep_js.py 파일 "정규식" [최대줄] [앞뒤 글자]
import re, sys
sys.stdout.reconfigure(encoding='utf-8')
p, pat = sys.argv[1], re.compile(sys.argv[2]); mx = int(sys.argv[3]) if len(sys.argv) > 3 else 20; w = int(sys.argv[4]) if len(sys.argv) > 4 else 300
n = 0
for i, l in enumerate(open(p, encoding='utf-8', errors='ignore'), 1):
    for m in pat.finditer(l):
        a = max(0, m.start() - w // 3); print(f'{i}: …{l[a:a + w]}…'); n += 1
        if n >= mx: sys.exit()
