# x10_sheet.py — x10 render 그림을 앞(고치기 전)·뒤(고친 뒤) 두 줄 시트로. 사용: python x10_sheet.py <출력 폴더>
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'x10_hw401b'); OUT = sys.argv[1]; F = ImageFont.truetype('malgun.ttf', 20); os.makedirs(OUT, exist_ok=True)
SH = [('Idle', q) for q in ('앞', '옆', '뒤', '34')] + [(c, '34') for c in ('Walk', 'Run', 'Guard', 'Hit', 'Jump', 'Roll', 'Death')]; W, H = 200, 291
for s, j in (('f', '기생'), ('f', '주모'), ('m', '포졸')):
    rows = [('before', b, '전') for b in ()]
    for tag, bs in (('185kg', ('B_150cm_185kg', 'D_230cm_185kg')), ('35kg', ('A_150cm_35kg', 'C_230cm_35kg'))):
        rows = [(v, b, t) for b in bs for v, t in (('before', '전'), ('after', '뒤')) if os.path.exists(f'{D}/{v}/{s}_{j}_{b}_Idle_앞.png')]
        im = Image.new('RGB', (W * len(SH), (H + 28) * len(rows)), 'white'); dr = ImageDraw.Draw(im)
        for y, (v, b, t) in enumerate(rows):
            for x, (c, q) in enumerate(SH):
                im.paste(Image.open(f'{D}/{v}/{s}_{j}_{b}_{c}_{q}.png').convert('RGB').resize((W, H)), (x * W, y * (H + 28) + 28)); dr.text((x * W + 4, y * (H + 28) + 1), (f'{t} {b[2:]} ' if x == 0 else '') + (c + ' ' + q if x else ''), fill='black', font=F)
        im.save(f'{OUT}/옷_{j}_{tag}.jpg', quality=90)
