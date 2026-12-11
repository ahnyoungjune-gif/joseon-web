import glob, re, sys, os
sys.stdout.reconfigure(encoding='utf-8')
root = r"C:\game project\JoseonArenaUnity\Assets"
f = glob.glob(root + r"\**\JLoc.cs", recursive=True)[0]
T = open(f, encoding='utf-8-sig').read().split('\n')
for i in range(55, 110):
    print(i + 1, T[i][:220])
n = 0
for g in glob.glob(root + r"\**\ENG*.cs", recursive=True):
    for i, x in enumerate(open(g, encoding='utf-8-sig').read().split('\n')):
        if re.search(r'public (static )?(int|double) (year|curYear|Year)\b|static int yearOf|public static int year\(', x):
            print(os.path.basename(g), i + 1, x.strip()[:200]); n += 1
