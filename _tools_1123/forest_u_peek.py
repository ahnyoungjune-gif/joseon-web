import glob, re, sys
sys.stdout.reconfigure(encoding='utf-8')
root = r"C:\game project\JoseonArenaUnity\Assets"
f = glob.glob(root + r"\**\ENG_Town.cs", recursive=True)[0]
print(f)
L = open(f, encoding='utf-8-sig').read().split('\n')
for i in range(69, 86):
    print(i + 1, L[i][:260])
print('----')
for i, x in enumerate(L):
    if re.search(r'case "wood"|case "herb"|case "hunt"|static .* run\(|WORK\b.*FirstOrDefault|"herb"\)', x):
        print(i + 1, x.strip()[:240])
s = glob.glob(root + r"\**\ENG_Shop.cs", recursive=True)[0]
S = open(s, encoding='utf-8-sig').read().split('\n')
print('---- shop', s)
for i in range(20, 32):
    print(i + 1, S[i][:200])
for i, x in enumerate(S):
    if re.search(r'static .* hunt\(|static .* herb\(', x):
        print(i + 1, x.strip()[:240])
