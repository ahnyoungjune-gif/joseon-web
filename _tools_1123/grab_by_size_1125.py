import glob, os, shutil, sys
D = r'C:\Users\Administrator\Downloads'
# 크기(바이트) -> 저장할 이름
want = dict(a.split('=') for a in sys.argv[1:])
fs = glob.glob(os.path.join(D, '*.tmp')) + glob.glob(os.path.join(D, '*.png'))
for f in fs:
    s = str(os.path.getsize(f))
    if s in want:
        dst = os.path.join(D, want.pop(s))
        if os.path.abspath(f) != os.path.abspath(dst):
            shutil.copy(f, dst)
        print('ok', dst)
print('missing', want)
