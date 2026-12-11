import os, re
root = r'C:\시간여행조선전데모\체험판'
out = open(r'C:\Users\Administrator\Downloads\ls_video.txt', 'w', encoding='utf-8')
for dp, dn, fn in os.walk(os.path.join(root, 'video')):
    for f in sorted(fn):
        p = os.path.join(dp, f)
        out.write('%s\t%d\n' % (os.path.relpath(p, root), os.path.getsize(p)))
for name in ['game_ko.js', 'ui1122.js', 'memo1123.js', 'cityinfo8.js']:
    t = open(os.path.join(root, name), encoding='utf-8', errors='ignore').read()
    for m in re.finditer(r'video/[^\'"\s)]+', t):
        out.write(name + ' ' + t[max(0, m.start() - 120):m.end() + 60].replace('\n', ' ') + '\n')
out.close()
