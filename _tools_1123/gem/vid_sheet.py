# 11/24g 영상 점검 시트: 영상마다 4프레임(10·40·70·95%)을 뽑아 한 줄로 → gem\vidchk_<이름>.jpg
import subprocess, sys, os, json
from PIL import Image
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
V = r'C:\game project\조선입지전\_port\cozy\film\wood1122\vid'
OUT = r'C:\ai game\web\_tools_1123\gem'
TW, TH = 400, 225; POS = (0.10, 0.40, 0.70, 0.95)
keys = sys.argv[2:]; name = sys.argv[1]
rows = []
for k in keys:
    f = os.path.join(V, k + '_3.mp4')
    if not os.path.exists(f): print('없음', k); continue
    d = float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    row = Image.new('RGB', (TW * len(POS), TH))
    for j, p in enumerate(POS):
        tmp = os.path.join(OUT, '_vf.png')
        subprocess.run([FF, '-v', 'error', '-y', '-ss', f'{d * p:.2f}', '-i', f, '-frames:v', '1', tmp], check=True)
        row.paste(Image.open(tmp).convert('RGB').resize((TW, TH)), (j * TW, 0))
    rows.append(row)
sheet = Image.new('RGB', (TW * len(POS), TH * len(rows)))
for i, r in enumerate(rows): sheet.paste(r, (0, i * TH))
sheet.save(os.path.join(OUT, f'vidchk_{name}.jpg'), quality=82); print('ok', len(rows))
