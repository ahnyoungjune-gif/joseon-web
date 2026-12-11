# _bldwood 그림 42장을 한 장 시트로 (점검용)
import os, glob
from PIL import Image, ImageDraw
D = r'C:\Users\Administrator\Downloads\_bldwood'
fs = sorted(glob.glob(os.path.join(D, '*.png')))
W, H, C = 344, 192, 6
R = (len(fs) + C - 1) // C
sh = Image.new('RGB', (W * C, (H + 18) * R), 'white'); dr = ImageDraw.Draw(sh)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((W, H))
    x, y = (i % C) * W, (i // C) * (H + 18)
    sh.paste(im, (x, y + 18)); dr.text((x + 4, y + 3), os.path.basename(f), fill='black')
sh.save(r'C:\Users\Administrator\Downloads\_x1125\bw_sheet.jpg', quality=80); print(len(fs))
