# -*- coding: utf-8 -*-
"""11/24i: 세계 명소 982곳(world1123.js LM_ADD 순서) Gemini 그림 → 카드 묶음.
그림: gem/harvest/lm/hQ….png (1024×572, ✦ 는 unmark 로 지움)
웹 2곳  img/lmworld/sheet_<n>.jpg : 96장씩 12×8, 칸 320×180  (체험판 두 곳은 파일 수 999 라 넣지 않음 → 지도 조각 그대로)
유니티  Resources/jmain/lmworld/sheet_<n>.jpg : 12장씩 4×3, 칸 480×270 (W1123.Landmarks 순서 = LM_ADD 순서)
그림 없는 칸은 어두운 나무색 → 게임에선 그 칸이 비면 그냥 빈 카드라, 다 받은 뒤에 돌릴 것.
python pack_world_1124.py [--dry]"""
import os, re, sys, shutil
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
T = r'C:\ai game\web\_tools_1123'
WEB = [r'C:\ai game\web', r'C:\game project\조선입지전']
UNI = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain'
BAK = r'C:\이전판_보관\웹판\lmworld_old'
EMPTY = (46, 31, 18)
Q = 82
SUB = 'lmworld'
LAYOUTS = {'web': (96, 12, 8, 320, 180), 'uni': (12, 4, 3, 480, 270)}
sys.path.insert(0, os.path.join(T, 'gem')); from unmark2 import unmark2 as unmark

js = open(r'C:\ai game\web\world1123.js', encoding='utf-8').read()
ids = re.findall(r'\["(hQ\d+)",', js.split('const LM_ADD', 1)[1].split('];', 1)[0])
src = os.path.join(T, 'gem', 'harvest', 'lm')
miss = [i for i in ids if not os.path.exists(os.path.join(src, i + '.png'))]
print('world landmarks', len(ids), 'missing', len(miss), miss[:10])
if '--dry' in sys.argv: sys.exit(0)

def pic(i):
    p = os.path.join(src, i + '.png')
    if not os.path.exists(p): return None
    return unmark(Image.open(p).convert('RGB'))

def build(per, cols, rows, cw, ch, outs):
    for o in outs:
        os.makedirs(o, exist_ok=True)
        old = [f for f in os.listdir(o) if f.startswith('sheet_')]
        if old:   # 예전 묶음은 지우지 않고 옮김
            b = os.path.join(BAK, re.sub(r'[\\/:]', '_', o)); os.makedirs(b, exist_ok=True)
            for f in old: shutil.move(os.path.join(o, f), os.path.join(b, f))
    n_sheets = (len(ids) + per - 1) // per
    for n in range(n_sheets):
        sh = Image.new('RGB', (cw * cols, ch * rows), EMPTY)
        for c, i in enumerate(ids[n * per:(n + 1) * per]):
            im = pic(i)
            if im is not None: sh.paste(im.resize((cw, ch), Image.LANCZOS), ((c % cols) * cw, (c // cols) * ch))
        for o in outs: sh.save(os.path.join(o, f'sheet_{n}.jpg'), quality=Q)
    return n_sheets

print('web sheets', build(*LAYOUTS['web'], [os.path.join(d, 'img', SUB) for d in WEB]))
# 유니티는 Resources/jmain/lm1123.txt 순서(W1123.LmWorldIdx)
uids = [l.split('|')[0] for l in open(os.path.join(UNI, 'lm1123.txt'), encoding='utf-8') if l.strip() and not l.startswith('#')]
print('unity order', len(uids), 'same as web', uids == ids)
ids = uids
print('unity sheets', build(*LAYOUTS['uni'], [os.path.join(UNI, SUB)]))
