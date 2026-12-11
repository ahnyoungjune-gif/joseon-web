import glob, re, os
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    n = 0
    for f in glob.glob(os.path.join(R, 'index*.html')):
        if 'before' in f: continue
        s = open(f, encoding='utf-8', newline='').read()
        t = re.sub(r'((?:memo1123|species1124|cards1123)\.js)\?v=[\w.]+', r'\1?v=1126cp', s)
        if t != s: open(f, 'w', encoding='utf-8', newline='').write(t); n += 1
    print(R, n)
