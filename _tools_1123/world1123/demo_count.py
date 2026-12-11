# -*- coding: utf-8 -*-
import os, sys, collections
sys.stdout.reconfigure(encoding='utf-8')
R = r'C:\시간여행조선전데모\체험판'; n = 0; by = collections.Counter()
for root, ds, fs in os.walk(R):
    for f in fs:
        a = os.path.relpath(os.path.join(root, f), R).replace(os.sep, '/')
        if '.bak' in a or a.startswith('_'): continue
        n += 1; by['/'.join(a.split('/')[:2]) if a.count('/') >= 2 else a.split('/')[0] if '/' in a else '(root)'] += 1
print('zip files', n)
for k, v in by.most_common(25): print(v, k)
