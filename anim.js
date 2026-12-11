/* 조선입지전 — 전투 스프라이트 애니메이션 (기본 그림 한 장 → 대기·걷기·공격·피격) */
'use strict';
const SPRA={M:window.SPRA_META||{},I:{}};
for(const k of Object.keys(SPRA.M)){const im=new Image();im.decoding='async';im.src=`img/spr/${k}.webp`;SPRA.I[k]=im;}
// 휘두르기 한 번 길이: 주인공은 빠르게(0.3초, 탄도학 단계마다 더 빨라짐), 적장은 조금 묵직하게
SPRA.AD=u=>u&&u.boss?380:Math.max(170,300-((u&&u.bl)||0)*26);
SPRA.ok=k=>{const im=SPRA.I[k];return !!(SPRA.M[k]&&im&&im.complete&&im.naturalWidth);};
// 유닛 상태 추적: 움직임(거리), 공격 시작, 맞은 시각
SPRA.track=(u,now)=>{const s=u._sa||(u._sa={px:u.x,py:u.y,dist:0,mv:-1e9,at:-1e9,la:0,ht:-1e9,lh:0});
  const d=Math.hypot(u.x-s.px,u.y-s.py);s.px=u.x;s.py=u.y;if(d>0.12&&d<80){s.mv=now;s.dist+=d;}
  if(u.atk&&u.atk!==s.la&&u.atk>now){s.la=u.atk;if(now-s.at>SPRA.AD(u)*0.6)s.at=now;}
  if(u.hit&&u.hit!==s.lh&&u.hit>now){s.lh=u.hit;s.ht=now;}return s;};
// 지금 보여줄 칸 번호
SPRA.frame=(k,u,now,h)=>{const m=SPRA.M[k],s=SPRA.track(u,now);s.k=k;const A=m.a;
  const [as,an,ah]=A.atk;const ea=now-s.at,adur=SPRA.AD(u);
  if(ea>=0&&ea<adur){const st=Math.max(0,ah-3),en=Math.min(an,ah+5),n=en-st;return as+st+Math.min(n-1,Math.floor(ea/adur*n));}
  if(A.hurt){const [hs,hn,,hdur]=A.hurt;const eh=now-s.ht;if(eh>=0&&eh<hdur)return hs+Math.min(hn-1,Math.floor(eh/hdur*hn));}
  const [ws,wn]=A.walk;if(now-s.mv<140){const stride=h*(m.quad?1.6:1.15);return ws+Math.floor(s.dist/stride*wn)%wn;}
  if(A.idle){const [is,inn]=A.idle;return is+Math.floor(now/1000*(A.idle[2]||10))%inn;}
  return ws;};
// 그리기: 발 밑(ax,ay)을 (x,y)에 맞추고 몸 높이를 h로
SPRA.draw=(g,k,u,x,y,h,face,now,flt)=>{if(!SPRA.ok(k))return false;const m=SPRA.M[k];const fi=SPRA.frame(k,u,now,h);const sc=h/m.body;
  g.save();g.translate(x,y);if(face<0)g.scale(-1,1);if(flt)g.filter=flt;
  g.drawImage(SPRA.I[k],fi*m.w,0,m.w,m.h,-m.ax*sc,-m.ay*sc,m.w*sc,m.h*sc);g.restore();g.filter='none';return true;};
// 이름표 높이용: 대략적인 머리 위치
SPRA.top=(k,h)=>{const m=SPRA.M[k];return m?h*(m.ay-m.top)/m.body:h;};
window.SPRA=SPRA;
