import re, sys, glob
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    print(f, len(s), s[:120].replace('\n', ' '))
    ks = re.findall(r'["\']?([A-Za-z0-9_]+)["\']?\s*:\s*["\']data:', s)
    print(len(ks), ks[:200])
