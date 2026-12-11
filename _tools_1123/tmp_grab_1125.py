"""내장 브라우저 다운로드 .tmp 를 저장 창 누르기 전에 바로 복사해 둔다.
names.txt 에 적힌 이름을 차례대로 붙인다 (새 tmp 가 생긴 순서).
실행: python tmp_grab_1125.py <names.txt> <출력폴더> [시간(초), 기본 3600]
"""
import os, sys, time, shutil
DL = r'C:\Users\Administrator\Downloads'
names = [l.strip() for l in open(sys.argv[1], encoding='utf-8') if l.strip()]
out = sys.argv[2]
limit = float(sys.argv[3]) if len(sys.argv) > 3 else 3600
os.makedirs(out, exist_ok=True)
seen = set(f for f in os.listdir(DL) if f.endswith('.tmp'))
i = 0
t_end = time.time() + limit
pend = {}
while i < len(names) and time.time() < t_end:
    for f in os.listdir(DL):
        if f.endswith('.tmp') and f not in seen and f not in pend:
            pend[f] = (time.time(), -1)
    for f in sorted(pend, key=lambda k: pend[k][0]):
        p = os.path.join(DL, f)
        try:
            sz = os.path.getsize(p)
        except OSError:
            pend.pop(f); seen.add(f); continue
        t0, last = pend[f]
        if sz > 0 and sz == last:
            if f == min(pend, key=lambda k: pend[k][0]):
                dst = os.path.join(out, names[i])
                shutil.copyfile(p, dst)
                print(names[i], sz, flush=True)
                i += 1
                seen.add(f); pend.pop(f)
                break
        else:
            pend[f] = (t0, sz)
    time.sleep(1)
print('done', i, flush=True)
