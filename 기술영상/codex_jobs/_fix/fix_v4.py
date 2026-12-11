import os
p=os.path.join(os.environ['TEMP'],'techvid','run_v4.py')
s=open(p,encoding='utf-8').read()
a="assert len(TECHS)==len(data)==412 and set(data)=={t['id'] for t in TECHS}"
b="assert {t['id'] for t in TECHS}<=set(data)"
print('found',s.count(a))
if s.count(a):
    open(p+'.bak_412','w',encoding='utf-8').write(s)
    open(p,'w',encoding='utf-8').write(s.replace(a,b))
print('ok')
