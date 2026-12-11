# 영상 파일 중 소리 트랙이 있는 것을 폴더별로 센다(권일 목소리가 박혀 있을 후보 찾기).
import os, subprocess, json, collections
FP = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffprobe.exe'
roots = {
    'web': r'C:\ai game\web\video',
    'gp': r'C:\game project\조선입지전\video',
    'demo': r'C:\시간여행조선전데모\체험판\video',
    'unity': r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Resources',
}
res = collections.defaultdict(lambda: [0, 0, []])
for tag, r in roots.items():
    if not os.path.isdir(r):
        print('없음', tag, r); continue
    for d, _, fs in os.walk(r):
        for f in fs:
            if not f.lower().endswith(('.mp4', '.webm')): continue
            p = os.path.join(d, f)
            o = subprocess.run([FP, '-v', 'quiet', '-select_streams', 'a', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip()
            k = tag + ':' + os.path.relpath(d, r)
            res[k][0] += 1
            if o:
                res[k][1] += 1
                if len(res[k][2]) < 4: res[k][2].append(f)
with open(r'C:\ai game\web\_tools_1123\aud_scan_1126.txt', 'w', encoding='utf-8') as fo:
    for k, (n, a, ex) in sorted(res.items()):
        if a: fo.write(f'{k}  전체 {n}  소리있음 {a}  예: {" ".join(ex)}\n')
print('ok')
