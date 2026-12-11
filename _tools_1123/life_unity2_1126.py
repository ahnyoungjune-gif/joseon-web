# -*- coding: utf-8 -*-
# 1126 직업 일대기 유니티 18개 언어: 글 파일(Resources/jmain/life1126_<언어>.json) · 사전 줄(jmain_i18n) · C# 두 파일 교체
import os, shutil, time, tarfile, glob
U = r'C:\game project\JoseonArenaUnity\Assets\MallangPort'
DL = r'C:\Users\Administrator\Downloads' + '\\'
BK = r'C:\이전판_보관\life1126\unity2_' + time.strftime('%H%M%S') + '\\'
TMP = DL + '_life_unity1126'
os.makedirs(BK, exist_ok=True); os.makedirs(TMP, exist_ok=True)
tarfile.open(DL + 'life_unity1126.tgz').extractall(TMP)
for f in glob.glob(TMP + r'\life1126_*.json'):
    shutil.copy2(f, U + r'\Resources\jmain' + '\\' + os.path.basename(f))
n = 0
for f in glob.glob(TMP + r'\i18n_*.txt'):
    lg = os.path.basename(f)[5:-4]; dst = U + r'\Resources\jmain_i18n' + '\\' + lg + '.txt'
    if not os.path.exists(dst): continue
    s = open(dst, encoding='utf-8-sig').read(); shutil.copy2(dst, BK + lg + '.txt')
    have = set(l.split('\t', 1)[0] for l in s.split('\n') if '\t' in l)
    add = [l for l in open(f, encoding='utf-8').read().split('\n') if '\t' in l and l.split('\t', 1)[0] not in have]
    if add:
        s = s.rstrip('\n') + '\n' + '\n'.join(add) + '\n'
        open(dst, 'w', encoding='utf-8-sig', newline='\n').write(s); n += len(add)
B = U + r'\Scripts\JoseonMain' + '\\'
for src, dst in (('ENG_Life1126.cs', r'Engine\ENG_Life1126.cs'), ('JSubLife1126.cs', r'View\JSubLife1126.cs')):
    shutil.copy2(B + dst, BK + src); shutil.copy2(DL + src, B + dst)
print('json', len(glob.glob(TMP + r'\life1126_*.json')), 'i18n lines', n)
