# 빈민가 새 그림: 웹·체험판 memo1123.js 끝에 그림 데이터, 유니티 Resources/town/slum.png + BDef spr
import os, shutil, glob, re
X = r'C:\Users\Administrator\Downloads\_x1125'
JS = open(os.path.join(X, 'slum1125.js'), encoding='utf-8').read(); MK = '/* 1125 빈민가 그림'
for f in [r'C:\시간여행조선전데모\체험판\memo1123.js', r'C:\ai game\web\memo1123.js']:
    s = open(f, encoding='utf-8').read()
    if MK in s: s = s[:s.find(MK)]
    open(f, 'w', encoding='utf-8').write(s.rstrip() + '\n;' + JS); print('ok', f)
for d in [r'C:\시간여행조선전데모\체험판', r'C:\ai game\web']:
    for h in glob.glob(os.path.join(d, 'index*.html')):
        t = open(h, encoding='utf-8').read(); t2 = re.sub(r'(memo1123\.js)\?v=\w+', r'\1?v=1125g', t)
        if t2 != t: open(h, 'w', encoding='utf-8').write(t2)
U = r'C:\game project\JoseonArenaUnity\Assets\MallangPort'
shutil.copyfile(os.path.join(X, 'slum.png'), os.path.join(U, 'Resources', 'town', 'slum.png'))
f = os.path.join(U, 'Scripts', 'Town.cs'); s = open(f, encoding='utf-8-sig').read()
a = '["slum"] = new BDef { n = "빈민가", spr = "cho3"'
assert s.count(a) == 1; open(f, 'w', encoding='utf-8-sig').write(s.replace(a, '["slum"] = new BDef { n = "빈민가", spr = "slum"')); print('unity ok')
