# 체험판은 파일 수 1000 한도라 새 js 파일을 늘리지 않고 evnote1126.js 끝에 덧붙인다 (bldact1126 · airms1126). 다시 돌리면 그 부분만 바꿔 끼운다.
import os, re, shutil
D = r'C:\시간여행조선전데모\체험판\evnote1126.js'; BK = r'C:\이전판_보관\웹코드\1126airms'; os.makedirs(BK, exist_ok=True)
shutil.copy2(D, os.path.join(BK, 'evnote1126.js'))
t = open(D, encoding='utf-8').read()
for name in ('bldact1126', 'airms1126'):
    src = open(rf'C:\ai game\web\{name}.js', encoding='utf-8').read()
    a, b = f'/*<<{name}>>*/', f'/*<</{name}>>*/'
    block = f'\n{a}\n{src}\n{b}\n'
    if a in t: t = t[:t.index(a) - 1] + block.lstrip('\n') .join(['', '']) if False else re.sub(re.escape(a) + r'[\s\S]*?' + re.escape(b), lambda m: block.strip('\n'), t)
    else: t += block
open(D, 'w', encoding='utf-8', newline='').write(t); print('ok', len(t))
