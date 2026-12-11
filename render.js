/* 조선입지전 — 마을 · 초상 렌더링 */
'use strict';
/* ---------- 마을 (아이소메트릭) ---------- */
const TOWN={N:15};const TOWN_M=1.3;
function townLayout(city){
  const shopLv=(typeof G!=='undefined'&&G&&G.p&&G.p.shops)?G.p.shops[city.id]||0:0;
  TOWN.N=city.bld.filter(b=>b!=='port').length+(shopLv?1:0)>14?19:15;
  const N=TOWN.N;const rnd=mulberry(city.seed);const objs=[];const occ=new Set();const key=(x,y)=>x+','+y;
  // 땅 그림의 사거리 폭(땅 한 변의 13%)을 칸으로 셈해, 건물·집이 길을 덮지 않게 한다
  const mid=Math.floor(N/2),cc=mid+0.5,rw=0.075*(N+2*TOWN_M)+0.2;const road=new Set();for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(Math.abs(i+0.5-cc)<rw+0.45||Math.abs(j+0.5-cc)<rw+0.45)road.add(key(i,j));
  const HB=1.45;const ax=[];for(let v=cc-rw-HB;v>=0.8;v-=2.7)ax.unshift(v);for(let v=cc+rw+HB;v+HB<=N+0.6;v+=2.7)ax.push(v);
  const slots=[];for(const x of ax)for(const y of ax){if(x<3&&y<3)continue;slots.push([x,y]);}slots.sort((a,b)=>Math.hypot(a[0]-cc,a[1]-cc)-Math.hypot(b[0]-cc,b[1]-cc)||a[1]-b[1]||a[0]-b[0]);
  const order=['gwana','market','tavern','smith','cloth','pharmacy','dojo','academy','gamble','workshop','mansion','home','hospital','school','factory','station','airfield','missile','snack','conv','theater','intel','police','clean','store','camp','shipyard','myfarm','ranch','bakery','cafe','clothworks','motorworks','carworks','truckworks','metalworks','powderworks','arsenal','greenhouse','langsch','zoo'];
  let si=0;for(const b of order){if(!city.bld.includes(b))continue;if(si>=slots.length)break;const[sx,sy]=slots[si++];objs.push({type:'b',id:b,gx:sx,gy:sy});for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)occ.add(key(Math.round(sx)+dx,Math.round(sy)+dy));}
  // 내 점포도 빈 건물 자리 하나를 차지한다 (다른 건물에 가려지지 않게)
  if(shopLv&&si<slots.length){const[sx,sy]=slots[si++];objs.push({type:'b',id:'myshop'+Math.min(3,shopLv),gx:sx,gy:sy});for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)occ.add(key(Math.round(sx)+dx,Math.round(sy)+dy));}
  if(city.bld.includes('port'))objs.push({type:'b',id:'port',gx:N-1.7,gy:mid+0.4});
  objs.push({type:'b',id:'hunt',gx:1.2,gy:1.2});for(let dx=0;dx<3;dx++)for(let dy=0;dy<3;dy++)occ.add(key(dx,dy));
  const houses=Math.min(34,Math.round(city.pop/POPK/450)+3);let tries=0,made=0;
  while(made<houses&&tries<400){tries++;const x=Math.floor(rnd()*N),y=Math.floor(rnd()*N);if(road.has(key(x,y))||occ.has(key(x,y)))continue;if(city.port&&x>=N-1)continue;occ.add(key(x,y));objs.push({type:'h',gx:x+0.5,gy:y+0.5,giwa:rnd()<0.15+city.biz/250,v:rnd()});made++;}
  for(let i=0;i<26;i++){const x=Math.floor(rnd()*N),y=Math.floor(rnd()*N);if(road.has(key(x,y))||occ.has(key(x,y)))continue;if(city.port&&x>=N-1)continue;occ.add(key(x,y));objs.push({type:'t',gx:x+0.5,gy:y+0.5,v:rnd()});}
  for(let i=0;i<5;i++)objs.push({type:'t',gx:0.3+rnd()*2.6,gy:0.3+rnd()*2.6,v:rnd(),pine:1});
  return{objs,road,mid};
}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

function drawTown(cv,G,UIST,t){
  const city=G.cities[G.p.city];if(!city)return;if(!UIST.layout||UIST.layoutFor!==city.id+':'+city.bld.join()+':'+Math.round(city.pop/POPK/450)){UIST.layout=townLayout(city);UIST.layoutFor=city.id+':'+city.bld.join()+':'+Math.round(city.pop/POPK/450);UIST.walkers=null;}
  const L=UIST.layout;const g=cv.getContext('2d');const W=cv.width,H=cv.height;const N=TOWN.N;
  const sc=Math.min(W/(N*64+30),H/(N*32+110));const hw=32*sc,hh=16*sc;const ox=W/2,oy=(H-N*2*hh)/2+30*sc;
  const P=(gx,gy)=>[ox+(gx-gy)*hw,oy+(gx+gy)*hh];
  const season=seasonIdx(G.m);
  const sky=g.createLinearGradient(0,0,0,H);const skies=[['#bcd4e6','#e9e2c8'],['#9fc6e4','#e6e7cf'],['#c9b89a','#efdcb4'],['#c6ccd4','#eef0f2']][season];sky.addColorStop(0,skies[0]);sky.addColorStop(1,skies[1]);g.fillStyle=sky;g.fillRect(0,0,W,H);
  // distant mountains
  g.fillStyle=['#7f9a8a','#6c8c74','#9a8466','#a9b2b8'][season];g.beginPath();g.moveTo(0,H*0.32);for(let x=0;x<=W;x+=W/12)g.lineTo(x,H*0.24+Math.sin(x/W*9+city.seed)*H*0.05+Math.cos(x/W*4)*H*0.03);g.lineTo(W,H);g.lineTo(0,H);g.fill();
  if(typeof townDecoBack==='function')townDecoBack(g,P,N,hw,hh,sc,city);/*1125*/const gc=[['#8fae5a','#86a552'],['#6f9a48','#679243'],['#b39d58','#a99351'],['#e6ebee','#dde3e7']][season];
  const roadStone=city.road>=50,roadCol=roadStone?'#a8a39b':'#c3a878';
  for(let gy=0;gy<N;gy++)for(let gx=0;gx<N;gx++){const[x,y]=P(gx,gy);const isWater=city.port&&gx>=N-1;const isRoad=L.road.has(gx+','+gy);
    g.beginPath();g.moveTo(x,y);g.lineTo(x+hw,y+hh);g.lineTo(x,y+hh*2);g.lineTo(x-hw,y+hh);g.closePath();
    if(isWater){const sh=Math.sin(t/600+gx+gy)*8;g.fillStyle=`rgb(${70+sh},${118+sh},${160+sh})`;}
    else if(isRoad)g.fillStyle=roadCol;else g.fillStyle=gc[(gx+gy)%2];
    g.fill();if(isRoad&&roadStone){g.strokeStyle='rgba(90,85,80,0.35)';g.lineWidth=1;g.stroke();}}
  // edge thickness
  for(let i=0;i<N;i++){let[x,y]=P(i,N);g.fillStyle='#6e5a3e';g.beginPath();g.moveTo(x,y);g.lineTo(x+hw,y-hh);g.lineTo(x+hw,y-hh+10*sc);g.lineTo(x,y+10*sc);g.fill();[x,y]=P(N,i);g.fillStyle='#5a4832';g.beginPath();g.moveTo(x,y);g.lineTo(x-hw,y-hh);g.lineTo(x-hw,y-hh+10*sc);g.lineTo(x,y+10*sc);g.fill();}
  // city wall
  const objs=L.objs.slice();
  if(city.wall>=30){for(let i=0;i<N;i++){objs.push({type:'w',gx:i+0.5,gy:0.15});objs.push({type:'w',gx:0.15,gy:i+0.5,side:1});}}
  if(city.san>=40){objs.push({type:'well',gx:5.3,gy:5.3});if(city.san>=70)objs.push({type:'well',gx:7.7,gy:7.7});}
  if(!UIST.walkers){UIST.walkers=[];const rnd=mulberry(city.seed+7);const n=Math.min(14,3+Math.round(city.pop/POPK/1500));for(let i=0;i<n;i++)UIST.walkers.push({axis:rnd()<0.5,pos:rnd()*N,sp:(0.3+rnd()*0.5)*(rnd()<0.5?-1:1),c:rnd()});}
  const still=UIST.reduce;
  for(const w of UIST.walkers){if(!still){w.pos+=w.sp*0.016;if(w.pos<0||w.pos>N){w.sp*=-1;w.pos=Math.max(0,Math.min(N,w.pos));}}objs.push({type:'p',gx:w.axis?w.pos:L.mid+0.5,gy:w.axis?L.mid+0.5:w.pos,c:w.c});}
  objs.sort((a,b)=>(a.gx+a.gy)-(b.gx+b.gy));
  UIST.hits=[];
  for(const o of objs){const[x,y]=P(o.gx,o.gy);
    if(o.type==='b')drawBuilding(g,o,x,y,hw,hh,sc,UIST,city);
    else if(o.type==='h')drawHouse(g,x,y,hw,hh,sc,o);
    else if(o.type==='t')drawTree(g,x,y,sc,o,season);
    else if(o.type==='p')drawPerson(g,x,y,sc,o,t);
    else if(o.type==='w'){g.fillStyle='#b9ad96';g.fillRect(x-hw*0.5,y-6*sc,hw,8*sc);g.fillStyle='#5b5246';g.fillRect(x-hw*0.5,y-8*sc,hw,2.5*sc);}
    else if(o.type==='well'){g.fillStyle='#8c8478';g.beginPath();g.ellipse(x,y,7*sc,3.5*sc,0,0,7);g.fill();g.fillStyle='#3e6e94';g.beginPath();g.ellipse(x,y-1*sc,5*sc,2.4*sc,0,0,7);g.fill();g.strokeStyle='#5a3c22';g.lineWidth=1.5*sc;g.beginPath();g.moveTo(x-6*sc,y);g.lineTo(x-6*sc,y-14*sc);g.lineTo(x+6*sc,y-14*sc);g.lineTo(x+6*sc,y);g.stroke();}
  }
  if(city.port){const[x,y]=P(N-0.5,3);const b=Math.sin(t/700)*2*sc;g.fillStyle='#6b4a2a';g.beginPath();g.moveTo(x-18*sc,y+b);g.lineTo(x+18*sc,y+b);g.lineTo(x+12*sc,y+8*sc+b);g.lineTo(x-12*sc,y+8*sc+b);g.fill();g.fillStyle='#efe6d0';g.beginPath();g.moveTo(x,y-26*sc+b);g.lineTo(x+12*sc,y-4*sc+b);g.lineTo(x,y-4*sc+b);g.fill();g.strokeStyle='#4a3420';g.beginPath();g.moveTo(x,y-28*sc+b);g.lineTo(x,y+b);g.stroke();}
  // labels on top
  for(const h of UIST.hits){const hov=UIST.hover===h.id;const fs=Math.max(11,14*sc*1.1);g.font=`700 ${fs}px "Gowun Batang",serif`;const tw=g.measureText(h.n).width;const lx=h.lx,ly=h.ly;
    g.fillStyle=hov?'#c9a24a':'rgba(36,22,15,0.88)';g.strokeStyle='#c9a24a';g.lineWidth=1;g.beginPath();g.rect(lx-tw/2-7,ly-fs-6,tw+14,fs+8);g.fill();g.stroke();
    g.fillStyle=hov?'#24160f':'#f3e7c9';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(h.n,lx,ly-4);}
}
function roofPath(g,pts,curve){const[a,b,c,d]=pts;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+curve,b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();}
function shade(hex,f){const n=parseInt(hex.slice(1),16);const r=Math.min(255,Math.round((n>>16)*f)),gg=Math.min(255,Math.round(((n>>8)&255)*f)),b=Math.min(255,Math.round((n&255)*f));return`rgb(${r},${gg},${b})`;}
function drawBox(g,x,y,s,hw,hh,H,wall){
  const W=[x-s*hw,y],S=[x,y+s*hh],E=[x+s*hw,y],N=[x,y-s*hh];
  g.fillStyle='#9b9284';g.beginPath();g.moveTo(W[0],W[1]+3);g.lineTo(S[0],S[1]+3);g.lineTo(E[0],E[1]+3);g.lineTo(E[0],E[1]);g.lineTo(S[0],S[1]);g.lineTo(W[0],W[1]);g.fill();
  g.fillStyle=shade(wall,1);g.beginPath();g.moveTo(W[0],W[1]);g.lineTo(S[0],S[1]);g.lineTo(S[0],S[1]-H);g.lineTo(W[0],W[1]-H);g.closePath();g.fill();
  g.fillStyle=shade(wall,0.78);g.beginPath();g.moveTo(S[0],S[1]);g.lineTo(E[0],E[1]);g.lineTo(E[0],E[1]-H);g.lineTo(S[0],S[1]-H);g.closePath();g.fill();
  g.strokeStyle='#5a3a24';g.lineWidth=Math.max(1,H/14);
  for(const f of[0.02,0.5,0.98]){g.beginPath();g.moveTo(W[0]+(S[0]-W[0])*f,W[1]+(S[1]-W[1])*f);g.lineTo(W[0]+(S[0]-W[0])*f,W[1]+(S[1]-W[1])*f-H);g.stroke();g.beginPath();g.moveTo(S[0]+(E[0]-S[0])*f,S[1]+(E[1]-S[1])*f);g.lineTo(S[0]+(E[0]-S[0])*f,S[1]+(E[1]-S[1])*f-H);g.stroke();}
  g.fillStyle='#4a3020';const dx=W[0]+(S[0]-W[0])*0.62,dy=W[1]+(S[1]-W[1])*0.62;g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+(S[0]-W[0])*0.2,dy+(S[1]-W[1])*0.2);g.lineTo(dx+(S[0]-W[0])*0.2,dy+(S[1]-W[1])*0.2-H*0.62);g.lineTo(dx,dy-H*0.62);g.fill();
  return{W,S,E,N};
}
function drawRoof(g,x,y,s,hw,hh,H,type,rc){
  const k=1.22;const top=y-H;const W=[x-s*hw*k,top],S=[x,top+s*hh*k],E=[x+s*hw*k,top],N=[x,top-s*hh*k];const rh=type==='cho'?s*hh*1.5:s*hh*1.9;
  const R1=[x-s*hw*0.35,top-rh],R2=[x+s*hw*0.35,top-rh];const lift=type==='giwa'?s*hh*0.35:0;
  W[1]-=lift;E[1]-=lift;
  g.fillStyle=shade(rc,0.7);g.beginPath();g.moveTo(W[0],W[1]);g.lineTo(N[0],N[1]);g.lineTo(E[0],E[1]);g.lineTo(R2[0],R2[1]);g.lineTo(R1[0],R1[1]);g.closePath();g.fill();
  g.fillStyle=shade(rc,1);g.beginPath();g.moveTo(W[0],W[1]);g.quadraticCurveTo((W[0]+S[0])/2,(W[1]+S[1])/2+(type==='giwa'?s*hh*0.2:0),S[0],S[1]);g.lineTo(R2[0]-(R2[0]-R1[0])*0.5,R1[1]);g.lineTo(R1[0],R1[1]);g.closePath();g.fill();
  g.fillStyle=shade(rc,0.84);g.beginPath();g.moveTo(S[0],S[1]);g.quadraticCurveTo((S[0]+E[0])/2,(S[1]+E[1])/2+(type==='giwa'?s*hh*0.2:0),E[0],E[1]);g.lineTo(R2[0],R2[1]);g.lineTo(R2[0]-(R2[0]-R1[0])*0.5,R1[1]);g.closePath();g.fill();
  if(type==='giwa'){g.strokeStyle=shade(rc,0.55);g.lineWidth=0.8;for(let i=1;i<8;i++){const f=i/8;const ax=W[0]+(S[0]-W[0])*f,ay=W[1]+(S[1]-W[1])*f;const bx=R1[0]+(R2[0]-R1[0])*0.5*f,by=R1[1];g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();const cx=S[0]+(E[0]-S[0])*f,cy=S[1]+(E[1]-S[1])*f;const dx=R1[0]+(R2[0]-R1[0])*(0.5+0.5*f);g.beginPath();g.moveTo(cx,cy);g.lineTo(dx,by);g.stroke();}
    g.strokeStyle='#e8e2d4';g.lineWidth=Math.max(1.5,s*hh*0.12);g.beginPath();g.moveTo(R1[0]-3,R1[1]-1.5);g.lineTo(R2[0]+3,R2[1]-1.5);g.stroke();}
  else{g.strokeStyle='rgba(90,64,30,0.35)';g.lineWidth=0.7;for(let i=0;i<5;i++){g.beginPath();g.moveTo(W[0]+i*4,W[1]-i);g.quadraticCurveTo(x,top-rh*0.4+i*2,E[0]-i*4,E[1]-i);g.stroke();}}
  return Math.min(R1[1],N[1]);
}
function drawBuilding(g,o,x,y,hw,hh,sc,UIST,city){
  const b=BUILD[o.id];const s=b.w*0.62;const H=b.h*sc;
  let topY;
  if(o.id==='hunt'){drawTree(g,x-10*sc,y,sc*1.4,{v:0.2,pine:1},seasonIdx(G.m));g.fillStyle='#7c6c58';g.beginPath();g.moveTo(x-40*sc,y+12*sc);g.lineTo(x+4*sc,y-46*sc);g.lineTo(x+46*sc,y+12*sc);g.fill();g.fillStyle='#5f5242';g.beginPath();g.moveTo(x+4*sc,y-46*sc);g.lineTo(x+46*sc,y+12*sc);g.lineTo(x+14*sc,y+12*sc);g.fill();if(seasonIdx(G.m)===3){g.fillStyle='#eef2f4';g.beginPath();g.moveTo(x-6*sc,y-30*sc);g.lineTo(x+4*sc,y-46*sc);g.lineTo(x+16*sc,y-28*sc);g.fill();}topY=y-50*sc;}
  else{
    if(o.id==='gwana'||o.id==='mansion'){g.fillStyle='#b8ad98';const fx=s*1.25;g.beginPath();g.moveTo(x-fx*hw,y);g.lineTo(x,y+fx*hh);g.lineTo(x+fx*hw,y);g.lineTo(x,y-fx*hh);g.closePath();g.fill();}
    drawBox(g,x,y,s,hw,hh,H,b.wall);
    if(b.roof==='flat'){g.fillStyle=b.rc;g.beginPath();g.moveTo(x-s*hw,y-H);g.lineTo(x,y+s*hh-H);g.lineTo(x+s*hw,y-H);g.lineTo(x,y-s*hh-H);g.closePath();g.fill();g.fillStyle='#4a4040';g.fillRect(x+s*hw*0.3,y-H-28*sc,6*sc,26*sc);topY=y-H-30*sc;}
    else topY=drawRoof(g,x,y,s,hw,hh,H,b.roof,b.rc);
    if(o.id==='market'){for(let i=-1;i<=1;i++){g.fillStyle=['#b33a2a','#2d5f8a','#d8b23a'][i+1];g.fillRect(x+i*14*sc-5*sc,y+s*hh*0.3,10*sc,6*sc);}}
    if(o.id==='tavern'){g.strokeStyle='#5a3a24';g.lineWidth=1.5;g.beginPath();g.moveTo(x-s*hw*0.9,y-H*0.4);g.lineTo(x-s*hw*0.9,y-H*1.6);g.stroke();g.fillStyle='#f2ead4';g.fillRect(x-s*hw*0.9,y-H*1.6,8*sc,14*sc);g.fillStyle='#b33a2a';g.font=`${8*sc}px serif`;g.fillText('酒',x-s*hw*0.9+0.5,y-H*1.6+10*sc);}
    if(o.id==='smith'){g.fillStyle=`rgba(255,${120+Math.random()*60|0},40,0.8)`;g.beginPath();g.arc(x+s*hw*0.4,y+2*sc,3*sc,0,7);g.fill();}
  }
  const n=o.id==='gwana'&&(city.nation==='japan')?'성(城)':b.n;
  UIST.hits.push({id:o.id,n,lx:x,ly:topY-4,x0:x-s*hw*1.3,x1:x+s*hw*1.3,y0:topY-30,y1:y+s*hh+4});
}
function drawHouse(g,x,y,hw,hh,sc,o){const s=0.42;const H=(12+o.v*4)*sc;drawBox(g,x,y,s,hw,hh,H,o.giwa?'#e3d6b6':'#d2bf96');drawRoof(g,x,y,s,hw,hh,H,o.giwa?'giwa':'cho',o.giwa?'#4a505c':'#c4a05a');}
function drawTree(g,x,y,sc,o,season){g.fillStyle='#5a3e26';g.fillRect(x-1.5*sc,y-10*sc,3*sc,10*sc);
  if(o.pine){g.fillStyle=season===3?'#4d6458':'#2f5a3a';for(let i=0;i<3;i++){g.beginPath();g.moveTo(x,y-(30-i*7)*sc);g.lineTo(x+(8+i*3)*sc,y-(14-i*5)*sc);g.lineTo(x-(8+i*3)*sc,y-(14-i*5)*sc);g.fill();}if(season===3){g.fillStyle='#f4f6f7';g.beginPath();g.moveTo(x,y-30*sc);g.lineTo(x+4*sc,y-24*sc);g.lineTo(x-4*sc,y-24*sc);g.fill();}}
  else{const c=[['#e8a8b8','#7aa04e'],['#4f8a3a','#5e9844'],['#c8642e','#d89a3a'],['#8a7a6a','#9a8a7a']][season][o.v<0.5?0:1];g.fillStyle=c;g.beginPath();g.arc(x,y-16*sc,9*sc,0,7);g.arc(x-5*sc,y-12*sc,6*sc,0,7);g.arc(x+5*sc,y-12*sc,6*sc,0,7);g.fill();}}
function drawPerson(g,x,y,sc,o,t){const bob=Math.abs(Math.sin(t/180+o.c*10))*1.5*sc;const cols=['#f1ece0','#d9cfb8','#7a8fa8','#a8584a','#e8e0c8'];
  g.fillStyle='rgba(0,0,0,0.18)';g.beginPath();g.ellipse(x,y,4*sc,1.8*sc,0,0,7);g.fill();
  g.fillStyle=cols[Math.floor(o.c*cols.length)];g.beginPath();g.moveTo(x-3.5*sc,y-bob);g.lineTo(x+3.5*sc,y-bob);g.lineTo(x+2.5*sc,y-11*sc-bob);g.lineTo(x-2.5*sc,y-11*sc-bob);g.fill();
  g.fillStyle='#e6c4a0';g.beginPath();g.arc(x,y-13.5*sc-bob,2.6*sc,0,7);g.fill();
  if(o.c<0.5){g.fillStyle='#1a1a1a';g.fillRect(x-4.5*sc,y-15.5*sc-bob,9*sc,1.2*sc);g.fillRect(x-1.8*sc,y-18*sc-bob,3.6*sc,3*sc);}else{g.fillStyle='#2a1e18';g.beginPath();g.arc(x,y-14.8*sc-bob,2.8*sc,Math.PI,0);g.fill();}}

/* ---------- 초상 ---------- */
function drawPortrait(cv,p,opt={}){
  const g=cv.getContext('2d');const W=cv.width,H=cv.height;const rnd=mulberry(p.seed||1);
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#e9dcbc');bg.addColorStop(1,'#cdb88c');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(120,90,50,0.18)';for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,rnd()*H);g.bezierCurveTo(W*0.3,rnd()*H,W*0.7,rnd()*H,W,rnd()*H);g.stroke();}
  const cx=W/2,fy=H*0.42,fw=W*(0.2+((p.weight||60)-40)/80*0.07),fh=H*0.2;const female=p.sex==='f';const age=p.age||30;
  const skin=['#f0cfa8','#e8c094','#dcae82','#c99a6e'][Math.floor(rnd()*4)];
  // body
  const coat=p.equip?p.equip.coat:'c1';const robe=p.equip&&p.equip.robe;const armor=p.equip&&p.equip.armor;
  let cc=coat==='modern'?'#3c5a86':coat==='c3'?'#7a2f2a':coat==='c2'?'#d9cfe4':'#efe9db';if(robe)cc=robe==='o3'?'#e8eef0':robe==='o2'?'#c9d6cf':'#ece6d6';if(armor)cc=armor==='a3'?'#6a6e78':'#5a2e26';
  g.fillStyle=cc;g.beginPath();g.moveTo(cx-W*0.46,H);g.quadraticCurveTo(cx-W*0.42,H*0.7,cx-fw*0.7,H*0.66);g.lineTo(cx+fw*0.7,H*0.66);g.quadraticCurveTo(cx+W*0.42,H*0.7,cx+W*0.46,H);g.fill();
  if(coat==='modern'&&!robe&&!armor){g.fillStyle='#e8e8e8';g.beginPath();g.moveTo(cx-fw*0.45,H*0.66);g.lineTo(cx,H*0.82);g.lineTo(cx+fw*0.45,H*0.66);g.fill();}
  else{g.strokeStyle='rgba(60,40,30,0.6)';g.lineWidth=2;g.beginPath();g.moveTo(cx-fw*0.5,H*0.66);g.lineTo(cx+fw*0.15,H*0.86);g.stroke();g.fillStyle=female?'#b8433a':'#f6f2ea';g.beginPath();g.moveTo(cx-fw*0.5,H*0.66);g.lineTo(cx-fw*0.2,H*0.66);g.lineTo(cx+fw*0.2,H*0.84);g.lineTo(cx+fw*0.05,H*0.86);g.fill();}
  if(armor){g.fillStyle='#c9a24a';for(let i=0;i<10;i++)g.fillRect(cx-W*0.3+rnd()*W*0.6,H*0.75+rnd()*H*0.22,2.5,2.5);}
  g.fillStyle=skin;g.fillRect(cx-fw*0.32,fy+fh*0.6,fw*0.64,H*0.12);
  // hair back
  const hairC=age>55?'#b8b4ac':age>42?'#4a4440':'#1e1814';
  g.fillStyle=hairC;g.beginPath();g.ellipse(cx,fy-fh*0.15,fw*1.08,fh*1.12,0,0,7);g.fill();
  if(female){g.beginPath();g.ellipse(cx,fy+fh*0.85,fw*0.55,fh*0.42,0,0,7);g.fill();g.strokeStyle='#c9a24a';g.lineWidth=3;g.beginPath();g.moveTo(cx-fw*0.9,fy+fh*0.9);g.lineTo(cx+fw*0.9,fy+fh*0.75);g.stroke();}
  // face
  g.fillStyle=skin;g.beginPath();g.ellipse(cx,fy,fw,fh,0,0,7);g.fill();
  g.beginPath();g.ellipse(cx-fw*0.98,fy+fh*0.05,fw*0.13,fh*0.2,0,0,7);g.ellipse(cx+fw*0.98,fy+fh*0.05,fw*0.13,fh*0.2,0,0,7);g.fill();
  // hair front
  g.fillStyle=hairC;g.beginPath();g.ellipse(cx,fy-fh*0.72,fw*0.98,fh*0.42,0,Math.PI,0);g.fill();
  if(female){g.beginPath();g.moveTo(cx,fy-fh*1.05);g.quadraticCurveTo(cx-fw*0.9,fy-fh*0.8,cx-fw*1.02,fy+fh*0.1);g.lineTo(cx-fw*0.85,fy-fh*0.4);g.closePath();g.fill();g.beginPath();g.moveTo(cx,fy-fh*1.05);g.quadraticCurveTo(cx+fw*0.9,fy-fh*0.8,cx+fw*1.02,fy+fh*0.1);g.lineTo(cx+fw*0.85,fy-fh*0.4);g.closePath();g.fill();g.strokeStyle=skin;g.lineWidth=1.2;g.beginPath();g.moveTo(cx,fy-fh*1.06);g.lineTo(cx,fy-fh*0.72);g.stroke();}
  const look=(p.looks||5)/10;
  // brows eyes
  g.strokeStyle='#2a1e18';g.lineWidth=female?1.6:2.6;g.lineCap='round';const ey=fy-fh*0.08,ex=fw*0.42;
  for(const sgn of[-1,1]){g.beginPath();g.moveTo(cx+sgn*ex*0.45,ey-fh*0.24);g.quadraticCurveTo(cx+sgn*ex,ey-fh*(0.32+look*0.04),cx+sgn*ex*1.5,ey-fh*0.22);g.stroke();
    g.fillStyle='#1a1410';g.beginPath();g.ellipse(cx+sgn*ex,ey,fw*(0.11+look*0.05),fh*(0.05+look*0.03),sgn*0.12,0,7);g.fill();g.fillStyle='rgba(255,255,255,0.75)';g.beginPath();g.arc(cx+sgn*ex+1,ey-1,1.1,0,7);g.fill();}
  g.strokeStyle='rgba(120,80,60,0.6)';g.lineWidth=1.4;g.beginPath();g.moveTo(cx,ey+fh*0.05);g.lineTo(cx-fw*0.08,ey+fh*0.36);g.lineTo(cx+fw*0.05,ey+fh*0.38);g.stroke();
  g.strokeStyle=female?'#b04848':'#8a4a3a';g.lineWidth=female?2.4:1.8;g.beginPath();g.moveTo(cx-fw*0.22,fy+fh*0.58);g.quadraticCurveTo(cx,fy+fh*(0.62+look*0.06),cx+fw*0.22,fy+fh*0.58);g.stroke();
  if(female||look>0.6){g.fillStyle='rgba(220,110,110,0.22)';g.beginPath();g.arc(cx-fw*0.58,fy+fh*0.28,fw*0.17,0,7);g.arc(cx+fw*0.58,fy+fh*0.28,fw*0.17,0,7);g.fill();}
  if(age>45){g.strokeStyle='rgba(110,70,50,0.35)';g.lineWidth=1;g.beginPath();g.moveTo(cx-fw*0.6,ey+fh*0.12);g.lineTo(cx-fw*0.75,ey+fh*0.05);g.moveTo(cx+fw*0.6,ey+fh*0.12);g.lineTo(cx+fw*0.75,ey+fh*0.05);g.moveTo(cx-fw*0.3,fy-fh*0.56);g.lineTo(cx+fw*0.3,fy-fh*0.56);g.stroke();}
  if(!female&&age>=28&&(p.beard??rnd()<0.8)){g.fillStyle=hairC;g.beginPath();g.moveTo(cx-fw*0.28,fy+fh*0.5);g.quadraticCurveTo(cx,fy+fh*0.44,cx+fw*0.28,fy+fh*0.5);g.lineTo(cx+fw*0.1,fy+fh*0.56);g.lineTo(cx-fw*0.1,fy+fh*0.56);g.fill();g.beginPath();g.moveTo(cx-fw*0.18,fy+fh*0.78);g.quadraticCurveTo(cx,fy+fh*(1.2+age/200),cx+fw*0.18,fy+fh*0.78);g.fill();}
  // hats
  const hat=p.equip&&p.equip.hat;
  if(!female){
    if(hat==='h2'||hat==='h3'||opt.gat){g.fillStyle='rgba(20,18,16,0.88)';g.beginPath();g.ellipse(cx,fy-fh*0.82,fw*1.75,fh*0.2,0,0,7);g.fill();g.fillStyle='#141210';if(hat==='h3'){g.beginPath();g.ellipse(cx,fy-fh*1.12,fw*0.78,fh*0.42,0,Math.PI,0);g.fill();g.fillRect(cx-fw*1.4,fy-fh*1.0,fw*0.8,fh*0.12);g.fillRect(cx+fw*0.6,fy-fh*1.0,fw*0.8,fh*0.12);}else g.fillRect(cx-fw*0.5,fy-fh*1.55,fw*1.0,fh*0.75);}
    else if(hat==='h1'){g.fillStyle='#b89a5a';g.beginPath();g.ellipse(cx,fy-fh*0.82,fw*1.55,fh*0.2,0,0,7);g.fill();g.beginPath();g.ellipse(cx,fy-fh*0.95,fw*0.55,fh*0.42,0,Math.PI,0);g.fill();}
    else if(coat==='modern'){/* 짧은 머리 */}
    else{g.fillStyle=hairC;g.beginPath();g.arc(cx,fy-fh*1.12,fw*0.22,0,7);g.fill();g.fillStyle='#141210';g.fillRect(cx-fw*0.95,fy-fh*0.72,fw*1.9,fh*0.12);}
  }
  g.strokeStyle='#2a1a10';g.lineWidth=3;g.strokeRect(1.5,1.5,W-3,H-3);
}
