import re, glob, os
os.chdir(r'C:\ai game\web')
pat = re.compile(r"(news\.push|toast|banner|ticker|say)\([^;]{0,160}?(공격|침공|쳐들어|함락|쳐부|점령)")
for f in sorted(glob.glob('*.js')):
    if re.match(r'game_|.*before|.*_old', f): continue
    s = open(f, encoding='utf-8', errors='replace').read()
    for m in pat.finditer(s):
        print(f, s.count('\n', 0, m.start()) + 1, s[m.start():m.start() + 170].replace('\n', ' '))
