# -*- coding: utf-8 -*-
# 체험판 img/ 바로 아래: 같은 이름 다른 확장자 · 게임 코드에서 안 부르는 파일 찾기 (읽기만)
import os, re, sys, collections, glob
sys.stdout.reconfigure(encoding='utf-8')
R = r'C:\시간여행조선전데모\체험판'; I = os.path.join(R, 'img')
files = [f for f in os.listdir(I) if os.path.isfile(os.path.join(I, f))]
stem = collections.defaultdict(list)
for f in files: stem[os.path.splitext(f)[0]].append(f)
d = {k: v for k, v in stem.items() if len(v) > 1}; print('same stem', len(d), list(d.items())[:10])
code = ''.join(open(p, encoding='utf-8', errors='ignore').read() for p in glob.glob(os.path.join(R, '*.js')) + glob.glob(os.path.join(R, '*.html')))
unused = []
for f in files:
    s = os.path.splitext(f)[0]
    if f not in code and s not in code: unused.append(f)
print('not named in code', len(unused), unused[:60])
print('ext', collections.Counter(os.path.splitext(f)[1] for f in files))
