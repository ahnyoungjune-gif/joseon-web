# 11/25 뒤로 걷기 점검: 영상마다 6장면(0.6~4.6초) 한 줄, 4편씩 한 장
import os, sys, glob, subprocess, io, shutil
from PIL import Image, ImageDraw, ImageFont
FF = shutil.which('ffmpeg') or r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
D, NAME, START = sys.argv[1], sys.argv[2], sys.argv[3]
fs = sorted(glob.glob(D + r'\*.mp4'), key=os.path.getmtime)
ids = [os.path.basename(f)[:-4] for f in fs]
st = ids.index(START) if START in ids else int(START)
fs = fs[st:]
TW, TH, N, PER = 320, 180, 6, 4
TS = [0.6, 1.4, 2.2, 3.0, 3.8, 4.6]
font = ImageFont.truetype('arial.ttf', 18)
for p in range(0, len(fs), PER):
    grp = fs[p:p + PER]; sh = Image.new('RGB', (TW * N, TH * len(grp)), (0, 0, 0)); dr = ImageDraw.Draw(sh)
    for r, f in enumerate(grp):
        for c, t in enumerate(TS):
            b = subprocess.run([FF, '-loglevel', 'error', '-ss', str(t), '-i', f, '-frames:v', '1', '-vf', f'scale={TW}:{TH}', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
            try: sh.paste(Image.open(io.BytesIO(b)).convert('RGB'), (c * TW, r * TH))
            except Exception: pass
        k = os.path.basename(f)[:-4]; dr.rectangle((0, r * TH, 10 * len(k) + 10, r * TH + 22), fill=(0, 0, 0)); dr.text((4, r * TH + 2), k, fill=(255, 230, 120), font=font)
    sh.save(f'{NAME}_{p // PER:02d}.jpg', quality=80)
print('sheets', (len(fs) + PER - 1) // PER, 'videos', len(fs), 'from', os.path.basename(fs[0]))
