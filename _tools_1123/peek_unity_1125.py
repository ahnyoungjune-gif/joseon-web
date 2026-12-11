import os, re, sys
R = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Scripts'
pats = sys.argv[1:]
for dp, dn, fn in os.walk(R):
    for f in fn:
        if not f.endswith('.cs'): continue
        p = os.path.join(dp, f); L = open(p, encoding='utf-8-sig', errors='ignore').read().split('\n')
        for i, l in enumerate(L):
            if any(re.search(x, l) for x in pats):
                print(f'{f}:{i+1}: {l.strip()[:240]}')
