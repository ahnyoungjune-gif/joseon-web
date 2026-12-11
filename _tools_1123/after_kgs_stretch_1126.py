# redo_all6 를 불러오면 끝의 배포가 돌아 웹·유니티 명소 영상을 lmvid 원본(5초)으로 덮는다 → 금강산 다시 만들기가 끝난 뒤 84곳 모두 다시 늘림.
import time, subprocess, sys, os
LOG = r'C:\game project\조선입지전\_port\cozy\nar6\lm1124\redo_kgs_1126.log'
while True:
    try:
        s = open(LOG, encoding='utf-8', errors='ignore').read()
        if 'deployed kgs' in s or 'made False' in s: break
    except Exception: pass
    time.sleep(30)
# lmvid 원본이 최신이므로 늘리기 원본(보관 폴더)도 lmvid 것과 같아야 함 — 보관본은 처음 늘리기 전 원본(= lmvid 와 같음). kgs 만 새것.
subprocess.run([sys.executable, '-u', r'C:\ai game\web\_tools_1123\lm_stretch_1126.py'])
print('after kgs stretch done', flush=True)
