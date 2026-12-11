# -*- coding: utf-8 -*-
"""11/24 사용자: 「세 곳 모두 최신 파일만 폴더 안에 넣고 이전판은 다른 폴더에다가 넣어」
세 곳 = 웹판(C:\\ai game\\web) · 체험판(C:\\시간여행조선전데모\\체험판) · 유니티(C:\\game project\\JoseonArenaUnity)
이전판 = 백업 폴더(_bak*, *_backup, _old*, _to_delete), 백업 파일(.bak 들어간 이름, .orig), 유니티의 예전 빌드 폴더
→ C:\\이전판_보관\\<웹판|체험판|유니티>\\<같은 상대 경로> 로 옮긴다 (지우지 않음). 기본은 목록만, --do 로 옮김."""
import os, sys, shutil, re
sys.stdout.reconfigure(encoding='utf-8')
DST = r'C:\이전판_보관'
ROOTS = {'웹판': r'C:\ai game\web', '체험판': r'C:\시간여행조선전데모\체험판', '유니티': r'C:\game project\JoseonArenaUnity'}
SKIP_DIRS = {'node_modules', 'Library', 'Temp', 'Logs', 'obj', '.git', '.vs', 'UserSettings', '__pycache__'}
OLD_DIR = re.compile(r'^(_bak.*|_old.*|.*_backup.*|_to_delete|.*\.bak.*)$', re.I)
OLD_FILE = re.compile(r'(\.bak|\.orig$|\.old$)', re.I)
UNITY_OLD_BUILDS = ['PortDev', 'PortNew', 'Test', '_to_delete']   # Builds\Port 만 지금 것
KEEP = {r'C:\시간여행조선전데모\체험판\img\citymap\_pack.js'}    # 게임이 읽는 파일 (이름만 _ 로 시작)

def plan(name, root):
    out = []
    if name == '유니티':
        for b in UNITY_OLD_BUILDS:
            p = os.path.join(root, 'Builds', b)
            if os.path.isdir(p): out.append(p)
    for cur, dirs, files in os.walk(root):
        for d in list(dirs):
            p = os.path.join(cur, d)
            if d in SKIP_DIRS or (name == '유니티' and os.path.relpath(p, root).startswith('Builds')): dirs.remove(d); continue
            if name == '웹판' and d.startswith('_tools'): dirs.remove(d); continue   # 도구는 이전판이 아님
            if OLD_DIR.match(d): out.append(p); dirs.remove(d)
        for f in files:
            p = os.path.join(cur, f)
            if p in KEEP: continue
            if OLD_FILE.search(f): out.append(p)
    return out

def size(p):
    if os.path.isfile(p): return 1, os.path.getsize(p)
    n = b = 0
    for c, _, fs in os.walk(p):
        for f in fs:
            n += 1
            try: b += os.path.getsize(os.path.join(c, f))
            except OSError: pass
    return n, b

do = '--do' in sys.argv
for name, root in ROOTS.items():
    items = plan(name, root)
    N = B = 0
    for p in items: n, b = size(p); N += n; B += b
    print(f'== {name} ({root}): 옮길 것 {len(items)}개 (파일 {N}개, {B/1e9:.2f}GB)')
    for p in items[:25]: print('   ', os.path.relpath(p, root))
    if len(items) > 25: print('    …', len(items) - 25, '개 더')
    if do:
        for p in items:
            d = os.path.join(DST, name, os.path.relpath(p, root))
            os.makedirs(os.path.dirname(d), exist_ok=True)
            if os.path.exists(d): d = d + '_' + str(len(os.listdir(os.path.dirname(d))))
            try: shutil.move(p, d)
            except Exception as e: print('  실패', p, e)
        print('   → 옮김 완료')
