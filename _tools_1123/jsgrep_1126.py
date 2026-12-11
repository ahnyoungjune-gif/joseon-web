# python jsgrep_1126.py "정규식" 앞글자수 뒷글자수 최대 파일...
import re, sys
pat, a, b, mx = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
for f in sys.argv[5:]:
    s = open(f, encoding='utf-8', errors='replace').read()
    for k, m in enumerate(re.finditer(pat, s)):
        if k >= mx: break
        print(f.split('\\')[-1], m.start(), '|', s[max(0, m.start() - a):m.end() + b].replace('\n', ' '))
