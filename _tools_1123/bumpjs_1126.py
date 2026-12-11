# python bumpjs_1126.py 파일이름.js 버전 — 웹 두 곳·체험판 index*.html 의 캐시 버전 바꾸기
import glob, re, sys
name, ver = sys.argv[1], sys.argv[2]
for d in [r'C:\시간여행조선전데모\체험판', r'C:\ai game\web', r'C:\game project\조선입지전']:
    n = 0
    for h in glob.glob(d + r'\index*.html'):
        if '.bak' in h or 'before' in h: continue
        t = open(h, encoding='utf-8').read()
        t2 = re.sub(re.escape(name) + r'(\?v=[^"\']*)?', name + '?v=' + ver, t)
        if t2 != t: open(h, 'w', encoding='utf-8', newline='').write(t2); n += 1
    print(d, n)
