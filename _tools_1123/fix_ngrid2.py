# 11/25 오류 점검: video\tech\n_grid.mp4 가 깨져 있음(moov atom not found, 11/17 렌더 중단) → 원본 영상+음성+자막으로 다시 만들어 두 웹 폴더에 넣음
import os, subprocess, shutil, glob
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
W = r'C:\ai game\web'
N = [d for d in glob.glob(os.path.join(W, '*', 'nation')) if os.path.exists(os.path.join(d, 'vid', 'n_grid.mp4'))][0]
vid, aud, ass = os.path.join(N, 'vid', 'n_grid.mp4'), os.path.join(N, 'tmp', 'n_grid.m4a'), os.path.join(N, 'tmp', 'n_grid.ass')
# 다른 정상 결과물 규격 보기
ok = [f for f in glob.glob(os.path.join(N, 'out', '*.mp4')) if not f.endswith('n_grid.mp4')][0]
print(subprocess.run([FP, '-v', 'error', '-show_entries', 'stream=codec_name,width,height,bit_rate', '-of', 'compact', ok], capture_output=True, text=True).stdout)
os.chdir(os.path.join(N, 'tmp'))
dur = lambda f: float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
dv, da = dur(vid), dur(aud); k = max(1.0, (da + 0.3) / dv); print('vid', dv, 'aud', da, 'stretch', round(k, 3))
out = os.path.join(N, 'out', 'n_grid_fix.mp4')
r = subprocess.run([FF, '-loglevel', 'error', '-y', '-i', vid, '-i', aud, '-map', '0:v:0', '-map', '1:a:0', '-vf', f'setpts={k:.4f}*PTS,ass=n_grid.ass',
                    '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out], capture_output=True, text=True)
print(r.stderr[-500:])
print(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'compact', out], capture_output=True, text=True).stdout)
bk = r'C:\이전판_보관\영상\1125ngrid'; os.makedirs(bk, exist_ok=True)
for d in (W, r'C:\game project\조선입지전'):
    t = os.path.join(d, 'video', 'tech', 'n_grid.mp4')
    if os.path.exists(t):
        shutil.copy2(t, os.path.join(bk, 'n_grid_broken_' + ('web' if d == W else 'gp') + '.mp4'))
        shutil.copy2(out, t); print('put', t)
