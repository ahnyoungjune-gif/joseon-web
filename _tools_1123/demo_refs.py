# 11/26 체험판 줄이기: 작은 파일 무리(img/pv, img/sk, snd/cmd, 전투실험실/snd/fs·mv, 전투실험실/vo)가 코드에서 어떻게 불리는지
import os, re, glob
R = r'C:\시간여행조선전데모\체험판'
PATS = ['img/pv/', 'img/sk/', 'snd/cmd/', 'snd/fs/', 'snd/mv/', '/vo/', 'vo/']
files = glob.glob(os.path.join(R, '*.js')) + glob.glob(os.path.join(R, '*.html')) + glob.glob(os.path.join(R, '전투실험실', '*.js')) + glob.glob(os.path.join(R, '전투실험실', '*.html')) + glob.glob(os.path.join(R, '전투실험실', '**', '*.js'), recursive=True)
seen = set()
for f in files:
    if os.path.basename(f).startswith('game_') and not os.path.basename(f).startswith('game_ko'): continue
    if os.path.basename(f).startswith('index_') and not os.path.basename(f).startswith('index_ko'): continue
    s = open(f, encoding='utf-8', errors='ignore').read()
    for p in PATS:
        for m in re.finditer(r'.{0,90}' + re.escape(p) + r'.{0,70}', s):
            key = (os.path.basename(f), p)
            if key in seen: continue
            seen.add(key); print(os.path.relpath(f, R), '|', p, '|', m.group(0).replace('\n', ' '))
print([os.path.relpath(f, R) for f in files if f.endswith('.html')])
