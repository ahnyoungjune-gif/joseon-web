# 프로젝트 스크립트에 쓰인 Fish 목소리 id를 모아 이름(제목)을 확인한다. 키는 환경변수 FISH_KEY만 씀.
import os, re, json, glob, urllib.request
roots = [r'C:\game project', r'C:\ai game\web\_tools_1123']
ids = {}
for root in roots:
    for p in glob.glob(root + r'\**\*.py', recursive=True):
        if 'node_modules' in p or 'site-packages' in p or 'python_embeded' in p: continue
        try: s = open(p, encoding='utf-8', errors='ignore').read()
        except Exception: continue
        if 'fish' not in s.lower(): continue
        for m in re.finditer(r'["\']([0-9a-f]{32})["\']', s):
            ids.setdefault(m.group(1), set()).add(p)
key = os.environ.get('FISH_KEY', '')
out = []
for i, files in ids.items():
    title = '?'
    if key:
        try:
            r = urllib.request.Request('https://api.fish.audio/model/' + i, headers={'Authorization': 'Bearer ' + key})
            d = json.load(urllib.request.urlopen(r, timeout=20))
            title = d.get('title', '?')
        except Exception as e:
            title = 'ERR ' + str(e)[:40]
    out.append((title, i, sorted(files), len(files)))
with open(r'C:\ai game\web\_tools_1123\fish_ids_1126.txt', 'w', encoding='utf-8') as f:
    for t, i, fl, n in sorted(out):
        f.write(f'{t} | {i} | {n}\n')
        for x in fl: f.write('    ' + x + '\n')
print('done', len(out))
