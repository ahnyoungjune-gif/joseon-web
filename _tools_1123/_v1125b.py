import glob, re, os
n = 0
for root in [r'C:\ai game\web', r'C:\game project\조선입지전']:
    for h in glob.glob(os.path.join(root, 'index*.html')):
        s = open(h, encoding='utf-8').read()
        t = re.sub(r'(<script src="(?:lm1124|species1124|explore1124)\.js)(\?v=[^"]*)?"', r'\1?v=1125"', s)
        if t != s: open(h, 'w', encoding='utf-8', newline='').write(t); n += 1
print('html', n)

