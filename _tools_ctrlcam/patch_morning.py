# -*- coding: utf-8 -*-
"""하루짜리 휴식(주막 등) 뒤에도 아침(7시)이 되게 고친다. 전에는 이틀 넘게 쉴 때만 아침이 되어, 밤 11시에 자도 그대로 밤 11시였다.
길을 가다 자정을 넘기는 경우(passHours)는 아침으로 건너뛰지 않게 표시(UI.hRoll)로 구분한다."""
import sys
P=[("if(G.h>=24){G.h=0;await passDays(1);}","if(G.h>=24){G.h=0;UI.hRoll=true;try{await passDays(1);}finally{UI.hRoll=false;}}"),
   ("if(n>1&&G&&G.p&&!UI.hAnim)G.h=7;","if(n>=1&&!UI.hRoll&&G&&G.p&&!UI.hAnim)G.h=7;")]
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read(); n=0
    for a,b in P:
        if b in s: continue
        if s.count(a)!=1: print('못찾음(%d)'%s.count(a),a[:30],f); continue
        s=s.replace(a,b); n+=1
    if n: open(f,'w',encoding='utf-8',newline='').write(s)
    print('고침 %d'%n,f)
