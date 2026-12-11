import glob, re, sys
new = sys.argv[1]
n = 0
for root in [r'C:\ai game\web', r'C:\game project\조선입지전']:
    for p in glob.glob(root + r'\index*.html'):
        b = open(p, 'rb').read()
        s = b.decode('utf-8')
        t = re.sub(r'(species1124\.js\?v=)[0-9a-z]+', r'\g<1>' + new, s)
        if t != s:
            open(p, 'wb').write(t.encode('utf-8')); n += 1
print('bumped', n)
