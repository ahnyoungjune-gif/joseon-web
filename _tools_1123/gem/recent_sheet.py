# 최근 받은 생물 그림을 시트로(점검용): python recent_sheet.py <분> <이름>
import os, sys, glob, time
from PIL import Image, ImageDraw
G = r'C:\ai game\web\_tools_1123\gem'
mins = float(sys.argv[1]); name = sys.argv[2]
fs = sorted([p for p in glob.glob(os.path.join(G, 'harvest', 'wl', 'sp_*.png')) if time.time() - os.path.getmtime(p) < mins * 60], key=os.path.getmtime)
W, H, C = 320, 180, 8
for s in range(0, len(fs), 48):
    part = fs[s:s + 48]; rows = (len(part) + C - 1) // C
    sh = Image.new('RGB', (W * C, H * rows), 'black'); d = ImageDraw.Draw(sh)
    for i, p in enumerate(part):
        x, y = (i % C) * W, (i // C) * H
        sh.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y))
        d.rectangle([x, y, x + 150, y + 16], fill='black'); d.text((x + 3, y + 2), os.path.basename(p)[3:-4][:22], fill='yellow')
    sh.save(os.path.join(G, f'{name}_{s // 48:02d}.jpg'), quality=82)
print(len(fs))
