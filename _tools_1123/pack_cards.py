# -*- coding: utf-8 -*-
"""1123: 카드 그림을 12장씩 4×3 묶음(sheet_<n>.jpg)으로 — 체험판 파일 수(1,000개) 제한 때문. VM 에서 python3 pack_cards.py lm|ach
lm : _tools_1123/cards/img/<id>.png  (memo1123.js LM 순서)   → img/lmcard/   · 유니티 Resources/jmain/lmcard/
ach: _tools_1123/ach/img/<id>.png    (ach_cards.tsv 순서)   → img/achcard/  · 유니티 Resources/jmain/achcard/
없는 그림 칸은 어두운 나무색으로 비워 둔다."""
import os, re, sys
from PIL import Image
C = os.path.expanduser('~/mnt/c'); T = os.path.join(C, 'ai game/web/_tools_1123')
WEB = [os.path.join(C, d) for d in ('ai game/web', 'game project/조선입지전', '시간여행조선전데모/체험판', 'ai game/web/체험판_18개언어_1120')]
UNI = os.path.join(C, 'game project/JoseonArenaUnity/Assets/MallangPort/Resources/jmain')
PER, COLS, ROWS, CW, CH, Q = 12, 4, 3, 480, 270, 82
EMPTY = (46, 31, 18)
kind = sys.argv[1]
if kind == 'lm':
    js = open(os.path.join(C, 'ai game/web/memo1123.js'), encoding='utf-8').read()
    m = js[js.index('const LM = ['):]; ids = re.findall(r"\['([a-z0-9]+)','", m[:m.index('];')])
    src, sub = os.path.join(T, 'cards/img'), 'lmcard'
else:
    ids = [l.split('\t')[0] for l in open(os.path.join(T, 'ach/ach_cards.tsv'), encoding='utf-8') if l.strip() and not l.startswith('#')]
    src, sub = os.path.join(T, 'ach/img'), 'achcard'
have = sum(os.path.exists(os.path.join(src, i + '.png')) for i in ids)
print(kind, 'cards', len(ids), 'pictures', have)
outs = [os.path.join(d, 'img', sub) for d in WEB] + [os.path.join(UNI, sub)]
for o in outs: os.makedirs(o, exist_ok=True)
for n in range((len(ids) + PER - 1) // PER):
    sh = Image.new('RGB', (CW * COLS, CH * ROWS), EMPTY)
    for c, i in enumerate(ids[n * PER:(n + 1) * PER]):
        p = os.path.join(src, i + '.png')
        if os.path.exists(p): sh.paste(Image.open(p).convert('RGB').resize((CW, CH), Image.LANCZOS), ((c % COLS) * CW, (c // COLS) * CH))
    for o in outs: sh.save(os.path.join(o, f'sheet_{n}.jpg'), quality=Q)
print('sheets', n + 1, '→', len(outs), 'places')
