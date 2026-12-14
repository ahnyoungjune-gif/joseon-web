# x12_sheet.py — x12 가까운 그림을 전·뒤 시트로. 사용: python x12_sheet.py <전 폴더> <뒤 폴더> <출력 폴더>
import sys, os
from PIL import Image, ImageDraw, ImageFont
A, B, OUT = sys.argv[1:4]; F = ImageFont.truetype('malgun.ttf', 18); S = 230
SH = [('Idle_0', '앞'), ('Idle_0', '옆'), ('Idle_0', '뒤'), ('Walk_50', '34'), ('Walk_50', '뒤'), ('Hit_50', '뒤'), ('Hit_75', '옆'), ('Roll_50', '34'), ('Roll_75', '뒤')]
for s, j in (('f', '기생'), ('f', '주모'), ('m', '포졸')):
    im = Image.new('RGB', (S * len(SH), (S + 24) * 4), 'white'); dr = ImageDraw.Draw(im)
    for y, (b, d, t) in enumerate([(b, d, t) for b in ('B_150cm_185kg', 'D_230cm_185kg') for d, t in ((A, '전'), (B, '뒤'))]):
        for x, (c, v) in enumerate(SH):
            im.paste(Image.open(f'{d}/{s}_{j}_{b}_{c}_{v}.png').convert('RGB').resize((S, S)), (x * S, y * (S + 24) + 24)); dr.text((x * S + 4, y * (S + 24)), (f'{t} {b[2:]}' if x == 0 else c.split('_')[0] + ' ' + v), fill='black', font=F)
    im.save(f'{OUT}/허리_{j}_185kg.jpg', quality=90)
