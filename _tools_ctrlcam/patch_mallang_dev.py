# -*- coding: utf-8 -*-
"""patch_mallang.py 로 넣은 코드에 개발자 시험 모드 표시(dev)를 더한다 — 시험장 오른쪽 패널의 시험용 칸을 보여 줄지 정한다."""
import sys
A = "lang:window.LANG||'ko',foe:"
B = "lang:window.LANG||'ko',dev:!!(window.DEMO_DEV||(typeof cheatOn==='function'&&cheatOn())),foe:"
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    if B in s: print('이미', f); continue
    if s.count(A) != 1: print('못찾음', f); continue
    open(f, 'w', encoding='utf-8', newline='').write(s.replace(A, B)); print('넣음', f)
