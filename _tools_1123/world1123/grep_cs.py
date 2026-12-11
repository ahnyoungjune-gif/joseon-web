# -*- coding: utf-8 -*-
# 유니티 C# 에서 찾기: python grep_cs.py "정규식" [최대줄]
import os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
R = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts'
pat = re.compile(sys.argv[1]); mx = int(sys.argv[2]) if len(sys.argv) > 2 else 40; n = 0
for dp, _, fs in os.walk(R):
    for f in fs:
        if not f.endswith('.cs'): continue
        p = os.path.join(dp, f)
        for i, l in enumerate(open(p, encoding='utf-8', errors='ignore'), 1):
            if pat.search(l):
                print(f'{os.path.relpath(p, R)}:{i}: {l.strip()[:220]}'); n += 1
                if n >= mx: sys.exit()
