import os, json, glob, collections
W = r'C:\ai game\web'
n = os.listdir(os.path.join(W, 'snd', 'nar6', 'ko'))
c = collections.Counter(f.split('_')[0] for f in n); print(c.most_common(20))
print([f for f in n if f.startswith('lm_')][:5], [f for f in n if f.startswith('sp_')][:5])
ix = json.load(open(os.path.join(W, 'snd', 'nar6', 'ko', 'index.json'), encoding='utf-8'))
print(type(ix).__name__, str(ix)[:400])
j = json.load(open(os.path.join(W, 'snd', 'evdub', 'ko.json'), encoding='utf-8'))
print(list(j.keys())[:5], str(j)[:600])
print(sorted(os.listdir(os.path.join(W, 'video', 'ev'))), sorted(os.listdir(os.path.join(W, 'video', 'disaster'))))
print(sorted(os.listdir(os.path.join(W, 'snd')))[:80])
print(os.listdir(os.path.join(W, 'snd', 'sp_call'))[:5])
