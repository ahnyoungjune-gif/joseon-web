import os, time, struct
DL = r'C:\Users\Administrator\Downloads'
out = open(os.path.join(DL, 'ls_dl.txt'), 'w', encoding='utf-8')
def dims(p):
    try:
        with open(p, 'rb') as f:
            h = f.read(24)
        if h[:8] == b'\x89PNG\r\n\x1a\n':
            return struct.unpack('>II', h[16:24])
    except Exception:
        pass
    return None
cut = time.time() - 3 * 3600
for d in [DL, os.path.join(DL, 'v27')]:
    out.write('== ' + d + '\n')
    for f in sorted(os.listdir(d), key=lambda f: os.path.getmtime(os.path.join(d, f))):
        p = os.path.join(d, f)
        if os.path.isfile(p) and os.path.getmtime(p) > cut:
            out.write('%s\t%d\t%s\t%s\n' % (time.strftime('%H:%M:%S', time.localtime(os.path.getmtime(p))), os.path.getsize(p), dims(p), f))
out.close()
