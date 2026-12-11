# -*- coding: utf-8 -*-
"""말랑 전투 화면 파일에 판 번호(?v=)를 붙여 브라우저가 예전 파일을 쓰지 않게 한다. 여러 번 돌려도 같다.
사용: python3 patch_mbver.py <판번호> <파일...>   (index.html 이면 script 태그, 그 밖은 본게임 묶음)"""
import re, sys
ver = sys.argv[1]
for f in sys.argv[2:]:
    s = open(f, encoding='utf-8').read(); o = s
    base = f.replace('\\', '/').split('/')[-1]
    if re.match(r'index_[\w-]+\.html$', base):   # 언어별 첫 화면: 본게임 묶음(game_<언어>.js)에 판 번호
        s = re.sub(r'src="(game_[\w-]+\.js)(\?v=[^"]*)?"', lambda m: 'src="%s?v=%s"' % (m.group(1), ver), s)
    elif f.endswith('index.html'):
        s = re.sub(r'src="(general|gen_glb|rides3d)\.js(\?v=[^"]*)?"', lambda m: 'src="%s.js?v=%s"' % (m.group(1), ver), s)
        s = re.sub(r'src="src/(i18n|ctrlcam|keys|embed)\.js(\?v=[^"]*)?"', lambda m: 'src="src/%s.js?v=%s"' % (m.group(1), ver), s)
    else:
        s = re.sub(r'MB_VER\s*=\s*"[^"]*"\s*,\s*', '', s)
        s = re.sub(r'(MB_URL\s*=\s*"[^"]*"\s*,\s*)', lambda m: m.group(1) + 'MB_VER="%s",' % ver, s, count=1)
        s = re.sub(r"MB_URL\s*\+\s*'\?embed=1(&v='\s*\+\s*MB_VER)?'?", "MB_URL+'?embed=1&v='+MB_VER", s)
    if s != o: open(f, 'w', encoding='utf-8', newline='').write(s)
    print(('ok ' if 'MB_VER' in s or '?v=' + ver in s else 'MISS ') + f)
