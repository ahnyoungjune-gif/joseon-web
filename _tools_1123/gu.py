import sys, os, re
root, pat = sys.argv[1], re.compile(sys.argv[2])
mx = int(sys.argv[3]) if len(sys.argv) > 3 else 60
n = 0
for dp, dn, fn in os.walk(root):
    for f in fn:
        if not f.endswith(('.cs', '.json', '.txt')): continue
        p = os.path.join(dp, f)
        try: lines = open(p, encoding='utf8', errors='replace').read().split('\n')
        except Exception: continue
        for i, l in enumerate(lines):
            if pat.search(l):
                print('%s:%d: %s' % (p[len(root):], i + 1, l.strip()[:170])); n += 1
                if n >= mx: sys.exit()
