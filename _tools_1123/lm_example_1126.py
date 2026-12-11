# 명소 영상(5초) vs 해설(약 9초) 맞추기 예제 두 가지: A 영상을 느리게 늘림(움직임 보간), B 해설을 빠르게
import os, subprocess, sys
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
k = sys.argv[1] if len(sys.argv) > 1 else 'tcw'
V = rf'C:\ai game\web\video\lm\{k}.mp4'; N = rf'C:\ai game\web\snd\nar6\ko\lm_{k}.mp3'
O = r'C:\ai game\web\_tools_1123\lm_example'; os.makedirs(O, exist_ok=True)
dur = lambda f: float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
vd, nd = dur(V), dur(N); T = nd + 0.6
f = T / vd
# A: 영상 느리게(프레임 사이를 만들어 끊김 없이) → 해설 길이
subprocess.run([FF, '-loglevel', 'error', '-y', '-i', V, '-i', N, '-filter_complex',
                f'[0:v]minterpolate=fps=48:mi_mode=mci:mc_mode=aobmc:vsbmc=1,setpts={f:.4f}*PTS,fps=24,scale=1280:720[v];[1:a]adelay=300,apad[a]',
                '-map', '[v]', '-map', '[a]', '-t', f'{T:.2f}', '-c:v', 'libx264', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k',
                os.path.join(O, f'A_영상늘림_{k}.mp4')])
# B: 해설 빠르게 → 영상 길이
tp = (nd + 0.3) / (vd - 0.2)
subprocess.run([FF, '-loglevel', 'error', '-y', '-i', V, '-i', N, '-filter_complex', f'[1:a]atempo={min(2.0, tp):.3f},adelay=100,apad[a]',
                '-map', '0:v', '-map', '[a]', '-t', f'{vd:.2f}', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', os.path.join(O, f'B_소리빠르게_{k}.mp4')])
print(k, 'video', round(vd, 2), 'nar', round(nd, 2), 'A slow x', round(f, 2), 'B tempo x', round(tp, 2))
