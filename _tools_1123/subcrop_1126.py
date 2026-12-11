# 재해 영상 아래 자막 부분만 잘라 한 장으로(자막 글 읽기용).
import subprocess, os, json
from PIL import Image, ImageDraw
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
D = r'C:\ai game\web\video\disaster'
ks = ['cold', 'drought', 'fire', 'flood', 'plague', 'quake', 'typhoon']
rows = []
for k in ks:
    v = os.path.join(D, k + '.mp4')
    d = float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout)
    for i in range(8):
        t = d * (i + 0.5) / 8
        tmp = os.path.join(os.environ['TEMP'], f'_sc_{k}_{i}.png')
        subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', v, '-frames:v', '1', tmp])
        im = Image.open(tmp).convert('RGB'); w, h = im.size
        c = im.crop((int(w * 0.25), int(h * 0.80), int(w * 0.75), int(h * 0.97))).resize((640, int(640 * h * 0.17 / (w * 0.5))))
        rows.append((f'{k} {t:.1f}', c))
hh = rows[0][1].size[1] + 14
S = Image.new('RGB', (1280, hh * ((len(rows) + 1) // 2)), 'black'); dr = ImageDraw.Draw(S)
for n, (lab, c) in enumerate(rows):
    x, y = (n % 2) * 640, (n // 2) * hh
    dr.text((x + 4, y), lab, fill='yellow'); S.paste(c, (x, y + 14))
S.save(r'C:\ai game\web\_tools_1123\subcrop_dis.jpg', quality=88); print('ok', S.size)
