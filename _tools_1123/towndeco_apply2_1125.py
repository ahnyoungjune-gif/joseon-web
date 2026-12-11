# 실제로 쓰이는 drawTown(땅 그림판)의 땅 그리기 바로 앞에 갈고리. 지반 위 꼭짓점 = P(-M,-M)
import os, glob, shutil, re
DEMO = r'C:\시간여행조선전데모\체험판'; WEB = r'C:\ai game\web'; BK = r'C:\이전판_보관\towndeco_1125b'
ANC = "if(ok('gr_'+gk)){"
HOOK = "if(typeof townDecoBack==='function')townDecoBack(g,(a,b)=>P(a-M,b-M),NN,hw,hh,1,city);/*1125b*/"
def bak(f, sub):
    d = os.path.join(BK, sub); os.makedirs(d, exist_ok=True); dst = os.path.join(d, os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst)
for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
    files = [f for f in glob.glob(os.path.join(root, '*.js')) if 'before' not in f]
    for f in files:
        s = open(f, encoding='utf-8', errors='ignore').read()
        if ANC not in s or HOOK in s: continue
        n = s.count(ANC); print(sub, os.path.basename(f), n)
        if n == 1:
            bak(f, sub); s = open(f, encoding='utf-8').read(); open(f, 'w', encoding='utf-8').write(s.replace(ANC, HOOK + ANC))
    for f in glob.glob(os.path.join(root, 'index*.html')):
        s = open(f, encoding='utf-8').read()
        s2 = re.sub(r'(game(?:_[A-Za-z\-]+)?\.js)\?v=\w+', r'\1?v=1125e', s)
        if s2 != s: bak(f, sub + '_idx'); open(f, 'w', encoding='utf-8').write(s2)
print('끝')
