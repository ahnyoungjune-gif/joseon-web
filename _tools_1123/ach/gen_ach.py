# -*- coding: utf-8 -*-
"""ach_cards.tsv → ach1123.js (웹 네 곳) + 유니티 Resources/jmain/ach_cards.txt, index 에 스크립트 붙이기. VM 에서 python3."""
import csv, json, os, re, shutil
C = os.path.expanduser('~/mnt/c'); H = os.path.dirname(os.path.abspath(__file__))
DIRS = [os.path.join(C, d) for d in ('ai game/web', 'game project/조선입지전', '시간여행조선전데모/체험판', 'ai game/web/체험판_18개언어_1120')]
UNI = os.path.join(C, 'game project/JoseonArenaUnity/Assets/MallangPort/Resources/jmain/ach_cards.txt')
CAT_EN = {'사건': 'Events', '시대': 'Eras', '직업': 'Jobs', '인물': 'People', '출세': 'Rank', '전투': 'Battle', '바다': 'Sea', '기술': 'Tech', '재물': 'Wealth', '탐험': 'Explore', '엔딩': 'Endings'}
rows = [r for r in csv.reader(open(os.path.join(H, 'ach_cards.tsv'), encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\') if r and not r[0].startswith('#')]
data = [r[:8] for r in rows]
js = open(os.path.join(H, 'ach1123.tmpl.js'), encoding='utf-8').read().replace('__DATA__', json.dumps(data, ensure_ascii=False)).replace('__CATEN__', json.dumps(CAT_EN, ensure_ascii=False))
for d in DIRS:
    open(os.path.join(d, 'ach1123.js'), 'w', encoding='utf-8').write(js); n = 0
    for f in os.listdir(d):
        if re.fullmatch(r'index(_[A-Za-z-]+)?\.html', f) or f == '조선입지전_실행.html':
            p = os.path.join(d, f); h = open(p, encoding='utf-8').read()
            if 'ach1123.js' not in h and 'cards1123.js' in h:
                h = re.sub(r'(<script src="cards1123\.js[^"]*"></script>)', r'\1\n<script src="ach1123.js?v=1123"></script>', h, count=1); open(p, 'w', encoding='utf-8').write(h); n += 1
    print(d, 'index', n)
os.makedirs(os.path.dirname(UNI), exist_ok=True)
with open(UNI, 'w', encoding='utf-8') as f:
    f.write('# 업적 카드 (gen_ach.py) id|분류|등급|ko|en|조건ko|조건en|trig\n')
    for r in data: f.write('|'.join(x.replace('|', '/') for x in r) + '\n')
    f.write('#CATEN|' + json.dumps(CAT_EN, ensure_ascii=False) + '\n')
print('cards', len(data))
