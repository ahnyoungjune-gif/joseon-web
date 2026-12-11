# -*- coding: utf-8 -*-
"""1125 새 기술 4개 아이콘: Gemini 그림 harvest\\wl\\tech_<id>.png → ✦ 지우기(unmark2) → 기술 아이콘 판(22×22) 빈 칸(468~)에 넣기
웹 두 곳 img/tech_atlas.webp(칸 160×120) + tech_icons.js TECH_ICON, 유니티 Resources/jmain_ui/tech_atlas.jpg(칸 80×60) + ui.json TECH_ICON.
옛 판은 C:\\이전판_보관\\웹판|유니티\\1125techicon. 다시 돌려도 같은 칸에 덮어씀."""
import os, sys, json, re, shutil
from PIL import Image
G = r'C:\ai game\web\_tools_1123\gem'; sys.path.insert(0, G)
from unmark2 import unmark2
IDS = ['m25_water', 'm25_toilet', 'm25_tissue', 'm25_3dp']
START = 468; C = 22
WEB = [r'C:\ai game\web', r'C:\game project\조선입지전']
UNI = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain_ui'
BW = r'C:\이전판_보관\웹판\1125techicon'; BU = r'C:\이전판_보관\유니티\1125techicon'
for d in (BW, BU): os.makedirs(d, exist_ok=True)
def cell(img, w, h):   # 가운데를 칸 비율(4:3)로 잘라 줄임
    W, H = img.size; tw = int(H * w / h)
    if tw <= W: box = ((W - tw) // 2, 0, (W - tw) // 2 + tw, H)
    else: th = int(W * h / w); box = (0, (H - th) // 2, W, (H - th) // 2 + th)
    return img.crop(box).resize((w, h), Image.LANCZOS)
pics = {}
for i in IDS:
    p = os.path.join(G, 'harvest', 'wl', 'tech_' + i + '.png')
    if os.path.exists(p): pics[i] = unmark2(Image.open(p).convert('RGB'))
    else: print('그림 없음', i)
if not pics: sys.exit('no pictures')
idx = {i: START + k for k, i in enumerate(IDS)}
for root in WEB:
    ap = os.path.join(root, 'img', 'tech_atlas.webp'); tag = root.replace(':', '').replace('\\', '_')
    if not os.path.exists(os.path.join(BW, tag + '_tech_atlas.webp')): shutil.copy2(ap, os.path.join(BW, tag + '_tech_atlas.webp'))
    at = Image.open(ap).convert('RGB'); cw, ch = at.size[0] // C, at.size[1] // C
    for i, im in pics.items(): n = idx[i]; at.paste(cell(im, cw, ch), ((n % C) * cw, (n // C) * ch))
    at.save(ap, 'WEBP', quality=85, method=6)
    jp = os.path.join(root, 'tech_icons.js'); s = open(jp, encoding='utf-8').read()
    if not os.path.exists(os.path.join(BW, tag + '_tech_icons.js')): shutil.copy2(jp, os.path.join(BW, tag + '_tech_icons.js'))
    for i in pics:
        if f'"{i}":' not in s: s = s.replace('};const TECH_ICON_C', f',"{i}":{idx[i]}}};const TECH_ICON_C', 1)
    open(jp, 'w', encoding='utf-8').write(s)
    print('web', root, at.size)
ap = os.path.join(UNI, 'tech_atlas.jpg')
if not os.path.exists(os.path.join(BU, 'tech_atlas.jpg')): shutil.copy2(ap, os.path.join(BU, 'tech_atlas.jpg'))
at = Image.open(ap).convert('RGB'); cw, ch = at.size[0] // C, at.size[1] // C
for i, im in pics.items(): n = idx[i]; at.paste(cell(im, cw, ch), ((n % C) * cw, (n // C) * ch))
at.save(ap, 'JPEG', quality=88)
up = os.path.join(UNI, 'ui.json')
if not os.path.exists(os.path.join(BU, 'ui.json')): shutil.copy2(up, os.path.join(BU, 'ui.json'))
j = json.load(open(up, encoding='utf-8-sig'))
for i in pics: j['TECH_ICON'][i] = idx[i]
json.dump(j, open(up, 'w', encoding='utf-8'), ensure_ascii=False)
print('unity', at.size, 'icons', {i: idx[i] for i in pics})
