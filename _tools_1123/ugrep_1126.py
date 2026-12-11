# -*- coding: utf-8 -*-
# 유니티 C# 에서 정규식 찾기: python ugrep_1126.py "패턴" [최대줄수]
import glob, re, sys
pat = re.compile(sys.argv[1]); mx = int(sys.argv[2]) if len(sys.argv) > 2 else 8
for f in glob.glob(r'C:\game project\JoseonArenaUnity\Assets\**\*.cs', recursive=True):
    try: L = open(f, encoding='utf-8').read().split('\n')
    except Exception: continue
    h = [(i, l) for i, l in enumerate(L) if pat.search(l)]
    for i, l in h[:mx]: print(f.split('Assets\\')[-1], i + 1, l.strip()[:220])
