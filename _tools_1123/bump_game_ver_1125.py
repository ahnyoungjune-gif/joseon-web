# game_*.js?v=... 를 1125s 로 올려 브라우저 캐시를 넘긴다
import glob, os, re, shutil
for d in [r'C:\시간여행조선전데모\체험판', r'C:\ai game\web']:
    for f in glob.glob(os.path.join(d, 'index*.html')):
        s = open(f, encoding='utf-8').read()
        s2, n = re.subn(r'(game(?:_[A-Za-z\-]+)?\.js)\?v=[\w]+', r'\1?v=1125s', s)
        s2, m = re.subn(r'(army\.js)\?v=[\w]+', r'\1?v=1125s', s2)
        if n or m:
            if not os.path.exists(f + '.bak_1125_smith'): shutil.copy2(f, f + '.bak_1125_smith')
            open(f, 'w', encoding='utf-8').write(s2); print(f, n, m)
