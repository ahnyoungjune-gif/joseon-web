# -*- coding: utf-8 -*-
# python ulines_1126.py 상대경로 a b [상대경로 a b ...]  (Assets\MallangPort\Scripts\JoseonMain 기준)
import sys
B = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\\'
a = sys.argv[1:]
for k in range(0, len(a), 3):
    L = open(B + a[k], encoding='utf-8').read().split('\n')
    print('=====', a[k], len(L))
    for i in range(int(a[k + 1]) - 1, min(len(L), int(a[k + 2]))): print(i + 1, L[i][:330])
