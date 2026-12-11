/* 조선입지전 — 길(흙길→고속도로·신호등)과 철도(증기→전철→고속철도) 닦기 · 도시 밖 현대 시설 · 해군·해병대·공군·드론 */
'use strict';
/* ================= 기술 ================= */
(function(){const add=(t)=>{if(TECH[t.id])return;const o={f:[t.lane],sp:true,cat:t.lane==='mil'||t.lane==='sea'?'mil':'prod',lv:0,...t};TECHS.push(o);TECH[o.id]=o;(CHAINS[o.lane]=CHAINS[o.lane]||[]).push(o.id);};
  add({id:'rd_dirt',n:'흙길 다지기',lane:'eng',t:1,req:[],d:'흙을 다지고 물길을 내 비가 와도 덜 질척이는 길. 지도에서 고을 사이 길을 닦을 수 있다 (이동 시간 ×0.9)'});
  add({id:'ski',n:'스키',lane:'eng',t:2,req:['rd_dirt'],d:'눈 위를 미끄러져 달리는 길고 좁은 널빤지. 겨울에 눈 덮인 길을 걷는 것보다 훨씬 빨리 간다.',prod:{n:'스키',cost:20,price:80}});
  add({id:'rd_gravel',n:'자갈길',lane:'eng',t:2,req:['rd_dirt'],d:'자갈을 깔아 다진 길. 수레가 빠지지 않는다 (이동 ×0.8)'});
  if(TECH.road){TECH.road.n='신작로·마찻길';TECH.road.d='넓히고 곧게 편 근대식 신작로. 마차와 자동차가 다닌다 (지도에 닦은 길: 이동 ×0.68)';if(!TECH.road.req.includes('rd_gravel'))TECH.road.req.push('rd_gravel');}
  add({id:'rd_asphalt',n:'아스팔트 포장',lane:'eng',t:6,req:['road','eng_6_0'],d:'석유 찌꺼기(아스팔트)로 덮은 매끈한 길 (이동 ×0.55)'});
  if(TECH.eng_7_2){TECH.eng_7_2.d+=' · 지도에 고속도로를 닦을 수 있다 (이동 ×0.4)';if(!TECH.eng_7_2.req.includes('rd_asphalt'))TECH.eng_7_2.req.push('rd_asphalt');}
  add({id:'rd_signal',n:'신호등',lane:'eng',t:7,req:['rd_asphalt','electric'],d:'빨강·노랑·초록 불로 수레와 사람을 나눠 보낸다. 포장길 닿은 고을에 신호등이 서고 사고가 줄어든다 (치안 +, 포장길 이동 조금 더 빠름)'});
  if(TECH.railroad){TECH.railroad.n='증기 철도';TECH.railroad.d='증기 기관차가 달리는 철길. 지도에서 고을 사이에 철길을 놓을 수 있다 (철길 구간 이동 ×0.35)';}
  add({id:'rl_elec',n:'전기 철도(전철)',lane:'eng',t:6,req:['railroad','eng_6_1'],d:'전깃줄에서 힘을 받아 달리는 전동차 (철길 이동 ×0.25)'});
  if(TECH.eng_8_2){TECH.eng_8_2.d+=' · 지도에 고속철도를 놓을 수 있다 (이동 ×0.12)';if(!TECH.eng_8_2.req.includes('rl_elec'))TECH.eng_8_2.req.push('rl_elec');}
  add({id:'marines',n:'해병대 창설',lane:'sea',t:5,req:['sea_4_1'],d:'배에서 뭍으로 뛰어드는 상륙 부대를 만든다. 상륙 장비로 해병대를 무장한다 (바닷가 전투에 강함)',prod:{n:'상륙 장비',cost:50,price:200}});
  add({id:'airforce',n:'공군 창설',lane:'mil',t:7,req:['mil_7_1'],d:'공군을 따로 세운다. 비행장을 지을 수 있고, 공군 비행대의 전투력이 1.3배가 된다 (전투기는 「군용 항공」 기술로 만든다)'});
  add({id:'drone',n:'군용 드론',lane:'mil',t:8,req:['mil_8_2'],d:'사람 없이 나는 작은 비행기. 드론대가 주인공 곁을 날며 적을 정밀 타격한다',prod:{n:'군용 드론',cost:600,price:2400}});
  for(const f of['eng','sea','mil'])if(CHAINS[f])CHAINS[f].sort((a,b)=>TECH[a].t-TECH[b].t||(TECH[a].sp?1:0)-(TECH[b].sp?1:0)||(TECH[a].j||0)-(TECH[b].j||0));
  if(typeof TT!=='undefined')TT.cache={};
  if(typeof FACTORIES!=='undefined'&&FACTORIES.arsenal){for(const n of['전투기','군용 드론','상륙 장비'])if(!FACTORIES.arsenal.items.includes(n))FACTORIES.arsenal.items.push(n);}})();
/* 새 병과 · 새 군함 */
UNITS.push(
 {k:'marine',c:'bow',n:'해병대',pow:4.6,cost:6,prod:'상륙 장비',d:'궁병 계열 · 배에서 상륙해 싸운다 · 바닷가 전투에서 1.5배'},
 {k:'air',c:'bow',n:'공군 비행대',pow:28,cost:30,prod:'전투기',per:2,air:1,d:'궁병 계열 · 전투기 1대에 조종사 2명 (「군용 항공」으로 전투기를 만든다) · 전장 위를 오가며 폭격한다'},
 {k:'drone',c:'bow',n:'드론대',pow:9,cost:5,prod:'군용 드론',air:1,d:'군용 드론 1대에 조종사 1명 · 주인공 곁을 날며 정밀 타격'});
for(const u of UNITS)UNIT[u.k]=u;
Object.assign(UIMG,{marine:'u_gun'});
if(typeof SHIPS!=='undefined'){SHIPS.push(
 {k:'destroyer',n:'구축함',tech:'sea_6_0',cap:300,pow:40,cost:80000,d:'어뢰와 빠른 포를 단 강철 군함 · 병사 300명'},
 {k:'submarine',n:'잠수함',tech:'sea_6_1',cap:60,pow:35,cost:90000,d:'물속으로 숨어 다가가 어뢰를 쏜다 · 병사 60명'},
 {k:'carrier',n:'항공모함',tech:'sea_7_0',cap:2500,pow:70,cost:300000,d:'갑판에서 비행기를 띄우는 바다 위 비행장 · 병사 2,500명'});
 for(const k of['destroyer','submarine','carrier']){SHIP[k]=SHIPS.find(s=>s.k===k);loadImg('ship_'+k,'img/ship_iron.webp');}}
if(typeof shipSprite==='function'){const _ss=shipSprite;shipSprite=function(k){return k==='destroyer'||k==='submarine'||k==='carrier'?'v_iron':_ss(k);};}

/* ================= 코드로 그린 스프라이트 (프레임 묶음) ================= */
const SPX={sz:64,sheets:{}};
function spxSheet(key,frames,drawFn){const S=SPX.sz;const cv=document.createElement('canvas');cv.width=S*frames;cv.height=S;const g=cv.getContext('2d');for(let f=0;f<frames;f++){g.save();g.translate(f*S+S/2,S/2);drawFn(g,f,frames);g.restore();}SPX.sheets[key]={cv,frames};}
function spxDraw(g,key,frame,x,y,size,ang,alpha){const sh=SPX.sheets[key];if(!sh)return;const S=SPX.sz;const f=((frame%sh.frames)+sh.frames)%sh.frames;g.save();g.translate(x,y);if(ang)g.rotate(ang);if(alpha!=null)g.globalAlpha=alpha;g.drawImage(sh.cv,f*S,0,S,S,-size/2,-size/2,size,size);g.restore();}
(function(){
 // 프로펠러 전투기 (위에서 본 모습, 오른쪽을 향함) — 4프레임 프로펠러 회전
 spxSheet('plane',4,(g,f)=>{g.fillStyle='#5b6b45';g.strokeStyle='#26301c';g.lineWidth=1.5;
   g.beginPath();g.ellipse(0,0,22,4.5,0,0,7);g.fill();g.stroke();               // 몸통
   g.beginPath();g.moveTo(-3,-24);g.lineTo(5,-24);g.lineTo(7,24);g.lineTo(-3,24);g.closePath();g.fill();g.stroke(); // 날개
   g.beginPath();g.moveTo(-20,-9);g.lineTo(-15,-9);g.lineTo(-15,9);g.lineTo(-20,9);g.closePath();g.fill();g.stroke(); // 꼬리날개
   g.fillStyle='#c33';g.beginPath();g.arc(1,-17,3,0,7);g.arc(1,17,3,0,7);g.fill();g.fillStyle='#9fc6e8';g.beginPath();g.ellipse(8,0,4,2.5,0,0,7);g.fill();
   g.strokeStyle='rgba(30,30,30,.75)';g.lineWidth=2;const a=f/4*Math.PI;g.beginPath();g.moveTo(23+Math.cos(a)*1,Math.sin(a)*10);g.lineTo(23-Math.cos(a)*1,-Math.sin(a)*10);g.stroke();
   g.fillStyle='rgba(200,200,200,.25)';g.beginPath();g.ellipse(23,0,2,10,0,0,7);g.fill();});
 // 제트기 — 2프레임 불꽃
 spxSheet('jet',2,(g,f)=>{g.fillStyle='#8c98a6';g.strokeStyle='#2c333b';g.lineWidth=1.4;g.beginPath();g.moveTo(26,0);g.lineTo(8,-4);g.lineTo(-2,-24);g.lineTo(-8,-24);g.lineTo(-6,-5);g.lineTo(-20,-4);g.lineTo(-26,-12);g.lineTo(-28,-12);g.lineTo(-25,0);g.lineTo(-28,12);g.lineTo(-26,12);g.lineTo(-20,4);g.lineTo(-6,5);g.lineTo(-8,24);g.lineTo(-2,24);g.lineTo(8,4);g.closePath();g.fill();g.stroke();
   g.fillStyle='#3a6a9a';g.beginPath();g.ellipse(12,0,5,2.2,0,0,7);g.fill();g.fillStyle=f?'rgba(255,170,60,.95)':'rgba(255,230,120,.9)';g.beginPath();g.moveTo(-26,-2.5);g.lineTo(-26-(f?10:6),0);g.lineTo(-26,2.5);g.closePath();g.fill();});
 // 쿼드콥터 드론 — 4프레임 날개 흐림·불빛 깜빡
 spxSheet('drone',4,(g,f)=>{g.strokeStyle='#2a2a2a';g.lineWidth=3;g.beginPath();g.moveTo(-14,-14);g.lineTo(14,14);g.moveTo(14,-14);g.lineTo(-14,14);g.stroke();g.fillStyle='#3c4148';g.fillRect(-7,-7,14,14);
   for(const[x,y]of[[-14,-14],[14,-14],[-14,14],[14,14]]){g.fillStyle='rgba(180,190,200,.35)';g.beginPath();g.arc(x,y,9,0,7);g.fill();g.strokeStyle='rgba(40,40,40,.7)';g.lineWidth=1.6;const a=f*0.8+x;g.beginPath();g.moveTo(x+Math.cos(a)*9,y+Math.sin(a)*9);g.lineTo(x-Math.cos(a)*9,y-Math.sin(a)*9);g.stroke();}
   g.fillStyle=f%2?'#ff3b30':'#41ff6a';g.beginPath();g.arc(0,0,2.6,0,7);g.fill();});
 // 작은 군함 (위에서) — 2프레임 물보라
 spxSheet('warship',2,(g,f)=>{g.fillStyle='#7d8790';g.strokeStyle='#2b3138';g.lineWidth=1.4;g.beginPath();g.moveTo(28,0);g.lineTo(14,-8);g.lineTo(-24,-8);g.lineTo(-26,0);g.lineTo(-24,8);g.lineTo(14,8);g.closePath();g.fill();g.stroke();
   g.fillStyle='#5a636c';g.fillRect(-8,-5,14,10);g.fillStyle='#3a4148';g.beginPath();g.arc(12,0,3.2,0,7);g.arc(-16,0,3.2,0,7);g.fill();g.strokeStyle='#3a4148';g.lineWidth=2;g.beginPath();g.moveTo(12,0);g.lineTo(21,0);g.moveTo(-16,0);g.lineTo(-24,0);g.stroke();
   g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(29,0,f?3:2,f?6:4,0,0,7);g.fill();});})();

/* ================= 길과 철길 ================= */
const RD_LV=[{n:'옛길',mul:1},{n:'흙길',mul:0.9,tech:'rd_dirt',cost:15,days:0.5},{n:'자갈길',mul:0.8,tech:'rd_gravel',cost:45,days:0.8},{n:'신작로',mul:0.68,tech:'road',cost:120,days:1.2},{n:'아스팔트 길',mul:0.55,tech:'rd_asphalt',cost:380,days:1.5},{n:'고속도로',mul:0.4,tech:'eng_7_2',cost:1100,days:2}];
const RL_LV=[{n:'철길 없음',mul:1},{n:'증기 철도',mul:0.35,tech:'railroad',cost:600,days:2},{n:'전철',mul:0.25,tech:'rl_elec',cost:1500,days:2.5},{n:'고속철도',mul:0.12,tech:'eng_8_2',cost:4200,days:3}];
function infra(){if(!G.inf)G.inf={rd:{},rl:{},jobs:[]};return G.inf;}
function rdLv(r){return infra().rd[routeKey(r)]||0;}
function rlLv(r){return infra().rl[routeKey(r)]||0;}
// 이동 시간: 닦은 길·놓은 철길이 있는 구간만 빨라진다 (기술만 익혀서는 빨라지지 않는다)
{const _ed=edgeDays;edgeDays=function(r){let d=_ed(r);if(!G||!G.p||r.sea)return d;const p=G.p;
  if(p.techs.includes('road'))d/=0.8;if(p.techs.includes('railroad'))d/=0.35; // 예전의 '기술만 있으면 어디서나 빠름'을 되돌린다
  const a=RD_LV[rdLv(r)].mul*(rdLv(r)>=4&&sigOn()?0.92:1),b=RL_LV[rlLv(r)].mul;return Math.max(0.25,d*Math.min(a,b));};}
function sigOn(){return G&&G.p&&G.p.techs.includes('rd_signal');}
function routeCells(r){const h=hexRoute(r);if(!h||!h.path)return null;return h.a===r.a?h.path:h.path.slice().reverse();}
function routeName(r){return`${G.cities[r.a].name} ↔ ${G.cities[r.b].name}`;}
function routeJob(r){return infra().jobs.find(j=>j.key===routeKey(r));}
function routeCost(r,L){const c=routeCells(r);const n=c?c.length:6;let mt=0;if(c)for(const j of c){const t=HEX.ter[j];mt+=t===17?2.2:t===16?1.4:HEX.forest&&HEX.forest[j]?1.2:1;}else mt=n;return{cost:Math.round(L.cost*mt),days:Math.max(2,Math.round(L.days*mt)),cells:n};}
async function buildRoute(r,kind){const p=G.p;const lv=kind==='rd'?rdLv(r):rlLv(r);const T=kind==='rd'?RD_LV:RL_LV;const L=T[lv+1];if(!L)return;if(!p.techs.includes(L.tech)){toast(`「${(TECH[L.tech]||{}).n||L.n}」 기술을 먼저 익혀야 한다`);return;}
  if(routeJob(r)){toast('이 길은 이미 공사 중이다');return;}const q=routeCost(r,L);if(p.money<q.cost){toast(`공사비 ${fmt(q.cost)}냥이 모자란다`);return;}
  p.money-=q.cost;infra().jobs.push({key:routeKey(r),a:r.a,b:r.b,kind,lv:lv+1,done:p.days+q.days,start:p.days});sfx('anvil');closeWin();toast(`${routeName(r)} ${L.n} 공사를 시작했다 (${q.days}일 뒤 완공 · ${fmt(q.cost)}냥)`);refresh();}
function infraDaily(){if(!G||!G.p||!G.inf)return;const I=G.inf;for(const j of I.jobs.slice()){if(G.p.days<j.done)continue;I.jobs.splice(I.jobs.indexOf(j),1);(j.kind==='rd'?I.rd:I.rl)[j.key]=j.lv;
   const nm=`${(G.cities[j.a]||{}).name}–${(G.cities[j.b]||{}).name}`;G.news.push(`${nm} ${(j.kind==='rd'?RD_LV:RL_LV)[j.lv].n} 공사가 끝났다. 이제 이 길은 더 빨리 오간다`);
   for(const id of[j.a,j.b]){const c=G.cities[id];if(c){c.road=clamp((c.road||0)+(j.kind==='rd'?2+j.lv:4+j.lv*2),0,100);c.biz=clamp((c.biz||0)+(j.kind==='rl'?3:1),0,100);}}}}
{const _dt=dailyTick;dailyTick=function(){_dt();try{infraDaily();}catch(e){console.error(e);}};}
// 역사 속 길과 철길: 정해진 해가 되면 저절로 놓인다 (경인선 1899 · 경부선 1905 · 경의선 1906 · 호남선 1914 · 경원선 1914 · 함경선 1928 · 전라선 1936 · 중앙선 1942)
const HIST_LINES=[
 {y:1899,kind:'rl',lv:1,n:'경인선',st:['hanyang','ganghwa']},
 {y:1905,kind:'rl',lv:1,n:'경부선',st:['hanyang','suwon','cheongju','daegu','dongnae']},
 {y:1906,kind:'rl',lv:1,n:'경의선',st:['hanyang','gaeseong','hwangju','pyeongyang','anju','jeongju','uiju']},
 {y:1911,kind:'rd',lv:3,n:'신작로(1기 치도 사업)',st:['hanyang','suwon','gongju','jeonju','naju']},
 {y:1913,kind:'rd',lv:3,n:'신작로(2기 치도 사업)',st:['hanyang','chuncheon','gangneung']},
 {y:1914,kind:'rl',lv:1,n:'호남선',st:['gongju','jeonju','gwangju','naju']},
 {y:1914,kind:'rl',lv:1,n:'경원선',st:['hanyang','yangju','hamheung']},
 {y:1917,kind:'rd',lv:3,n:'신작로(3기 치도 사업)',st:['daegu','andong','wonju','hanyang']},
 {y:1928,kind:'rl',lv:1,n:'함경선',st:['hamheung','bukcheong','gilju','gyeongseong','hoeryong']},
 {y:1936,kind:'rl',lv:1,n:'전라선',st:['jeonju','namwon','suncheon']},
 {y:1942,kind:'rl',lv:1,n:'중앙선',st:['yangju','wonju','andong','gyeongju']},
 {y:1970,kind:'rd',lv:5,n:'경부고속도로',st:['hanyang','suwon','cheongju','daegu','dongnae']}];
function lineRoutes(st){const out=[];for(let i=1;i<st.length;i++){const r=heroWxOff(()=>findPath(st[i-1],st[i]));if(!r)continue;for(let k=1;k<r.path.length;k++){const e=adj(r.path[k-1]).find(([v])=>v===r.path[k]);if(e&&!e[1].sea)out.push(e[1]);}}return out;}
function heroWxOff(fn){const o=UI.wxHero;UI.wxHero=0;try{return fn();}finally{UI.wxHero=o;}}
function histLinesCheck(){if(!G||!G.p||!G.routes)return;const I=infra();I.hist=I.hist||{};for(const L of HIST_LINES){const id=L.n+L.y;if(I.hist[id]||G.y<L.y)continue;I.hist[id]=1;
   const fresh=nowIdx()-mIdx(L.y,1)<12;for(const r of lineRoutes(L.st)){const T=L.kind==='rd'?I.rd:I.rl;const k=routeKey(r);if((T[k]||0)<L.lv)T[k]=L.lv;}
   if(fresh)G.news.push(`${jo(String(L.n==null?'':L.n),'이')} 놓였다 (${L.st.map(s=>(G.cities[s]||{}).name).filter(Boolean).join('–')})`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{histLinesCheck();}catch(e){console.error(e);}};}
{const _sg=startGame;startGame=function(...a){const r=_sg.apply(this,a);try{histLinesCheck();}catch(e){console.error(e);}return r;};}
// 지도에 길·철길 그리기
function drawRoutesInfra(g,k){if(!G.inf)return;const I=G.inf;const drawn=new Set();
  const poly=(cells)=>{g.beginPath();cells.forEach((j,i)=>{const[x,y]=hexXY(j);i?g.lineTo(x,y):g.moveTo(x,y);});};
  for(const r of G.routes){if(r.sea)continue;const key=routeKey(r);if(drawn.has(key))continue;const rd=I.rd[key]||0,rl=I.rl[key]||0,job=I.jobs.find(j=>j.key===key);if(!rd&&!rl&&!job)continue;drawn.add(key);
    let cells=routeCells(r);if(!cells||cells.length<2)continue;if(cells.length>3)cells=cells.slice(1,-1);g.lineCap='round';g.lineJoin='round';
    if(rd){const st=[null,['#9a7448',1.3,[3,3]],['#a99b85',1.6,null],['#d9c79c',2.2,null],['#3b3d40',2.6,null],['#2e3134',4.2,null]][rd];
      if(rd>=3){g.strokeStyle='rgba(40,28,16,.75)';g.lineWidth=(st[1]+1.2)*k;poly(cells);g.stroke();}
      g.strokeStyle=st[0];g.lineWidth=st[1]*k;if(st[2])g.setLineDash(st[2].map(v=>v*k));poly(cells);g.stroke();g.setLineDash([]);
      if(rd===2){g.fillStyle='rgba(90,80,66,.8)';for(const j of cells){const[x,y]=hexXY(j);g.beginPath();g.arc(x,y,0.6*k,0,7);g.fill();}}
      if(rd===4){g.strokeStyle='#e8c040';g.lineWidth=0.5*k;g.setLineDash([2*k,2*k]);poly(cells);g.stroke();g.setLineDash([]);}
      if(rd===5){g.strokeStyle='#f2f2f2';g.lineWidth=0.4*k;for(const o of[-1,1]){g.save();g.translate(o*0.9*k,o*0.9*k);g.setLineDash([2.4*k,1.8*k]);poly(cells);g.stroke();g.restore();}g.setLineDash([]);g.strokeStyle='#4f8a3a';g.lineWidth=0.5*k;}}
    if(rl){g.save();g.translate(1.6*k,1.6*k);if(rl===3){g.strokeStyle='#e8eef6';g.lineWidth=2.6*k;poly(cells);g.stroke();g.strokeStyle='#2f6fc0';g.lineWidth=1.1*k;poly(cells);g.stroke();}
      else{g.strokeStyle='#2a2420';g.lineWidth=2.6*k;g.setLineDash([0.7*k,1.6*k]);poly(cells);g.stroke();g.setLineDash([]);g.strokeStyle=rl===2?'#5a5a66':'#3a3430';g.lineWidth=0.8*k;poly(cells);g.stroke();
        if(rl===2){g.fillStyle='#8a8f9a';cells.forEach((j,i)=>{if(i%2)return;const[x,y]=hexXY(j);g.fillRect(x-0.4*k,y-2.2*k,0.8*k,2.2*k);});}}g.restore();}
    if(job){g.strokeStyle=job.kind==='rl'?'rgba(60,40,30,.8)':'rgba(220,170,60,.9)';g.lineWidth=1.4*k;g.setLineDash([1.5*k,2.5*k]);g.lineDashOffset=-performance.now()/120;poly(cells);g.stroke();g.setLineDash([]);g.lineDashOffset=0;
      const mid=cells[Math.floor(cells.length/2)];const[x,y]=hexXY(mid);const left=Math.max(0,job.done-G.p.days);if(CAM.z>2.2){g.font=`700 ${9*k}px "Gowun Batang",serif`;g.textAlign='center';g.fillStyle='rgba(30,20,10,.8)';const t=`🚧 ${(job.kind==='rd'?RD_LV:RL_LV)[job.lv].n} 공사 ${left}일`;const tw=g.measureText(t).width;g.fillRect(x-tw/2-2*k,y-12*k,tw+4*k,11*k);g.fillStyle='#ffd27a';g.fillText(t,x,y-6.5*k);}}}
  // 신호등: 포장길(아스팔트 이상)이 닿은 고을
  if(sigOn()){const t=performance.now()/1000;const ph=Math.floor(t/2)%3;const seen=new Set();for(const r of G.routes){if((I.rd[routeKey(r)]||0)<4)continue;for(const id of[r.a,r.b]){if(seen.has(id))continue;seen.add(id);const c=G.cities[id];const[x,y]=cityXY(c);const sx=x-12*k,sy=y-4*k;
    g.fillStyle='#333';g.fillRect(sx-0.4*k,sy,0.8*k,8*k);g.fillStyle='#1d1d1d';g.fillRect(sx-2*k,sy-7*k,4*k,7.4*k);['#ff3b30','#ffcc00','#34c759'].forEach((col,i)=>{g.fillStyle=i===ph?col:'rgba(90,90,90,.9)';g.beginPath();g.arc(sx,sy-5.6*k+i*2.3*k,0.9*k,0,7);g.fill();});}}}}
/* ================= 도시 밖 현대 시설 ================= */
const MODERN_B=['station','factory','hospital','school','police','clean','intel','conv','snack','theater','cafe','bakery','carworks','truckworks','motorworks','metalworks','clothworks','powderworks','arsenal','greenhouse','airfield'];
function facTiles(c){if(!HEX)return[];const list=(c.bld||[]).filter(b=>MODERN_B.includes(b));if(!list.length)return[];const key=c.id+':'+list.join(',');const C=facTiles.cache||(facTiles.cache={});if(C[c.id]&&C[c.id].key===key)return C[c.id].out;
  const[cc,cr]=cityHex(c);const used=new Set();for(const x of Object.values(G.cities)){const[a,b]=cityHex(x);used.add(hexIdx(a,b));}for(const v of Object.values(C))if(v.out&&v.id!==c.id)for(const o of v.out)used.add(o.j);
  const ring=[];const seen=new Set([hexIdx(cc,cr)]);let fr=[[cc,cr]];for(let d=0;d<3&&ring.length<list.length;d++){const nx=[];for(const[c0,r0]of fr)for(let k=0;k<6;k++){const[a,b]=hexNb(c0,r0,k);const j=hexIdx(a,b);if(j<0||seen.has(j))continue;seen.add(j);nx.push([a,b]);if(HEX.land[j]&&!used.has(j)&&HEX.ter[j]!==17)ring.push(j);}fr=nx;}
  const out=list.slice(0,ring.length).map((b,i)=>({b,j:ring[i]}));C[c.id]={key,out,id:c.id};return out;}
function drawFacilities(g,k,vx0,vx1,vy0,vy1){if(CAM.z<1.6)return;for(const c of Object.values(G.cities)){if(!c.bld||!c.bld.length)continue;const[cx,cy]=cityXY(c);if(cx<vx0-30||cx>vx1+30||cy<vy0-30||cy>vy1+30)continue;
   for(const{b,j}of facTiles(c)){const[x,y]=hexXY(j);let im=IMG[b];if(!im&&typeof loadImg==='function')im=loadImg(b,'img/'+b+'.webp');const s=HX.W*1.15;
     g.fillStyle='rgba(30,20,10,.28)';g.beginPath();g.ellipse(x,y+s*0.18,s*0.42,s*0.13,0,0,7);g.fill();
     if(im&&im.complete&&im.naturalWidth){const w=s,h=s*im.naturalHeight/im.naturalWidth;g.drawImage(im,x-w/2,y+s*0.22-h,w,h);}else{g.fillStyle='#b9a27c';g.fillRect(x-s*0.3,y-s*0.3,s*0.6,s*0.45);}
     if(b==='factory'||b==='carworks'||b==='truckworks'||b==='metalworks'||b==='powderworks'||b==='arsenal'){const t=performance.now()/1000;for(let i=0;i<3;i++){const q=((t*0.4+i/3)%1);g.fillStyle=`rgba(120,120,120,${0.35*(1-q)})`;g.beginPath();g.arc(x+s*0.18+q*s*0.25,y-s*0.55-q*s*0.6,s*(0.06+q*0.12),0,7);g.fill();}}
     if(CAM.z>4.2){const n=(BUILD[b]||{}).n||b;g.font=`700 ${8.5*k}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='top';const tw=g.measureText(n).width;g.fillStyle='rgba(30,20,10,.7)';g.fillRect(x-tw/2-2*k,y+s*0.26,tw+4*k,10*k);g.fillStyle='#f1e6cc';g.fillText(n,x,y+s*0.26+1*k);}}}}
// 비행장: 공군을 두는 현대 시설
Object.assign(BUILD,{airfield:{n:'비행장',roof:'flat',w:2.6,h:14,wall:'#9aa0a6',rc:'#5a6068',req:'airforce'}});if(typeof BUILD_COST!=='undefined')BUILD_COST.airfield=20000;if(typeof BUILD_FX!=='undefined')BUILD_FX.airfield={safe:5};loadImg('airfield','img/station.webp');
/* ================= 지도 위 해군 · 공군 · 드론 ================= */
function homePort(){const p=G.p;const ports=owned().filter(c=>c.port||(c.bld||[]).includes('port')||(c.bld||[]).includes('shipyard'));const cur=G.cities[p.city];if(ports.length){return ports.sort((a,b)=>Math.hypot(a.lon-cur.lon,a.lat-cur.lat)-Math.hypot(b.lon-cur.lon,b.lat-cur.lat))[0];}
  if(cur&&cur.port)return cur;let best=null,bd=1e9;for(const c of Object.values(G.cities)){if(!c.port)continue;const d=Math.hypot(c.lon-cur.lon,c.lat-cur.lat);if(d<bd){bd=d;best=c;}}return best;}
function seaSpot(c){if(!HEX||!c)return null;const C=seaSpot.cache||(seaSpot.cache={});if(C[c.id])return C[c.id];const[cc,cr]=cityHex(c);let best=null;for(let rr=1;rr<=6&&!best;rr++)for(let dc=-rr;dc<=rr;dc++)for(let dr=-rr;dr<=rr;dr++){const j=hexIdx(cc+dc,cr+dr);if(j>=0&&!HEX.land[j]){const[x,y]=hexXY(j);if(!best||Math.hypot(dc,dr)<best[2])best=[x,y,Math.hypot(dc,dr)];}}C[c.id]=best;return best;}
function drawForces(g,k){const p=G.p;const t=performance.now()/1000;const a=army();
  // 함대: 모항 앞바다를 돈다
  if(typeof fleetN==='function'&&fleetN()>0){const port=homePort();const sp=seaSpot(port);if(sp){const F=Object.entries(fleet()).filter(([,n])=>n>0).sort((x,y)=>(SHIP[y[0]]||{pow:0}).pow-(SHIP[x[0]]||{pow:0}).pow);let i=0;const N=Math.min(6,F.reduce((s,[,n])=>s+n,0));
    for(const[kk,n]of F)for(let m=0;m<n&&i<N;m++,i++){const ang=t*0.22+i*(Math.PI*2/N);const R1=HX.W*2.2,R2=HX.W*1.2;const x=sp[0]+Math.cos(ang)*R1,y=sp[1]+Math.sin(ang)*R2;const dx=-Math.sin(ang)*R1,dy=Math.cos(ang)*R2;const head=Math.atan2(dy,dx);
      // 물결 자국
      g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=0.8*k;g.beginPath();for(let q=1;q<6;q++){const a2=ang-q*0.08;g.lineTo(sp[0]+Math.cos(a2)*R1,sp[1]+Math.sin(a2)*R2);}g.stroke();
      const im=IMG['ship_'+kk];const modern=['steam','iron','troop','destroyer','submarine','carrier'].includes(kk);const bob=Math.sin(t*2+i)*0.6;
      if(modern||!(im&&im.complete&&im.naturalWidth))spxDraw(g,'warship',Math.floor(t*4+i),x,y+bob,HX.W*(kk==='carrier'?2.2:kk==='submarine'?1.2:1.6),head);
      else{const s=HX.W*1.7;const w=s,h=s*im.naturalHeight/im.naturalWidth;g.save();g.translate(x,y+bob);if(dx<0)g.scale(-1,1);g.drawImage(im,-w/2,-h*0.75,w,h);g.restore();}}
    if(CAM.z>2.5){g.font=`700 ${9*k}px "Gowun Batang",serif`;g.textAlign='center';g.fillStyle='rgba(20,30,50,.75)';const tt=`내 함대 ${fleetN()}척`;const tw=g.measureText(tt).width;g.fillRect(sp[0]-tw/2-2*k,sp[1]+HX.W*1.8,tw+4*k,10*k);g.fillStyle='#cfe6ff';g.textBaseline='top';g.fillText(tt,sp[0],sp[1]+HX.W*1.8+1*k);}}}
  const cur=G.cities[p.city];if(!cur)return;const[cx,cy]=UI.mover||cityXY(cur);
  // 공군: 내 고을 하늘을 크게 돈다 (그림자는 땅에)
  const nAir=Math.min(6,Math.ceil((a.air||0)/2/6));if(nAir>0){const jet=p.techs.includes('mil_8_1')||p.techs.includes('eng_8_0');for(let i=0;i<nAir;i++){const ang=t*0.5+i*(Math.PI*2/nAir);const R=HX.W*(4+i%2*1.2);const x=cx+Math.cos(ang)*R,y=cy-HX.W*2.5+Math.sin(ang)*R*0.55;const head=Math.atan2(Math.cos(ang)*R*0.55,-Math.sin(ang)*R);
     spxDraw(g,jet?'jet':'plane',Math.floor(t*(jet?10:16))+i,x+HX.W*1.2,y+HX.W*3,HX.W*1.6,head,0.25);spxDraw(g,jet?'jet':'plane',Math.floor(t*(jet?10:16))+i,x,y,HX.W*1.9,head);}}
  // 드론: 주인공 곁에 떠 있다
  const nDr=Math.min(5,Math.ceil((a.drone||0)/10));for(let i=0;i<nDr;i++){const ang=t*0.9+i*(Math.PI*2/nDr);const x=cx+Math.cos(ang)*HX.W*1.4,y=cy-HX.W*1.6+Math.sin(ang)*HX.W*0.5+Math.sin(t*3+i)*0.6;spxDraw(g,'drone',Math.floor(t*20)+i,x+HX.W*0.3,y+HX.W*1.4,HX.W*0.7,0,0.25);spxDraw(g,'drone',Math.floor(t*20)+i,x,y,HX.W*0.8,0);}}
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(!G||!G.p||!HEX||UI.mode==='world')return r;const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;const k=1/CAM.z;
   g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);const vx0=CAM.x-W/2/z,vx1=CAM.x+W/2/z,vy0=CAM.y-H/2/z,vy1=CAM.y+H/2/z;
   drawRoutesInfra(g,k);drawFacilities(g,k,vx0,vx1,vy0,vy1);drawForces(g,k);g.restore();}catch(e){console.error(e);}return r;};}
/* ================= 길 닦기 화면 ================= */
function routeNear(wx0,wy0){let best=null;for(const r of G.routes){if(r.sea)continue;const cells=routeCells(r);if(!cells)continue;for(let i=1;i<cells.length;i++){const[ax,ay]=hexXY(cells[i-1]),[bx,by]=hexXY(cells[i]);const vx=bx-ax,vy=by-ay;const L=vx*vx+vy*vy||1;const u=Math.max(0,Math.min(1,((wx0-ax)*vx+(wy0-ay)*vy)/L));const d=Math.hypot(ax+vx*u-wx0,ay+vy*u-wy0);if(!best||d<best[1])best=[r,d];}}return best&&best[1]<HX.W*1.6?best[0]:null;}
function roadWin(r){const p=G.p;const rd=rdLv(r),rl=rlLv(r);const job=routeJob(r);const opt=(T,lv,kind)=>{const L=T[lv+1];if(!L)return`<p class="sub">더 올릴 단계가 없다 (최고 단계)</p>`;const q=routeCost(r,L);const has=p.techs.includes(L.tech);
   return`<button class="act" data-k="${kind}"${!has||job||p.money<q.cost?' disabled':''}><span>${L.n}${kind==='rd'?'으로 넓히기':' 놓기'}</span><small>${has?`${fmt(q.cost)}냥 · ${q.days}일 · 이 구간 이동 ×${L.mul}`:`「${(TECH[L.tech]||{}).n||L.tech}」 기술이 필요하다`}</small></button>`;};
  openWin('길 닦기',`<p class="sub"><b>${routeName(r)}</b> · ${routeCells(r)?routeCells(r).length:'?'}칸</p>
   <table class="tbl"><tr><td>길</td><td><b>${RD_LV[rd].n}</b> (이동 ×${RD_LV[rd].mul})</td></tr><tr><td>철길</td><td><b>${RL_LV[rl].n}</b>${rl?` (이동 ×${RL_LV[rl].mul})`:''}</td></tr>${job?`<tr><td>공사</td><td>${(job.kind==='rd'?RD_LV:RL_LV)[job.lv].n} 공사 중 · ${Math.max(0,job.done-p.days)}일 남음</td></tr>`:''}</table>
   <div class="acts">${opt(RD_LV,rd,'rd')}${opt(RL_LV,rl,'rl')}</div><p class="note">산을 지나는 칸이 많을수록 공사비와 날짜가 늘어난다. 공사가 끝나면 양쪽 고을의 도로·상업이 오른다. 기술 트리 공학 갈래: 흙길 → 자갈길 → 신작로 → 아스팔트 → 고속도로 · 신호등, 증기 철도 → 전철 → 고속철도.</p>`,
   w=>{w.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>buildRoute(r,b.dataset.k)));});}
if(typeof tileWin==='function'){const _tw=tileWin;tileWin=function(j){if(UI.roadMode){const[x,y]=hexXY(j);const r=routeNear(x,y);if(r){roadWin(r);return;}toast('고을과 고을 사이 길 위를 눌러 주세요');return;}return _tw(j);};}
function roadModeSet(on){UI.roadMode=on;const b=document.getElementById('mt-road');if(b)b.classList.toggle('on',on);const vl=$('#viewlabel');if(vl&&UI.mode==='map')vl.textContent=on?'길 닦기 — 두 고을 사이 길 위를 누르세요 (다시 누르면 끝)':'고을이나 땅을 눌러 이동·탐사하세요';}
(function(){const mt=$('#map-tools');if(!mt||document.getElementById('mt-road'))return;const b=document.createElement('button');b.id='mt-road';b.textContent='길 닦기';b.title='고을 사이에 길과 철길을 놓는다';mt.appendChild(b);b.addEventListener('click',()=>{roadModeSet(!UI.roadMode);});
  const st=document.createElement('style');st.textContent='#mt-road.on{background:#c9a14a;color:#2a1a0a}';document.head.appendChild(st);})();
{const _sm=setMode;setMode=function(m){_sm(m);if(m!=='map'&&UI.roadMode)roadModeSet(false);};}
// 고을 창에서도 이어진 길을 고를 수 있게
{const _cw=cityWin;cityWin=function(ct){_cw(ct);try{const w=$('#win');const acts=w&&w.querySelector('.acts');if(!acts||!G.routes)return;const rs=G.routes.filter(r=>!r.sea&&(r.a===ct.id||r.b===ct.id));if(!rs.length)return;
   const d=document.createElement('div');d.className='note';d.innerHTML=`<b>이어진 길</b> `+rs.map((r,i)=>`<button class="mini-btn" data-rt="${i}">${G.cities[r.a===ct.id?r.b:r.a].name} · ${RD_LV[rdLv(r)].n}${rlLv(r)?' · '+RL_LV[rlLv(r)].n:''}</button>`).join(' ');acts.after(d);d.querySelectorAll('[data-rt]').forEach(b=>b.addEventListener('click',()=>roadWin(rs[+b.dataset.rt])));}catch(e){}};}

/* ================= 전투 속 공군 · 드론 · 함포 ================= */
const SUPX={pend:null,ents:[],power(){return 0;}};
{const _os=ourSquads;ourSquads=function(){const sq=_os();for(const s of sq){if(s.key==='air'){s.air=1;s.img='u_gun';if(G.p.techs.includes('airforce'))s.pow*=1.3;}if(s.key==='drone'){s.air=1;s.drone=1;s.img='u_gun';}if(s.key==='marine')s.img='u_gun';}return sq;};}
{const _hb=hrBattle;hrBattle=async function(opt){if(!G||!G.p||opt.naval)return _hb(opt);const sup=opt.ours.filter(s=>s.air);const ground=opt.ours.filter(s=>!s.air);const coast=opt.bg==='coast';
   for(const s of ground)if(s.key==='marine'&&coast)s.pow*=1.5;
   const fleetSup=coast&&typeof fleetN==='function'&&fleetN()>0?{key:'fleet_sup',n:'함대 함포',men:Math.round(fleetPow()*6),pow:2,ship:true}:null;
   if(!sup.length&&!fleetSup)return _hb(opt);SUPX.pend={sup,fleet:fleetSup};
   const r=await _hb({...opt,ours:ground.length?ground:opt.ours.slice(0,1)});SUPX.pend=null;
   for(const s of sup){const loss=r.win?0.03+Math.random()*0.07:0.12+Math.random()*0.15;r.ours.push({...s,men0:s.men,men:Math.round(s.men*(1-loss))});}return r;};}
(function(){const B=(typeof VSSK!=='undefined'?VSSK:window.VSSK);if(!B)return;const base={init:B.init&&B.init.bind(B),step:B.step&&B.step.bind(B),draw:B.draw&&B.draw.bind(B),end:B.end&&B.end.bind(B)};Object.assign(B,{
  init(S){try{base.init&&base.init(S);}catch(e){console.error(e);}SUPX.ents=[];const P=SUPX.pend;if(!P)return;const jet=G.p.techs.includes('mil_8_1')||G.p.techs.includes('eng_8_0');
    for(const s of P.sup){if(s.drone){const n=Math.min(6,Math.max(1,Math.round(s.men/8)));for(let i=0;i<n;i++)SUPX.ents.push({k:'drone',a:i/n*Math.PI*2,cd:30+i*9,dmg:s.men*s.pow/n*0.5});}
      else{const n=Math.min(6,Math.max(1,Math.round(s.men/2/4)));for(let i=0;i<n;i++)SUPX.ents.push({k:jet?'jet':'plane',x:S.hero.x-1000-i*420,y:Math.max(120,Math.min(VS_H-120,S.hero.y-320+Math.random()*640)),vx:jet?16:10,cd:0,dmg:s.men*s.pow/n*0.35});}}
    if(P.fleet){const n=3;for(let i=0;i<n;i++)SUPX.ents.push({k:'ship',x:S.hero.x-700+i*700,y:Math.max(70,S.hero.y-380),cd:60+i*30,dmg:P.fleet.men*P.fleet.pow/n*0.6});}},
  step(S,dt){try{base.step&&base.step(S,dt);}catch(e){console.error(e);}if(!SUPX.ents.length)return;const en=S.alive(1);const h=S.hero;
    for(const e of SUPX.ents){e.cd-=dt;
      if(e.k==='drone'){e.a+=0.03*dt;e.x=h.x+Math.cos(e.a)*130;e.y=h.y-60+Math.sin(e.a)*70;if(e.cd<=0&&en.length){let b=null,bd=1e9;for(const u of en){const d=Math.hypot(u.x-e.x,u.y-e.y);if(d<bd){bd=d;b=u;}}if(b&&bd<520){S.hit({side:0,x:e.x,y:e.y},b,e.dmg,true);S.fx.push({k:'flash',x:b.x,y:b.y-8,t:performance.now()});e.tx=b.x;e.ty=b.y;e.tt=performance.now();S.play('bt_gun',140);}e.cd=46;}}
      else if(e.k==='ship'){e.x+=0.4*dt;if(e.x>VS_W+100)e.x=-100;if(e.cd<=0&&en.length){const b=en[Math.floor(Math.random()*en.length)];e.shot={x0:e.x,y0:e.y+30,x1:b.x,y1:b.y,t:performance.now()};setTimeout(()=>{for(const u of S.alive(1))if(Math.hypot(u.x-b.x,u.y-b.y)<90)S.hit({side:0,x:e.x,y:e.y},u,e.dmg*0.4,true);S.fx.push({k:'smoke',x:b.x,y:b.y,t:performance.now()});S.shake=Math.max(S.shake,6);S.play('bt_cannon',200);},700);e.cd=110+Math.random()*40;}}
      else{e.x+=e.vx*dt;if(e.x>VS_W+300){e.x=-300;e.y=Math.max(120,Math.min(VS_H-120,S.hero.y-320+Math.random()*640));}if(e.cd<=0&&e.x>0&&e.x<VS_W){for(const u of en)if(Math.abs(u.x-e.x)<60&&Math.abs(u.y-e.y)<80){S.hit({side:0,x:e.x,y:e.y},u,e.dmg*0.25,true);S.fx.push({k:'smoke',x:u.x,y:u.y,t:performance.now()});}e.cd=9;S.play('bt_gun',220);}}}},
  draw(g,t,S){try{base.draw&&base.draw(g,t,S);}catch(e){console.error(e);}for(const e of SUPX.ents){
      if(e.k==='drone'){spxDraw(g,'drone',Math.floor(t/50),e.x,e.y+90,34,0,0.25);spxDraw(g,'drone',Math.floor(t/50),e.x,e.y,40,0);if(e.tt&&t-e.tt<120){g.strokeStyle='rgba(255,90,60,.9)';g.lineWidth=2;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.tx,e.ty-8);g.stroke();}}
      else if(e.k==='ship'){spxDraw(g,'warship',Math.floor(t/200),e.x,e.y,110,0);if(e.shot&&t-e.shot.t<700){const q=(t-e.shot.t)/700;const x=e.shot.x0+(e.shot.x1-e.shot.x0)*q,y=e.shot.y0+(e.shot.y1-e.shot.y0)*q-Math.sin(q*Math.PI)*260;g.fillStyle='#1a1a1a';g.beginPath();g.arc(x,y,5,0,7);g.fill();}}
      else{spxDraw(g,e.k,Math.floor(t/40),e.x+60,e.y+160,90,0,0.22);spxDraw(g,e.k,Math.floor(t/40),e.x,e.y,110,0);}}},
  end(){try{base.end&&base.end();}catch(e){}SUPX.ents=[];}});})();
// 기술 그림: 가장 비슷한 기존 그림을 빌려 쓴다
if(typeof TECH_ICON!=='undefined'){const M={rd_dirt:'cart',rd_gravel:'eng_2_0',rd_asphalt:'chem_7_0',rd_signal:'electric',rl_elec:'eng_6_1',marines:'sea_4_1',airforce:'mil_7_1',drone:'eng_8_1'};for(const[k,v]of Object.entries(M))if(TECH_ICON[k]==null&&TECH_ICON[v]!=null)TECH_ICON[k]=TECH_ICON[v];}
