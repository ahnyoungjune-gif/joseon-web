# -*- coding: utf-8 -*-
"""11/26 01:35 사용자: 명소 영상(5초)이 해설(약 9초)보다 짧음 → 「늘리는 방식」(예제 A) 으로 전부.
영상을 해설 길이(+0.8초)에 맞게 느리게, 프레임 사이를 만들어(minterpolate) 끊김 없이. 거꾸로 재생 없음.
대상: 웹 두 곳 video/lm/*.mp4, 유니티 Resources/lm_vid/*.mp4. 길이 기준은 한국어 6번 해설(lm_<id>.mp3).
원본은 C:\\이전판_보관\\영상\\1126lmstretch 에 (다시 돌려도 원본에서 다시 만듦)."""
import os, glob, shutil, subprocess, sys
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
NAR = r'C:\ai game\web\snd\nar6\ko'
DIRS = [(r'C:\ai game\web\video\lm', 30), (r'C:\game project\조선입지전\video\lm', 30), (r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\lm_vid', 24)]
BK = r'C:\이전판_보관\영상\1126lmstretch'
TAIL = 0.8
def dur(f):
    try: return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    except Exception: return 0.0
def wh(f):
    r = subprocess.run([FP, '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().split(',')
    return int(r[0]), int(r[1])
only = set(sys.argv[1:])
n = 0
for d, crf in DIRS:
    if not os.path.isdir(d): print('없음', d); continue
    bkd = os.path.join(BK, d.replace(':', '').replace('\\', '_')[-40:]); os.makedirs(bkd, exist_ok=True)
    for v in sorted(glob.glob(os.path.join(d, '*.mp4'))):
        k = os.path.basename(v)[:-4]
        if only and k not in only: continue
        nar = os.path.join(NAR, 'lm_' + k + '.mp3')
        if not os.path.exists(nar): continue
        orig = os.path.join(bkd, k + '.mp4')
        if not os.path.exists(orig): shutil.copy2(v, orig)
        vd, nd = dur(orig), dur(nar); T = nd + TAIL
        if T <= vd + 0.3: continue
        f = T / vd; w, h = wh(orig); tmp = v + '.st.mp4'
        subprocess.run([FF, '-loglevel', 'error', '-y', '-i', orig, '-filter_complex',
                        f'[0:v]minterpolate=fps=48:mi_mode=mci:mc_mode=aobmc:vsbmc=1,setpts={f:.4f}*PTS,fps=24,scale={w}:{h}[v]',
                        '-map', '[v]', '-an', '-t', f'{T:.2f}', '-c:v', 'libx264', '-crf', str(crf), '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp])
        if os.path.exists(tmp) and dur(tmp) > vd: os.replace(tmp, v); n += 1; print('ok', k, round(vd, 1), '->', round(T, 1), flush=True)
        else: print('FAIL', v, flush=True)
print('lm stretch done', n)
