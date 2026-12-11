import os, re, json
from PIL import Image
D = r'C:\시간여행조선전데모\체험판'
src = open(os.path.join(D, 'game_ko.js'), encoding='utf-8', errors='replace').read()
i = src.find('BUILD={')
if i < 0: i = src.find('BUILD = {')
print('BUILD at', i); print(src[i:i+4000])
# 건물 그림 불러오는 곳
for pat in ["IMG[", "loadImg(", "'img/'+", '`img/${']:
    for m in list(re.finditer(re.escape(pat), src))[:3]:
        print('##', pat, src[max(0, m.start()-150):m.start()+200].replace('\n', ' '))
for f in ['academy.webp', 'tavern.webp', 'gwana.webp', 'market.webp', 'p_yangban.webp', 'bakery.webp']:
    p = os.path.join(D, 'img', f)
    if os.path.exists(p):
        im = Image.open(p); print(f, im.size, im.mode, os.path.getsize(p))
print([f for f in os.listdir(os.path.join(D, 'img')) if f.startswith('p_')])
