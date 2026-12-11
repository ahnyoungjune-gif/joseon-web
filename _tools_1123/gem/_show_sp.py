import os, subprocess, shutil, glob, io
from PIL import Image, ImageDraw, ImageFont
FF = shutil.which('ffmpeg') or r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
D = r'C:\ai game\web\_tools_1123\spvid'
fs = sorted(glob.glob(D + r'\*.mp4'), key=os.path.getmtime)
TW, TH, C = 320, 180, 8
R = (len(fs) + C - 1) // C
sheet = Image.new('RGB', (TW * C, TH * R), (20, 14, 8)); dr = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('arial.ttf', 18)
except: font = ImageFont.load_default()
for i, f in enumerate(fs):
    b = subprocess.run([FF, '-loglevel', 'error', '-ss', '2.5', '-i', f, '-frames:v', '1', '-vf', f'scale={TW}:{TH}', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    x, y = (i % C) * TW, (i // C) * TH
    try: sheet.paste(Image.open(io.BytesIO(b)).convert('RGB'), (x, y))
    except Exception: pass
    k = os.path.basename(f)[:-4]
    dr.rectangle((x, y, x + 9 * len(k) + 8, y + 22), fill=(0, 0, 0)); dr.text((x + 4, y + 2), k, fill=(255, 230, 120), font=font)
sheet.save('_show_sp_all.jpg', quality=85); print(len(fs), sheet.size)
