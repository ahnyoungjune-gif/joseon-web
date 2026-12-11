import glob, re, sys, os
sys.stdout.reconfigure(encoding='utf-8')
root = r"C:\game project\JoseonArenaUnity\Assets"
s = glob.glob(root + r"\**\ENG_Shop.cs", recursive=True)[0]
S = open(s, encoding='utf-8-sig').read().split('\n')
for i in range(232, 246):
    print(i + 1, S[i][:300])
print('---- JLoc')
for f in glob.glob(root + r"\**\*.cs", recursive=True):
    if os.path.basename(f) in ('JLoc.cs',):
        T = open(f, encoding='utf-8-sig').read().split('\n')
        for i, x in enumerate(T):
            if re.search(r'public static string (F|T|Tr)\b|\(\\d|Regex', x):
                print(os.path.basename(f), i + 1, x.strip()[:200])
# how is p.age / year exposed
e = glob.glob(root + r"\**\ENG_Memo1123.cs", recursive=True)[0]
E = open(e, encoding='utf-8-sig').read().split('\n')
for i, x in enumerate(E):
    if re.search(r'year|Year', x):
        print('memo', i + 1, x.strip()[:200]); 
