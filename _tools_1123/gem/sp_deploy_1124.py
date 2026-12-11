# -*- coding: utf-8 -*-
"""1124i 생물 카드 그림 119장: gem/harvest/wl/sp_<id>.png → ✦ 지우기(unmark) →
웹 두 곳 img/spcard/<id>.webp (960×540, q80) · 유니티 Resources/jmain/spcard/<id>.jpg (768×432). 체험판은 생물 카드 없음(제외).
다시 돌리면 새로 받은 것만이 아니라 전부 다시 씀."""
import os, sys, json
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
G = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, G)
from unmark2 import unmark2 as unmark
SRC = os.path.join(G, 'harvest', 'wl')
WEB = [r'C:\ai game\web', r'C:\game project\조선입지전']
UNI = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain\spcard'
WEB_WH, UNI_WH = (960, 540), (768, 432)
ids = [s['id'] for s in json.load(open(r'C:\game project\조선입지전\_port\cozy\nar6\sp1124\species1124.json', encoding='utf-8'))['sp']]
os.makedirs(UNI, exist_ok=True); n = 0; miss = []
for i in ids:
    p = os.path.join(SRC, 'sp_' + i + '.png')
    if not os.path.exists(p) or os.path.getsize(p) < 10000: miss.append(i); continue
    im = unmark(Image.open(p).convert('RGB'))
    for w in WEB:
        d = os.path.join(w, 'img', 'spcard'); os.makedirs(d, exist_ok=True)
        im.resize(WEB_WH, Image.LANCZOS).save(os.path.join(d, i + '.webp'), quality=80)
    im.resize(UNI_WH, Image.LANCZOS).save(os.path.join(UNI, i + '.jpg'), quality=85)
    n += 1
print('deployed', n, 'missing', len(miss), miss[:10])
