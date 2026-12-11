# memo1123.js 끝의 디오라마 산·강 덩어리를 새 판으로 갈아 끼움 (체험판·웹)
import re, sys
NEW = open(r'C:\Users\Administrator\Downloads\_x1125\towndeco1125.js', encoding='utf-8').read()
MK = '/* 1125 고을 뒤 디오라마 산·강'
for f in [r'C:\시간여행조선전데모\체험판\memo1123.js', r'C:\ai game\web\memo1123.js']:
    s = open(f, encoding='utf-8').read(); i = s.find(MK); assert i > 0
    s = s[:i] + NEW; open(f, 'w', encoding='utf-8').write(s); print('ok', f)
for f in [r'C:\시간여행조선전데모\체험판', r'C:\ai game\web']:
    import glob, os
    for h in glob.glob(os.path.join(f, 'index*.html')):
        t = open(h, encoding='utf-8').read(); t2 = re.sub(r'(memo1123\.js)\?v=\w+', r'\1?v=1125f', t)
        if t2 != t: open(h, 'w', encoding='utf-8').write(t2)
