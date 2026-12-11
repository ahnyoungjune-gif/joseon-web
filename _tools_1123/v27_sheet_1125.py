import os, sys
from PIL import Image, ImageDraw
D = r'C:\Users\Administrator\Downloads\v27'
fs = sorted(f for f in os.listdir(D) if f.startswith('seq_') and f.endswith('.png'))
groups = {1024: [], 1254: []}
for f in fs:
    im = Image.open(os.path.join(D, f))
    groups.setdefault(im.size[0], []).append(f)
for w, lst in groups.items():
    if not lst: continue
    cols = 8; S = 200
    rows = (len(lst) + cols - 1) // cols
    sh = Image.new('RGB', (cols * S, rows * (S + 20)), 'white')
    dr = ImageDraw.Draw(sh)
    for k, f in enumerate(lst):
        im = Image.open(os.path.join(D, f)).convert('RGB').resize((S, S))
        x, y = (k % cols) * S, (k // cols) * (S + 20)
        sh.paste(im, (x, y + 20))
        dr.text((x + 4, y + 4), '%d:%s' % (k + 1, f[4:7]), fill='black')
    sh.save(os.path.join(r'C:\Users\Administrator\Downloads', 'v27_sheet_%d.jpg' % w), quality=80)
    print(w, len(lst))
