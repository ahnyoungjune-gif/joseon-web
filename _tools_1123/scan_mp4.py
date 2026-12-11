# 11/25 오류 점검: 세 판의 모든 mp4 를 ffprobe 로 열어 깨진 파일 찾기
import os, subprocess
FP = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffprobe.exe'
ROOTS = [r'C:\ai game\web\video', r'C:\시간여행조선전데모\체험판', r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Resources', r'C:\game project\조선입지전\video']
for R in ROOTS:
    n = bad = 0
    for dp, dn, fn in os.walk(R):
        for f in fn:
            if not f.lower().endswith('.mp4'): continue
            p = os.path.join(dp, f); n += 1
            r = subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
            try: d = float(r.stdout.strip())
            except Exception: d = -1
            if d <= 0.3: bad += 1; print('BAD', p, r.stderr.strip()[:120])
    print(R, 'mp4', n, 'bad', bad, flush=True)
