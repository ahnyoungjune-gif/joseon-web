# raw/crane.mp3 에서 가장 큰 울음 구간 2초를 골라 out/crane.mp3 (다른 생물과 같은 처리: 2초, 끝 0.4초 페이드, loudnorm)
import subprocess, os, re, json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
# 0.25초마다 RMS
r = subprocess.run([FF, '-hide_banner', '-i', 'raw/crane.mp3', '-af', 'asetnsamples=11025,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level', '-f', 'null', '-'],
                   capture_output=True, text=True, encoding='utf-8', errors='ignore')
lv = [float(x) if x not in ('-inf', 'inf') else -120 for x in re.findall(r'RMS_level=(\S+)', r.stderr)]
print('blocks', len(lv), 'dur~', len(lv) * 0.25)
best, bi = -1e9, 0
for i in range(len(lv) - 8):
    s = sum(lv[i:i + 8])
    if s > best: best, bi = s, i
st = max(0, bi * 0.25 - 0.1); print('start', st, 'avg', best / 8)
subprocess.run([FF, '-loglevel', 'error', '-y', '-ss', f'{st:.2f}', '-i', 'raw/crane.mp3', '-t', '2', '-af', 'afade=t=in:d=0.05,afade=t=out:st=1.6:d=0.4,loudnorm=I=-18:TP=-2:LRA=11',
                '-ac', '1', '-ar', '44100', '-b:a', '96k', 'out/crane.mp3'])
print(os.path.getsize('out/crane.mp3'))
c = json.load(open('credits.json', encoding='utf-8'))
c['crane'] = {'file': 'File:Red Crowned Crane (Antti Luode).mp3', 'page': 'https://commons.wikimedia.org/wiki/File:Red_Crowned_Crane_(Antti_Luode).mp3', 'artist': 'Antti Luode', 'license': '(Commons 페이지 확인)', 'start': round(st, 2)}
json.dump(c, open('credits.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
