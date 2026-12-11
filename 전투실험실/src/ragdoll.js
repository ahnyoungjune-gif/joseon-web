/* ===== 쓰러졌다 일어나기(래그돌) + 장수 일대일 맞물림 1201a (설계봇1, 2026-12-01 오너 승인) =====
   새 물리를 만들지 않는다. 원래 있는 「근육 달린 래그돌」(ustr 근력·kick·pose)을 그대로 쓴다:
   · 큰 공격(넉백 11 넘게: 필살기·빠른 기병 돌격·대포 가까이)에 주인공·장수가 맞으면 근력을 0으로 → 날아가 구른다.
     원래는 장수·주인공은 넉백을 1/4만 받고 쓰러지지 않았다. 여기서는 병사와 같은 힘으로 날린다(나머지 3/4을 더 민다).
   · 잠깐(0.55초) 누워 있다가 근력이 원래 속도로 차오르며 일어난다. 일어나는 동안 손을 땅에 짚고 웅크렸다 펴는 자세를 섞는다.
   · 말 탄 장수는 말에서 떨어지고(말은 그 자리에 남음), 일어서면 말이 달려와 다시 태운다.
   · 장수 일대일: 칼 막기 → 밀쳐 넘어뜨리기 / 말에서 끌어내리기 · 주인공 필살기 마무리 제압.
   카메라 가까운 곳(40m)에서만, 쓰러진 사람 6명까지, 맞물림 2쌍까지. 나머지 병사는 원래대로.
   damage 를 hitfx.js 보다 먼저 감싸서(이 파일을 hitfx.js 앞에 둔다) 히트스톱이 「더 민 힘」까지 들고 멈췄다가 풀리면 날아간다.
   스위치: 주소 ?rag=0 이면 통째로 끔 · window.RAG.master(0) · window.RAG.set('duel',0). 측정·시험(jsdom, ?fixdt, ?shot)에서는 저절로 꺼짐.
   숫자는 유니티 KnockDown.cs 와 같다(N). 시험 카메라는 건드리지 않는다. */
(function(){'use strict';
const VER='1201a';
if(/jsdom/i.test((typeof navigator!=='undefined'&&navigator.userAgent)||'')||/[?&](fixdt|shot|rag=0)\b/.test(location.search))return;
const has=n=>{try{return typeof eval(n)!=='undefined';}catch(e){return false;}};
for(const n of ['damage','pose','physics','kick','placeCam','HOR','udis','ustr','OFLS','HIT_ALL','TH'])if(!has(n)){console.warn('ragdoll: 전투 코드가 예상과 달라 켜지 않음',n);return;}

/* ---- 숫자 (유니티 KnockDown.cs 와 같음) ---- */
const N={
 KD_KB:11,KD_MAX:6,KD_R:40,           /* 넉백 11 넘는 한 방 · 동시에 6명 · 카메라 40m 안 */
 KD_KICK:0.75,KD_UP:0.7,              /* 원래 damage 가 장수에게 준 1/4(위로 0.3)에 더해 병사와 같은 힘이 되게 */
 KD_HMAX:9,KD_VMAX:8,                 /* 합친 힘의 상한: 옆으로 초속 9m · 위로 초속 8m (최고 약 2m 높이, 대포 한 방에 하늘 높이 뜨지 않게) */
 LIE:0.55,HERO_GAP:6,UNIT_GAP:2.5,    /* 땅에 닿은 뒤 누워 있는 시간 · 주인공은 6초에 한 번만 쓰러짐 · 같은 장수 2.5초 */
 LAND:0.6,AIR_MAX:3,                  /* 골반이 키의 0.6 아래로 내려오면 땅에 닿은 것 · 3초 넘게 떠 있으면 그냥 닿은 것으로 */
 HAND:0.8,HAND_W:0.3,CROUCH:0.5,      /* 근력 0.5 아래면 손을 땅에 짚고, 0.8 까지 떼며 편다 · 무릎 꿇은 골반 높이 = 크기의 0.5 */
 HORSE_WAIT:0.5,HORSE_SP:14,          /* 일어선 뒤 0.5초 있다 말이 초속 14m 로 달려옴(장수가 걷는 것보다 빠르게) */
 DU_R:3.6,DU_SCAN:0.25,DU_GAP:7,DU_MAX:2,DU_P:0.35, /* 맞물림: 3.6m 안 두 장수 · 0.25초마다 · 같은 장수 7초 간격 · 2쌍까지 · 35% */
 DU_SWING:0.38,DU_BIND:0.32,DU_PULL:0.5,DU_KB:13,   /* 칼질 0.38초 → 칼 맞대기 0.32초 → 밀침(넉백 13) · 끌어내리기 0.5초 */
 FIN_T:0.75,FIN_R:7,FIN_HIT:0.25,     /* 필살기 마무리: 0.75초 · 7m 안 · 0.25초에 내려찍음 */
};
const ON={kd:1,duel:1,fin:1};let MON=true;
const SN=NP*3;
const KF=new Uint8Array(MAX);           /* 1=쓰러짐 2=맞물림 4=마무리 (pose 에서 빠르게 거르려고) */
const KD=new Map(),DUL=new Map(),KDL=new Map();let heroKdT=-1e9;
const DU=[];let duT=0,FIN=null;
const isKeyT=t=>t===TY.HERO||t===TY.GEN;
const isKey=i=>i>=0&&(i===heroIdx||i===ctrl||isKeyT(utype[i]));
const isHero=i=>i>=0&&(i===heroIdx||i===ctrl);
const mounted=i=>!!TD[utype[i]].mount&&!udis[i];
const camD2=(x,z)=>{const dx=x-camS.tx,dz=z-camS.tz;return dx*dx+dz*dz;};
const nowS=()=>performance.now()/1000;
const ST={kd:0,duel:0,fin:0};
function setSRC(a,f){const o=SRC;SRC=a;try{f();}finally{SRC=o;}}

/* ================= 1. 쓰러뜨리기 ================= */
function canDown(j){
  if(!MON||!ON.kd||j<0||!ualive[j]||!isHuman(utype[j])||!isKey(j))return false;
  if(KF[j]&1||ucap[j]||uride[j]>=0||uhide[j]||uleap[j]>0||uy[j]>0.3||(typeof iaiI!=='undefined'&&iaiI===j))return false;
  if(HMARM[j]&&HMARM[j]>performance.now())return false;/* 필살기 중 버팀(원래 규칙) */
  if(KD.size>=N.KD_MAX||camD2(ux[j],uz[j])>N.KD_R*N.KD_R)return false;
  const now=nowS();if(now-(KDL.get(j)||-1e9)<N.UNIT_GAP)return false;
  if(isHero(j)){if(now-heroKdT<N.HERO_GAP)return false;if(j===heroIdx&&mounted(j)&&RIDE!=='horse')return false;/* 날거나 특이한 탈것은 빼고 말·도보만 */}
  return true;}
function down(j,vx,vy,vz,lie){
  const now=nowS();KDL.set(j,now);if(isHero(j))heroKdT=now;
  const r={t:0,lie:lie||N.LIE,horse:0,up:0,yawSet:0};
  if(mounted(j)){HOR[j]={x:ux[j],y:uyaw[j],z:uz[j]};udis[j]=1;r.horse=1;}/* 말은 그 자리에 남는다 — 원래 내리기(mountToggle)와 같은 방식 */
  ustr[j]=0;uatk[j]=0;uvx[j]=uvz[j]=0;kick(j,vx,vy,vz,KD_PARTS);
  KD.set(j,r);KF[j]|=1;ST.kd++;return r;}
const KD_PARTS=[1.35,1.15,1,1.2,1.2,0.7,0.7];/* 머리·가슴을 발보다 더 밀어 몸이 넘어가며 구른다 */
function kdTick(){
  for(const [i,r] of KD){
    if(!ualive[i]){KD.delete(i);KF[i]&=~1;continue;}/* 죽으면 원래 래그돌 그대로 */
    if(!r.land){r.air=(r.air||0)+H;const o=i*SN;if(X[o+7]-TH(X[o+6],X[o+8])>N.LAND*TD[utype[i]].s&&r.air<N.AIR_MAX){ustr[i]=0;continue;}r.land=1;}/* 누운 시간은 땅에 닿은 뒤부터 센다 */
    r.t+=H;
    if(r.t<r.lie){ustr[i]=0;continue;}
    if(!r.yawSet){r.yawSet=1;const o=i*SN,dx=X[o]-X[o+6],dz=X[o+2]-X[o+8];if(dx*dx+dz*dz>0.04)uyaw[i]=Math.atan2(dx,dz);}/* 머리 쪽을 보고 일어난다 */
    if(ustr[i]<1)continue;
    if(!r.up)r.up=r.t;
    if(r.horse&&HOR[i]&&udis[i]){if(r.t-r.up<N.HORSE_WAIT)continue;const h=HOR[i],dx=ux[i]-h.x,dz=uz[i]-h.z,d=Math.hypot(dx,dz);
      if(d>0.7){const st=Math.min(d,N.HORSE_SP*H);h.x+=dx/d*st;h.z+=dz/d*st;h.y=Math.atan2(dx,dz);continue;}/* 말이 달려온다 */
      udis[i]=0;}/* 다시 탄다 */
    KD.delete(i);KF[i]&=~1;}}

/* ================= 2. 일어나는 자세 (원래 pose 목표에 섞기만) ================= */
function sstep(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
function shapeKD(i,T){const r=KD.get(i);if(!r||!r.land||r.t<r.lie)return;const k=ustr[i];if(k>=1)return;
  const s=TD[utype[i]].s,fx=Math.sin(uyaw[i]),fz=Math.cos(uyaw[i]),rx=fz,rz=-fx,px=T[6],pz=T[8],py=TH(px,pz)+N.CROUCH*s;
  const c=1-sstep(0.3,0.95,k);/* 무릎 꿇고 상체를 앞으로 숙인 자세 → 근력이 찰수록 편다 */
  if(c>0){handTo(T,2,px,py,pz,c);handTo(T,1,px+fx*0.5*s,py+0.3*s,pz+fz*0.5*s,c);handTo(T,0,px+fx*0.9*s,py+0.45*s,pz+fz*0.9*s,c);}
  const h=Math.max(0,Math.min(1,(N.HAND-k)/N.HAND_W));if(h<=0)return;/* 손 짚기: 가슴 아래 땅 */
  for(let q=3;q<=4;q++){const sg=q===3?-1:1,gx=px+fx*0.75*s+rx*0.28*s*sg,gz=pz+fz*0.75*s+rz*0.28*s*sg;handTo(T,q,gx,TH(gx,gz)+0.09*s,gz,h);}}
function handTo(T,q,x,y,z,w){T[q*3]+=(x-T[q*3])*w;T[q*3+1]+=(y-T[q*3+1])*w;T[q*3+2]+=(z-T[q*3+2])*w;}
function duOf(i){for(const D of DU)if(D.a===i||D.b===i)return D;return null;}
function shapeDU(i,T){const D=duOf(i);if(!D)return;const a=D.a,b=D.b,t=D.t,oa=a*SN,ob=b*SN;
  if(D.k==='clash'){
    if(i===b&&t<D.T0){const s=TD[utype[b]].s,fx=Math.sin(uyaw[b]),fz=Math.cos(uyaw[b]);/* 막기: 두 손을 머리 앞으로 */
      handTo(T,4,T[3]+fx*0.45*s,T[1]+0.1*s,T[5]+fz*0.45*s,0.8);handTo(T,3,T[3]+fx*0.4*s-fz*0.2*s,T[1]-0.05*s,T[5]+fz*0.4*s+fx*0.2*s,0.6);}
    else if(t>=D.T0){/* 칼 맞대기: 두 사람 오른손이 가운데서 만난다(조금씩 밀고 당김) */
      const w=Math.sin((t-D.T0)*28)*0.08,mx=(X[oa]+X[ob])/2+(X[ob]-X[oa])*w,my=Math.max(X[oa+1],X[ob+1])-0.05,mz=(X[oa+2]+X[ob+2])/2+(X[ob+2]-X[oa+2])*w;
      handTo(T,4,mx,my,mz,0.85);handTo(T,3,mx,my-0.15,mz,0.5);}}
  else if(i===a){/* 끌어내리기: 두 손을 말 탄 장수의 가슴에 */
    handTo(T,4,X[ob+3],X[ob+4],X[ob+5],0.9);handTo(T,3,X[ob+3],X[ob+4]-0.2,X[ob+5],0.9);T[4]+=0.15;T[1]+=0.1;}
  else{const fx=X[oa+6]-ux[b],fz=X[oa+8]-uz[b],l=Math.hypot(fx,fz)||1;T[0]+=fx/l*0.35;T[2]+=fz/l*0.35;T[3]+=fx/l*0.2;T[5]+=fz/l*0.2;}}/* 끌려가며 기운다 */
function shapeFIN(i,T){if(!FIN||i!==FIN.h||FIN.t<0.15)return;const ov=FIN.v*SN,s=TD[utype[i]].s,c=Math.min(1,(FIN.t-0.15)/0.12);
  T[7]-=0.3*s*c;T[4]-=0.25*s*c;T[1]-=0.2*s*c;/* 몸을 낮추고 */
  handTo(T,4,X[ov+3],X[ov+4]+0.15,X[ov+5],0.9*c);handTo(T,3,X[ov+3],X[ov+4]+0.45,X[ov+5],0.6*c);}/* 무기를 누운 적의 가슴에 내리꽂는다 */
{const _pose=pose;pose=function(i,T){_pose(i,T);const f=KF[i];if(!f||!MON)return;try{if(f&1)shapeKD(i,T);if(f&2)shapeDU(i,T);if(f&4)shapeFIN(i,T);}catch(e){}};}

/* ================= 3. 맞는 순간: damage 를 감싼다 (hitfx 보다 안쪽) ================= */
{const _dm=damage;damage=function(j,dmg,nx,nz,kb,up){
  if(!MON||!ON.kd||j<0||!ualive[j]||!isHuman(utype[j])||!isKey(j)||!(kb>=N.KD_KB))return _dm.apply(this,arguments);
  const a=(typeof SRC!=='undefined'&&SRC>=0)?SRC:(typeof ATK!=='undefined'?ATK:-1);
  if(a>=0&&uside[a]===uside[j])return _dm.apply(this,arguments);
  const ok=canDown(j),near=camD2(ux[j],uz[j])<N.KD_R*N.KD_R;
  const r=_dm.apply(this,arguments);
  try{
    /* 더 미는 힘: 원래 damage 가 준 몫(옆 1/4, 위 0.3)과 합쳐 상한을 넘지 않게 */
    const hk=Math.max(0,Math.min(kb*N.KD_KICK,N.KD_HMAX-kb*0.25)),vk=Math.max(0,Math.min((up||0)*N.KD_UP,N.KD_VMAX-(up||0)*0.3));
    if(!ualive[j]){if(near)kick(j,nx*hk,vk,nz*hk,KD_PARTS);/* 큰 한 방에 쓰러진 장수도 날아간다 */
      if(ON.fin&&isHero(a)&&isKeyT(utype[j]))finStart(a,j);return r;}
    if(!ok||ucap[j])return r;
    down(j,nx*hk,vk,nz*hk);
    if(ON.fin&&isHero(a)&&!isHero(j))finStart(a,j);
  }catch(e){console.error('ragdoll',e);}
  return r;};}

/* ================= 4. 장수 일대일 맞물림 ================= */
function busy(i){return KF[i]||!ualive[i]||ucap[i]||uride[i]>=0||uhide[i]||uleap[i]>0||ustr[i]<1||uy[i]>0.3||(typeof iaiI!=='undefined'&&iaiI===i);}
function duMake(A,B,k){k=k||(mounted(B)&&!mounted(A)?'pull':'clash');
  const D={k,a:A,b:B,t:0,T0:N.DU_SWING,T:k==='pull'?N.DU_PULL:N.DU_SWING+N.DU_BIND,clang:0};
  DU.push(D);KF[A]|=2;KF[B]|=2;ST.duel++;uatk[A]=0.42;heroAnim(A);return D;}
function duScan(){if(DU.length>=N.DU_MAX)return;const now=nowS(),L=[];
  for(const sd of [0,1])for(const g of OFLS[sd])if(utype[g]===TY.GEN)L.push(g);
  if(heroIdx>=0&&ualive[heroIdx])L.push(heroIdx);
  for(const a of L){if(busy(a)||now-(DUL.get(a)||-1e9)<N.DU_GAP||camD2(ux[a],uz[a])>N.KD_R*N.KD_R)continue;
    for(const b of L){if(b===a||uside[b]===uside[a]||busy(b)||now-(DUL.get(b)||-1e9)<N.DU_GAP)continue;
      const dx=ux[b]-ux[a],dz=uz[b]-uz[a];if(dx*dx+dz*dz>N.DU_R*N.DU_R)continue;
      DUL.set(a,now);DUL.set(b,now);if(Math.random()>N.DU_P)continue;
      let A=a,B=b;if(isHero(b)||(!isHero(a)&&Math.random()<0.5)){A=b;B=a;}/* 주인공이 끼면 주인공이 이긴다 */
      if(A===heroIdx&&mounted(A)&&RIDE!=='horse')continue;
      duMake(A,B);return;}}}
function heroAnim(i){try{if(i===heroIdx&&GEN3)GEN3.f.attack=1;}catch(e){}}
function duEnd(D){const q=DU.indexOf(D);if(q>=0)DU.splice(q,1);KF[D.a]&=~2;KF[D.b]&=~2;}
function duTick(dt){for(let q=DU.length-1;q>=0;q--){const D=DU[q],a=D.a,b=D.b;
  if(!MON||!ON.duel||!ualive[a]||!ualive[b]||KF[a]&1||KF[b]&1){duEnd(D);continue;}
  D.t+=dt;const dx=ux[b]-ux[a],dz=uz[b]-uz[a],l=Math.hypot(dx,dz)||1e-3,nx=dx/l,nz=dz/l;
  for(const i of [a,b]){uvx[i]=uvz[i]=0;ucd[i]=Math.max(ucd[i],0.3);}/* 둘은 원래 싸움을 잠깐 멈추고 */
  uyaw[a]=Math.atan2(nx,nz);
  if(D.k==='clash'){uyaw[b]=Math.atan2(-nx,-nz);
    const want=(TD[utype[a]].s+TD[utype[b]].s)*0.72,e=(l-want)*Math.min(1,dt*10)*0.5;ux[a]+=nx*e;uz[a]+=nz*e;ux[b]-=nx*e;uz[b]-=nz*e;/* 칼이 닿는 거리로 */
    if(!D.clang&&D.t>=D.T0){D.clang=1;setSRC(a,()=>damage(b,1,nx,nz,0.5,0));try{SFX('bt_sword',(ux[a]+ux[b])/2,(uz[a]+uz[b])/2,1,1.3,'me');}catch(e){}}/* 칼 막는 소리(hitfx 가 두 사람 멈춤·번쩍임·불꽃을 붙인다) */
    if(D.t>=D.T){uatk[a]=0.42;heroAnim(a);duEnd(D);setSRC(a,()=>damage(b,TD[utype[a]].dmg*0.6,nx,nz,N.DU_KB,4));}}
  else{/* 끌어내리기: 다가가 옆에 붙는다 */
    const s=TD[utype[b]].s,tx=ux[b]-nz*0.9*s-nx*0.4,tz=uz[b]+nx*0.9*s-nz*0.4,k=Math.min(1,dt*8);ux[a]+=(tx-ux[a])*k;uz[a]+=(tz-uz[a])*k;
    if(D.t>=D.T){const px=ux[a]-ux[b],pz=uz[a]-uz[b],pl=Math.hypot(px,pz)||1;/* 끌어낸 쪽으로 떨어진다 */
      uatk[a]=0.42;heroAnim(a);duEnd(D);setSRC(a,()=>damage(b,TD[utype[a]].dmg*0.4,px/pl,pz/pl,N.DU_KB,2));}}}}

/* ================= 5. 필살기 마무리 제압 (주인공이 장수를 쓰러뜨렸을 때) ================= */
function finStart(h,v){if(FIN||!ualive[h]||Math.hypot(ux[v]-ux[h],uz[v]-uz[h])>N.FIN_R)return;
  if(h===heroIdx&&mounted(h)&&RIDE!=='horse')return;
  const r=KD.get(v);if(r)r.lie=Math.max(r.lie,N.FIN_T+0.35);/* 마무리 동안 누워 있게 */
  FIN={h,v,t:0,hit:0};KF[h]|=4;ST.fin++;}
function finTick(dt){if(!FIN)return;const h=FIN.h,v=FIN.v;
  if(!MON||!ON.fin||!ualive[h]||KF[h]&1){KF[h]&=~4;FIN=null;return;}
  FIN.t+=dt;const ov=v*SN,dx=X[ov+6]-ux[h],dz=X[ov+8]-uz[h],l=Math.hypot(dx,dz)||1e-3;
  uyaw[h]=Math.atan2(dx,dz);uvx[h]=uvz[h]=0;ucd[h]=Math.max(ucd[h],0.3);
  if(FIN.t<N.FIN_HIT&&l>1.1){const st=Math.min(l-1.1,dt*14);ux[h]+=dx/l*st;uz[h]+=dz/l*st;}/* 다가선다 */
  if(!FIN.hit&&FIN.t>=N.FIN_HIT){FIN.hit=1;heroAnim(h);uatk[h]=0.42;if(ualive[v])setSRC(h,()=>damage(v,TD[utype[h]].dmg*0.3,dx/l,dz/l,0.3,0));}/* 내려찍기(hitfx 히트스톱·흔들림) */
  if(FIN.t>=N.FIN_T){KF[h]&=~4;FIN=null;}}

/* ================= 6. 주인공 3D 모델: 래그돌 몸통 방향으로 눕혔다 세운다 (모델 파일은 안 건드림) ================= */
if(has('genSync')){const _gs=genSync;genSync=function(){const r=_gs.apply(this,arguments);try{const h=heroIdx;
  if(!MON||h<0||!GEN3||!GEN3.G||!GEN3.G.group.visible)return r;const G=GEN3.G.group;
  if(KF[h]&1){const o=h*SN,s=TD[utype[h]].s;let vx=X[o]-X[o+6],vy=X[o+1]-X[o+7],vz=X[o+2]-X[o+8];const l=Math.hypot(vx,vy,vz);if(l<0.01)return r;vx/=l;vy/=l;vz/=l;
    if(vy>0.985&&ustr[h]>=1)return r;
    /* 몸통(골반→머리)이 향한 쪽으로: 돌기 = 머리 쪽, 숙이기 = 누운 정도 (YXZ, 유니티 GenModel.place 와 같은 순서) */
    G.rotation.order='YXZ';G.rotation.set(Math.acos(Math.max(-1,Math.min(1,vy))),Math.atan2(vx,vz),0);
    const gx=X[o+6]-vx*0.95*s,gz=X[o+8]-vz*0.95*s;G.position.set(gx,Math.max(TH(gx,gz)-0.3,X[o+7]-vy*0.95*s),gz);}/* 웅크려 일어날 때 모델이 땅에 묻히지 않게(조금만 묻혀 무릎 굽힌 듯) */
  else if(KF[h]&4&&FIN&&FIN.t>0.15){G.rotation.x+=0.35*Math.min(1,(FIN.t-0.15)/0.12);}/* 마무리: 앞으로 숙여 내리꽂기 */
  }catch(e){}return r;};}

/* ================= 매 물리 걸음 / 매 프레임 ================= */
{const _ph=physics;physics=function(){if(MON&&KD.size)try{kdTick();}catch(e){console.error('ragdoll kd',e);}return _ph.apply(this,arguments);};}
{const _pc=placeCam;placeCam=function(dt){const r=_pc.apply(this,arguments);
  try{if(MON&&running&&!paused){const sdt=dt*(typeof SPD==='number'?SPD:1);if(ON.duel){duT+=dt;if(duT>=N.DU_SCAN){duT=0;duScan();}}duTick(sdt);finTick(sdt);}}catch(e){console.error('ragdoll duel',e);}
  return r;};}

function setM(v){MON=!!v;if(!MON){for(const [i] of KD){KF[i]=0;if(ualive[i]&&ustr[i]<0.65)ustr[i]=0.65;}KD.clear();for(const D of DU.slice())duEnd(D);if(FIN){KF[FIN.h]&=~4;FIN=null;}}}
setInterval(()=>{window.RAG_STAT=Object.assign({on:MON,down:KD.size,duels:DU.length},ST);for(const k in ST)ST[k]=0;},1000);
addEventListener('keydown',e=>{if(e.code==='F9'&&/[?&]hfxp=1\b/.test(location.search)){e.preventDefault();setM(!MON);console.log('ragdoll',MON?'켬':'끔');}});
window.RAG={ON,N,KD,DU,set:(k,v)=>{ON[k]=v?1:0;},master:setM,get on(){return MON;},get fin(){return FIN;},clear:i=>{KD.delete(i);KF[i]=0;},
  /* 시험·영상용: 장수 하나를 바로 쓰러뜨린다 / 맞물림을 바로 건다 */
  test:(j,kb)=>{if(j==null)j=heroIdx;const dx=Math.random()-0.5,dz=Math.random()-0.5,l=Math.hypot(dx,dz)||1;damage(j,1,dx/l,dz/l,kb||14,8);return KD.has(j);},
  duel:(a,b,k)=>{if(busy(a)||busy(b))return false;duMake(a,b,k);return true;},
  ver:VER};
console.log('ragdoll',VER,'ready');
})();
