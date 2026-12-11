# assets.js drawTown: 걷는 사람의 화면 자리(sx,sy)를 남김 → rumor1126.js 가 사람 누르기에 씀. 웹 두 곳, 옛것 보관.
import os, shutil
A = "for(const o of objs){const[x,y]=P(o.gx,o.gy);"
B = A + "if(o.w){o.w.sx=x;o.w.sy=y;}"
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    f = os.path.join(R, 'assets.js'); s = open(f, encoding='utf-8').read()
    if B in s: print('already', R); continue
    if A not in s: print('NO ANCHOR', R); continue
    bk = os.path.join(r'C:\이전판_보관\웹코드\1126rumor', os.path.basename(R)); os.makedirs(bk, exist_ok=True); shutil.copy2(f, os.path.join(bk, 'assets.js'))
    open(f, 'w', encoding='utf-8', newline='').write(s.replace(A, B, 1)); print('patched', R)
