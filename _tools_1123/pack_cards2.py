# -*- coding: utf-8 -*-
"""11/24: Gemini 가 그린 카드 그림을 묶음으로 — python pack_cards2.py lm|ach
그림: _tools_1123/gem\harvest/<lm|ach>/<id>.png (1024×572, 오른쪽 아래 Gemini ✦ 표시가 있어 가장자리를 잘라 낸다)
웹 4곳  img/<lmcard|achcard>/sheet_<n>.jpg : 96장씩 12×8, 칸 320×180 (체험판 파일 수 1,000개 제한)
유니티  Resources/jmain/<lmcard|achcard>/sheet_<n>.jpg : 12장씩 4×3, 칸 480×270 (텍스처 2048 안에 들도록)
순서: lm = memo1123.js LM 목록(앞 84곳), ach = ach_cards.tsv. 그림이 없는 칸은 어두운 나무색."""
import os, re, sys, shutil
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
T = r'C:\ai game\web\_tools_1123'
WEB = [r'C:\ai game\web', r'C:\game project\조선입지전', r'C:\시간여행조선전데모\체험판', r'C:\ai game\web\체험판_18개언어_1120']
UNI = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain'
BAK = r'C:\ai game\web\_bak_1123b\cards_old_sheets'
EMPTY = (46, 31, 18)
Q = 82
# Gemini 표시(✦)는 gem\unmark.py 로 찾아 주변 색으로 메운다
CROP = (0.0, 0.0, 1.0, 1.0)
sys.path.insert(0, os.path.join(T, 'gem')); from unmark2 import unmark2 as unmark
LAYOUTS = {'web': (96, 12, 8, 320, 180), 'uni': (12, 4, 3, 480, 270)}

kind = sys.argv[1]
if kind == 'lm':
    js = open(r'C:\ai game\web\memo1123.js', encoding='utf-8').read()
    m = js[js.index('const LM = ['):]
    ids = re.findall(r"\['([a-z0-9]+)','", m[:m.index('];')])
    sub = 'lmcard'
else:
    ids = [l.split('\t')[0] for l in open(os.path.join(T, 'ach', 'ach_cards.tsv'), encoding='utf-8') if l.strip() and not l.startswith('#')]
    sub = 'achcard'
src = os.path.join(T, 'gem', 'harvest', kind)
have = [i for i in ids if os.path.exists(os.path.join(src, i + '.png'))]
print(kind, 'cards', len(ids), 'pictures', len(have), 'missing', [i for i in ids if i not in have][:20])

cache = {}
def pic(i):
    if i not in cache:
        p = os.path.join(src, i + '.png')
        if not os.path.exists(p): cache[i] = None
        else:
            im = Image.open(p).convert('RGB'); w, h = im.size
            cache[i] = unmark(im).crop((round(w * CROP[0]), round(h * CROP[1]), round(w * CROP[2]), round(h * CROP[3])))
    return cache[i]

def build(per, cols, rows, cw, ch, outs):
    for o in outs:
        os.makedirs(o, exist_ok=True)
        old = [f for f in os.listdir(o) if f.startswith('sheet_')]
        if old:   # 예전 묶음은 지우지 않고 옮겨 둔다
            b = os.path.join(BAK, kind, re.sub(r'[\\/:]', '_', o)); os.makedirs(b, exist_ok=True)
            for f in old: shutil.move(os.path.join(o, f), os.path.join(b, f))
    n_sheets = (len(ids) + per - 1) // per
    for n in range(n_sheets):
        sh = Image.new('RGB', (cw * cols, ch * rows), EMPTY)
        for c, i in enumerate(ids[n * per:(n + 1) * per]):
            im = pic(i)
            if im is not None: sh.paste(im.resize((cw, ch), Image.LANCZOS), ((c % cols) * cw, (c // cols) * ch))
        for o in outs: sh.save(os.path.join(o, f'sheet_{n}.jpg'), quality=Q)
    return n_sheets

nw = build(*LAYOUTS['web'], [os.path.join(d, 'img', sub) for d in WEB])
nu = build(*LAYOUTS['uni'], [os.path.join(UNI, sub)])
print('web sheets', nw, '· unity sheets', nu)
