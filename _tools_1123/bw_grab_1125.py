# Downloads 의 .tmp / .png 를 크기로 찾아 _bldwood\<이름>.png 로 복사.  인자: 이름=크기 ...
import os, sys, glob, shutil
D = r'C:\Users\Administrator\Downloads'; O = os.path.join(D, '_bldwood'); os.makedirs(O, exist_ok=True)
fs = [f for f in glob.glob(os.path.join(D, '*')) if os.path.isfile(f)]
for a in sys.argv[1:]:
    n, sz = a.split('='); sz = int(sz)
    m = [f for f in fs if os.path.getsize(f) == sz]
    if not m: print('없음', n); continue
    dst = os.path.join(O, n + '.png')
    if not os.path.exists(dst): shutil.copyfile(sorted(m, key=os.path.getmtime)[-1], dst)
    print('ok', n)
