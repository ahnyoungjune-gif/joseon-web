import glob, re, sys, os
sys.stdout.reconfigure(encoding='utf-8')
root = r"C:\game project\JoseonArenaUnity\Assets"
f = glob.glob(root + r"\**\ENG_Town.cs", recursive=True)[0]
for i, x in enumerate(open(f, encoding='utf-8-sig').read().split('\n')):
    if re.search(r'DAY_STA\s*=|bool useDay\(|void spend\(|bool hasProf\(|static class TOWN', x):
        print(i + 1, x.strip()[:200])
