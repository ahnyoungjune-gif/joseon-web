# 사용: python g.py <정규식> <파일...>  (줄 앞뒤 자르기 W=220)
import sys, re, glob, os
pat = re.compile(sys.argv[1]); W = int(os.environ.get('W', '220'))
files = []
for a in sys.argv[2:]: files += glob.glob(a) or [a]
n = 0
for f in files:
    try: L = open(f, encoding='utf-8', errors='replace').read().split('\n')
    except Exception as e: print('ERR', f, e); continue
    for i, l in enumerate(L):
        m = pat.search(l)
        if m:
            s = max(0, m.start() - W // 3); print(f'{os.path.basename(f)}:{i+1}: {l[s:s+W]}'); n += 1
            if n > int(os.environ.get('MAX', '60')): sys.exit()
