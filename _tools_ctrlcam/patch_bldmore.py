# -*- coding: utf-8 -*-
"""새로 만드는 건물 실내 영상(bld_more.py)을 게임에 연결한다. MODE=web: 24개 건물 × 5편 / MODE=demo: 체험판에 나오는 8개 건물 × 3편(itch 파일 수 한도).
영상 파일이 아직 없으면 그 건물은 실내 그림만 깔린 화면으로 열린다(오류 없음)."""
import os, sys, re
MODE=os.environ.get('MODE','web')
HJ={'cloth':['布木','布'],'pharmacy':['藥房','藥'],'workshop':['工房','工'],'camp':['兵營','兵'],'mansion':['兩班家','班'],'home':['自宅','宅'],'gamble':['賭場','賭'],'hunt':['獵場','獵'],
 'hospital':['病院','醫'],'school':['學校','學'],'police':['警察署','警'],'store':['商店','商'],'bakery':['製菓店','餠'],'snack':['粉食店','食'],'cafe':['茶房','茶'],'conv':['便宜店','便'],
 'theater':['劇場','劇'],'factory':['工場','場'],'station':['驛','驛'],'shipyard':['造船所','船'],'ranch':['牧場','牧'],'myfarm':['農場','農'],'clean':['淸掃','淸'],'intel':['情報部','探']}
DEMO=['cloth','pharmacy','workshop','camp','mansion','home','gamble','hunt']
ids=DEMO if MODE=='demo' else list(HJ); n=3 if MODE=='demo' else 5
A1="const BLD_VID=['tavern','market','gwana','smith','academy','port','dojo'];"
A2="const BLD_VN={tavern:5,market:5,gwana:5,smith:5,academy:5,port:5,dojo:5};"
A3="dojo:['武館','武']};"
B1=A1[:-2]+''.join(",'%s'"%i for i in ids)+"];"
B2=A2[:-2]+''.join(",%s:%d"%(i,n) for i in ids)+"};"
B3="dojo:['武館','武']"+''.join(",%s:['%s','%s']"%(i,HJ[i][0],HJ[i][1]) for i in ids)+"};"
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    if "'cloth'" in s[s.find('const BLD_VID='):s.find('const BLD_VID=')+200]: print('이미',f); continue
    if not all(s.count(a)==1 for a in (A1,A2,A3)): print('못찾음',[s.count(a) for a in (A1,A2,A3)],f); continue
    s=s.replace(A1,B1).replace(A2,B2).replace(A3,B3)
    open(f,'w',encoding='utf-8',newline='').write(s); print('넣음',f)
