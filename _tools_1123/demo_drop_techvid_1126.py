# -*- coding: utf-8 -*-
# 11/26 사용자: 「테크에서 동영상 삭제하면 되지 않니?」 「테크는 어짜피 완전히 다 나오는 거 아니니까」
# 체험판에서 기술 영상 12개(video/tech_cz)와 그 영상 전용 더빙(snd/techdub 36개)을 빼서 페이퍼크래프트 공사 영상 자리를 만든다.
# 지우지 않고 C:\이전판_보관\체험판_기술영상_1126 으로 옮긴다. 코드는 TECH_CZ 를 비워 기술 카드가 그림만 보이게.
import os, re, shutil, glob
D = r'C:\시간여행조선전데모\체험판'; BK = r'C:\이전판_보관\체험판_기술영상_1126'
for sub in (r'video\tech_cz', r'snd\techdub'):
    src = os.path.join(D, sub); dst = os.path.join(BK, sub)
    if os.path.isdir(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.move(src, dst); print('moved', sub)
n = 0
for f in glob.glob(os.path.join(D, 'game_*.js')):
    t = open(f, encoding='utf-8').read()
    u = re.sub(r"const TECH_CZ=\[[^\]]*\];", "const TECH_CZ=[];/*1126: 체험판은 기술 영상 뺌*/", t)
    if u != t: shutil.copy2(f, os.path.join(BK, os.path.basename(f))); open(f, 'w', encoding='utf-8', newline='').write(u); n += 1
print('code', n)
print('files', sum(len(fs) for _, _, fs in os.walk(D)))
