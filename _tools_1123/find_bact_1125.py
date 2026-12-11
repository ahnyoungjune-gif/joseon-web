import glob, os, re
for root in [r'C:\ai game\web', r'C:\ai game\unity\JoseonArenaUnity\Assets']:
    pats = ['*.js'] if 'web' in root else ['**/*.cs']
    for pat in pats:
        for f in glob.glob(os.path.join(root, pat), recursive=True):
            if '.bak' in f: continue
            try: s = open(f, encoding='utf-8', errors='replace').read()
            except Exception: continue
            k = ['function bActions' in s, "shopWin('smith')" in s, s.count('풀무질'), s.count('병사 무장'), s.count('공방의 「병사 무장」') + s.count('공방에서 무장시킨다')]
            if any(k): print(os.path.relpath(f, root), k)
h = open(r'C:\ai game\web\index.html', encoding='utf-8', errors='replace').read()
print(re.findall(r'src="([^"]+\.js)', h)[:80])
