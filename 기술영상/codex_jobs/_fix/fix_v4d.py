import os
p=os.path.join(os.environ['TEMP'],'techvid','run_v4.py')
s=open(p,encoding='utf-8').read()
a="TECHS=json.loads((ROOT/'manifest4.json').read_text(encoding='utf-8-sig'))\n"
b="TECHS=json.loads((ROOT/'manifest4.json').read_text(encoding='utf-8-sig'))\nTECHS=[t for t in TECHS if t['id'] in RECIPES]  # 레시피가 있는 것만 (새로 늘어난 기술은 코덱스가 레시피를 써야 한다)\n"
print('found',s.count(a))
if s.count(a)==1:open(p,'w',encoding='utf-8').write(s.replace(a,b))
print('ok')
