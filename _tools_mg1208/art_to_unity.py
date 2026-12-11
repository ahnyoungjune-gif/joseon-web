# art_to_unity.py — 설계7 12/08: 웹 img/mg1208 그림 → 유니티 Assets/Resources/mg1208/<이름>.png (유니티는 webp 를 못 읽어 PNG 로 바꿔 넣음)
#   python art_to_unity.py [--dry]   → 넣은(넣을) 파일 목록을 찍고, 새로 만든 파일 경로를 마지막 줄 JSON 으로 낸다(되돌리기용)
# 유니티 무대 3종(MgStage1208)·유학 배틀(MgBattle1208)이 쓰는 이름만. 대장간 배경은 웹 img/in_smith.webp → in_smith.png
import os, sys, json
from PIL import Image
WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DST = r"D:\ai game\unity\JoseonArenaUnity\Assets\Resources\mg1208"
NAMES = ['ar_bg', 'ar_target', 'ar_flag', 'ar_archer', 'ar_arrow', 'ar_stuck', 'hg_bg', 'hg_merchant', 'hg_scale', 'hg_beam', 'hg_goods', 'hg_coins',
         'pd_forge_metal', 'pd_forge_hammer', 'pd_spark', 'pd_forge_res', 'yb_bg', 'yb_me', 'yb_foe']
def src_of(n):
    for ext in ('.png', '.webp', '.jpg'):
        p = os.path.join(WEB, 'img', 'mg1208', n + ext)
        if os.path.exists(p): return p
    return None
def main():
    dry = '--dry' in sys.argv; made = []; todo = [(n, src_of(n)) for n in NAMES] + [('in_smith', os.path.join(WEB, 'img', 'in_smith.webp'))]
    if not dry: os.makedirs(DST, exist_ok=True)
    for n, s in todo:
        if not s or not os.path.exists(s): print('없음', n); continue
        d = os.path.join(DST, n + '.png'); new = not os.path.exists(d)
        if dry: print('넣을', n, '←', os.path.basename(s)); continue
        im = Image.open(s); im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB'); im.save(d)
        print('넣음', n, im.size);
        if new: made.append(d)
    print(json.dumps(made, ensure_ascii=False))
if __name__ == '__main__': main()
