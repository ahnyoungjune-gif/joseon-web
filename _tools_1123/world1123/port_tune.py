# -*- coding: utf-8 -*-
import json, math, os, sys
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
H = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(H, '..', 'harvest', 'wcities_full.json'), encoding='utf-8'))['W']
IM = Image.open(os.path.join(H, '..', '..', 'img', 'cc_world.webp')).convert('RGB'); IW, IH = IM.size
def px(lat, lon): return IM.getpixel((min(IW - 1, max(0, int((lon + 180) / 360 * IW))), min(IH - 1, max(0, int((80 - lat) / (80 + 58.5640646055102) * IH)))))
def wfrac(lat, lon, rad, n=24, thr=(40, 15)):
    c = 0
    for a in range(n):
        r, g, b = px(lat + rad * math.sin(a * 2 * math.pi / n), lon + rad * math.cos(a * 2 * math.pi / n))
        c += b > r + thr[0] and b > g + thr[1]
    return c
best = None
for rad in (0.15, 0.25, 0.35, 0.5, 0.7):
    for k in (1, 2, 3, 5):
        for thr in ((40, 15), (25, 5), (15, 0)):
            ok = sum((wfrac(w['lat'], w['lon'], rad, thr=thr) >= k) == bool(w.get('port')) for w in W)
            if not best or ok > best[0]: best = (ok, rad, k, thr)
print('best', best)
ok, rad, k, thr = best
bad = [(w['id'], w.get('port', 0), wfrac(w['lat'], w['lon'], rad, thr=thr)) for w in W if (wfrac(w['lat'], w['lon'], rad, thr=thr) >= k) != bool(w.get('port'))]
print(bad)
