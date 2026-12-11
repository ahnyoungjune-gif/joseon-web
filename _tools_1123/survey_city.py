# -*- coding: utf-8 -*-
import os, re, json, glob, sys
sys.stdout.reconfigure(encoding='utf-8')
W = r'C:\ai game\web'
maps = glob.glob(os.path.join(W, 'img', 'citymap', '*_map.jpg')); views = glob.glob(os.path.join(W, 'img', 'citymap', '*_view.jpg'))
print('map', len(maps), 'view', len(views), 'pack', os.path.exists(os.path.join(W, 'img', 'citymap', '_pack.js')))
print([os.path.basename(m) for m in maps[:15]])
ci = open(os.path.join(W, 'cityinfo8.js'), encoding='utf-8').read()
for pat in ('function mapId', 'mid', 'CityMapId', 'MAPID', 'cmid'):
    i = ci.find(pat)
    if i >= 0: print(pat, '→', ci[max(0, i - 100):i + 400].replace('\n', ' ')); break
U = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources'
for d in ('citymap', 'jmain/citymap'):
    p = os.path.join(U, d)
    if os.path.isdir(p): print('unity', d, len(os.listdir(p)), os.listdir(p)[:6])
