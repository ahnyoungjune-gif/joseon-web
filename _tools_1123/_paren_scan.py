import json, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
P = re.compile(r'[\(（][^\)）]*[\)）]')
tot = {}; ex = {}
for l in sorted(os.listdir('.')):
    if not os.path.isdir(l): continue
    d = json.load(open(f'{l}/index.json', encoding='utf-8'))
    for k, v in d.items():
        for i, e in v.items():
            caps = e['c'] if isinstance(e, dict) and 'c' in e else []
            txt = ' '.join(c[2] for c in caps) if caps else (e if isinstance(e, str) else '')
            m = P.findall(txt)
            if m:
                tot[(l, k)] = tot.get((l, k), 0) + 1
                ex.setdefault(l, []).append(f'{k}_{i}: ' + ' '.join(m[:3]))
for (l, k), n in sorted(tot.items()): print(l, k, n)
print('---'); print('\n'.join(ex.get('ko', [])[:40])); print('---en'); print('\n'.join(ex.get('en', [])[:10])); print('---ja'); print('\n'.join(ex.get('ja', [])[:10]))
