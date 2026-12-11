# 영상 자막 부분만 잘라 한 장으로. 사용: python subcrop2_1126.py out.jpg 폴더 [접두어]
import subprocess, os, sys
from PIL import Image, ImageDraw
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
out, D = sys.argv[1], sys.argv[2]; pre = sys.argv[3] if len(sys.argv) > 3 else ''
# 백업 쪽(옛 소리 있는 원본)이 아니라 화면만 보면 되므로 지금 파일을 씀
fs = sorted(f for f in os.listdir(D) if f.endswith('.mp4') and f.startswith(pre))
rows = []
for f in fs:
    v = os.path.join(D, f)
    d = float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout)
    for t in (d * 0.17, d * 0.5, d * 0.8):
        tmp = os.path.join(os.environ['TEMP'], '_sc2.png')
        subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', v, '-frames:v', '1', tmp])
        im = Image.open(tmp).convert('RGB'); w, h = im.size
        c = im.crop((int(w * 0.12), int(h * 0.78), int(w * 0.88), int(h * 0.98)))
        c = c.resize((900, int(900 * c.size[1] / c.size[0])))
        rows.append((f'{f[:-4]} {t:.1f}', c))
hh = rows[0][1].size[1] + 14
S = Image.new('RGB', (900, hh * len(rows)), 'black'); dr = ImageDraw.Draw(S)
for n, (lab, c) in enumerate(rows):
    dr.text((4, n * hh), lab, fill='yellow'); S.paste(c, (0, n * hh + 14))
S.save(out, quality=85); print('ok', S.size)
