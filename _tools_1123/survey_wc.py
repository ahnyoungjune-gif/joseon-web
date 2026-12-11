# -*- coding: utf-8 -*-
import json, os, re, glob, sys, collections
sys.stdout.reconfigure(encoding='utf-8')
H = r'C:\ai game\web\_tools_1123\harvest'
d = json.load(open(os.path.join(H, 'wcities_full.json'), encoding='utf-8'))
print('keys', d['keys']); W = d['W']
print('rg', collections.Counter(w['rg'] for w in W))
own = collections.Counter(o[1] for w in W for o in w['o']); print('owners', own)
print('o samples', [(w['id'], w['o']) for w in W[:12]])
print('y', [(w['id'], w.get('y')) for w in W if w.get('y')][:20])
for f in glob.glob(r'C:\ai game\web\*.js'):
    s = open(f, encoding='utf-8', errors='ignore').read()
    if re.search(r'(const|let|var)\s+WCITIES\s*=', s): print('WCITIES in', f, len(s))
    if re.search(r'(const|let|var)\s+(WNAT|WNATION|WOWN)\w*\s*=', s): print('nation table in', f)
print(sorted(os.listdir(H)))
