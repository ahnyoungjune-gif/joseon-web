# make_icons1208.py — 설계7 12/08: 목각 앱 아이콘(ally 가 그린 web/img/icon1208/app_icon_*.png) → 크기별 파일 만들기·넣기
#   python make_icons1208.py            (= dry: 무엇을 어디에 쓸지만)
#   python make_icons1208.py --apply    (원본 백업 D:\이전판_보관\설계7_1208\icons_backup_<시각> 뒤 씀)
# 그림 자체는 이미지 모델 것 — 이 도구는 줄이기·둥글게 자르기·ico 묶기만 한다.
import os, sys, time, shutil
from PIL import Image, ImageDraw
WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(WEB, 'img', 'icon1208')
AND = r"D:\ai game\android_app\android\app\src\main\res"
TRIAL = r"D:\시간여행조선전데모\체험판"
STORE = os.path.join(SRC, 'store')
BAK = r"D:\이전판_보관\설계7_1208\icons_backup_" + time.strftime("%m%d_%H%M")
LEGACY = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
FORE = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}
def load(n):
    p = os.path.join(SRC, n + '.png'); return Image.open(p).convert('RGBA') if os.path.exists(p) else None
def fit(im, s): return im.resize((s, s), Image.LANCZOS)
def rounded(im, s):
    im = fit(im, s); m = Image.new('L', (s, s), 0); ImageDraw.Draw(m).ellipse((0, 0, s - 1, s - 1), fill=255); im.putalpha(m); return im
def plan():
    mst, fg = load('app_icon_master'), load('app_icon_fg'); out = []
    if mst is None: print('app_icon_master.png 없음 — 그림 오면 다시'); return out
    for d, s in LEGACY.items():
        out.append((os.path.join(AND, 'mipmap-' + d, 'ic_launcher.png'), lambda s=s: fit(mst, s)))
        out.append((os.path.join(AND, 'mipmap-' + d, 'ic_launcher_round.png'), lambda s=s: rounded(mst, s)))
    if fg is not None:
        for d, s in FORE.items(): out.append((os.path.join(AND, 'mipmap-' + d, 'ic_launcher_foreground.png'), lambda s=s: fit(fg, s)))
    else: print('app_icon_fg.png 없음 — 적응형 전경은 건너뜀(옛것 유지)')
    out.append((os.path.join(STORE, 'play_store_512.png'), lambda: fit(mst, 512).convert('RGB')))
    out.append((os.path.join(STORE, 'itch_icon_512.png'), lambda: fit(mst, 512)))
    out.append((os.path.join(STORE, 'steam_community_184.jpg'), lambda: fit(mst, 184).convert('RGB')))
    out.append((os.path.join(STORE, 'steam_client.ico'), 'ico:16,32'))
    out.append((os.path.join(STORE, 'unity_standalone_256.png'), lambda: fit(mst, 256)))
    cov = load('itch_cover')
    if cov is not None: out.append((os.path.join(STORE, 'itch_cover_630x500.png'), lambda: cov.resize((630, 500), Image.LANCZOS).convert('RGB')))
    for root in (WEB, TRIAL):
        for s in (32, 180, 512): out.append((os.path.join(root, 'img', 'icon1208', f'favicon-{s}.png'), lambda s=s: fit(mst, s)))
        out.append((os.path.join(root, 'favicon.ico'), 'ico:16,32,48'))
    return out, mst
def main():
    r = plan()
    if not r: return
    out, mst = r; apply = '--apply' in sys.argv
    for path, mk in out:
        print(('쓸' if apply else '(dry) 쓸'), path, '(덮어씀·백업)' if os.path.exists(path) else '')
        if not apply: continue
        if os.path.exists(path): os.makedirs(BAK, exist_ok=True); shutil.copy2(path, os.path.join(BAK, path.replace(':', '').replace('\\', '__').replace('/', '__')))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        if isinstance(mk, str) and mk.startswith('ico:'): fit(mst, 256).save(path, sizes=[(int(x), int(x)) for x in mk[4:].split(',')])
        else: mk().save(path)
    print('끝' + (' · 백업 ' + BAK if apply else ' (dry)'))
if __name__ == '__main__': main()
