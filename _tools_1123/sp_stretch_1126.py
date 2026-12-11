# -*- coding: utf-8 -*-
"""11/26 02:19 사용자: 생물도 해설과 영상 길이가 안 맞음 → 명소처럼 영상을 느리게 늘려(프레임 보간) 소리 길이에 맞춤.
길이 = 울음소리(있으면) + 0.4초 + 한국어 6번 해설 + 0.8초 (울음소리 먼저 → 해설, 1126 순서).
대상: 웹 두 곳 video/sp, 유니티 Resources/sp_vid. 원본은 C:\\이전판_보관\\영상\\1126spstretch (다시 돌리면 원본에서; 원본보다 새 영상이 생기면 그걸 원본으로).
사용: python sp_stretch_1126.py [id…]"""
import os, glob, shutil, subprocess, sys
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
NAR = r'C:\ai game\web\snd\nar6\ko'; CALL = r'C:\ai game\web\snd\sp_call'
DIRS = [(r'C:\ai game\web\video\sp', 30), (r'C:\game project\조선입지전\video\sp', 30), (r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\sp_vid', 24)]
BK = r'C:\이전판_보관\영상\1126spstretch'
TAIL, GAP = 0.8, 0.4
def dur(f):
    try: return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    except Exception: return 0.0
def wh(f):
    r = subprocess.run([FP, '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().split(',')
    return int(r[0]), int(r[1])
only = set(sys.argv[1:]); n = 0
for d, crf in DIRS:
    if not os.path.isdir(d): print('없음', d); continue
    bkd = os.path.join(BK, d.replace(':', '').replace('\\', '_')[-40:]); os.makedirs(bkd, exist_ok=True)
    for v in sorted(glob.glob(os.path.join(d, '*.mp4'))):
        k = os.path.basename(v)[:-4]
        if only and k not in only: continue
        nar = os.path.join(NAR, 'sp_' + k + '.mp3')
        if not os.path.exists(nar): continue
        orig = os.path.join(bkd, k + '.mp4'); stamp = orig + '.done'
        # 새로 배포된 영상(늘린 표시가 없거나 표시보다 새것)이면 그것이 새 원본
        if not os.path.exists(orig) or (os.path.exists(stamp) and os.path.getmtime(v) > os.path.getmtime(stamp) + 5):
            shutil.copy2(v, orig)
        c = os.path.join(CALL, k + '.mp3'); cd = dur(c) if os.path.exists(c) and os.path.getsize(c) > 2000 else 0
        vd = dur(orig); T = (cd + GAP if cd else 0) + dur(nar) + TAIL
        if T <= vd + 0.3:   # 1126: 울음 3초로 줄어 안 늘려도 되면 원본으로 되돌림
            if os.path.exists(stamp): shutil.copy2(orig, v); os.replace(stamp, stamp + '.old'); print('restore', k, flush=True)
            continue
        try:
            if os.path.exists(stamp) and abs(float(open(stamp).read() or 0) - T) < 0.15: continue   # 같은 길이로 이미 늘림
        except ValueError: pass
        f = T / vd; w, h = wh(orig); tmp = v + '.st.mp4'
        subprocess.run([FF, '-loglevel', 'error', '-y', '-i', orig, '-filter_complex',
                        f'[0:v]minterpolate=fps=48:mi_mode=mci:mc_mode=aobmc:vsbmc=1,setpts={f:.4f}*PTS,fps=24,scale={w}:{h}[v]',
                        '-map', '[v]', '-an', '-t', f'{T:.2f}', '-c:v', 'libx264', '-crf', str(crf), '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp])
        if os.path.exists(tmp) and dur(tmp) > vd:
            os.replace(tmp, v); open(stamp, 'w').write(f'{T:.2f}'); n += 1; print('ok', k, round(vd, 1), '->', round(T, 1), flush=True)
        else: print('FAIL', v, flush=True)
print('sp stretch done', n)
