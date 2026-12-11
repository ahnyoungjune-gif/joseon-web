import os, re
roots = [r'C:\시간여행조선전데모\체험판', r'C:\ai game\web', r'C:\game project\JoseonArenaUnity\Assets']
for r in roots:
    for dp, dn, fn in os.walk(r):
        if 'Library' in dp or '_tools' in dp or 'node_modules' in dp: continue
        for f in fn:
            p = os.path.join(dp, f)
            if re.match(r'gwana_\d+\.(mp4|webm)$', f): print('VID', p, os.path.getsize(p))
            if f.endswith(('.js', '.cs')) and os.path.getsize(p) < 8_000_000:
                s = open(p, encoding='utf-8', errors='ignore').read()
                for m in re.finditer(r'BLD_VN|bld/gwana|"gwana",\s*\d|gwana:\s*\d', s):
                    print('SRC', p, s[max(0, m.start()-60):m.end()+120].replace('\n', ' '))
                    break
