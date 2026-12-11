/* 조선입지전 — Firefly 일러스트 에셋과 그 렌더링 */
'use strict';
const IMG={};
const GROUND={spring:{w:1400,h:825,top:[700,0],left:[0,355.1],right:[1400,356.3]},autumn:{w:1400,h:820,top:[700,2],left:[24,344],right:[1376,345]},winter:{w:1400,h:796,top:[698.3,0],left:[0,356.3],right:[1400,355.8]}};
const SPR_NAMES=['gwana','market','tavern','smith','cloth','pharmacy','dojo','academy','gamble','workshop','port','mansion','home','hospital','school','factory','station','hunt','cho1','cho2','cho3','giwa1','giwa2','giwa3','tree0','tree1','tree2','tree3','pine','bamboo','well','jars','p_yangban','p_porter','p_woman','p_police','p_merchant','p_monk','p_gisaeng','p_child','ic_capital','ic_town','ic_cn','ic_jp','ic_village','ic_port','ic_nomad','ic_west','gr_spring','gr_autumn','gr_winter'];
const PT_NAMES=['m_modern','m_common','m_yangban','f_modern','f_common','f_noble','m_general','m_king','f_queen','jumo','podol','seonbi','merchant','gisaeng','daegam','hunter','samurai','jurchen','farmer','monk','bandit','doctor','mudang','hunjang','peddler','smith','western'];
const IN_NAMES=['tavern','market','gwana','smith','cloth','pharmacy','dojo','academy','gamble','mansion','workshop','port','hunt','home','hospital','school','factory','station'];
const SC_NAMES=['title','intro','battle','ending','imjin'];
function loadImg(key,src){const im=new Image();im.decoding='async';im.src=src;IMG[key]=im;return im;}
SPR_NAMES.forEach(n=>loadImg(n,'img/'+n+'.webp'));IMG.pine.addEventListener('load',()=>{if(typeof MAPCANVAS!=='undefined')MAPCANVAS=null;});
PT_NAMES.forEach(n=>loadImg('pt_'+n,'img/pt_'+n+'.webp'));
IN_NAMES.forEach(n=>loadImg('in_'+n,'img/in_'+n+'.webp'));
SC_NAMES.forEach(n=>loadImg('sc_'+n,'img/sc_'+n+'.webp'));
const ok=k=>IMG[k]&&IMG[k].complete&&IMG[k].naturalWidth>0;

/* ---------- 초상 ---------- */
function playerPt(p){if(p.pt)return p.pt;const f=p.sex==='f';const e=p.equip||{};
  if(typeof G!=='undefined'&&G&&G.king&&p===G.p)return f?'f_queen':'m_king';
  if(e.armor)return f?'f_noble':'m_general';
  if(e.coat==='modern'&&!e.robe)return f?'f_modern':'m_modern';
  if((p.rank||0)>=2||e.robe||e.hat==='h2'||e.hat==='h3'||e.coat==='c3')return f?'f_noble':'m_yangban';
  return f?'f_common':'m_common';}
function ptFor(n,sex,seed){n=n||'';const has=(...k)=>k.some(x=>n.includes(x));
  if(has('주모'))return'jumo';if(has('기생'))return'gisaeng';if(has('무당'))return'mudang';
  if(has('대감','판서','정승'))return'daegam';if(has('포졸'))return'podol';if(has('훈장'))return'hunjang';
  if(has('선비','유생','역관','이방','아전','승지','시관'))return sex==='f'?'f_noble':'seonbi';
  if(has('상인'))return sex==='f'?'f_common':'merchant';if(has('사냥꾼','사범','문하생'))return'hunter';
  if(has('승려'))return'monk';if(has('산적','건달','왈패'))return'bandit';if(has('의원'))return'doctor';
  if(has('보부상','광대'))return'peddler';if(has('대장장이','도공','목수','백정'))return'smith';
  if(has('다나카','스즈키','사토','야마다','고바야시','와타나베','나카무라','기무라','왜'))return'samurai';
  if(has('서양'))return'western';
  if(sex==='f')return(seed||0)%3===0?'f_noble':'f_common';
  return['farmer','m_common','farmer','merchant','peddler'][(seed||0)%5];}
function drawPortrait(cv,p,opt={}){
  const g=cv.getContext('2d');const W=cv.width,H=cv.height;
  const key='pt_'+(p.pt||(p.st?playerPt(p):p.n?ptFor(p.n,p.sex,p.seed):(p.sex==='f'?'f_modern':'m_modern')));
  g.fillStyle='#e9dcbc';g.fillRect(0,0,W,H);
  const im=IMG[key];
  const paint=()=>{const s=Math.max(W/im.naturalWidth,H/im.naturalHeight);const w=im.naturalWidth*s,h=im.naturalHeight*s;g.drawImage(im,(W-w)/2,(H-h)/2,w,h);g.strokeStyle='#2a1a10';g.lineWidth=3;g.strokeRect(1.5,1.5,W-3,H-3);};
  if(ok(key))paint();else if(im){im.addEventListener('load',paint,{once:true});}
}

/* ---------- 마을 ---------- */
const BSPAN={gwana:2.9,mansion:2.9,market:2.6,academy:2.6,dojo:2.6,hunt:3.2,station:2.6,factory:2.5,hospital:2.4,school:2.3,port:2.5,workshop:2.3,gamble:2.3,home:2.2,tavern:2.3,smith:2.3,cloth:2.1,pharmacy:2.1};
const PFACE={};
const PEOPLE=['p_yangban','p_porter','p_woman','p_police','p_merchant','p_monk','p_gisaeng','p_child'];
let FX=[];
function drawTown(cv,G,UIST,t){
  const city=G.cities[G.p.city];if(!city)return;
  const lk=city.id+':'+city.bld.join()+':'+Math.round(city.pop/POPK/450)+':'+((G.p.shops||{})[city.id]||0);
  if(!UIST.layout||UIST.layoutFor!==lk){UIST.layout=townLayout(city);UIST.layoutFor=lk;UIST.walkers=null;FX=[];}
  const L=UIST.layout;const g=cv.getContext('2d');const W=cv.width,H=cv.height;const N=TOWN.N;const season=seasonIdx(G.m);
  // 하늘과 먼 산
  const sky=g.createLinearGradient(0,0,0,H);const skies=[['#a9c6dc','#efe6cc'],['#8dbbe0','#eaeccf'],['#c4ab86','#f0dcb0'],['#b9c2cc','#eef0f2']][season];sky.addColorStop(0,skies[0]);sky.addColorStop(1,skies[1]);g.fillStyle=sky;g.fillRect(0,0,W,H);
  for(let k=0;k<2;k++){g.fillStyle=k?['#7d9888','#6a8a72','#a08868','#a7b0b8'][season]:['#9fb2ab','#8fa996','#b8a283','#c3cad0'][season];g.beginPath();g.moveTo(0,H*(0.36+k*0.06));for(let x=0;x<=W;x+=W/16)g.lineTo(x,H*(0.24+k*0.07)+Math.sin(x/W*(7+k*3)+city.seed%7)*H*0.04+Math.cos(x/W*3+k)*H*0.03);g.lineTo(W,H);g.lineTo(0,H);g.fill();}
  // 땅
  const gk=season===2?'autumn':season===3?'winter':'spring';const GM=GROUND[gk];const gim=IMG['gr_'+gk];
  // 지반을 마을 칸보다 넉넉하게: 가장자리 집들도 땅 위에 올라앉게 둘레에 TOWN_M칸 여유를 둔다
  const M=TOWN_M,NN=N+2*M;const s=Math.min(W*1.04/GM.w,H*0.9/GM.h);const gx0=(W-GM.w*s)/2,gy0=H-GM.h*s-H*0.02;
  const hw=(GM.right[0]-GM.left[0])/(2*NN)*s,hh=((GM.left[1]+GM.right[1])/2-GM.top[1])/NN*s;const ox=gx0+GM.top[0]*s,oy=gy0+GM.top[1]*s;
  const P=(gx,gy)=>[ox+(gx-gy)*hw,oy+(gx+gy+2*M)*hh];
  if(typeof townDecoBack==='function')townDecoBack(g,(a,b)=>P(a-M,b-M),NN,hw,hh,1,city);/*1125b*/if(ok('gr_'+gk)){if(season===1)g.filter='saturate(1.25) brightness(0.97)';g.drawImage(gim,gx0,gy0,GM.w*s,GM.h*s);g.filter='none';}
  else{g.fillStyle='#7c9a52';g.beginPath();const a=P(0,0),b=P(N,0),c=P(N,N),d=P(0,N);g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.lineTo(...d);g.fill();}
  // 물 (항구)
  if(city.port){const a=P(N,0),b=P(N,N);const sh=Math.sin(t/700)*3;g.fillStyle='rgba(70,120,165,0.85)';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[0]+hw*(TOWN_M+0.5),a[1]+hh*(TOWN_M+0.5));g.lineTo(b[0]+hw*(TOWN_M+0.5),b[1]+hh*(TOWN_M+0.5));g.lineTo(b[0],b[1]);g.fill();g.strokeStyle='rgba(230,240,250,0.5)';g.lineWidth=1.5;for(let i=1;i<6;i++){const f=i/6;const x=a[0]+(b[0]-a[0])*f+hw*1.2,y=a[1]+(b[1]-a[1])*f+hh*1.2+sh;g.beginPath();g.moveTo(x-12,y);g.quadraticCurveTo(x,y-4,x+12,y);g.stroke();}}
  const objs=L.objs.filter(o=>o.type!=='w'&&o.type!=='well');
  if(!L.wells){// 우물은 길 위가 아니라 사거리 바로 위 구역(위쪽 사각형)의 빈 땅에 둔다
    const occ=L.objs.filter(o=>o.type==='b'||o.type==='h'||o.type==='t').map(o=>[o.gx,o.gy,o.type==='b'?1.9:1.1]);const free=(x,y)=>occ.every(([a,b,r])=>Math.hypot(a-x,b-y)>r+0.5);const out=[];const m=L.mid;
    for(let y=m-1.2;y>=1&&out.length<2;y-=0.4)for(let x=m-1.2;x>=1&&out.length<2;x-=0.4){if(free(x,y)&&out.every(([a,b])=>Math.hypot(a-x,b-y)>2)){out.push([x,y]);}}
    L.wells=out;}
  if(city.san>=40&&L.wells[0])objs.push({type:'prop',k:'well',gx:L.wells[0][0],gy:L.wells[0][1],span:0.9});if(city.san>=70&&L.wells[1])objs.push({type:'prop',k:'well',gx:L.wells[1][0],gy:L.wells[1][1],span:0.9});
  if(!UIST.walkers){UIST.walkers=[];const rnd=mulberry(city.seed+7);const n=Math.min(16,4+Math.round(city.pop/POPK/1400));for(let i=0;i<n;i++)UIST.walkers.push({axis:rnd()<0.5,pos:rnd()*N,lane:(rnd()-0.5)*0.6,sp:(0.25+rnd()*0.4)*(rnd()<0.5?-1:1),k:PEOPLE[Math.floor(rnd()*PEOPLE.length)],ph:rnd()*6});}
  const still=UIST.reduce;
  for(const w of UIST.walkers){if(!still){w.pos+=w.sp*0.016;if(w.pos<0.3||w.pos>N-0.3){w.sp*=-1;w.pos=Math.max(0.3,Math.min(N-0.3,w.pos));}}objs.push({type:'p',gx:w.axis?w.pos:L.mid+0.5+w.lane,gy:w.axis?L.mid+0.5+w.lane:w.pos,w});}
  objs.sort((a,b)=>(a.gx+a.gy)-(b.gx+b.gy));
  UIST.hits=[];const treeKey=['tree0','tree1','tree2','tree3'][season];
  for(const o of objs){const[x,y]=P(o.gx,o.gy);if(o.w){o.w.sx=x;o.w.sy=y;}
    if(o.type==='b')sprB(g,o,x,y,hw,hh,UIST,city,t);
    else if(o.type==='h'){const k=o.giwa?['giwa1','giwa2','giwa3'][Math.floor(o.v*3)]:['cho1','cho2','cho3'][Math.floor(o.v*3)];sprAt(g,k,x,y,hw,hh,1.15);}
    else if(o.type==='t'){const k=o.pine?'pine':o.v<0.12?'bamboo':o.v<0.45?'pine':treeKey;sprAt(g,k,x,y,hw,hh,o.pine?0.95:0.85,o.v);}
    else if(o.type==='prop')sprAt(g,o.k,x,y,hw,hh,o.span);
    else if(o.type==='p')sprPerson(g,o.w,x,y,hh,t,still);
  }
  ambient(g,W,H,season,t,still,city,P);
  for(const h of UIST.hits){const hov=UIST.hover===h.id;const fs=Math.max(12,Math.min(17,hh*0.75));g.font=`700 ${fs}px "Gowun Batang",serif`;const tw=g.measureText(h.n).width;const lx=h.lx,ly=Math.max(h.ly,fs+14);
    g.fillStyle=hov?'#c9a24a':'rgba(36,22,15,0.86)';g.strokeStyle='#c9a24a';g.lineWidth=1;g.beginPath();g.rect(lx-tw/2-7,ly-fs-6,tw+14,fs+8);g.fill();g.stroke();
    g.fillStyle=hov?'#24160f':'#f3e7c9';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(h.n,lx,ly-4);}
}
function sprAt(g,k,x,y,hw,hh,span,v){const im=IMG[k];if(!ok(k))return null;const dw=span*2*hw*(v!=null?0.9+v*0.25:1);const dh=dw*im.naturalHeight/im.naturalWidth;const sy=y+span*hh*0.92;g.drawImage(im,x-dw/2,sy-dh,dw,dh);return{x0:x-dw/2,x1:x+dw/2,y0:sy-dh,y1:sy};}
function sprB(g,o,x,y,hw,hh,UIST,city,t){
  const sk=(BUILD[o.id]&&BUILD[o.id].spr)||o.id;const span=BSPAN[sk]||2.5;let box=sprAt(g,sk,x,y,hw,hh,span);
  if(!box){box={x0:x-hw*span,x1:x+hw*span,y0:y-hh*span*2,y1:y+hh*span};}
  const hov=UIST.hover===o.id;if(hov){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=0.18;const im=IMG[sk];if(ok(sk))g.drawImage(im,box.x0,box.y0,box.x1-box.x0,box.y1-box.y0);g.restore();}
  if((o.id==='smith'||o.id==='workshop'||o.id==='factory')&&!UIST.reduce&&Math.random()<0.25)FX.push({k:'smoke',x:box.x0+(box.x1-box.x0)*(o.id==='factory'?0.32:0.55),y:box.y0+(box.y1-box.y0)*(o.id==='factory'?0.05:0.3),vx:0.15+Math.random()*0.2,vy:-0.5-Math.random()*0.3,life:1,r:4+Math.random()*4});
  const n=o.id==='gwana'&&city.nation==='japan'?'성(城)':BUILD[o.id].n;
  UIST.hits.push({id:o.id,n,lx:x,ly:box.y0+6,x0:box.x0+(box.x1-box.x0)*0.1,x1:box.x1-(box.x1-box.x0)*0.1,y0:box.y0,y1:box.y1});
}
function sprPerson(g,w,x,y,hh,t,still){const im=IMG[w.k];if(!ok(w.k))return;const ph=hh*2.5;const pw=ph*im.naturalWidth/im.naturalHeight;const bob=still?0:Math.abs(Math.sin(t/170+w.ph))*hh*0.12;const sway=still?0:Math.sin(t/170+w.ph)*0.05;
  g.fillStyle='rgba(30,20,10,0.22)';g.beginPath();g.ellipse(x,y,pw*0.38,hh*0.22,0,0,7);g.fill();
  g.save();g.translate(x,y-bob);const right=w.axis?w.sp>0:w.sp<0;const f=PFACE[w.k]||1;const dir=right?f:-f;g.scale(dir,1);g.rotate(sway);g.drawImage(im,-pw/2,-ph,pw,ph);g.restore();}
function drawWall(g,P,N,hw,hh){g.strokeStyle='#8f8676';g.lineWidth=Math.max(3,hh*0.35);g.lineCap='round';g.beginPath();const a=P(0.1,N-0.1),b=P(0.1,0.1),c=P(N-0.1,0.1);g.moveTo(a[0],a[1]-hh*0.3);g.lineTo(b[0],b[1]-hh*0.3);g.lineTo(c[0],c[1]-hh*0.3);g.stroke();g.strokeStyle='#5b5246';g.lineWidth=Math.max(1.5,hh*0.12);g.stroke();}
function ambient(g,W,H,season,t,still,city,P){
  if(!still){
    const want=season===0?18:season===2?16:season===3?40:0;
    while(FX.filter(f=>f.k==='fall').length<want)FX.push({k:'fall',x:Math.random()*W,y:-10-Math.random()*H,vx:(Math.random()-0.3)*0.6,vy:0.4+Math.random()*0.7,r:2+Math.random()*2.5,ph:Math.random()*6,life:1});
    if(Math.random()<0.004)FX.push({k:'bird',x:-30,y:H*(0.08+Math.random()*0.15),vx:1.2+Math.random(),vy:0,life:1,ph:0});
  }
  const cols={0:'rgba(246,190,206,0.9)',2:'rgba(214,110,40,0.9)',3:'rgba(255,255,255,0.95)'};
  FX=FX.filter(f=>{if(!still){f.x+=f.vx;f.y+=f.vy;f.ph=(f.ph||0)+0.05;}
    if(f.k==='smoke'){f.life-=0.006;f.r+=0.08;g.fillStyle=`rgba(225,225,225,${f.life*0.5})`;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill();return f.life>0;}
    if(f.k==='fall'){f.x+=Math.sin(f.ph)*0.4;g.fillStyle=cols[season]||'#fff';g.beginPath();g.ellipse(f.x,f.y,f.r,f.r*0.6,f.ph,0,7);g.fill();return f.y<H+10&&season!==1;}
    if(f.k==='bird'){g.strokeStyle='#3a3a3a';g.lineWidth=1.5;const fl=Math.sin(t/120)*4;g.beginPath();g.moveTo(f.x-7,f.y-fl);g.quadraticCurveTo(f.x-3,f.y-3,f.x,f.y);g.quadraticCurveTo(f.x+3,f.y-3,f.x+7,f.y-fl);g.stroke();return f.x<W+40;}
    return false;});
}

/* ---------- 지도 아이콘 ---------- */
function drawCityIcon(g,ct,x,y,s){
  let k='ic_town';if(ct.id==='hanyang'||(ct.owner==='player'&&ct.size>=5))k='ic_capital';
  else if(ct.nation==='china')k='ic_cn';else if(ct.nation==='japan')k=ct.size>=3?'ic_jp':'ic_port';else if(ct.nation==='ryukyu')k='ic_port';
  else if(ct.owner==='russia')k='ic_west';else if(ct.nation==='jurchen')k='ic_nomad';else if(ct.founded||ct.size<=1)k='ic_village';else if(ct.port&&ct.size<=2)k='ic_port';else if(ct.size<=2)k='ic_village';
  if(!ok(k))return false;const im=IMG[k];const w=arguments[5]||(10+ct.size*4.2);const h=w*im.naturalHeight/im.naturalWidth;g.imageSmoothingEnabled=true;g.drawImage(im,x-w/2,y-h*0.72,w,h);return true;}

/* ---------- 장면 그림 ---------- */
function showStill(key){const el=document.getElementById('still');if(!el)return;if(!key||!ok('sc_'+key)&&!IMG['sc_'+key]){el.hidden=true;return;}el.style.backgroundImage=`url(img/sc_${key}.webp${key==='intro'?'?v=1120s':''})`;el.hidden=false;el.classList.remove('kb');void el.offsetWidth;el.classList.add('kb');}
function hideStill(){const el=document.getElementById('still');if(el)el.hidden=true;}
