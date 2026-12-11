import glob, sys, os, re, json, shutil
sys.stdout.reconfigure(encoding='utf-8')
root = r"C:\game project\JoseonArenaUnity\Assets"
cs = glob.glob(root + r"\**\ENG_Forest1123.cs", recursive=True)[0]
t = open(cs, encoding='utf-8').read()
reps = [
 ('public const string NEWS_PLANT = "나무를 심었다. 숲 {0}% → {1}%";', 'public const string NEWS_PLANT = "나무를 심었다. {0}의 숲 {1}% → {2}%";'),
 ('public const string NEWS_LUSH = "숲이 울창해 짐승이 많다. {0} 하나를 더 얻었다";', 'public const string NEWS_LUSH = "울창한 숲에서 {0}을(를) 하나 더 얻었다";'),
 ('public const string NEWS_MUL = "숲 {0}% — 수확 ×{1}";', 'public const string NEWS_MUL = "숲이 울창해 수확이 늘었다 (+{0}냥)";\n        public const string NEWS_HERB = "숲이 울창해 약재를 {0}단 더 캤다";'),
 ('news?.Add(JLoc.F(NEWS_PLANT, Math.Round(f0), Math.Round(c.m23forest)));', 'news?.Add(JLoc.F(NEWS_PLANT, JLoc.T(c.name ?? ""), Math.Round(f0), Math.Round(c.m23forest)));'),
 ('if (extra > 0) news?.Add(JLoc.F(NEWS_MUL, Math.Round(Of(c)), m.ToString("0.00")));', 'if (extra > 0) news?.Add(JLoc.F(NEWS_MUL, extra));'),
]
for a, b in reps:
    assert t.count(a) == 1, a; t = t.replace(a, b)
open(cs, 'w', encoding='utf-8').write(t)

js = open(r'C:\ai game\web\_tools_1123\forest1123.js', encoding='utf-8').read()
blk = js[js.index('const D = {'):]
blk = blk[:blk.index('\n};') + 3]
D = {}
for m in re.finditer(r"^\s*'?([\w-]+)'?:\s*(\[.*\]),?\s*$", blk, re.M):
    D[m.group(1)] = json.loads(m.group(2).replace("'", '"')) if "'" in m.group(2) and '"' not in m.group(2) else None
# safer: evaluate with node-like parse: convert JS single-quoted array
for m in re.finditer(r"^\s*'?([\w-]+)'?:\s*\[(.*)\],?\s*$", blk, re.M):
    items = re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(2))
    D[m.group(1)] = items
print(sorted(D), {k: len(v) for k, v in D.items()})
ko = D['ko']
idx = [0, 1, 2, 3, 5]
d = os.path.join(root, r"MallangPort\Resources\jmain_i18n")
files = [f for f in os.listdir(d) if f.endswith('.txt')]
print(files)
bak = r"C:\ai game\web\_bak_1123b\unity\forest1123\i18n"; os.makedirs(bak, exist_ok=True)
for f in files:
    lang = f[:-4]
    code = {'zh': 'zh-CN', 'zh_CN': 'zh-CN', 'zh-cn': 'zh-CN', 'zh_TW': 'zh-TW', 'zh-tw': 'zh-TW'}.get(lang, lang)
    if code not in D: print('skip', f); continue
    p = os.path.join(d, f)
    t = open(p, encoding='utf-8').read()
    have = set(l.split('\t', 1)[0] for l in t.split('\n'))
    add = [ko[i] + '\t' + D[code][i] for i in idx if ko[i] not in have]
    if add:
        shutil.copy2(p, os.path.join(bak, f))
        if not t.endswith('\n'): t += '\n'
        open(p, 'w', encoding='utf-8').write(t + '\n'.join(add) + '\n')
    print(f, code, len(add))
