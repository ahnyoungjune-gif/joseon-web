# -*- coding: utf-8 -*-
# 업적 카드에 Ach.grantId(id) 추가 (일대기 100 → 직업 카드). 틀(ach1123.tmpl.js)과 만들어진 ach1123.js 모두.
import os, shutil, time
OLD = 'has, score, bonus, list:'
NEW = 'has, score, bonus, grantId(id) { const x = DATA.find(d => d[0] === id); if (x) grant(x); }, list:'
BK = r'C:\이전판_보관\ach_grantid_1126'; os.makedirs(BK, exist_ok=True)
for i, f in enumerate([r'C:\ai game\web\_tools_1123\ach\ach1123.tmpl.js', r'C:\ai game\web\ach1123.js', r'C:\game project\조선입지전\ach1123.js',
                       r'C:\시간여행조선전데모\체험판\ach1123.js', r'C:\ai game\web\체험판_18개언어_1120\ach1123.js']):
    if not os.path.exists(f): print('없음', f); continue
    s = open(f, encoding='utf-8').read()
    if 'grantId(' in s: print('이미', f); continue
    if OLD not in s: print('못 찾음', f); continue
    shutil.copy2(f, os.path.join(BK, f'{i}_' + os.path.basename(f)))
    open(f, 'w', encoding='utf-8', newline='').write(s.replace(OLD, NEW, 1)); print('ok', f)
