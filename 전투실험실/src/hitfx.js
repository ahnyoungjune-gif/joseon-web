/* ===== 타격감 1130g (설계봇1, 2026-11-30 오너 지시: 예시의 기본 켬 7개 + 빨간 경고 + 니어미스 슬로를 실제 전투에) =====
   전투 코드는 고치지 않고, 이미 있는 함수(damage·physics·placeCam·cineSlow)를 바깥에서 감싸기만 한다.
   유니티 HitFx.cs 와 같은 숫자(N). 각 기법은 ON 스위치로 끈다: window.HFX.set('tele',0) · 주소 ?hfx=0 이면 통째로 끔 · ?hfxp=1 이면 켜고 끄는 판이 보임.
   측정·시험(jsdom, ?fixdt, ?shot)에서는 아무것도 감싸지 않는다(통째로 꺼짐).
   1만 대 1만에서도 60fps 를 지키려고: 효과는 카메라 가까운 곳 + 주인공·장수(총대장) 위주, 개수·빈도에 상한.
   지키는 것: 시험 카메라 자리(흔들림은 매 프레임 더하기만, 다음 프레임에 원래 자리로), 병사 성장(vet) 숫자, 머리 위 표시(데미지 숫자는 기본 끔).
   빨간 경고·니어미스 슬로는 guizang-game-skill(AGPL-3.0) 문서의 생각만 참고, 코드는 새로 씀. */
(function(){'use strict';
const VER='1130g';
if(/jsdom/i.test((typeof navigator!=='undefined'&&navigator.userAgent)||'')||/[?&](fixdt|shot|hfx=0)\b/.test(location.search))return;
/* ---- 기법 목록: [키, 이름, 한 줄 설명, 기본값] ---- */
const FX=[
 ['stop','히트스톱','주인공·장수가 치거나 맞는 순간, 때린 쪽·맞은 쪽 둘만 0.05~0.08초 멈춤 (전장 전체는 안 멈춤)',1],
 ['shake','화면 흔들림','장수를 베거나 쓰러뜨리는 큰 타격 때만, 맞은 방향으로 약하게 0.2초 (카메라 자리는 그대로)',1],
 ['flash','피격 번쩍임','맞은 몸이 0.1초 은은하게 밝아짐 (쓰러지면 붉은 기)',1],
 ['kb','넉백 강화','주인공·장수가 병사를 칠 때 원래 넉백 값 ×1.35 (따로 밀지 않고 원래 값에 곱하기만)',1],
 ['part','파티클','피 몇 방울·흙먼지·갑옷이면 불꽃과 쇳조각 (가까운 곳만, 프레임당 상한)',1],
 ['snd','효과음 맞춤','맞는 그 프레임에 묵직한 타격음 한 겹 + 주인공 타격음은 소리 간격 제한에 안 막히게',1],
 ['trail','무기 궤적','주인공이 벨 때 칼이 지나간 자리에 옅은 잔상 0.16초',1],
 ['slow','짧은 슬로 모션','장수가 쓰러지는 순간만 0.35초 동안 0.35배 속도 (드물게)',0],
 ['num','데미지 숫자','주인공이 준 피해 숫자가 잠깐 튐 — 오너가 머리 위 표시를 없애라 해서 기본 끔, 비교용',0],
 ['tele','빨간 경고','적 장수의 큰 칼질·기병 돌격·짐승 덮치기가 주인공·아군 장수를 노릴 때만 바닥에 빨간 칼날 표시 (6개까지)',1],
 ['near','니어미스 슬로','주인공이 큰 공격을 아슬아슬하게 피하면 0.25초 동안 0.4배 속도 (5초에 한 번까지)',1],
];
const LS='hfx_on_'+VER,PANEL=/[?&]hfxp=1\b/.test(location.search);
let ON={};for(const f of FX)ON[f[0]]=f[3];
let MON=true;/* 전체 스위치: true=후(타격감), false=전(원래) */
if(PANEL)try{const s=JSON.parse(localStorage.getItem(LS)||'null');if(s){Object.assign(ON,s.on||{});if(typeof s.m==='boolean')MON=s.m;}}catch(e){}/* 판을 연 시험에서만 고른 것을 기억 — 본게임은 늘 기본값 */
function save(){if(PANEL)try{localStorage.setItem(LS,JSON.stringify({on:ON,m:MON}));}catch(e){}}
const has=n=>{try{return typeof eval(n)!=='undefined';}catch(e){return false;}};
if(!has('damage')||!has('physics')||!has('placeCam')||!has('X')){console.warn('hitfx: 전투 코드가 예상과 달라 켜지 않음');return;}

/* ---- 숫자 (한곳에 모아 둠) ---- */
const N={
 STOP_MS:55,STOP_KILL_MS:80,STOP_GAP_MS:140,STOP_MAX:8,      /* 히트스톱 */
 SHK_AMP:0.10,SHK_GEN:0.16,SHK_T:0.22,SHK_HZ:21,SHK_GAP:0.35, /* 흔들림(m, 카메라 거리 30 기준) · 새 흔들림 사이 최소 간격(초) */
 BIG_J:0.08,HERO_STOP_GAP_MS:300,                             /* 주인공·장수가 맞을 때: 최대 체력의 8% 넘는 한 방만 · 주인공 멈춤 간격 */
 FL_T:0.10,FL_POOL:24,FL_OP:0.5,                              /* 번쩍임 */
 KB_MUL:1.35,KB_UP:1.2,KB_CAP:14,                             /* 넉백 */
 P_FRAME:70,SOL_PER_SEC:6,                                    /* 파티클: 프레임당 상한 · 장수 아닌 병사 싸움 번쩍임·입자는 1초에 6번까지 */
 SND_GAP:0.07,                                                /* 효과음 */
 SLOW_K:0.35,SLOW_T:0.35,SLOW_GAP:3,                          /* 슬로 */
 NUM_POOL:10,NUM_T:0.7,                                       /* 숫자 */
 NEAR_MIN:20,NEAR_MAX:60,CLOSE:16,                            /* 가까운 곳(m) */
 TG_MAX:6,TG_VIC:4,TG_RANGE:16,TG_SCAN:0.1,TG_LIFE:0.2,       /* 빨간 경고: 동시에 6개 · 노림 받는 쪽(주인공+아군 장수) 4명 · 16m 안 · 0.1초마다 살핌 */
 TG_MEL_T:0.45,TG_CHG_SP:5,TG_CHG_DOT:0.9,TG_CHG_T:1.3,       /* 장수 칼질: 다음 공격까지 0.45초 안 · 돌격: 초속 5m 넘게 표적 쪽(cos 0.9)으로, 1.3초 안에 닿을 때 */
 NM_K:0.4,NM_T:0.25,NM_GAP:5,NM_CHG_D:2.6,NM_MEL:1.15,NM_IMM:0.7,NM_HP:0.05, /* 니어미스: 0.4배 0.25초, 5초 간격 · 돌격이 2.6m 안으로 스쳐감 · 칼질 사거리×1.15 안 · 경고가 70% 넘게 찼을 때 · 그사이 체력 5% 넘게 잃으면 아님 */
};
const isKey=i=>i>=0&&(i===heroIdx||i===ctrl||utype[i]===TY.HERO||utype[i]===TY.GEN);
const isHero=i=>i>=0&&(i===heroIdx||i===ctrl);
function camD2(x,z){const dx=x-camS.tx,dz=z-camS.tz;return dx*dx+dz*dz;}
function nearR(){return Math.max(N.NEAR_MIN,Math.min(N.NEAR_MAX,camS.dist*1.2));}
const ST={stop:0,shake:0,flash:0,part:0,snd:0,trail:0,slow:0,num:0,kb:0,tele:0,near:0};/* 1초마다 센 수 */
let STS=Object.assign({},ST);

/* ================= 1. 히트스톱 (두 사람만 멈춤) ================= */
const FZ=new Map(),FZLAST=new Map(),SN=NP*3;
function freeze(i,ms){if(i<0||!ualive[i])return;const now=performance.now();const f=FZ.get(i);if(f){f.t=Math.max(f.t,now+ms);return;}
  if(FZ.size>=N.STOP_MAX||now-(FZLAST.get(i)||0)<(isHero(i)?N.HERO_STOP_GAP_MS:N.STOP_GAP_MS))return;FZLAST.set(i,now);const o=i*SN;
  FZ.set(i,{t:now+ms,x:X.slice(o,o+SN),px:PX.slice(o,o+SN),ux:ux[i],uz:uz[i],uy:uy[i]});ST.stop++;}
{const _ph=physics;physics=function(){const r=_ph.apply(this,arguments);if(FZ.size){const now=performance.now();
  for(const [i,f] of FZ){if(now>=f.t||!MON||!ON.stop||!ualive[i]){FZ.delete(i);continue;}const o=i*SN;X.set(f.x,o);PX.set(f.px,o);ux[i]=f.ux;uz[i]=f.uz;uy[i]=f.uy;}}/* 맞은 순간의 넉백(속도)은 그대로 들고 있다가 풀리면 날아간다 */
  return r;};}

/* ================= 2. 흔들림 ================= */
let SHK=null;/* {t,T,a,dx,dz} */
let shkLast=-1e9;
function shakeAdd(a,dx,dz){const now=performance.now()/1000;if(now-shkLast<N.SHK_GAP)return;shkLast=now;a*=Math.max(0.6,Math.min(1.6,camS.dist/30));if(SHK&&SHK.a*(1-SHK.t/SHK.T)>a)return;SHK={t:0,T:N.SHK_T,a,dx,dz};ST.shake++;}

/* ================= 3. 번쩍임 (가산 스프라이트, 미리 만든 묶음만 씀) ================= */
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.35,'rgba(255,255,255,0.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const FL=[];for(let k=0;k<N.FL_POOL;k++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending}));m.visible=false;m.renderOrder=8;scene.add(m);FL.push({m,i:-1,t:0,T:0,s:1});}
let flCur=0;
function flashOn(i,kill){const F=FL[flCur];flCur=(flCur+1)%FL.length;F.i=i;F.t=0;F.T=N.FL_T*(kill?1.5:1);F.s=1.5*(TD[utype[i]].s||1)*(isKey(i)?1.3:1);F.m.material.color.set(kill?0xff8a6a:0xfff0d8);F.m.visible=true;ST.flash++;}

/* ================= 5. 파티클 (원래 있는 입자 묶음 emit 을 씀) ================= */
let PB=0,SOLB=0,solT=0;
function E(x,y,z,vx,vy,vz,life,size,col,grav,drag){if(PB<=0)return;PB--;emit(x,y,z,vx,vy,vz,life,size,col,grav,drag,0.5);ST.part++;}
function particles(j,nx,nz,kill,key,arm){const o=j*SN,cx=X[o+3],cy=X[o+4],cz=X[o+5],fx=X[o+15],fy=X[o+16],fz=X[o+17],R=Math.random;
  const nb=key?(kill?9:5):(kill?4:2);/* 피: 맞은 방향으로 몇 방울, 진한 팥색(과하지 않게) */
  for(let q=0;q<nb;q++){const s=3+R()*4;E(cx,cy,cz,nx*s+(R()-0.5)*2.5,1.5+R()*3,nz*s+(R()-0.5)*2.5,0.35+R()*0.25,0.10+R()*0.08,q%2?'#9a8a6c':'#b8a888',-16,1.2);}
  if(arm){const ns=key?7:3;for(let q=0;q<ns;q++){const a=R()*6.283,s=5+R()*8;E(cx,cy+0.1,cz,Math.cos(a)*s,2+R()*5,Math.sin(a)*s,0.12+R()*0.1,0.07,'#ffd890',-10,3);}
    if(key)for(let q=0;q<3;q++){const a=R()*6.283,s=3+R()*4;E(cx,cy,cz,Math.cos(a)*s,3+R()*3,Math.sin(a)*s,0.5+R()*0.3,0.08,'#8c9098',-20,0.5);}}
  if(kill||key){const nd=kill?6:3;for(let q=0;q<nd;q++){const a=R()*6.283,s=0.8+R()*1.6;E(fx,fy+0.05,fz,Math.cos(a)*s-nx*0.5,0.5+R()*0.8,Math.sin(a)*s-nz*0.5,0.6+R()*0.4,0.35+R()*0.25,'#9a8a6c',0,2.5);}}}

/* ================= 6. 효과음 (맞는 그 프레임에) ================= */
let thumpBuf=null,sndLast=0;
function thump(g,arm){try{if(typeof AC==='undefined'||!AC||!sndOn||!master)return;const t=AC.currentTime;if(t-sndLast<N.SND_GAP)return;sndLast=t;const sr=AC.sampleRate;
  if(!thumpBuf){thumpBuf=AC.createBuffer(1,sr*0.16|0,sr);const d=thumpBuf.getChannelData(0);for(let q=0;q<d.length;q++){const k=q/d.length;d[q]=(Math.random()*2-1)*Math.pow(1-k,4);}}
  const s=AC.createBufferSource();s.buffer=thumpBuf;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=arm?260:150;const gn=AC.createGain();gn.gain.value=1.4*g;s.connect(lp);lp.connect(gn);gn.connect(master);s.start(t);ST.snd++;}catch(e){}}
let heroSndT=0;
function heroHitSnd(j){try{const now=performance.now();if(now-heroSndT<90)return;heroSndT=now;const k=armored(j)?'pick/hit_armor':'pick/hit_flesh';if(SB&&SB[k])heroPlay(k,0.45,0.95+Math.random()*0.1);}catch(e){}}

/* ================= 7. 무기 궤적 ================= */
let trailT=0;
function trail(a,j){const now=performance.now();if(now-trailT<120||typeof hmFlat!=='function')return;trailT=now;const o=a*SN,x=(X[o+3]+ux[j])/2,z=(X[o+5]+uz[j])/2,y=X[o+4]+0.1;
  try{hmFlat(x,y,z,uyaw[a],2.4*(TD[utype[a]].s||1),'#f3e6cc',0.16,{flip:Math.random()<0.5,tilt:(Math.random()-0.5)*0.6,op:0.55});ST.trail++;}catch(e){}}

/* ================= 8. 짧은 슬로 ================= */
let SLOWT=0,slowLast=-1e9,NMT=0,nmLast=-1e9;
if(has('cineSlow')){const _cs=cineSlow;cineSlow=function(){let v=_cs.apply(this,arguments);if(!MON)return v;if(SLOWT>0&&ON.slow)v*=N.SLOW_K;if(NMT>0&&ON.near)v*=N.NM_K;return v;};}

/* ================= 10. 빨간 경고 (텔레그래프) + 11. 니어미스 슬로 =================
   경고: 끝이 뾰족한 칼날 모양(공격자 → 표적)에 줄무늬, 밝은 막대가 공격 순간에 가까워질수록 표적 쪽으로 다가감.
   니어미스: 주인공을 노린 경고가 70% 넘게 찬 뒤, 맞지 않고(체력 5% 넘게 안 잃음) 아슬아슬한 거리로 끝나면 짧게 느려짐. */
const tgTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');
  g.beginPath();g.moveTo(6,256);g.lineTo(58,256);g.lineTo(32,0);g.closePath();const gr=g.createLinearGradient(0,256,0,0);gr.addColorStop(0,'rgba(255,40,20,0.12)');gr.addColorStop(0.6,'rgba(255,45,25,0.55)');gr.addColorStop(1,'rgba(255,110,80,1)');g.fillStyle=gr;g.fill();
  g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,0.45)';for(let y=8;y<256;y+=28)g.fillRect(0,y,64,9);return new THREE.CanvasTexture(c);})();
const TG=[];{const gq=new THREE.PlaneGeometry(1,1);gq.translate(0,0.5,0);gq.rotateX(Math.PI/2);/* 0~1 이 +z(표적 쪽) */
  for(let q=0;q<N.TG_MAX;q++){const g=new THREE.Group(),mk=(o)=>{const m=new THREE.Mesh(gq,new THREE.MeshBasicMaterial(Object.assign({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide},o))/* 보통 섞기 — 더하기 섞기는 풀밭(초록)에서 노랗게 보여서 */);m.renderOrder=7;g.add(m);return m;};
    const m1=mk({map:tgTex,color:0xff2a1a}),m2=mk({color:0xffd0b0});g.visible=false;scene.add(g);TG.push({g,m1,m2,k:-1,v:-1,p:0,life:0,w:1});}}
const NM=new Map();let tgT=0;
const tgHero=()=>{const h=ctrl>=0&&ualive[ctrl]?ctrl:heroIdx;return h>=0&&ualive[h]&&uside[h]===PS?h:-1;};
function tgSet(k,v,p,w){let F=null;for(const T of TG)if(T.life>0&&T.k===k&&T.v===v){F=T;break;}if(!F)for(const T of TG)if(T.life<=0){F=T;break;}if(!F)return;F.k=k;F.v=v;F.p=p;F.w=w;F.life=N.TG_LIFE;}
function tgScan(){const h=tgHero(),V=[];if(h>=0)V.push(h);const R=nearR(),now=performance.now()/1000;
  for(const k of aliveList[PS]){if(V.length>=N.TG_VIC)break;if(utype[k]===TY.GEN&&k!==h&&camD2(ux[k],uz[k])<R*R)V.push(k);}
  if(!V.length)return;
  for(const k of aliveList[1-PS]){const t=utype[k],d=TD[t],gen=t===TY.GEN||t===TY.HERO,chg=!!(d.mount||d.beast);if((!gen&&!chg)||ucap[k])continue;
    for(const v of V){const dx=ux[v]-ux[k],dz=uz[v]-uz[k],dd=Math.hypot(dx,dz)||1e-3;if(dd>N.TG_RANGE)continue;
      const sp=Math.hypot(uvx[k],uvz[k]);let p=-1,kind=0;
      if(chg&&sp>N.TG_CHG_SP&&(uvx[k]*dx+uvz[k]*dz)/(sp*dd)>N.TG_CHG_DOT&&dd/sp<N.TG_CHG_T){p=1-dd/sp/N.TG_CHG_T;kind=1;}
      else if(gen&&dd<d.reach*1.3+0.6&&ucd[k]<N.TG_MEL_T&&(Math.sin(uyaw[k])*dx+Math.cos(uyaw[k])*dz)/dd>0.5){p=1-Math.max(0,ucd[k])/N.TG_MEL_T;}
      if(p<0)continue;tgSet(k,v,p,(kind?1.6:1.2)*(d.s||1));ST.tele++;
      if(v===h){let r=NM.get(k);if(!r){r={minD:dd,imm:0,hit:0,kind,reach:d.reach,hp0:uhp[h],h};NM.set(k,r);}r.imm=Math.max(r.imm,p);r.last=now;r.kind=kind;}}}}
function nmTick(now){const h=tgHero();for(const [k,r] of NM){
  if(h<0||r.h!==h||!ualive[k]){NM.delete(k);continue;}const dd=Math.hypot(ux[h]-ux[k],uz[h]-uz[k]);if(dd<r.minD)r.minD=dd;
  if(now-r.last<0.25)continue;NM.delete(k);/* 경고가 끝남 → 아슬아슬하게 피했나 */
  if(r.hit||r.imm<N.NM_IMM||r.hp0-uhp[h]>umaxhp[h]*N.NM_HP)continue;
  const ok=r.kind?r.minD<N.NM_CHG_D:(r.minD<r.reach*N.NM_MEL&&dd>r.reach*0.9);
  if(ok&&now-nmLast>N.NM_GAP){nmLast=now;NMT=N.NM_T;ST.near++;}}}
function tgDraw(dt){for(const T of TG){if(T.life<=0){if(T.g.visible)T.g.visible=false;continue;}T.life-=dt;const k=T.k,v=T.v;
  if(T.life<=0||!ualive[k]||!ualive[v]||!MON||!ON.tele){T.life=0;T.g.visible=false;continue;}
  const dx=ux[v]-ux[k],dz=uz[v]-uz[k],L=Math.hypot(dx,dz)+0.8,y=X[v*SN+16]+0.06,fade=Math.min(1,T.life/0.08);
  T.g.position.set(ux[k],y,uz[k]);T.g.rotation.y=Math.atan2(dx,dz);T.m1.scale.set(T.w,1,L);T.m2.scale.set(T.w*0.85,1,0.14);T.m2.position.z=Math.min(1,T.p)*(L-0.14);
  T.m1.material.opacity=(0.5+0.4*T.p)*fade;T.m2.material.opacity=(0.55+0.4*T.p)*fade;T.g.visible=true;}}

/* ================= 9. 데미지 숫자 (DOM 묶음) ================= */
const NUMS=[];{const css=document.createElement('style');css.textContent='.hfxn{position:fixed;left:0;top:0;pointer-events:none;z-index:40;font:700 17px "Noto Sans KR",sans-serif;color:#f4ead8;text-shadow:0 0 3px #000,0 1px 2px #000;white-space:nowrap;will-change:transform,opacity;display:none}';document.head.appendChild(css);
  for(let k=0;k<N.NUM_POOL;k++){const d=document.createElement('div');d.className='hfxn';document.body.appendChild(d);NUMS.push({d,t:9,x:0,y:0,z:0});}}
let numCur=0;const V3=new THREE.Vector3();
function numOn(j,v,kill){const n=NUMS[numCur];numCur=(numCur+1)%NUMS.length;const o=j*SN;n.x=X[o];n.y=X[o+1]+0.4;n.z=X[o+2];n.t=0;n.d.textContent=String(Math.max(1,Math.round(v)));n.d.style.color=kill?'#ffd36a':'#f4ead8';n.d.style.display='block';ST.num++;}

/* ================= 맞는 순간: damage 를 감싼다 ================= */
{const _dm=damage;damage=function(j,dmg,nx,nz,kb,up){
  if(!MON)return _dm.apply(this,arguments);
  const a=(typeof SRC!=='undefined'&&SRC>=0)?SRC:(typeof ATK!=='undefined'?ATK:-1);
  if(j<0||!ualive[j]||!isHuman(utype[j]))return _dm.apply(this,arguments);
  if(NM.size&&a>=0){const r=NM.get(a);if(r&&r.h===j)r.hit=1;}/* 노린 놈에게 맞았으면 니어미스 아님 */
  const kA=isKey(a),kJ=isKey(j),melee=a>=0&&a!==j&&(ux[a]-ux[j])**2+(uz[a]-uz[j])**2<20;
  if(ON.kb&&kA&&!kJ&&melee&&kb>0){kb=Math.min(N.KB_CAP,kb*N.KB_MUL);up=(up||0)*N.KB_UP;ST.kb++;}
  const hp0=uhp[j],t=utype[j];
  const r=_dm.call(this,j,dmg,nx,nz,kb,up);
  try{
    const dealt=hp0-uhp[j],kill=!ualive[j];if(dealt<=0&&!kill)return r;if(!nx&&!nz&&!kb)return r;/* 불붙음 같은 지속 피해는 뺀다 */
    const d2=camD2(ux[j],uz[j]),R=nearR();if(d2>R*R)return r;
    /* 주인공·장수가 「때릴」 때가 중심. 주인공·장수가 「맞을」 때는 한 번에 크게(최대 체력의 8% 넘게) 맞을 때만 — 여럿에게 둘러싸여 자잘하게 맞을 때마다 멈추고 흔들리면 조작이 끊긴다 */
    const bigJ=kJ&&(kill||dealt>=umaxhp[j]*N.BIG_J),key=kA||bigJ,close=d2<N.CLOSE*N.CLOSE,gstop=typeof hmStop!=='undefined'&&hmStop>0;/* 원래 있는 필살기 멈춤(hmStop)이 돌고 있으면 겹치지 않게 뺀다 */
    if(!key&&!close)return r;
    const big=(kA&&(kill||t===TY.GEN||t===TY.HERO))||bigJ;
    if(ON.stop&&key&&melee&&!gstop){const ms=kill||t===TY.GEN?N.STOP_KILL_MS:N.STOP_MS;freeze(j,ms);freeze(a,ms);}
    if(ON.shake&&big&&!gstop&&(isHero(a)||kJ||t===TY.GEN)){const l=Math.hypot(nx,nz)||1;shakeAdd(t===TY.GEN||t===TY.HERO?N.SHK_GEN:N.SHK_AMP,nx/l,nz/l);}
    const soldierOk=key||(SOLB>0&&(SOLB--,true));/* 장수 아닌 병사끼리 싸움은 1초에 몇 번만 (번쩍임 과하지 않게) */
    if(ON.flash&&soldierOk)flashOn(j,kill);
    if(ON.part&&soldierOk){let arm=false;try{arm=armored(j);}catch(e){}particles(j,nx,nz,kill,key,arm);}
    if(ON.snd&&key){let arm=false;try{arm=armored(j);}catch(e){}thump(big?1:0.6,arm);if(isHero(a))heroHitSnd(j);}
    if(ON.trail&&isHero(a)&&melee)trail(a,j);
    if(ON.slow&&kill&&t===TY.GEN){const now=performance.now()/1000;if(now-slowLast>N.SLOW_GAP){slowLast=now;SLOWT=N.SLOW_T;ST.slow++;}}
    if(ON.num&&isHero(a))numOn(j,dealt>0?dealt:dmg,kill);
  }catch(e){console.error('hitfx',e);}
  return r;};}

/* ================= 시연 도우미: 주인공 자동 싸움 (타격감 기법 아님 · 기본 끔 · 비교 영상용) =================
   주인공은 원래 손으로 움직여야 싸운다. 영상 찍을 때 같은 행동을 시키려고 가장 가까운 적 쪽으로 W/A/S/D 를 대신 눌러 준다. */
let AUTO=/[?&]auto=1\b/.test(location.search),apT=0,apJ=-1;const AK=['KeyW','KeyS','KeyA','KeyD'];
function apClear(){for(const k of AK)keys[k]=false;try{mouse.L=false;}catch(e){}}
function autoPilot(){const h=heroIdx;if(!running||paused||ended||h<0||!ualive[h]||ctrl!==h){apClear();return;}const now=performance.now();
  if(now-apT>250||apJ<0||!ualive[apJ]){apT=now;let bd=1e9;apJ=-1;for(const k of aliveList[1-PS]){if(ucap[k]||!isHuman(utype[k]))continue;const d=(ux[k]-ux[h])**2+(uz[k]-uz[h])**2;if(d<bd){bd=d;apJ=k;}}}
  apClear();if(apJ<0)return;const dx=ux[apJ]-ux[h],dz=uz[apJ]-uz[h];
  try{if(dx*dx+dz*dz<16){cam.updateMatrixWorld();V3.set(ux[apJ],1,uz[apJ]).project(cam);mouse.x=(V3.x*0.5+0.5)*innerWidth;mouse.y=(-V3.y*0.5+0.5)*innerHeight;mouse.L=true;}else mouse.L=false;}catch(e){}/* 가까우면 왼쪽 클릭 공격을 누른 것처럼 */
  if(dx*dx+dz*dz<2.2)return;
  const fx=-Math.sin(camS.th),fz=-Math.cos(camS.th),f=dx*fx+dz*fz,s=dx*(-fz)+dz*fx,l=Math.hypot(f,s)||1;
  if(f/l>0.38)keys.KeyW=true;else if(f/l<-0.38)keys.KeyS=true;if(s/l>0.38)keys.KeyD=true;else if(s/l<-0.38)keys.KeyA=true;}

/* ================= 매 프레임 (카메라 자리 잡은 바로 뒤, 그리기 전) ================= */
{const _pc=placeCam;placeCam=function(dt){const r=_pc.apply(this,arguments);
  PB=N.P_FRAME;if(SLOWT>0)SLOWT-=dt;if(NMT>0)NMT-=dt;solT+=dt;if(solT>=1){solT=0;SOLB=N.SOL_PER_SEC;}
  try{if(MON&&running&&!paused&&(ON.tele||ON.near)){tgT+=dt;if(tgT>=N.TG_SCAN){tgT=0;tgScan();}if(ON.near)nmTick(performance.now()/1000);}tgDraw(dt);}catch(e){console.error('hitfx tele',e);}
  if(AUTO)autoPilot();
  if(SHK){SHK.t+=dt;if(SHK.t>=SHK.T||!MON||!ON.shake)SHK=null;else{const k=SHK.t/SHK.T,env=(1-k)*(1-k),w=Math.sin(SHK.t*N.SHK_HZ*6.283)*SHK.a*env;
    cam.position.x+=SHK.dx*w-SHK.dz*w*0.35;cam.position.z+=SHK.dz*w+SHK.dx*w*0.35;cam.position.y+=Math.cos(SHK.t*N.SHK_HZ*4.7)*SHK.a*env*0.4;}}/* 더하기만 — 다음 프레임 placeCam 이 원래 자리로 다시 놓는다 */
  for(const F of FL){if(!F.m.visible)continue;F.t+=dt;if(F.t>=F.T||F.i<0||!MON||!ON.flash){F.m.visible=false;continue;}const o=F.i*SN,k=F.t/F.T;F.m.position.set(X[o+3],X[o+4]+0.05,X[o+5]);F.m.scale.setScalar(F.s*(0.85+0.3*k));F.m.material.opacity=N.FL_OP*(1-k)*(1-k);}
  let any=false;for(const n of NUMS)if(n.t<N.NUM_T){any=true;break;}
  if(any){cam.updateMatrixWorld();const W=innerWidth,Hh=innerHeight;for(const n of NUMS){if(n.t>=N.NUM_T){if(n.d.style.display!=='none')n.d.style.display='none';continue;}n.t+=dt;const k=n.t/N.NUM_T;V3.set(n.x,n.y+k*0.9,n.z).project(cam);
    if(V3.z>1||!MON||!ON.num){n.t=9;n.d.style.display='none';continue;}n.d.style.transform=`translate(${(V3.x*0.5+0.5)*W-10}px,${(-V3.y*0.5+0.5)*Hh-12}px) scale(${k<0.12?1.35-k*3:1})`;n.d.style.opacity=String(k<0.6?1:1-(k-0.6)/0.4);}}
  return r;};}

/* ================= 판 (켜고 끄기) — 주소에 ?hfxp=1 일 때만 보임 ================= */
let paint=()=>{};
function setM(v){MON=v;if(!MON){FZ.clear();SHK=null;SLOWT=0;NMT=0;NM.clear();}save();paint();}
setInterval(()=>{STS=Object.assign({},ST);for(const k in ST)ST[k]=0;window.HFX_STAT=Object.assign({on:MON},STS);},1000);
if(PANEL){
const css=document.createElement('style');css.textContent=`
#hfxp{position:fixed;right:10px;bottom:10px;z-index:60;width:330px;max-width:calc(100vw - 20px);background:rgba(20,22,18,.9);color:#efe9da;border:1px solid #6b5a3a;border-radius:8px;font:13px "Noto Sans KR",sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.5)}
#hfxp .hd{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #3d3628;cursor:pointer;user-select:none}
#hfxp .hd b{flex:1;font-size:14px}
#hfxp .mb{border:0;border-radius:6px;padding:6px 10px;font:700 13px "Noto Sans KR",sans-serif;cursor:pointer}
#hfxp .mb.on{background:#b8862e;color:#1a140a}#hfxp .mb.off{background:#4a4a46;color:#ddd}
#hfxp .bd{padding:6px 10px 8px;max-height:60vh;overflow:auto}#hfxp.min .bd{display:none}
#hfxp label{display:grid;grid-template-columns:18px 1fr;gap:2px 6px;padding:5px 0;border-bottom:1px dashed #33302a;cursor:pointer}
#hfxp label i{grid-column:2;font-style:normal;color:#b9b0a0;font-size:11.5px;line-height:1.35}
#hfxp .ft{padding-top:6px;color:#cfc6b4;font-size:12px;line-height:1.5}
#hfxp .ft button{margin-top:4px;background:#3c3a33;color:#efe9da;border:1px solid #6b5a3a;border-radius:5px;padding:4px 8px;font:12px "Noto Sans KR",sans-serif;cursor:pointer}
#hfxp.dis label{opacity:.45}`;document.head.appendChild(css);
const P=document.createElement('div');P.id='hfxp';
P.innerHTML=`<div class="hd"><b>타격감</b><button class="mb" id="hfxm"></button><span id="hfxx" title="접기/펴기">▾</span></div><div class="bd">${FX.map(f=>`<label><input type="checkbox" data-k="${f[0]}"><span>${f[1]} <small style="color:#8f8676">(기본 ${f[3]?'켬':'끔'})</small></span><i>${f[2]}</i></label>`).join('')}
<div class="ft"><span id="hfxs">-</span><br><button id="hfxb">전/후 fps 재기 (각 10초)</button> <span id="hfxr"></span><br><button id="hfxa"></button> <small>(시연용, 타격감 기법 아님)</small><br><small>F8 = 전·후 바로 바꾸기 · 주소에 ?hfx=0 이면 전, ?hfx=1 이면 후로 열림</small></div></div>`;
document.body.appendChild(P);
const mb=P.querySelector('#hfxm');
paint=function(){mb.textContent=MON?'후: 타격감 켬':'전: 원래대로';mb.className='mb '+(MON?'on':'off');P.classList.toggle('dis',!MON);for(const c of P.querySelectorAll('input[data-k]'))c.checked=!!ON[c.dataset.k];}
mb.onclick=e=>{e.stopPropagation();setM(!MON);};
P.querySelector('.hd').onclick=()=>{P.classList.toggle('min');P.querySelector('#hfxx').textContent=P.classList.contains('min')?'▸':'▾';};
for(const c of P.querySelectorAll('input[data-k]'))c.onchange=()=>{ON[c.dataset.k]=c.checked?1:0;save();};
addEventListener('keydown',e=>{if(e.code==='F8'){e.preventDefault();setM(!MON);}});
for(const ev of ['mousedown','pointerdown','wheel','keydown','click'])P.addEventListener(ev,e=>e.stopPropagation());
paint();
{const ab=P.querySelector('#hfxa');const ap=()=>{ab.textContent=AUTO?'주인공 자동 싸움: 켬':'주인공 자동 싸움: 끔';};ab.onclick=()=>{AUTO=!AUTO;if(!AUTO)apClear();ap();};ap();}

/* ---- fps 와 1초 사이 횟수 ---- */
let fr=0,t0=performance.now(),FPS=0;(function f(){requestAnimationFrame(f);fr++;})();
setInterval(()=>{const t=performance.now();FPS=fr*1000/(t-t0);fr=0;t0=t;
  let hum=0;try{for(let i=0;i<NU;i++)if(ualive[i]&&isHuman(utype[i]))hum++;}catch(e){}
  const s=P.querySelector('#hfxs');s.textContent=`fps ${FPS.toFixed(0)} · 병사 ${hum.toLocaleString()} · 1초에 멈춤 ${STS.stop}·흔들 ${STS.shake}·번쩍 ${STS.flash}·입자 ${STS.part}·소리 ${STS.snd}·경고 ${STS.tele}·니어미스 ${STS.near}`;
  window.HFX_STAT=Object.assign({fps:FPS,hum,on:MON},STS);},1000);

/* ---- 전/후 fps 재기: 전 10초 → 후 10초 (같은 판에서 바로 이어서) ---- */
P.querySelector('#hfxb').onclick=()=>{const out=P.querySelector('#hfxr');const keep=MON;const res={};let phase=0;const seq=[false,true];
  const run=()=>{if(phase>=2){setM(keep);out.textContent=`전 ${res[0].toFixed(1)} / 후 ${res[1].toFixed(1)} fps`;window.HFX_BENCH={before:res[0],after:res[1]};try{localStorage.setItem('hfx_bench',JSON.stringify({t:Date.now(),before:res[0],after:res[1]}));}catch(e){}return;}
    setM(seq[phase]);out.textContent=(seq[phase]?'후':'전')+' 재는 중…';let n=0,ts=performance.now(),skip=1;
    (function f(){const now=performance.now();if(skip&&now-ts<1000){requestAnimationFrame(f);return;}if(skip){skip=0;ts=now;}n++;if(now-ts<10000){requestAnimationFrame(f);return;}res[phase]=n*1000/(now-ts);phase++;run();})();};
  run();};
}
window.HFX={ON,N,set:(k,v)=>{ON[k]=v?1:0;save();paint();},nm:NM,tg:TG,master:v=>setM(!!v),auto:v=>{AUTO=!!v;if(!AUTO)apClear();},ver:VER};
console.log('hitfx',VER,'ready, 후=',MON);
})();
