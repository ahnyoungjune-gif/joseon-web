# 11/20 22:10 사용자: 난이도가 오를수록 공성 성이 더 단단하게 — 유니티 Siege.cs 와 같은 규칙
#  노말 그대로 / 나이트메어 체력 x1.6·약한 곳 2·높이 x1.2 / 헬 체력 x2.5·약한 곳 1·높이 x1.4
# 실행: python3 patch_siegedif.py <index.html ...>  (여러 번 돌려도 같음)
import sys, shutil
OLD1 = "const weakK=new Set();while(weakK.size<Math.min(3,cand.length)){weakK.add(cand[(Math.random()*cand.length)|0]);}"
NEW1 = "const weakK=new Set();const _dW=DIF==='hell'?1:DIF==='night'?2:3,_dHP=DIF==='hell'?2.5:DIF==='night'?1.6:1,_dH=DIF==='hell'?1.4:DIF==='night'?1.2:1;/* 11/20 난이도가 오를수록 성이 단단 */while(weakK.size<Math.min(_dW,cand.length)){weakK.add(cand[(Math.random()*cand.length)|0]);}"
OLD2 = "sgGroup.add(g);STR.push({x0:xa,x1:xa+SEG,xc,gate,weak,h:weak?3:5,hp:gate?7000:weak?3500:11000,max:gate?7000:weak?3500:11000,alive:true,g});}"
NEW2 = "g.scale.y=_dH;sgGroup.add(g);{const _hp=(gate?7000:weak?3500:11000)*_dHP;STR.push({x0:xa,x1:xa+SEG,xc,gate,weak,h:(weak?3:5)*_dH,hp:_hp,max:_hp,alive:true,g});}}"
for p in sys.argv[1:]:
    s = open(p, encoding="utf-8").read()
    if NEW1 in s:
        print("이미 고침", p); continue
    if OLD1 not in s or OLD2 not in s:
        print("못 찾음", p); continue
    shutil.copy(p, p + ".bak_siegedif1120")
    s = s.replace(OLD1, NEW1, 1).replace(OLD2, NEW2, 1)
    open(p, "w", encoding="utf-8").write(s); print("고침", p)
