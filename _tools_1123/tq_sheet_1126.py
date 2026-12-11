# 테크 그림(tq_*_a/b) 한눈 시트 — 태극기 등 시대 안 맞는 깃발 찾기. 96장씩 나눔.
import os, glob
from PIL import Image, ImageDraw
G = r'C:\ai game\web\_tools_1123\gem\harvest\wl'
fs = sorted(glob.glob(os.path.join(G, 'tq_*_[ab].png')))
W, H, C = 320, 180, 8
for p in range(0, len(fs), 64):
    part = fs[p:p + 64]; rows = (len(part) + C - 1) // C
    sh = Image.new('RGB', (W * C, (H + 16) * rows), 'black'); d = ImageDraw.Draw(sh)
    for i, f in enumerate(part):
        x, y = (i % C) * W, (i // C) * (H + 16)
        sh.paste(Image.open(f).convert('RGB').resize((W, H)), (x, y + 16)); d.text((x + 3, y + 2), os.path.basename(f)[3:-4], fill='yellow')
    out = os.path.join(os.path.dirname(__file__), f'tq_sheet_{p // 64}.jpg'); sh.save(out, quality=80); print(out)
print(len(fs))
