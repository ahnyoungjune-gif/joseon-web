# 1123 사용자: 모든 영상에서 동물 귀·꼬리 검사 — 영상마다 3장(25·50·75%) 뽑아 한 줄씩, 8줄씩 모음판
import os, subprocess, glob, json, sys
from PIL import Image, ImageDraw, ImageFont
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
OUT = os.path.dirname(os.path.abspath(__file__)); TMP = os.path.join(OUT, 'tmp'); os.makedirs(TMP, exist_ok=True)
V = r'C:\ai game\web\video'
vids = sorted(p for d in ('bld', 'cut', 'disaster', 'ev', 'tech', 'tech_cz') for p in glob.glob(os.path.join(V, d, '**', '*.mp4'), recursive=True))
vids.append(r'C:\game project\조선입지전\_port\cozy\film\out\cinematic_ko_720.mp4')
TW, TH, ROWS = 480, 270, 8
font = ImageFont.truetype(r'C:\Windows\Fonts\malgun.ttf', 18)
def dur(f):
    try: return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    except Exception: return 0
idx = []; sheet = None; n = 0; si = 0
for i, f in enumerate(vids):
    d = dur(f); r = n % ROWS
    if r == 0: sheet = Image.new('RGB', (TW * 3, TH * ROWS)); rows = []
    for j, k in enumerate((0.25, 0.5, 0.75)):
        o = os.path.join(TMP, 'x.jpg')
        subprocess.run([FF, '-loglevel', 'error', '-y', '-ss', f'{d * k:.2f}', '-i', f, '-frames:v', '1', '-vf', f'scale={TW}:{TH}', o])
        try: im = Image.open(o).convert('RGB')
        except Exception: im = Image.new('RGB', (TW, TH))
        sheet.paste(im, (j * TW, r * TH))
    dr = ImageDraw.Draw(sheet); lab = f'{n} {os.path.relpath(f, V) if f.startswith(V) else os.path.basename(f)}'
    dr.rectangle((0, r * TH, 9 * len(lab) + 10, r * TH + 24), fill=(0, 0, 0)); dr.text((4, r * TH + 1), lab, fill=(255, 230, 60), font=font)
    idx.append([n, f]); n += 1
    if n % ROWS == 0 or i == len(vids) - 1: sheet.save(os.path.join(OUT, f'sheet_{si:02d}.jpg'), quality=82); si += 1
json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('videos', len(vids), 'sheets', si)
