import os
p=os.path.join(os.environ['TEMP'],'techvid','run_v4.py')
s=open(p,encoding='utf-8').read()
a="        for line in lines:v32.wrap(line,v32.font(60))"
b="        for line in lines:\n            try:v32.wrap(line,v32.font(60))\n            except Exception as e:log(f'{ident} CAPTION_WARN {e}')"
print('found',s.count(a))
if s.count(a)==1:open(p,'w',encoding='utf-8').write(s.replace(a,b))
print('ok')
