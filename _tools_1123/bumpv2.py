# python bumpv2.py <파일이름.js> <새번호>  — 웹 두 곳 index*.html 의 ?v= 올리기
import glob, re, sys
fn, new = sys.argv[1], sys.argv[2]
n = 0
for root in [r'C:\ai game\web', r'C:\game project\조선입지전']:
    for p in glob.glob(root + r'\index*.html'):
        s = open(p, 'rb').read().decode('utf-8')
        t = re.sub(re.escape(fn) + r'\?v=[0-9a-zA-Z]+', fn + '?v=' + new, s)
        if t != s: open(p, 'wb').write(t.encode('utf-8')); n += 1
print('bumped', n)
