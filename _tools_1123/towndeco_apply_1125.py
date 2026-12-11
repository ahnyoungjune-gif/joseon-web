# 고을 2D 화면에 디오라마 산·강: drawTown 안(먼 산 다음, 땅 타일 전)에 townDecoBack 갈고리 + memo1123.js 끝에 그림·함수
import os, glob, shutil, re, sys
DEMO = r'C:\시간여행조선전데모\체험판'; WEB = r'C:\ai game\web'; BK = r'C:\이전판_보관\towndeco_1125'
go = '--go' in sys.argv
ANC = "const gc=[['#8fae5a'"
HOOK = "if(typeof townDecoBack==='function')townDecoBack(g,P,N,hw,hh,sc,city);/*1125*/"
DECO = open(r'C:\Users\Administrator\Downloads\_x1125\towndeco1125.js', encoding='utf-8').read()
def bak(f, sub):
    d = os.path.join(BK, sub); os.makedirs(d, exist_ok=True); dst = os.path.join(d, os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst)
for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
    files = [f for f in glob.glob(os.path.join(root, 'game_*.js')) if 'before' not in f]
    if root == WEB: files.append(os.path.join(WEB, 'assets.js'))
    for f in files:
        s = open(f, encoding='utf-8').read()
        if HOOK in s: continue
        n = s.count(ANC)
        print(sub, os.path.basename(f), '자리', n)
        if n == 1 and go: bak(f, sub); open(f, 'w', encoding='utf-8').write(s.replace(ANC, HOOK + ANC))
    m = os.path.join(root, 'memo1123.js'); s = open(m, encoding='utf-8').read()
    if 'function townDecoBack' not in s and go: bak(m, sub); open(m, 'w', encoding='utf-8').write(s.rstrip() + '\n;' + DECO)
    for f in glob.glob(os.path.join(root, 'index*.html')):
        s = open(f, encoding='utf-8').read()
        s2 = re.sub(r'(game(?:_[A-Za-z\-]+)?\.js)\?v=\w+', r'\1?v=1125d', s); s2 = re.sub(r'(memo1123\.js|assets\.js)\?v=\w+', r'\1?v=1125d', s2)
        s2 = re.sub(r'src="assets\.js"', 'src="assets.js?v=1125d"', s2)
        if s2 != s and go: bak(f, sub + '_idx'); open(f, 'w', encoding='utf-8').write(s2)
print('끝')
