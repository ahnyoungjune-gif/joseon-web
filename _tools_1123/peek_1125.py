import os, json
base = r'C:\game project\조선입지전\_port\cozy'
out = open(r'C:\Users\Administrator\Downloads\peek.txt', 'w', encoding='utf-8')
vp = json.load(open(os.path.join(base, 'bld', 'var_prompts.json'), encoding='utf-8'))
for k, v in vp.items():
    if k.startswith('gwana'):
        out.write(k + '\t' + json.dumps(v, ensure_ascii=False) + '\n')
for sub in ['felt', 'src', 'var']:
    p = os.path.join(base, 'bld', sub)
    for dp, dn, fn in os.walk(p):
        for f in fn:
            if 'gwana' in f:
                out.write(os.path.relpath(os.path.join(dp, f), base) + '\n')
cz = open(os.path.join(base, 'cz_gen.py'), encoding='utf-8', errors='ignore').read()
i = cz.find('def ')
out.write('######## cz_gen.py head\n' + cz[:4500] + '\n')
r5 = open(os.path.join(base, 'nar6', 'lm1124', 'redo_all5.py'), encoding='utf-8', errors='ignore').read()
j = r5.find('for i, k in enumerate(ids)')
out.write('######## redo_all5 tail\n' + r5[j:j + 2500] + '\n')
out.close()
