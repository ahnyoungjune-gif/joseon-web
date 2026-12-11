# -*- coding: utf-8 -*-
# 직업 완주 업적 아이콘 43장: 직업 그림(img/jobpt/daegam_<직업>.webp)을 단청 원형틀에 넣어 만든다(새 그림 안 그림, 코드로 그린 틀).
# 스팀 규격 256x256 jpg: ach_out/ACH_QJ_<직업>.jpg + _gray.jpg. 사용: python -I make_job_icons.py
import os, json, math
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
here = os.path.dirname(os.path.abspath(__file__)); web = os.path.dirname(here)
names = json.load(open(os.path.join(here, 'jobnames_ko.json'), encoding='utf-8'))
OUT = os.path.join(web, 'ach_out_qj'); os.makedirs(OUT, exist_ok=True)
S = 256; SS = 4   # 4배로 그려 줄여서 가장자리를 부드럽게
def frame(img):
    W = S * SS; c = W // 2
    base = Image.new('RGB', (W, W), (38, 24, 16)); d = ImageDraw.Draw(base)
    rings = [(c - 6, (176, 132, 46)), (c - 28, (28, 74, 62)), (c - 62, (150, 38, 30)), (c - 80, (230, 196, 110)), (c - 98, (32, 52, 96))]
    for r, col in rings: d.ellipse([c - r, c - r, c + r, c + r], fill=col)
    # 단청 마디: 붉은 띠 위 작은 연꽃잎 점 24개
    for i in range(24):
        a = i * math.tau / 24; r = c - 71; x = c + r * math.cos(a); y = c + r * math.sin(a)
        d.ellipse([x - 11, y - 11, x + 11, y + 11], fill=(238, 214, 150) if i % 2 else (30, 78, 66))
    # 초상 원
    pr = c - 108; mask = Image.new('L', (W, W), 0); ImageDraw.Draw(mask).ellipse([c - pr, c - pr, c + pr, c + pr], fill=255)
    p = img.convert('RGB').resize((2 * pr, 2 * pr), Image.LANCZOS); base.paste(p, (c - pr, c - pr), mask.crop((c - pr, c - pr, c + pr, c + pr)))
    d.ellipse([c - pr - 2, c - pr - 2, c + pr + 2, c + pr + 2], outline=(230, 196, 110), width=6)
    return base.resize((S, S), Image.LANCZOS)
n = 0
for j in names:
    src = os.path.join(web, 'img', 'jobpt', 'daegam_%s.webp' % j)
    im = Image.open(src); w, h = im.size
    s2 = int(min(w, h) * 0.78); box = ((w - s2) // 2, int(h * 0.02), (w - s2) // 2 + s2, int(h * 0.02) + s2)   # 얼굴·상체 쪽을 크게
    ic = frame(im.crop(box))
    ic.save(os.path.join(OUT, 'ACH_QJ_%s.jpg' % j), quality=92)
    ImageEnhance.Color(ic).enhance(0.0).point(lambda v: int(v * 0.8 + 20)).save(os.path.join(OUT, 'ACH_QJ_%s_gray.jpg' % j), quality=92); n += 1
# 훑어보기 시트
sheet = Image.new('RGB', (8 * 128, 6 * 128), (30, 20, 14))
for i, j in enumerate(names):
    t = Image.open(os.path.join(OUT, 'ACH_QJ_%s.jpg' % j)).resize((128, 128)); sheet.paste(t, ((i % 8) * 128, (i // 8) * 128))
sheet.save(os.path.join(OUT, '_sheet.jpg'), quality=85); print('icons', n, OUT)
