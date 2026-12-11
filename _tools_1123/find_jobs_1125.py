import os, sys
sys.stdout.reconfigure(encoding='utf-8')
hits = []
for root in [r'C:\ai game\web', r'C:\game project\조선입지전']:
    for dp, dn, fn in os.walk(root):
        dn[:] = [d for d in dn if d not in ('node_modules', '_port', 'Library', 'snd', 'img', 'Builds', 'Temp') and not d.startswith('이전판')]
        for f in fn:
            if f.endswith(('.js', '.json', '.cs', '.html')):
                p = os.path.join(dp, f)
                try:
                    if os.path.getsize(p) > 5e6: continue
                    t = open(p, encoding='utf-8', errors='ignore').read()
                except Exception:
                    continue
                if '보부상' in t and '해녀' in t and ('나무꾼' in t or '지게꾼' in t):
                    hits.append(p)
print('\n'.join(hits[:40]))
print('count', len(hits))
