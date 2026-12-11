/* 조선입지전 — 하루 24시간 · 해와 달의 빛 · 비와 눈 · 날씨에 따른 길 막힘 · 전투 보기/결과만 보기 */
'use strict';
/* ---------- 시계 ---------- */
function gH(){if(!G)return 9;if(G.h==null)G.h=8;return G.h;}
// 지금 시각(소수): 길을 가는 동안에는 애니메이션에 맞춰 시간이 흐른다
function nowHour(){const a=UI.hAnim;if(a){const k=Math.min(1,(performance.now()-a.t0)/a.dur);return(a.from+(a.to-a.from)*k)%24;}return gH()+(UI.hMin||0);}
function clockStr(h){h=h==null?gH():h;h=Math.floor(h)%24;if(h===0)return'자정';if(h===12)return'정오';const ap=h<5?'새벽':h<12?'오전':h<18?'오후':'밤';const hh=h%12===0?12:h%12;return`${ap} ${hh}시`;}
const SIJIN=['자','축','인','묘','진','사','오','미','신','유','술','해'];
function sijin(h){return SIJIN[Math.floor(((h==null?gH():h)+1)%24/2)]+'시';}
function fmtDur(hrs){const d=Math.floor(hrs/24),h=hrs%24;return(d?d+'일 ':'')+(h?h+'시간':'').trim()||'1시간';}
async function passHours(n){n=Math.max(0,Math.round(n));for(let i=0;i<n;i++){G.h=gH()+1;if(G.h>=24){G.h=0;UI.hRoll=true;try{await passDays(1);}finally{UI.hRoll=false;}}}refresh();}
// 해 뜨고 지는 시각 (계절에 따라 다르다) · 해의 높이와 방향
function sunTimes(m){const s=seasonIdx(m==null?G.m:m);return[[6,18.6],[5.2,19.6],[6.3,18.2],[7.4,17.4]][s];}
function sunAt(h){const[r,s]=sunTimes();const k=(h-r)/(s-r);const alt=k>=0&&k<=1?Math.sin(Math.PI*k):-Math.min(1,Math.min(Math.abs(h-r),Math.abs(h-s-(h<r?-24:0)))/3)*0.6;
  const az=Math.PI*0.5+Math.PI*Math.max(0,Math.min(1,k));return{alt,az,k};} // az: 동(π/2) → 남(π) → 서(3π/2)
// 달: 게임의 달은 30일 — 1일 그믐(삭), 15일 보름. 달은 해보다 하루 0.8시간씩 늦게 뜬다
function moonInfo(h){const d=G?G.d:15;const ph=((d-1)/29.53)%1;const illum=(1-Math.cos(2*Math.PI*ph))/2;const off=ph*24;const[r,s]=sunTimes();
  let mh=(h-off-r+48)%24;const span=s-r+1.5;const up=mh<=span;const alt=up?Math.sin(Math.PI*mh/span):0;
  const name=illum<0.04?'그믐':ph<0.22?'초승달':ph<0.3?'상현달':ph<0.47?'차오르는 달':ph<0.53?'보름달':ph<0.7?'기우는 달':ph<0.78?'하현달':'그믐달';return{illum,alt,name,ph};}
/* ---------- 날씨 ---------- */
const WX={clear:{n:'맑음',ic:'☀',land:1,sea:1},cloud:{n:'흐림',ic:'☁',land:1,sea:1},rain:{n:'비',ic:'☂',land:1.25,sea:1.1},storm:{n:'큰비',ic:'⛈',land:1.6,sea:1.5},
  jang:{n:'장맛비',ic:'☔',land:1.35,sea:1.2},typhoon:{n:'태풍',ic:'🌀',land:1.8,sea:Infinity},snow:{n:'눈',ic:'❄',land:1.4,sea:1.1},blizzard:{n:'폭설',ic:'🌨',land:2.2,sea:1.3,pass:true}};
function wxRoll(){const m=G.m,s=seasonIdx(m);const r=Math.random();
  if(s===1){if((m===5||m===6)&&r<0.5)return'jang';if(m===6&&r<0.56)return'typhoon';if(r<0.62)return r<0.1?'storm':'rain';return r<0.8?'cloud':'clear';}
  if(s===2){if(m===7&&r<0.06)return'typhoon';if(r<0.16)return'rain';return r<0.36?'cloud':'clear';}
  if(s===3){if(m>=11&&r<0.08)return'blizzard';if(m>=11&&r<0.42)return'snow';if(m===10&&r<0.14)return'rain';if(m===10&&r<0.24)return'snow';return r<0.6?'cloud':'clear';}
  if(m===1&&r<0.18)return'snow';if(r<0.16)return'rain';return r<0.4?'cloud':'clear';}
function wxNow(){if(!G)return WX.clear;const key=G.y*400+G.m*31+G.d;if(!G.wx||G.wx.day!==key){G.wx={day:key,k:wxRoll()};}return WX[G.wx.k]?Object.assign({k:G.wx.k},WX[G.wx.k]):Object.assign({k:'clear'},WX.clear);}
// 길에 날씨를 먹인다 (주인공의 길에만): 비·눈이면 느려지고, 폭설에 산길이 막히고, 태풍에 뱃길이 끊긴다
function routeMountain(r){try{const h=hexRoute(r);if(!h||!h.path)return false;return h.path.some(j=>HEX.ter[j]===17||HEX.ter[j]===16);}catch(e){return false;}}
{const _ed=edgeDays;edgeDays=function(r){const d=_ed(r);if(!G||!G.p||!UI.wxHero)return d;const w=wxNow();if(r.sea){if(w.sea===Infinity)return Infinity;return d*w.sea;}if(w.pass&&routeMountain(r))return Infinity;return d*w.land;};}
function heroWx(fn){const o=UI.wxHero;UI.wxHero=1;try{return fn();}finally{UI.wxHero=o;}}
// 고을 창: 날씨로 길이 막히면 이유를 알려 준다
{const _cw=cityWin;cityWin=function(ct){heroWx(()=>_cw(ct));try{if(!ct||ct.id===G.p.city)return;const w=wxNow();if(heroWx(()=>findPath(G.p.city,ct.id)))return;const box=document.querySelector('#win .win-body')||document.querySelector('#win');if(box&&(w.k==='typhoon'||w.k==='blizzard')){const n=document.createElement('p');n.className='note';n.textContent=w.k==='typhoon'?'🌀 태풍으로 뱃길이 모두 끊겼다. 바람이 잦아들 때까지 기다리자.':'🌨 폭설로 산을 넘는 길이 막혔다. 눈이 그치면 다시 열린다.';box.prepend(n);}}catch(e){}};}
/* ---------- 길 떠나기: 시간 단위로 흐른다 ---------- */
function pathExact(path){let d=0;for(let i=1;i<path.length;i++){const e=adj(path[i-1]).find(([v])=>v===path[i]);if(e)d+=edgeDays(e[1]);}return d;}
{const _tr=travel;travel=async function(to){if(!G||!G.p)return _tr(to);UI.wxHero=1;let r;try{r=findPath(G.p.city,to);}catch(e){r=null;}
  if(!r){UI.wxHero=0;const w=wxNow();toast(w.k==='typhoon'?'태풍으로 뱃길이 끊겨 갈 수 없다':w.k==='blizzard'?'폭설로 산길이 막혀 갈 수 없다':'갈 수 있는 길이 없다');return;}
  const exact=pathExact(r.path);const ratio=exact/Math.max(1,r.days);const w=wxNow();const T={ratio,hrs:0,used:false};UI.travelHrs=Math.max(1,Math.round(exact*24));
  const _pd=passDays,_say=say;
  passDays=async function(n){if(!T.used&&UI.travelHrs!==undefined){T.used=true;T.hrs=Math.max(1,Math.round(n*24*ratio));UI.hAnim=null;return passHours(T.hrs);}return _pd.apply(this,arguments);};
  say=function(t,...a){if(T.used&&typeof t==='string'){const m=t.match(/^(\d+)일 만에 (.+)에 도착했다\.$/);if(m)t=`${fmtDur(T.hrs)} 걸려 ${m[2]}에 닿았다. 지금은 ${clockStr()}(${sijin()})이다.${w.land>1?` (${w.n} 때문에 길이 더뎠다)`:''}`;}return _say.call(this,t,...a);};
  try{return await _tr(to);}finally{passDays=_pd;say=_say;UI.wxHero=0;UI.travelHrs=0;UI.hAnim=null;}};}
// 지도 위 이동: 걸린 시간만큼 해와 달이 움직이는 것이 보이도록 조금 천천히
{const _at=animTravel;animTravel=async function(ids){const hrs=UI.travelHrs||0;if(UI.mode!=='map'||!HEX||!hrs)return _at(ids);
  const cells=hexChain(ids);if(cells.length<2)return;const dur=Math.min(7000,Math.max(1400,600+cells.length*70+hrs*90));const t0=performance.now();UI.hAnim={from:gH(),to:gH()+hrs,t0,dur};
  await new Promise(res=>{const st=()=>{const k=Math.min(1,(performance.now()-t0)/dur);const f=k*(cells.length-1);const a=Math.floor(f),b=Math.min(cells.length-1,a+1);const[ax,ay]=hexXY(cells[a]),[bx,by]=hexXY(cells[b]);const u=f-a;UI.mover=[ax+(bx-ax)*u,ay+(by-ay)*u];if(Math.abs(bx-ax)>0.01)UI.moverDir=bx>ax?1:-1;UI.moverSea=!HEX.land[cells[a]]&&!HEX.land[cells[b]];CAM.x+=(UI.mover[0]-CAM.x)*0.12;CAM.y+=(UI.mover[1]-CAM.y)*0.12;
    try{const hh=Math.floor(nowHour());$('#tb-date').textContent=`${reignLabel()} · ${G.y}년 ${G.m}월 ${G.d}일 · ${clockStr(hh)}`;}catch(e){}
    if(k<1)requestAnimationFrame(st);else{UI.mover=null;UI.moverSea=false;res();}};st();});}}
// 마을 안에서 건물을 오가면 한 시간씩 흐른다 (밤 11시를 넘기지는 않는다 — 날짜는 쉬거나 길을 떠날 때 바뀐다)
{const _ob=openBuilding;openBuilding=function(id,quiet){if(G&&G.p&&!quiet&&gH()<23){G.h=gH()+1;}const r=_ob.apply(this,arguments);try{refresh();}catch(e){}return r;};}
// 쉬고 나면 아침이다
{const _pd=passDays;passDays=async function(n){const r=await _pd.apply(this,arguments);if(n>=1&&!UI.hRoll&&G&&G.p&&!UI.hAnim)G.h=7;return r;};}
// 윗줄: 날짜 · 시각 · 날씨 · 달
{const _rf=refresh;refresh=function(){_rf();try{if(!G||!G.p)return;const w=wxNow();$('#tb-date').textContent+=` · ${clockStr()}`;const s=$('#tb-season');if(s){const night=sunAt(gH()).alt<0;const mi=moonInfo(gH());s.textContent=`${w.ic} ${w.n}${night&&mi.alt>0&&mi.illum>0.05?' · '+mi.name:''}`;s.title=`날씨: ${w.n}${w.land>1?` · 뭍길 ${w.land}배`:''}${w.sea===Infinity?' · 뱃길 끊김':w.sea>1?` · 뱃길 ${w.sea}배`:''}${w.pass?' · 산길 막힘':''}`;}}catch(e){}};}

/* ---------- 빛과 어둠: 해의 방향(지구 자전)에 따른 산 그림자 + 낮밤 색 + 달빛 ---------- */
const SHADE={cv:null,key:'',E:null,cols:0,rows:0,L0:0,A1:0,st:0};
function shadeGrid(){if(SHADE.E)return;const st=0.05;const L0=MAP.LON0,L1=MAP.LON1,A0=MAP.LAT0,A1=MAP.LAT1;const cols=Math.ceil((L1-L0)/st),rows=Math.ceil((A1-A0)/st);const E=new Float32Array(cols*rows);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)E[r*cols+c]=elevAt(L0+c*st,A1-r*st);Object.assign(SHADE,{E,cols,rows,L0,A1,st});}
function shadeCanvas(az,alt){const key=Math.round(az*20)+':'+Math.round(alt*20);if(SHADE.cv&&SHADE.key===key)return SHADE.cv;shadeGrid();const{E,cols,rows}=SHADE;
  const cv=SHADE.cv||document.createElement('canvas');cv.width=cols;cv.height=rows;const g=cv.getContext('2d');const im=g.createImageData(cols,rows);const D=im.data;
  // 해 쪽 벡터 (화면: 오른쪽=동, 위=북). az: 동 π/2, 남 π, 서 3π/2
  const sx=Math.sin(az),sy=-Math.cos(az);const sz=Math.max(0.12,alt);const ex=2.2;
  for(let r=1;r<rows-1;r++)for(let c=1;c<cols-1;c++){const i=r*cols+c;const e=E[i];if(e<=0.05){D[i*4+3]=0;continue;}
    const dx=(E[i+1]-E[i-1])*ex,dy=(E[i-cols]-E[i+cols])*ex;const nl=Math.hypot(dx,dy,1);const l=(-dx*sx-dy*sy+sz)/nl/Math.hypot(sx,sy,sz);
    if(l<0.5){const a=Math.min(115,(0.5-l)*240);D[i*4]=18;D[i*4+1]=20;D[i*4+2]=40;D[i*4+3]=a;}else if(l>0.8&&alt>0){D[i*4]=255;D[i*4+1]=236;D[i*4+2]=180;D[i*4+3]=Math.min(60,(l-0.8)*240);}}
  g.putImageData(im,0,0);SHADE.cv=cv;SHADE.key=key;return cv;}
function skyTone(h){const sun=sunAt(h),moon=moonInfo(h);const alt=sun.alt;let col,a;
  if(alt>0.35){col=[255,250,235];a=0;}else if(alt>0){const k=alt/0.35;col=[255,150,70];a=0.22*(1-k);}
  else{const deep=Math.min(1,-alt/0.35);const ml=moon.alt>0?moon.illum*Math.min(1,moon.alt*2):0;col=[14,22,58];a=(0.18+0.5*deep)*(1-0.42*ml);}
  return{col,a,sun,moon};}
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(G&&G.p&&UI.mode!=='world'&&G.settings&&G.settings.light===false)return r;if(!G||!G.p||UI.mode==='world')return r;
   const h=nowHour();const sun=sunAt(h);const moon=moonInfo(h);const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;
   // 산 그림자: 해가 있으면 해 쪽, 밤이면 달 쪽
   const useMoon=sun.alt<=0;const az=useMoon?((sun.az+Math.PI)%(Math.PI*2)):sun.az;const alt=useMoon?Math.max(0.15,moon.alt*0.6):Math.max(0.12,sun.alt);
   if(!useMoon||moon.alt>0){const sc=shadeCanvas(az,alt);g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);g.globalAlpha=useMoon?0.4*moon.illum:0.75*Math.min(1,0.4+ (1-sun.alt)*0.8);g.imageSmoothingEnabled=true;
     const x0=wx(SHADE.L0),y0=wy(SHADE.A1),x1=wx(SHADE.L0+SHADE.cols*SHADE.st),y1=wy(SHADE.A1-SHADE.rows*SHADE.st);g.drawImage(sc,x0,y0,x1-x0,y1-y0);g.restore();}
   // 하늘빛
   const tone=skyTone(h);if(tone.a>0.01){g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(${tone.col[0]},${tone.col[1]},${tone.col[2]},${tone.a})`;g.fillRect(0,0,W,H);
     // 해가 낮게 뜨면 해 쪽 하늘이 밝다
     if(sun.alt>-0.1&&sun.alt<0.4){const gx=Math.sin(sun.az),gy=-Math.cos(sun.az);const lg=g.createLinearGradient(W/2-gx*W/2,H/2-gy*H/2,W/2+gx*W/2,H/2+gy*H/2);lg.addColorStop(0,'rgba(20,24,60,0.18)');lg.addColorStop(1,'rgba(255,170,90,0.14)');g.fillStyle=lg;g.fillRect(0,0,W,H);}
     g.restore();}
   // 밤: 고을 불빛
   if(sun.alt<0.05){g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);g.globalCompositeOperation='lighter';const k=1/CAM.z;const fl=0.85+Math.sin(performance.now()/300)*0.05;
     for(const ct of Object.values(G.cities)){const[x,y]=cityXY(ct);const rr=(6+ct.size*4)*Math.max(0.6,Math.min(1.6,CAM.z/5))*k*1.6;const rg=g.createRadialGradient(x,y,0,x,y,rr);rg.addColorStop(0,`rgba(255,190,90,${0.5*fl})`);rg.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y,rr,0,7);g.fill();}
     g.restore();}
  }catch(e){console.error(e);}return r;};}
/* ---------- 화면 덮개: 마을 낮밤 · 비 · 눈 · 번개 · 시계 ---------- */
const ENV={cv:null,parts:[],last:0,flash:0};
function envInit(){if(ENV.cv)return;const host=$('#center');if(!host)return;const cv=document.createElement('canvas');cv.id='envfx';cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1';const v=$('#view');v.after(cv);const st=document.createElement('style');st.textContent='#viewlabel,#map-tools{z-index:3}';document.head.appendChild(st);ENV.cv=cv;requestAnimationFrame(envLoop);}
function envLoop(t){requestAnimationFrame(envLoop);const cv=ENV.cv;if(!cv)return;const show=G&&G.p&&!$('#game').hidden&&(UI.mode==='town'||UI.mode==='map');const W=cv.clientWidth,H=cv.clientHeight;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}const g=cv.getContext('2d');g.clearRect(0,0,W,H);if(!show)return;const dt=Math.min(50,t-(ENV.last||t))/16.7;ENV.last=t;
  const h=nowHour();const w=wxNow();
  // 마을: 낮밤 색 (지도는 지도 위에 직접 칠한다)
  if(UI.mode==='town'){const tone=skyTone(h);if(tone.a>0.01){g.fillStyle=`rgba(${tone.col[0]},${tone.col[1]},${tone.col[2]},${Math.min(0.6,tone.a)})`;g.fillRect(0,0,W,H);}
    const s=tone.sun;if(s.alt>0){const gx=Math.sin(s.az),gy=-Math.cos(s.az)*0.5;const lg=g.createLinearGradient(W/2+gx*W*0.6,H/2+gy*H*0.6,W/2-gx*W*0.6,H/2-gy*H*0.6);lg.addColorStop(0,`rgba(255,230,170,${0.10*(1-s.alt*0.5)})`);lg.addColorStop(1,`rgba(30,30,60,${0.16*(1-s.alt*0.6)})`);g.fillStyle=lg;g.fillRect(0,0,W,H);}}
  // 구름 그늘
  if(w.k!=='clear'){g.fillStyle=`rgba(60,66,80,${w.k==='cloud'?0.08:w.k==='snow'||w.k==='blizzard'?0.1:0.16})`;g.fillRect(0,0,W,H);}
  // 비·눈 알갱이
  const rainy=/rain|storm|jang|typhoon/.test(w.k),snowy=/snow|blizzard/.test(w.k);const want=rainy?(w.k==='rain'?140:w.k==='jang'?220:320):snowy?(w.k==='snow'?130:300):0;
  const P=ENV.parts;while(P.length<want)P.push({x:Math.random()*W,y:Math.random()*H,v:0.6+Math.random()*0.8,s:Math.random()});if(P.length>want)P.length=want;
  const wind=w.k==='typhoon'?7:w.k==='storm'||w.k==='blizzard'?3.5:1.2;
  if(rainy){g.strokeStyle='rgba(200,215,235,.55)';g.lineWidth=1;g.beginPath();for(const p of P){p.y+=14*p.v*dt;p.x+=wind*dt;if(p.y>H){p.y=-10;p.x=Math.random()*W;}if(p.x>W)p.x-=W;g.moveTo(p.x,p.y);g.lineTo(p.x-wind*1.6,p.y-11*p.v);}g.stroke();}
  if(snowy){g.fillStyle='rgba(255,255,255,.85)';for(const p of P){p.y+=1.6*p.v*dt;p.x+=(Math.sin((t/900)+p.s*9)*0.6+wind*0.4)*dt;if(p.y>H){p.y=-4;p.x=Math.random()*W;}if(p.x>W)p.x-=W;if(p.x<0)p.x+=W;g.beginPath();g.arc(p.x,p.y,1+p.s*1.8,0,7);g.fill();}}
  if((w.k==='storm'||w.k==='typhoon')&&Math.random()<0.004*dt)ENV.flash=1;if(ENV.flash>0){g.fillStyle=`rgba(235,240,255,${ENV.flash*0.5})`;g.fillRect(0,0,W,H);ENV.flash=Math.max(0,ENV.flash-0.08*dt);}
  // 시계 · 달 (왼쪽 아래)
  if(window.TUI_NOCLOCK&&UI.mode==='town')return;const mi=moonInfo(h),sun=sunAt(h);const x=12,y=H-46;g.fillStyle='rgba(28,18,10,.72)';const _bw=Math.max(84,(g.font='700 13px "Gowun Batang",serif',g.measureText(sijin(Math.floor(h))).width)+46);g.fillRect(x,y,_bw,34);g.strokeStyle='rgba(201,161,74,.8)';g.strokeRect(x+.5,y+.5,_bw-1,33);
  const cx=x+18,cy=y+17;if(sun.alt>0){g.fillStyle='#ffd36a';g.beginPath();g.arc(cx,cy,9,0,7);g.fill();}else{g.fillStyle='#2a2f44';g.beginPath();g.arc(cx,cy,9,0,7);g.fill();g.fillStyle='#f2f0de';g.beginPath();g.arc(cx,cy,9,0,7);g.fill();
    // 달 모양: 그림자 원을 옮겨 위상을 그린다
    const off=Math.cos(mi.ph*2*Math.PI)*18*(mi.ph<0.5?1:-1);g.fillStyle='#2a2f44';g.beginPath();g.arc(cx-off,cy,9,0,7);g.fill();}
  g.fillStyle='#ffe2a0';g.font='700 13px "Gowun Batang",serif';g.textAlign='left';g.textBaseline='middle';g.fillText(`${sijin(Math.floor(h))}`,x+34,cy)/*ui1122 위 정보줄과 겹침*/;}
{const _sg=startGame;startGame=function(...a){const r=_sg.apply(this,a);try{G.h=8;envInit();}catch(e){}return r;};}
{const _lo=loadSlot;loadSlot=function(i){const r=_lo.apply(this,arguments);try{if(r){if(G.h==null)G.h=8;envInit();}}catch(e){}return r;};}
setTimeout(()=>{try{envInit();}catch(e){}},500);

/* ---------- 전투: 직접 보기 / 결과만 보기 ---------- */
function autoBattle(opt){const pw=list=>list.reduce((a,s)=>a+s.men*(s.pow||1),0);const am=typeof armyMult==='function'?armyMult():1;
  const sup=window.SUPX?SUPX.power(opt):0;const O=pw(opt.ours)*am*(1+eff('tac')/200)+sup,E=pw(opt.theirs);const pWin=Math.pow(O,1.25)/(Math.pow(O,1.25)+Math.pow(E,1.25));const win=Math.random()<pWin;
  const ratio=E/Math.max(1,O);const lossO=win?Math.min(0.6,0.06+0.3*ratio*Math.random()):0.35+Math.random()*0.3,lossE=win?0.55+Math.random()*0.35:Math.min(0.5,0.08+0.3/Math.max(0.3,ratio)*Math.random());
  const ours=opt.ours.map(s=>({...s,men0:s.men,men:s.key==='core'?s.men:Math.round(s.men*(1-lossO*(s.air||s.ship?0.3:1)))})),theirs=opt.theirs.map(s=>({...s,men0:s.men,men:Math.round(s.men*(1-lossE))}));
  return{win,ran:false,ours,theirs,rounds:R(3,9),auto:true,pWin};}
function battleMode(){return(G&&G.settings&&G.settings.bview)||'ask';}
{const _hb=hrBattle;hrBattle=async function(opt){if(!G||!G.p)return _hb(opt);let mode=battleMode();
   if(mode==='ask'){const tot=s=>s.reduce((a,x)=>a+x.men,0);const k=await ask(`⚔ ${opt.title||'전투'} — 우리 편 ${fmt(Math.round(tot(opt.ours)))}명 대 ${opt.kind||'적'} ${fmt(Math.round(tot(opt.theirs)))}명. 전투를 어떻게 할까?`,['전투를 직접 본다 (내가 지휘한다)','전투를 보지 않는다 (결과만 본다)','앞으로 늘 결과만 본다','앞으로 늘 직접 본다']);
     if(k===2||k===3){G.settings=G.settings||{};G.settings.bview=k===2?'auto':'watch';toast('설정 › 전투 보기에서 다시 바꿀 수 있다');}mode=k===0||k===3?'watch':'auto';}
   if(mode==='watch')return _hb(opt);
   const r=autoBattle(opt);sfx(r.win?'victory':'battle');const lo=r.ours.filter(s=>s.key!=='core').reduce((a,s)=>a+(s.men0-s.men),0),le=r.theirs.reduce((a,s)=>a+(s.men0-s.men),0);
   await say(`⚔ ${opt.title||'전투'} 결과 — ${r.win?'승리!':'패배...'} 우리 편 ${fmt(Math.round(lo))}명을 잃고, ${opt.kind||'적'} ${fmt(Math.round(le))}명을 쓰러뜨렸다. (이길 가능성 ${Math.round(r.pWin*100)}%였다)`);return r;};}
// 설정 창에 전투 보기 · 빛 효과 선택
{const _sw=settingsWin;settingsWin=function(){_sw();try{const body=document.querySelector('#win .win-body')||$('#win');if(!body||body.querySelector('#st-bview'))return;const d=document.createElement('div');d.id='st-bview';d.className='note';
   const m=battleMode();d.innerHTML=`<b>전투 보기</b> <select id="st-bv"><option value="ask"${m==='ask'?' selected':''}>전투마다 묻는다</option><option value="watch"${m==='watch'?' selected':''}>늘 직접 본다</option><option value="auto"${m==='auto'?' selected':''}>늘 결과만 본다</option></select>`;
   body.appendChild(d);d.querySelector('#st-bv').addEventListener('change',e=>{G.settings=G.settings||{};G.settings.bview=e.target.value;});}catch(e){}};}
