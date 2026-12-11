# -*- coding: utf-8 -*-
# 새 이야기·의뢰 더빙 넣기: ko/life2_*.mp3 · ko/lq_*.mp3 → 웹 두 곳 snd/life/ (32k 모노) · 유니티 Resources/nar6/ko/ (48k 모노). 체험판은 파일 수 때문에 넣지 않음.
import os, glob, subprocess, concurrent.futures as cf
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
H = os.path.dirname(os.path.abspath(__file__))
DST = [(r'C:\ai game\web\snd\life', '32k'), (r'C:\game project\조선입지전\snd\life', '32k'),
       (r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\nar6\ko', '48k')]
src = sorted(glob.glob(os.path.join(H, 'ko', 'life2_*.mp3')) + glob.glob(os.path.join(H, 'ko', 'lq_*.mp3')))
for d, _ in DST: os.makedirs(d, exist_ok=True)
def conv(f):
    n = 0
    for d, br in DST:
        o = os.path.join(d, os.path.basename(f))
        if os.path.exists(o) and os.path.getmtime(o) >= os.path.getmtime(f): continue
        subprocess.run([FF, '-loglevel', 'error', '-y', '-i', f, '-ac', '1', '-ar', '24000', '-b:a', br, o]); n += 1
    return n
with cf.ThreadPoolExecutor(8) as ex: done = sum(ex.map(conv, src))
for d, _ in DST:
    fs = glob.glob(os.path.join(d, 'life2_*.mp3')) + glob.glob(os.path.join(d, 'lq_*.mp3'))
    print(d, len(fs), round(sum(os.path.getsize(x) for x in fs) / 1e6, 1), 'MB')
