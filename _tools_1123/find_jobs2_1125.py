import re, sys, os
out = open(r'C:\ai game\web\_tools_1123\find_jobs2.txt', 'w', encoding='utf-8')
for fn in [r'C:\ai game\web\navy.js', r'C:\ai game\web\i18n1123.js']:
    t = open(fn, encoding='utf-8', errors='ignore').read()
    for kw in ['알바생', '무능력자', '해녀', '노름판', '초상']:
        ms = list(re.finditer(kw, t))
        out.write(f'== {os.path.basename(fn)} {kw} {len(ms)}\n')
        for m in ms[:2]:
            s = max(0, m.start() - 250)
            out.write(t[s:m.start() + 350].replace('\n', ' ') + '\n')
out.close()
