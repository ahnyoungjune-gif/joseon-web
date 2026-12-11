# 받은 그림 점검용 타일 시트: python sheet.py <폴더> <출력.jpg> [열=6]
import sys, os, glob
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
TW, TH = 320, 180
fs = sorted(f for f in glob.glob(os.path.join(src, "*.png")) if not os.path.basename(f).startswith("_"))
rows = (len(fs) + cols - 1) // cols
s = Image.new("RGB", (cols * TW, rows * (TH + 18)), (30, 30, 30))
d = ImageDraw.Draw(s)
for k, f in enumerate(fs):
    im = Image.open(f).convert("RGB"); im.thumbnail((TW, TH))
    x, y = (k % cols) * TW, (k // cols) * (TH + 18)
    s.paste(im, (x, y)); d.text((x + 4, y + TH + 2), os.path.basename(f)[:-4], fill=(255, 255, 0))
s.save(out, quality=78)
print(len(fs), out)
