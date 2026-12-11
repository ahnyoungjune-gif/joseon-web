# 테크 영상 97개 가운데 장면 한 장씩 → 번호 붙인 시트(눈으로 나무 디오라마 화풍인지 가르기)
import os, subprocess, glob
from PIL import Image, ImageDraw, ImageFont
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
D = r'C:\ai game\web\video\tech'; OUT = r'C:\ai game\web\_tools_1123\techsheet'; os.makedirs(OUT, exist_ok=True)
vs = sorted(glob.glob(os.path.join(D, '*.mp4')))
W, H, C = 256, 144, 8
fnt = ImageFont.truetype(r'C:\Windows\Fonts\malgun.ttf', 16)
ims = []
for v in vs:
    k = os.path.basename(v)[:-4]; j = os.path.join(OUT, k + '.jpg')
    if not os.path.exists(j): subprocess.run([FF, '-loglevel', 'error', '-y', '-ss', '2.5', '-i', v, '-frames:v', '1', '-vf', f'scale={W}:{H}', j])
    ims.append((k, j))
for p in range(0, len(ims), 48):
    part = ims[p:p + 48]; R = (len(part) + C - 1) // C
    sh = Image.new('RGB', (C * W, R * (H + 20)), (30, 30, 30)); d = ImageDraw.Draw(sh)
    for i, (k, j) in enumerate(part):
        x, y = i % C * W, i // C * (H + 20)
        try: sh.paste(Image.open(j).convert('RGB').resize((W, H)), (x, y + 20))
        except Exception: pass
        d.text((x + 4, y + 1), f'{p + i} {k}', fill=(255, 230, 120), font=fnt)
    sh.save(os.path.join(OUT, f'sheet_{p // 48}.jpg'), quality=82)
print(len(ims))
