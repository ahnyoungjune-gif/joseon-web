import os, re, json
D = r'C:\시간여행조선전데모\체험판'
txt = {}
for r, ds, fs in os.walk(D):
    for f in fs:
        if f.endswith(('.js', '.html', '.json')):
            p = os.path.join(r, f); txt[os.path.relpath(p, D).replace('\\', '/')] = open(p, encoding='utf-8', errors='replace').read()
allt = '\n'.join(txt.values())
i = allt.find('pv/${k}${i}.webp'); pvctx = allt[max(0, i - 400):i + 60]
# 다른 파일에서 이름이 안 불리는 js·json (자기 자신 빼고)
orph = []
for f, s in txt.items():
    if f.endswith('.html'): continue
    base = f.split('/')[-1]; stem = base.rsplit('.', 1)[0]
    others = '\n'.join(v for k, v in txt.items() if k != f)
    if base not in others and stem not in others: orph.append([f, len(s)])
json.dump({'pvctx': pvctx, 'orph': orph}, open(r'C:\Users\Administrator\Downloads\unused_scan3.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(orph))
