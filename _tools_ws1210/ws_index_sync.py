# 공방 모듈(ws1210) script 블록을 모든 언어판 index*.html 에 똑같이 넣는다 — web·체험판 공용.
# 새 언어판(index_xx.html)을 만들면 이 스크립트를 한 번 돌리면 된다. 여러 번 돌려도 결과가 같다.
#   python ws_index_sync.py            → web·체험판 둘 다 맞춤
#   python ws_index_sync.py --check    → 바꾸지 않고, 블록이 없거나 다른 파일만 보고(있으면 종료코드 1)
# 규칙: noticeq1210.js 줄 바로 뒤에 넣는다(게임 본체 game*.js 의 craftWin 이 먼저 있어야 workshop1210.js 가 붙는다).
#       블록 밖에 따로 있던 같은 모듈 script 줄은 지운다. location.replace 로 넘기는 껍데기 index 와 index_before* 는 건너뛴다.
import re, sys, glob, os

V = 'ws1211b'   # 캐시값 — 모듈을 고치면 여기 하나만 올리고 다시 돌린다
TARGETS = {
    r'D:\ai game\web': ['workshop_clients1210.js', 'workshop1210.js', 'workshop_policy1210.js', 'wsi18n1210.js'],            # 안드로이드 2D: 3D 장면 없음(ws3d 안 넣음)
    r'D:\시간여행조선전데모\체험판': ['ws3d1210.js', 'workshop_clients1210.js', 'workshop1210.js', 'workshop_policy1210.js', 'wsi18n1210.js'],  # 체험판: 3D 작업장 있음
}
MODS = ['ws3d1210.js', 'workshop_clients1210.js', 'workshop1210.js', 'workshop_policy1210.js', 'wsi18n1210.js']
B0, B1 = '<!--ws1210 공방 모듈: _tools_ws1210/ws_index_sync.py 가 넣음, 손으로 고치지 말 것-->', '<!--/ws1210-->'
RX_BLOCK = re.compile(re.escape(B0) + r'.*?' + re.escape(B1), re.S)
RX_MOD = re.compile(r'<script\s+src="(?:' + '|'.join(re.escape(m) for m in MODS) + r')(?:\?[^"]*)?"[^>]*>\s*</script>\s*\n?')
RX_ANCHOR = re.compile(r'<script\s+src="noticeq1210\.js[^"]*"[^>]*>\s*</script>')
RX_GAME = re.compile(r'<script\s+src="(?:game(?:_[a-zA-Z-]+)?\.js|tb_[0-9a-f]+\.js)[^"]*"')

def block(mods):
    return B0 + ''.join(f'<script src="{m}?v={V}" charset="utf-8"></script>' for m in mods) + B1

def sync(d, mods, check):
    bad, done = [], []
    want = block(mods)
    for p in sorted(glob.glob(os.path.join(d, 'index*.html'))):
        n = os.path.basename(p)
        if n.startswith('index_before'): continue
        s = open(p, encoding='utf-8').read()
        if 'location.replace' in s[:600]: continue
        if not RX_ANCHOR.search(s): bad.append((n, 'noticeq1210 줄 없음')); continue
        t = RX_BLOCK.sub('', s); t = RX_MOD.sub('', t)
        a = RX_ANCHOR.search(t); g = [m.start() for m in RX_GAME.finditer(t)]
        if not g or min(g) > a.start(): bad.append((n, '게임 본체가 noticeq1210 보다 뒤')); continue
        t = t[:a.end()] + want + t[a.end():]
        if t == s: continue
        if check: bad.append((n, '블록 없음/다름')); continue
        open(p, 'w', encoding='utf-8', newline='').write(t); done.append(n)
    return bad, done

if __name__ == '__main__':
    check = '--check' in sys.argv; rc = 0
    for d, mods in TARGETS.items():
        if not os.path.isdir(d): print('없음', d); continue
        bad, done = sync(d, mods, check)
        print(d, '| 고침', len(done), done if done else '', '| 문제', bad if bad else '없음')
        if bad: rc = 1
    sys.exit(rc)
