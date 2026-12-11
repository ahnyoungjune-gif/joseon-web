# 명소 영상 길이 vs 6번 해설 길이
import os, glob, subprocess, statistics
FP = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffprobe.exe'
def dur(f):
    try: return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    except Exception: return 0
r = []
for v in sorted(glob.glob(r'C:\ai game\web\video\lm\*.mp4')):
    k = os.path.basename(v)[:-4]; n = os.path.join(r'C:\ai game\web\snd\nar6\ko', 'lm_' + k + '.mp3')
    r.append((k, dur(v), dur(n) if os.path.exists(n) else 0))
print(len(r), 'video med', statistics.median(x[1] for x in r), 'nar med', statistics.median(x[2] for x in r), 'nar max', max(x[2] for x in r))
print('gap>5s', sum(1 for x in r if x[2] - x[1] > 5), 'gap total min', round(sum(max(0, x[2] - x[1]) for x in r) / 60, 1))
print(r[:5])
