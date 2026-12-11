/* 조선입지전 — 행군과 주둔 (사용자 요청 11/17)
   · 고을에 군대가 있으면 고을 옆에 군기·병사·병력 패를 세운다 (토탈워 삼국 캠페인 지도처럼)
   · 주인공이 군대를 거느리고 움직이면 지도 위로 군기를 앞세운 행렬이 걸어간다
   · 가는 길에 적(산적·왜구·여진·범 등)을 만나면 그 자리에서 바로 싸움이 벌어진다 */
'use strict';
(function(){
const MIMG=['u_spear','u_bow','u_cav','u_gun','u_shield','a_spear','a_bow','a_cav','a_gun','a_shield'];
function mImg(n){if(!IMG[n]&&typeof loadImg==='function')loadImg(n,'img/'+n+'.webp');const im=IMG[n];return im&&im.complete&&im.naturalWidth?im:null;}
function heroName(){const p=G.p;return(p&&p.name)||'주인공';}
function armyMix(){const a=army();const out=[];const cav=(a.cav||0)+(a.lcav||0)+(a.hcav||0);let bow=0,gun=0,sp=0;for(const u of UNITS){const n=a[u.k]||0;if(!n)continue;if(u.horse)continue;if(/gun|rifle|조총|소총/.test(u.k+(u.n||'')))gun+=n;else if(/bow|궁|노/.test(u.k+(u.n||'')))bow+=n;else sp+=n;}
  sp+=a.raw||0;const tot=Math.max(1,sp+bow+gun+cav);return{sp:sp/tot,bow:bow/tot,gun:gun/tot,cav:cav/tot};}
// 깃발: 장대 + 나라색 깃발 + 글자
function flag(g,x,y,k,col,ch,wave){const H=34*k;g.strokeStyle='#3a2414';g.lineWidth=2*k;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-H);g.stroke();
  g.fillStyle='#d8b24a';g.beginPath();g.arc(x,y-H,2.2*k,0,7);g.fill();const w=16*k,h=12*k,t=performance.now()/260;
  g.fillStyle=col;g.strokeStyle='rgba(20,10,4,.8)';g.lineWidth=1*k;g.beginPath();g.moveTo(x,y-H+2*k);
  for(let i=0;i<=6;i++){const u=i/6;g.lineTo(x+w*u,y-H+2*k+Math.sin(t+u*4)*(wave?2.2:1)*k*u);}
  for(let i=6;i>=0;i--){const u=i/6;g.lineTo(x+w*u,y-H+2*k+h+Math.sin(t+u*4)*(wave?2.2:1)*k*u);}g.closePath();g.fill();g.stroke();
  g.fillStyle='#fff3cf';g.font=`700 ${8.5*k}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(ch,x+w*0.5,y-H+2*k+h/2+Math.sin(t+2)*k);}
function plate(g,x,y,k,txt,col,sub){g.font=`700 ${10.5*k}px "Gowun Batang",serif`;const tw=g.measureText(txt).width;const w=tw+10*k,h=14*k;
  g.fillStyle='rgba(18,12,8,.82)';g.fillRect(x-w/2,y,w,h);g.fillStyle=col;g.fillRect(x-w/2,y,3*k,h);g.fillStyle='#f6e7b8';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x+1.5*k,y+h/2+0.5*k);
  if(sub!=null){const f=Math.max(0,Math.min(1,sub));g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-w/2,y+h,w,3*k);g.fillStyle='#7fd06a';g.fillRect(x-w/2,y+h,w*f,3*k);}}
function sprite(g,im,x,y,h,dir){if(!im)return;const w=h*im.naturalWidth/im.naturalHeight;g.save();g.translate(x,y);if(dir<0)g.scale(-1,1);g.drawImage(im,-w/2,-h,w,h);g.restore();}

/* ---------- 행군 행렬 (주인공 + 군대) ---------- */
if(typeof drawToken==='function'){const _dt=drawToken;drawToken=function(g,x,y,k){
  let n=0;try{n=armyTotal();}catch(e){}
  if(!n||UI.moverSea){_dt(g,x,y,k);return;}
  const dir=UI.moverDir||1,moving=!!UI.mover,t=performance.now();const mix=armyMix();
  const figs=Math.max(2,Math.min(9,Math.round(Math.log2(n/50+1)*1.6)));const col=nationColor('player');
  // 대열: 주인공 뒤로 두 줄
  const list=[];for(let i=0;i<figs;i++){const r=Math.random;const q=(i*0.618)%1;const kind=q<mix.cav?'cav':q<mix.cav+mix.gun?'gun':q<mix.cav+mix.gun+mix.bow?'bow':'spear';list.push(kind);}
  const sp=15*k;for(let i=figs-1;i>=0;i--){const row=i%2,col2=(i>>1)+1;const bx=x-dir*(col2*sp+row*sp*0.5),by=y+(row?4*k:-3*k);const kind=list[i];
    const bob=moving?Math.abs(Math.sin(t/120+i))*2*k:0;const im=mImg((moving?'a_':'u_')+kind)||mImg('u_'+kind)||mImg('u_spear');
    g.fillStyle='rgba(20,12,6,.3)';g.beginPath();g.ellipse(bx,by,7*k,2.4*k,0,0,7);g.fill();sprite(g,im,bx,by-bob,(kind==='cav'?32:27)*k,dir);}
  // 장수 깃발 (나라색, 주인공 이름 첫 글자)
  _dt(g,x,y,k);
  flag(g,x-dir*17*k,y+1*k,k*1.35,col,heroName().slice(0,1),moving);
  plate(g,x-dir*figs*sp*0.3,y-74*k,k,`${heroName()} 군 ${fmt(n)}`,col,typeof armySupF==='function'?0.4+0.6*armySupF():null);};}

/* ---------- 고을 주둔군 ---------- */
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(!G||!G.p||UI.mode==='world')return r;if(CAM.z<3.2)return r;
  const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);const k=1/CAM.z;
  const vx=W/z,vy=H/z,x0=CAM.x-vx/2,y0=CAM.y-vy/2;
  for(const c of Object.values(G.cities)){const s=c.soldiers||0;if(s<50)continue;if(typeof cityVisible==='function'&&!cityVisible(c))continue;const[x,y]=cityXY(c);if(x<x0-40||x>x0+vx+40||y<y0-40||y>y0+vy+40)continue;
    const R0=(typeof HX!=='undefined'&&HX.R)||12;if(c.id===G.p.city&&!UI.mover&&armyTotal()>0)continue;const gx=x-R0*1.0,gy=y+R0*0.1;const col=nationColor(c.owner);
    g.fillStyle='rgba(20,12,6,.32)';g.beginPath();g.ellipse(gx,gy,12*k,3.5*k,0,0,7);g.fill();
    sprite(g,mImg('u_shield')||mImg('u_spear'),gx-4*k,gy,25*k,1);sprite(g,mImg('u_spear'),gx+7*k,gy+2*k,26*k,-1);
    flag(g,gx-13*k,gy+1*k,k*1.05,col,((NATIONS[c.owner]||{}).n||'').slice(0,1)||'軍',false);
    plate(g,gx,gy-50*k,k*0.9,`수비 ${fmt(s)}`,col,c.wall!=null?Math.min(1,(c.wall||0)/100):null);}
  g.restore();}catch(e){console.error(e);}return r;};}

/* ---------- 가다가 적을 만나면 그 자리에서 싸운다 ---------- */
function nearThreat(x,y){const R0=(typeof HX!=='undefined'&&HX.R)||8;for(const h of (UI.thHits||[])){if(Math.hypot(h.x-x,h.y-y)<h.r+R0*0.9&&threats().includes(h.th))return h.th;}return null;}
async function contact(th){const T=THREATS[th.k];sfx('clash');await say(`행군 중 ${jo(T.n,'과')} 맞닥뜨렸다! 그 자리에서 진을 펴고 싸운다.`);try{await fightThreat(th);}catch(e){console.error(e);}}
if(typeof animTravel==='function'){const _at=animTravel;animTravel=async function(ids){
  let n=0;try{n=armyTotal();}catch(e){}
  if(!n||typeof threats!=='function'||UI.forceBoat/*C-027 1207: 해상 이동(sea.js·polish.js 가 forceBoat 를 켬) 중에는 육상 도적·호랑이와 맞닥뜨리지 않는다(해적은 sea.js 가 따로 굴림)*/)return _at(ids);
  if(UI.mode!=='map'||!HEX){// 지도를 안 보고 있어도: 길목 고을 근처의 적과 마주친다
    for(const id of ids.slice(1)){const c=G.cities[id];if(!c)continue;const th=threats().find(t=>{const[lon,lat]=threatPos(t);return Math.hypot(lon-c.lon,lat-c.lat)<0.35&&!THREATS[t.k].locust;});if(th){await contact(th);if(armyTotal()<=0)return;}}return;}
  const cells=hexChain(ids);if(cells.length<2)return;const hrs=UI.travelHrs||0;const dur=hrs?Math.min(7000,Math.max(1400,600+cells.length*70+hrs*90)):Math.min(5200,900+cells.length*140);let el=0,last=performance.now();const met=new Set();
  if(hrs&&typeof gH==='function')UI.hAnim={from:gH(),to:gH()+hrs,t0:performance.now(),dur};let md=1e9;
  while(el<dur){await new Promise(res=>requestAnimationFrame(res));const now=performance.now();el+=Math.min(50,now-last);last=now;const kk=Math.min(1,el/dur);const f=kk*(cells.length-1);const a=Math.floor(f),b=Math.min(cells.length-1,a+1);const[ax,ay]=hexXY(cells[a]),[bx,by]=hexXY(cells[b]);const u=f-a;
    UI.mover=[ax+(bx-ax)*u,ay+(by-ay)*u];if(Math.abs(bx-ax)>0.01)UI.moverDir=bx>ax?1:-1;UI.moverSea=!HEX.land[cells[a]]&&!HEX.land[cells[b]];CAM.x+=(UI.mover[0]-CAM.x)*0.12;CAM.y+=(UI.mover[1]-CAM.y)*0.12;
    if(UI.hAnim)UI.hAnim.t0=performance.now()-el;try{if(hrs){const hh=Math.floor(nowHour());$('#tb-date').textContent=`${reignLabel()} · ${G.y}년 ${G.m}월 ${G.d}일 · ${clockStr(hh)}`;}}catch(e){}
    for(const h of (UI.thHits||[]))md=Math.min(md,Math.hypot(h.x-UI.mover[0],h.y-UI.mover[1])-h.r);
    const th=nearThreat(UI.mover[0],UI.mover[1]);if(th&&!met.has(th)&&!THREATS[th.k].locust){met.add(th);await contact(th);if(armyTotal()<=0)break;last=performance.now();}}
  window._marchMD=md;
  UI.mover=null;UI.moverSea=false;};}
// 군대를 거느리면 「길목에 적이 버티고 있다」 미리 묻지 않고, 행군하다 실제로 마주친 자리에서 싸운다
if(typeof threats==='function'){const _th=threats;threats=function(){if(UI._skipPre){UI._skipPre=false;return [];}return _th.apply(this,arguments);};}
if(typeof travel==='function'){const _tv=travel;travel=async function(to){let n=0;try{n=armyTotal();}catch(e){}UI._skipPre=n>0;try{return await _tv.apply(this,arguments);}finally{UI._skipPre=false;}};}

/* ---------- 마을(고을 안) 화면: 새 건물 자리 · 병영 연병장의 수비군 · 어귀 보초 (사용자 요청 11/17) ---------- */
const TOWN_EXTRA=['cctv','power','multicul','foodhub','prison','hospital','school','factory'];
if(typeof townLayout==='function'){const _tl=townLayout;townLayout=function(city){const L=_tl.apply(this,arguments);try{const N=TOWN.N;const cc=L.mid+0.5;
  // 1) 그림이 있는데 아직 마을에 안 그려진 건물(발전소·CCTV 관제소 등)을 빈 땅에 세운다
  for(const b of TOWN_EXTRA){if(!city.bld.includes(b)||L.objs.some(o=>o.type==='b'&&o.id===b)||!BUILD[b])continue;const B=L.objs.filter(o=>o.type==='b');const cand=[];
    for(let x=1.6;x<=N-1.6;x+=0.5)for(let y=1.6;y<=N-1.6;y+=0.5){if(x<3.4&&y<3.4)continue;if(city.port&&x>N-3)continue;if(L.road&&L.road.has(Math.floor(x)+','+Math.floor(y)))continue;if(B.every(o=>Math.hypot(o.gx-x,o.gy-y)>=2.6))cand.push([x,y]);}
    if(!cand.length)continue;cand.sort((a,c)=>Math.hypot(a[0]-cc,a[1]-cc)-Math.hypot(c[0]-cc,c[1]-cc));const[sx,sy]=cand[0];
    L.objs=L.objs.filter(o=>!((o.type==='h'||o.type==='t')&&Math.hypot(o.gx-sx,o.gy-sy)<1.7));L.objs.push({type:'b',id:b,gx:sx,gy:sy});}
  // 2) 수비군: 병영 앞 연병장에 대오 (수비 병력에 비례) · 사거리 어귀 보초
  L.objs=L.objs.filter(o=>!o.gar);const s=city.soldiers||0;const br=L.objs.find(o=>o.type==='b'&&o.id==='barracks');
  if(br&&s>0){const n=Math.max(2,Math.min(24,Math.round(s/150)));const cols=Math.min(6,n);const kinds=['u_spear','u_shield','u_bow','u_gun'];const bx=br.gx+(br.gx<cc?1.6:-1.6),by=br.gy+1.4;
    for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols;L.objs.push({type:'prop',gar:1,k:kinds[r%kinds.length],gx:Math.max(0.4,Math.min(N-0.4,bx+c*0.5-cols*0.25)),gy:Math.max(0.4,Math.min(N-0.4,by+r*0.5)),span:0.48});}}
  if(s>=200)for(const[gx,gy]of[[L.mid-0.2,N-0.35],[L.mid+1.2,N-0.35],[N-0.35,L.mid-0.2],[N-0.35,L.mid+1.2]])L.objs.push({type:'prop',gar:1,k:'u_spear',gx,gy,span:0.5});
  }catch(e){console.error(e);}return L;};}
for(const n of ['u_spear','u_shield','u_bow','u_gun'])mImg(n);
if(typeof drawTown==='function'){const _dt=drawTown;drawTown=function(cv,G2,UIST,t){try{const c=G.cities[G.p.city];const k=c?Math.round((c.soldiers||0)/150)+':'+c.bld.length:'';if(UIST._garK!==k){UIST._garK=k;UIST.layout=null;}}catch(e){}return _dt.apply(this,arguments);};}
window.marchDebug={armyMix,nearThreat};
})();
