# art_webp1208.py — 설계7 12/08: img/mg1208/*.png 옆에 같은 이름 .webp(가벼운 판)를 만든다. scan_art.js 가 .webp 를 먼저 고르므로 게임은 webp 를 받음(PNG 는 유니티·원본용으로 둠).
# 이유: 배경 PNG 한 장 1.5MB → 무대 그림을 제한 시간 안에 못 받아 옛 막대 화면으로 넘어가던 문제(12/08 마스터봇 지적).
import os, sys
from PIL import Image
for d in sys.argv[1:] or ['D:/ai game/web/img/mg1208']:
    n = before = after = 0
    for f in sorted(os.listdir(d)):
        if not f.lower().endswith('.png') or f.startswith('_'): continue
        src = os.path.join(d, f); dst = src[:-4] + '.webp'
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): before += os.path.getsize(src); after += os.path.getsize(dst); continue
        im = Image.open(src); alpha = im.mode in ('RGBA', 'LA') or 'transparency' in im.info
        im = im.convert('RGBA' if alpha else 'RGB')
        if alpha and im.getchannel('A').getextrema()[0] == 255: im = im.convert('RGB'); alpha = False
        im.save(dst, 'WEBP', quality=88 if alpha else 82, method=4, alpha_quality=100)
        n += 1; before += os.path.getsize(src); after += os.path.getsize(dst)
    print(d, '새로', n, '| PNG', before // 1024, 'KB → WebP', after // 1024, 'KB')
