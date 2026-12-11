import io, re, glob, os
os.chdir(r'C:\ai game\web')
s = ''
for f in ['data.js', 'game.js', 'estate.js'] + glob.glob('tech*.js') + glob.glob('*112[3-6]*.js'):
    try: s += io.open(f, encoding='utf-8', errors='ignore').read() + '\n'
    except Exception: pass
seen = set()
for kw in ['건축', '건설', '벽돌', '시멘트', '콘크리트', '거중기', '철근', '크레인', '측량', '토목', '내진', '목수']:
    for m in re.finditer(kw, s):
        a = s.rfind('{', 0, m.start()); seg = s[a:a + 260]
        mm = re.search(r"(?:id\s*:\s*|^\{?\s*)['\"]?([a-z][a-z0-9_]{2,})['\"]?\s*[:,]", seg)
        key = (kw, seg[:60])
        if key in seen: continue
        seen.add(key); print(kw, '|', seg.replace('\n', ' ')[:200]); 
        if len(seen) > 40: raise SystemExit
