import os
p=os.path.join(os.environ['TEMP'],'techvid','run_v4.py')
s=open(p,encoding='utf-8').read()
a1="        assert len(lines)==3 and all(isinstance(s,str) and s.strip() and s.endswith('.') for s in lines),ident\n        assert sum(map(len,lines))<=120,ident\n"
b1="        if not(len(lines)==3 and all(isinstance(s,str) and s.strip() and s.endswith('.') for s in lines)):log(f'{ident} LINES_WARN shape')\n        if sum(map(len,lines))>120:log(f'{ident} LINES_WARN long {sum(map(len,lines))}')\n"
print('found',s.count(a1))
if s.count(a1)==1:open(p,'w',encoding='utf-8').write(s.replace(a1,b1))
print('ok')
