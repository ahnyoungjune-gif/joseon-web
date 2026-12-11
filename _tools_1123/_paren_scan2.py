import json, re, sys
sys.stdout.reconfigure(encoding='utf-8')
P = re.compile(r'[\(（][^\)）]*[\)）]')
for l in ['ko','ja','zh-CN','zh-TW']:
    d = json.load(open(f'{l}/index.json', encoding='utf-8'))
    for i, e in d['sp'].items():
        t = ' '.join(c[2] for c in e['c'])
        if P.search(t): print(l, i, '|', t)
