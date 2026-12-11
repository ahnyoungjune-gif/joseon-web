# -*- coding: utf-8 -*-
"""첫 도착 그림(sc_intro)에 판 번호를 붙여, 간판을 고치기 전 그림을 브라우저가 기억해 다시 보여 주지 않게 한다. 여러 번 돌려도 같다.
사용: python3 patch_introver.py <판번호> <파일...>"""
import re, sys
ver = sys.argv[1]
OLD = 'el.style.backgroundImage=`url(img/sc_${key}.webp)`;'
RX = re.compile(r"el\.style\.backgroundImage=`url\(img/sc_\$\{key\}\.webp(\$\{key==='intro'\?'\?v=[^']*':''\})?\)`;")
NEW = "el.style.backgroundImage=`url(img/sc_${key}.webp${key==='intro'?'?v=%s':''})`;" % ver
for f in sys.argv[2:]:
    s = open(f, encoding='utf-8').read(); n = len(RX.findall(s))
    if n:
        s2 = RX.sub(lambda m: NEW, s)
        if s2 != s: open(f, 'w', encoding='utf-8', newline='').write(s2)
    print(('ok ' if n else '-- ') + f)
