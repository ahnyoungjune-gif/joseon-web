# 작품 나누기 0단계(share1211) script 블록을 안드로이드판 모든 언어 index*.html 에 똑같이 넣는다. 여러 번 돌려도 결과가 같다.
#   python sh_index_sync.py          → 맞춤
#   python sh_index_sync.py --check  → 바꾸지 않고, 다른 파일만 보고(있으면 종료코드 1)
# 규칙: 지형 변화 공사 블록 끝 <!--/tr1211--> 바로 뒤. savever1207.js 캐시값 끝에 _sh 를 붙인다(저장 구조 7).
#       location.replace 로 넘기는 껍데기 index 와 index_before* 는 건너뛴다. 체험판 폴더에는 넣지 않는다(체험판 제외).
import re, sys, glob, os

D = r'D:\ai game\web'
V = 'sh1211s1'   # 1단계(서버 연결)
MODS = ['wordfilter1211.js', 'share1211_txt.js', 'share1211.js']
B0, B1 = '<!--sh1211 작품 나누기(시험 메뉴 전용): _tools_share1211/sh_index_sync.py 가 넣음, 손으로 고치지 말 것-->', '<!--/sh1211-->'
RX_BLOCK = re.compile(re.escape(B0) + r'.*?' + re.escape(B1), re.S)
RX_MOD = re.compile(r'<script\s+src="(?:' + '|'.join(re.escape(m) for m in MODS) + r')(?:\?[^"]*)?"[^>]*>\s*</script>\s*\n?')
ANCHOR = '<!--/tr1211-->'
RX_SV = re.compile(r'(savever1207\.js\?v=)([^"]+)')

def block():
    return B0 + ''.join(f'<script src="{m}?v={V}" charset="utf-8"></script>' for m in MODS) + B1

def fix(s):
    t = RX_BLOCK.sub('', s); t = RX_MOD.sub('', t)
    i = t.find(ANCHOR)
    if i < 0: return None, '<!--/tr1211--> 없음'
    i += len(ANCHOR); t = t[:i] + block() + t[i:]
    m = RX_SV.search(t)
    if not m: return None, 'savever1207 줄 없음'
    if 'sh' not in m.group(2).split('_'): t = t[:m.start(2)] + m.group(2) + '_sh' + t[m.end(2):]
    return t, None

if __name__ == '__main__':
    check = '--check' in sys.argv; bad, done = [], []
    for p in sorted(glob.glob(os.path.join(D, 'index*.html'))):
        n = os.path.basename(p)
        if n.startswith('index_before'): continue
        s = open(p, encoding='utf-8').read()
        if 'location.replace' in s[:600]: continue
        t, err = fix(s)
        if err: bad.append((n, err)); continue
        if t == s: continue
        if check: bad.append((n, '블록 없음/다름')); continue
        open(p, 'w', encoding='utf-8', newline='').write(t); done.append(n)
    print(D, '| 고침', len(done), '| 문제', bad if bad else '없음')
    sys.exit(1 if bad else 0)
