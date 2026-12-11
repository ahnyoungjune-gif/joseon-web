# 명소 배경 소리 더하기 (사용자 11/26: 콜로세움은 사람들 환호, 절은 목탁, 폭포는 폭포 …) — Pixabay(무료)
# amb_crowd(콜로세움 col), amb_chime(빅벤 bbn). 20초로 잘라 앞뒤 흐리게, 웹 두 곳 snd/lm_amb + 유니티 Resources/lm_amb(있으면). lm1124.js AMB 고침.
import os, re, shutil, subprocess, urllib.request
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
SRC = {'crowd': 'https://cdn.pixabay.com/audio/2025/11/12/audio_48b7925981.mp3',
       'chime': 'https://cdn.pixabay.com/audio/2024/01/21/audio_386a365513.mp3'}
MAP = {'col': 'crowd', 'bbn': 'chime'}
BK = r'C:\이전판_보관\소리\1126amb'; os.makedirs(BK, exist_ok=True)
DIRS = [(r'C:\ai game\web\snd\lm_amb', '64k'), (r'C:\game project\조선입지전\snd\lm_amb', '64k'),
        (r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\lm_amb', '96k')]
for k, u in SRC.items():
    raw = os.path.join(BK, f'raw_{k}.mp3')
    if not os.path.exists(raw):
        open(raw, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://pixabay.com/'}), timeout=60).read())
    for d, br in DIRS:
        if not os.path.isdir(d): continue
        subprocess.run([FF, '-loglevel', 'error', '-y', '-i', raw, '-t', '20', '-af', 'afade=t=in:d=1,afade=t=out:st=18.5:d=1.5,loudnorm=I=-20:TP=-2',
                        '-ac', '1', '-ar', '44100', '-b:a', br, os.path.join(d, f'amb_{k}.mp3')])
    print('amb', k)
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    f = os.path.join(R, 'lm1124.js'); s = open(f, encoding='utf-8').read(); o = s
    for lm, a in MAP.items(): s = re.sub(r'"%s":"\w+"' % lm, f'"{lm}":"{a}"', s, count=1)
    if s != o:
        shutil.copy2(f, os.path.join(BK, os.path.basename(R) + '_lm1124.js')); open(f, 'w', encoding='utf-8', newline='').write(s); print('map', R)
