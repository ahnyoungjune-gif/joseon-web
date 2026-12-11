# 1124i 세계 명소 받은 그림 점검용 타일 시트 (최근 N시간 것, 48장씩, 번호 붙임)
import os, sys, time, json
from PIL import Image, ImageDraw
H = os.path.join(os.path.dirname(__file__), 'harvest', 'lm')
OUT = os.path.join(os.path.dirname(__file__), 'chk1124i')
SINCE = float(sys.argv[1]) if len(sys.argv) > 1 else 0   # epoch 초
COLS, ROWS, TW = 8, 6, 240
os.makedirs(OUT, exist_ok=True)
fs = sorted([f for f in os.listdir(H) if f.startswith('hQ') and f.endswith('.png')
             and os.path.getmtime(os.path.join(H, f)) >= SINCE],
            key=lambda f: os.path.getmtime(os.path.join(H, f)))
idx = {}
for s in range(0, len(fs), COLS * ROWS):
    part = fs[s:s + COLS * ROWS]
    th = int(TW * 572 / 1024)
    sh = Image.new('RGB', (COLS * TW, ROWS * th), 'black')
    d = ImageDraw.Draw(sh)
    for k, f in enumerate(part):
        try:
            im = Image.open(os.path.join(H, f)).convert('RGB').resize((TW, th))
        except Exception as e:
            continue
        x, y = (k % COLS) * TW, (k // COLS) * th
        sh.paste(im, (x, y))
        n = s + k
        idx[n] = f[:-4]
        d.rectangle([x, y, x + 34, y + 16], fill='black'); d.text((x + 2, y + 2), str(n), fill='yellow')
    sh.save(os.path.join(OUT, f'sheet_{s // (COLS * ROWS):02d}.jpg'), quality=82)
json.dump(idx, open(os.path.join(OUT, 'idx.json'), 'w'))
print(len(fs), 'images')
