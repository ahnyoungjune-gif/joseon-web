import re, sys, os
os.chdir(r'C:\ai game\web')
s = open('index.html', encoding='utf-8').read()
print(re.findall(r'src="([^"]+?\.js)', s))
pat = sys.argv[1] if len(sys.argv) > 1 else None
if pat:
    for fn in sys.argv[2:] or ['game.js']:
        t = open(fn, encoding='utf-8', errors='replace').read()
        for m in list(re.finditer(pat, t))[:25]:
            print(fn, m.start(), t[max(0, m.start() - 100):m.start() + 160].replace('\n', ' | '))
