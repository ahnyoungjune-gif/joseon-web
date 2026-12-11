/* 조선입지전 — 부대(하이리워드식): 11종 부대 · 지도 위 위협 · 원형 전장 자동 전투 */
'use strict';
const CORPS_UNIT=100;
['u_spear','u_shield','u_bow','u_cav','u_gun','u_xbow','u_raw','u_guard','e_bandit','e_wako','e_jurchen','e_mongol','e_cbandit','e_cpirate','e_garrison','e_tiger','bg_field1','bg_field2','bg_field3','bg_coast','bg_siege','a_spear','a_shield','a_bow','a_cav','a_gun','a_xbow','a_raw','a_guard','ea_bandit','ea_wako','ea_jurchen','ea_mongol','ea_cbandit','ea_cpirate','ea_garrison','ea_tiger'].forEach(n=>loadImg(n,'img/'+n+'.webp'));
Object.assign(SND.sfx,{bt_arrows:'snd/pick/bow_shot.mp3',bt_sword:'snd/pick/w_sword.mp3',bt_cry:'snd/bt_cry.mp3',bt_gun:'snd/pick/gun_shot.mp3',bt_cannon:'snd/bt_cannon.mp3',bt_horse:'snd/pick/horse_neigh.mp3',w_spear:'snd/pick/w_spear.mp3'/* 1127 오너가 고른 효과음 */});
const UIMG={spear:'u_spear',shield:'u_shield',bow:'u_bow',cav:'u_cav',xbow:'u_xbow',gun:'u_gun',rifle:'u_gun',cannon:'u_gun',raw:'u_raw',guards:'u_guard',core:'u_guard'};
function unitSound(s){if(s.key==='cannon')return'bt_cannon';if(/조총|소총|gun|rifle/.test(s.key+s.n))return'bt_gun';if(s.beast)return'tiger';return{bow:'bt_arrows',shield:'bt_sword',spear:'w_spear',cav:'bt_horse'}[s.cls]||'bt_sword';}

const CORPS=[
 {k:'army',n:'군인',hire:430,wage:130,base:300,med:80,sup:50,d:'전투를 맡는다. 모집비에 의료(군의)와 보급이 함께 든다 — 따라붙은 군의·보급병이 전투 손실을 줄이고 전투력을 올린다. 모은 뒤 공방 「병사 무장」에서 무장시킨다.'},
 {k:'trade',n:'상단',hire:800,wage:150,d:'머무는 고을에서 장사해 매달 돈을 번다. 상업이 오른다.'},
 {k:'build',n:'건축부대',hire:500,wage:120,d:'머무는 고을 관아의 「성벽·다리 보수」·도로·난개발 의뢰를 맡아 품삯을 받고 고을을 고친다.'},
 {k:'show',n:'공연단',hire:400,wage:100,d:'놀이판을 벌여 민심과 명성을 올리고 약간의 돈을 번다.'},
 {k:'craft',n:'제조부대',hire:600,wage:150,d:'정해 준 발명품을 매달 만든다 (재료비는 따로 든다).'},
 {k:'intel',n:'정보부대',hire:700,wage:150,d:'지도 위 위협의 세력과 운송 추천을 자세히 알려 준다. 머무는 고을 관아의 「수상한 자 뒷조사」·탐관오리·권력자 횡포 의뢰도 맡는다.'},
 {k:'police',n:'경찰',hire:400,wage:100,d:'머무는 고을 관아의 「야간 순찰」·폭력배·시정잡배 의뢰를 맡아 품삯을 받고 치안을 올린다.'},
 {k:'clean',n:'청소부대',hire:300,wage:80,d:'머무는 고을 관아의 「대청소」·위생·질병 의뢰를 맡아 품삯을 받고 고을을 깨끗이 한다.'},
 {k:'med',n:'의료부대',hire:500,wage:120,d:'고을의 위생과 체력 회복을 돕고, 군인 손실을 줄인다.'},
 {k:'supply',n:'보급부대',hire:500,wage:120,d:'군인에게 보급을 제공해 전투력을 높인다.'},
 {k:'tax',n:'세금징수부대',hire:600,wage:120,d:'머무는 고을 관아의 「밀린 세금」·세금포탈 의뢰를 맡아 거둔 세금의 한 몫을 받는다 (내 영지면 전부 내 것).'},
];
const CORPS_K=Object.fromEntries(CORPS.map(c=>[c.k,c]));
function corpsUnitCap(){const v=Number(G.settings&&G.settings.corpsUnitCap);return Number.isFinite(v)&&v>=1?Math.floor(v):10000;}
function corpsCap(){return corpsUnitCap()*CORPS_UNIT;}
function corpsList(){const p=G.p;if(!p.corps)p.corps=[];return p.corps;}
function corpsMen(k){if(k==='army')return armyTotal();return corpsList().filter(c=>c.k===k).reduce((a,c)=>a+c.men,0);}
function corpsIn(k,cid){return corpsList().filter(c=>c.k===k&&(!cid||c.city===cid)).reduce((a,c)=>a+c.men,0);}

/* ---------- 부대 창 ---------- */
function corpsWin(){const p=G.p;const c=G.cities[p.city];const draw=()=>{const cap=recruitCap(c);
  openWin('부대',`<p class="sub">고을에서 사람을 100명 단위로 모아 부대를 꾸린다. 종류마다 최대 ${fmt(corpsUnitCap())}개 부대 (${fmt(corpsCap())}명). 이번 달 ${c.name}에서 더 모을 수 있는 인원 ${fmt(cap)}명 · 소지금 ${fmt(p.money)}냥</p>
  <table class="tbl corps">${CORPS.map(k=>{const men=corpsMen(k.k);const here=k.k==='army'?men:corpsList().filter(x=>x.k===k.k&&x.city===c.id).reduce((a,x)=>a+x.men,0);/*S4FIX*/const where=k.k==='army'?'나를 따라다님':[...new Set(corpsList().filter(x=>x.k===k.k).map(x=>G.cities[x.city]?G.cities[x.city].name:'?'))].join(', ')||'-';
    return`<tr><td><b>${k.n}</b><small>${k.d}</small></td><td>${fmt(Math.ceil(men/CORPS_UNIT))}개 부대 · ${fmt(men)}명<small>${where}</small></td><td><small>100명 모집 ${k.k==='army'?`${fmt(k.base)} + 의료 ${k.med} + 보급 ${k.sup} = <b>${fmt(k.hire)}</b>`:fmt(k.hire)}냥<br>월 ${fmt(k.wage)}냥${k.k==='army'?`<br>군의·보급 붙은 비율 ${Math.round(armySupF()*100)}%`:''}</small></td><td class="tb"><div class="tb-row"><button data-h="${k.k}" data-u="1"${cap<100||p.money<k.hire||men+100>corpsCap()?' disabled':''}>1개 모집</button><button data-h="${k.k}" data-u="10"${cap<1000||p.money<k.hire*10||men+1000>corpsCap()?' disabled':''}>10개 모집</button></div><div class="tb-row">${k.k!=='army'?`<button data-m="${k.k}"${men&&here<men?'':' disabled'}>여기로</button>`:''}<button data-x="${k.k}"${here>=100?'':' disabled'}>-100</button>${k.k==='craft'&&men?`<button data-c="1">만들 것</button>`:''}</div></td></tr>`;}).join('')}</table>
  <p class="note">군인을 뺀 부대는 모집한 고을에 머문다. 「여기로」를 누르면 그 종류 부대를 모두 지금 고을로 옮긴다. 제조부대가 만드는 것: ${p.craftCorpsT&&TECH[p.craftCorpsT]?TECH[p.craftCorpsT].prod.n:'미정'}</p>`,w=>{
  w.querySelectorAll('[data-h]').forEach(b=>b.addEventListener('click',async()=>{const k=CORPS_K[b.dataset.h];const u=+b.dataset.u;const men=u*CORPS_UNIT;if(recruitCap(c)<men||p.money<k.hire*u||corpsMen(k.k)+men>corpsCap())return;
    p.money-=k.hire*u;c.recruited+=men;c.pop=Math.max(200,c.pop-men);if(k.k==='army'){army().raw+=men;p.armySup=(p.armySup||0)+men;p.armyMedN=(p.armyMedN||0)+5*u;p.armySupN=(p.armySupN||0)+5*u;}else{const e=corpsList().find(x=>x.k===k.k&&x.city===c.id);if(e)e.men+=men;else corpsList().push({k:k.k,men,city:c.id});}
    sfx('march');if(k.k==='craft'&&!p.craftCorpsT&&!UI.busy){UI.busy=true;try{const t=await pickInv('제조부대에게 무엇을 만들게 할까?');if(t)p.craftCorpsT=t.id;}finally{UI.busy=false;}}refresh();draw();}));
  w.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.m;const tot=corpsMen(k);const _old=corpsList().filter(x=>x.k===k);const _sc=(_old.find(x=>x.city===c.id&&x.scope)||_old.find(x=>x.scope)||{}).scope;p.corps=corpsList().filter(x=>x.k!==k);const _ne={k,men:tot,city:c.id};if(_sc)_ne.scope=_sc;p.corps.push(_ne);/*S4FIX*/toast(`${jo(String(CORPS_K[k].n==null?'':CORPS_K[k].n),'을')} ${c.name}로 옮겼다`);draw();}));
  w.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.x;if(k==='army'){let need=Math.min(100,armyTotal());need-=splitArmy(Math.min(1,100/Math.max(1,armyTotal())));const a=army();for(const kk of ['raw',...UNITS.map(u=>u.k)]){if(need<=0)break;const d=Math.min(need,a[kk]||0);a[kk]-=d;need-=d;}}else{let need=100;for(const e of corpsList().filter(x=>x.k===k&&x.city===c.id)){if(need<=0)break;const d=Math.min(need,e.men);e.men-=d;need-=d;if(e.men<=0)p.corps.splice(p.corps.indexOf(e),1);}}/*S4FIX*/draw();refresh();}));
  const cb=w.querySelector('[data-c]');cb&&cb.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const t=await pickInv('제조부대에게 무엇을 만들게 할까?');if(t)p.craftCorpsT=t.id;}finally{UI.busy=false;}draw();});});};draw();}

/* ---------- 매달 부대 효과 ---------- */
function corpsMonthly(){const p=G.p;let wage=0,inc=0;const lines=[];
  for(const e of corpsList()){const c=G.cities[e.city];if(!c)continue;const k=CORPS_K[e.k];const u=e.men/CORPS_UNIT;wage+=Math.round(u*k.wage);
    switch(e.k){
     case'trade':{const v=Math.round(u*(40+c.biz*1.2+c.pop/POPK/400)*(1+eff('biz')/200));inc+=v;c.biz=clamp(c.biz+0.2*u,0,100);lines.push(`${c.name} 상단 +${fmt(v)}냥`);break;}
     case'build':break; // 관아 의뢰로 일한다
     case'show':{c.mind=clamp(c.mind+0.6*u,0,100);p.fame+=Math.round(0.2*u);inc+=Math.round(u*20);break;}
     case'craft':{const t=TECH[p.craftCorpsT];if(t&&t.prod){const n=crewOut({n:e.men*0.5,tid:t.id});const can=Math.min(n,Math.floor(p.money/Math.max(1,t.prod.cost)),typeof matsCapT==='function'?matsCapT(t):Infinity);if(can>0){p.money-=can*t.prod.cost;p.prods[t.prod.n]=(p.prods[t.prod.n]||0)+can;if(typeof matsUseT==='function')matsUseT(t,can);lines.push(`${c.name} 제조부대 ${t.prod.n} ${fmt(can)}개`);}}break;}
     case'police':break; // 관아 의뢰로 일한다
     case'clean':break; // 관아 의뢰로 일한다
     case'med':c.san=clamp(c.san+0.3*u,0,100);if(c.id===p.city)p.sta=Math.min(p.st.hp,p.sta+Math.round(2*u));break;
     case'tax':break; // 관아 의뢰로 일한다
    }}
  p.money+=inc;p.money=Math.max(0,p.money-Math.max(0,wage));if(lines.length)G.news.push(`부대: ${lines.slice(0,6).join(' · ')}${lines.length>6?' …':''}`);if(wage>0)G.news.push(`부대 품삯 ${fmt(wage)}냥`);}
function armySupF(){const p=G.p;migrateSup();const t=armyTotal();return t>0?Math.min(1,(p.armySup||0)/t):0;}
function migrateSup(){/* 의료·보급부대는 독립 분류로 유지한다. 기존 군의·보급병 수치는 보존한다. */}
function supplyMult(){return 1+0.3*Math.min(1,armySupF()+corpsMen('supply')/Math.max(1,armyTotal()));}
function medSave(){return 1-0.3*Math.min(1,armySupF()+corpsMen('med')/Math.max(1,armyTotal()));}
function intelLv(){return corpsMen('intel')/CORPS_UNIT;}

/* ---------- 지도 위 위협 ---------- */
const THREATS={
 bandit:{n:'도적',sym:'賊',col:'#6b3a1e',str:[20,80],mix:{shield:.4,spear:.3,bow:.3},pow:0.9,speed:0.08},
 locust:{n:'메뚜기 떼',sym:'蝗',col:'#7a8a1a',str:[1,1],locust:true,speed:0.12},
 tiger:{n:'호랑이',sym:'虎',col:'#c27a12',str:[2,6],mix:{beast:1},pow:9,speed:0.06},
 jurchen:{n:'여진족',sym:'女',col:'#3a5a7a',str:[150,600],mix:{cav:.55,bow:.3,spear:.15},pow:1.1,speed:0.1},
 mongol:{n:'몽고족',sym:'蒙',col:'#4a3a6a',str:[300,1200],mix:{cav:.7,bow:.3},pow:1.15,speed:0.14},
 wako:{n:'왜구',sym:'倭',col:'#8a1a1a',str:[60,300],mix:{shield:.55,bow:.3,spear:.15},pow:1.05,speed:0.12,sea:true},
 cbandit:{n:'중국 산적',sym:'匪',col:'#5a4a2a',str:[60,250],mix:{spear:.4,shield:.35,bow:.25},pow:0.95,speed:0.08},
 cpirate:{n:'중국 수적',sym:'寇',col:'#1a4a6a',str:[60,250],mix:{shield:.45,bow:.4,spear:.15},pow:1.0,speed:0.12,sea:true},
};
function threats(){if(!G.threats){G.threats=[];seedThreats();}return G.threats;}
function seedThreats(){for(const k of['bandit','bandit','bandit','bandit','tiger','tiger','locust','jurchen','wako','cbandit','cpirate','mongol'])spawnThreat(k);}
function inKorea(c){return c.lon>124&&c.lon<131&&c.lat>33&&c.lat<43.2&&(c.nation==='joseon'||c.owner==='player')||c.owner==='player';}
function spawnThreat(k){const T=THREATS[k];const all=Object.values(G.cities);let pool;
  if(k==='bandit'||k==='tiger')pool=all.filter(inKorea);
  else if(k==='locust')pool=all.filter(c=>c.agri>30&&(inKorea(c)||c.nation==='china'));
  else if(k==='jurchen')pool=all.filter(c=>inKorea(c)&&c.lat>39.5);
  else if(k==='mongol')pool=all.filter(c=>c.nation==='china'&&c.lat>38||inKorea(c)&&c.lat>40.5);
  else if(k==='wako'){pool=all.filter(c=>c.port&&inKorea(c)&&c.lat<37.5);if(!pool.length||Math.random()<0.2)pool=pool.concat(all.filter(c=>c.port&&c.nation==='china'&&c.lat<32&&c.lat>22));}
  else if(k==='cbandit')pool=all.filter(c=>c.nation==='china'&&!c.port);
  else pool=all.filter(c=>c.nation==='china'&&c.port);
  if(!pool.length)return;const tgt=pick(pool);
  let dlon=(Math.random()-0.5)*1.6,dlat=(Math.random()-0.5)*1.2;if(!T.sea){for(let i=0;i<10&&!isLand(tgt.lon+dlon,tgt.lat+dlat);i++){dlon*=0.7;dlat*=0.7;dlon+=(Math.random()-0.5)*0.4;dlat+=(Math.random()-0.5)*0.3;}if(!isLand(tgt.lon+dlon,tgt.lat+dlat)){dlon=0.15;dlat=0.1;}}
  if(k==='jurchen'){dlat=0.8+Math.random()*0.6;}if(k==='mongol'){dlat=1+Math.random();dlon=-1-Math.random();}if(T.sea){dlat=-0.6-Math.random()*0.5;dlon=(tgt.lon>128?0.8:-0.8);}
  const str=R(T.str[0],T.str[1])*(k==='jurchen'||k==='mongol'?1+Math.max(0,G.y-1400)/400:1);
  threats().push({id:Date.now()%1e7+R(0,99999),k,lon0:tgt.lon+dlon,lat0:tgt.lat+dlat,to:tgt.id,t0:G.p.days,str:Math.round(str)});}
function threatPos(th){const c=G.cities[th.to];if(!c)return[th.lon0,th.lat0,1];const T=THREATS[th.k];const d=Math.hypot(c.lon-th.lon0,c.lat-th.lat0)||0.01;const f=Math.min(1,(G.p.days-th.t0)*T.speed/d);return[th.lon0+(c.lon-th.lon0)*f,th.lat0+(c.lat-th.lat0)*f,f];}
function threatTick(){const list=threats();
  for(const th of list.slice()){const[,,f]=threatPos(th);if(f>=0.55&&!th.scouted)scoutCheck(th);if(f>=1){list.splice(list.indexOf(th),1);threatHit(th);}}}
/* 망원경 정찰 (사용자 요청): 왜구·도적 무리가 내 고을이나 내가 머무는 고을로 다가오면 망루에서 망원경으로 살피는 장면 */
const SCOUT_K={wako:'wako',cpirate:'wako',bandit:'bandit',cbandit:'bandit',jurchen:'bandit',mongol:'bandit'};
function scoutCheck(th){const p=G.p;if(!p||!p.techs||!p.techs.includes('n_scope')||!SCOUT_K[th.k])return;const c=G.cities[th.to];if(!c||(c.owner!=='player'&&p.city!==c.id))return;
  th.scouted=1;const T=THREATS[th.k];const mix=Object.entries(T.mix||{}).map(([k,f])=>`${CLS[k]||k} 약 ${fmt(Math.max(1,Math.round(th.str*f)))}`).join(' · ');
  G.news.push(`망원경 정찰 — ${c.name} 쪽으로 ${T.n} 약 ${fmt(th.str)}명이 다가온다 (${mix})`);
  const go=()=>{if(UI.busy){setTimeout(go,1500);return;}scoutScene(th,c,T,mix);};setTimeout(go,60);}
function scoutVid(id,title){try{if(location.protocol!=='file:')return;if(typeof techVidClose==='function')techVidClose();const o=document.createElement('div');o.id='techvid';
  o.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(820px,70vw);z-index:9000;background:#1d140c;border:2px solid #c9a24a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden;visibility:hidden';
  o.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-size:15px"><b>${title}</b><button id="techvid-x" style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div><video style="display:block;width:100%;background:#000" playsinline></video>`;
  document.body.appendChild(o);const v=o.querySelector('video');const close=()=>{if(typeof techVidClose==='function')techVidClose();else o.remove();};o.querySelector('#techvid-x').addEventListener('click',e=>{e.stopPropagation();close();});
  v.addEventListener('loadeddata',()=>{o.style.visibility='visible';v.play().catch(()=>{});},{once:true});if(typeof tvDuckOn==='function'){v.addEventListener('play',tvDuckOn);v.addEventListener('ended',tvDuckOff);}
  v.addEventListener('ended',()=>setTimeout(close,600));v.addEventListener('error',()=>{o.remove();});v.src=`video/cut/${id}.mp4`;}catch(e){}}
async function scoutScene(th,c,T,mix){UI.busy=true;try{scoutVid('scout_'+SCOUT_K[th.k],'망원경 정찰');
  await say(`망루에서 망원경으로 살핀다…\n${c.name} 쪽으로 ${T.n} 약 ${fmt(th.str)}명이 다가온다!\n${mix}\n\n미리 보았으니 대비할 수 있다. (이번 싸움에서 고을 방어 1.25배)`);}finally{UI.busy=false;}}
function threatHit(th){const c=G.cities[th.to];if(!c)return;const T=THREATS[th.k];const pol=corpsIn('police',c.id)/100,cl=corpsIn('clean',c.id)/100;let msg='';
  if(th.k==='locust'){if(cl>=3){msg=`${c.name}에 메뚜기 떼가 몰려왔지만 청소부대가 막아냈다.`;}else{c.agri=clamp(c.agri-10,0,100);c.mind=clamp(c.mind-4,0,100);msg=`!${c.name}에 메뚜기 떼가 덮쳐 논밭이 쑥대밭이 됐다 (농업 -10)`;}}
  else if(th.k==='tiger'){c.pop=Math.max(200,c.pop-R(5,30));c.mind=clamp(c.mind-3,0,100);msg=`!${c.name} 고을에 호랑이가 내려와 사람을 해쳤다`;}
  else{let def=(c.owner==='player'&&typeof garDefMen==='function'?garDefMen(c):c.soldiers)*nationMil(c.owner)*(c.owner==='player'&&typeof garPM==='function'?garPM(c):1)+pol*100*0.8*(typeof policeMult==='function'?policeMult(c):1);const atk=th.str*T.pow*(th.k==='bandit'||th.k==='cbandit'?0.7:1);
    const def0=def;if(th.scouted)def=def0*1.25;
    if(def>atk*1.3){c.soldiers=Math.max(0,Math.round(c.soldiers-atk*0.2));msg=`${jo(c.name,'이')} ${jo(T.n,'을')} 물리쳤다`;}
    else{c.soldiers=Math.max(0,Math.round(c.soldiers-atk*0.5));c.pop=Math.max(200,Math.round(c.pop*0.97));c.biz=clamp(c.biz-5,0,100);c.mind=clamp(c.mind-6,0,100);msg=`!${jo(T.n,'이')} ${jo(c.name,'을')} 약탈했다 (인구·상업·민심 감소)`;
      if(c.owner==='player'&&G.p.shops[c.id])G.p.money=Math.max(0,G.p.money-Math.round(atk));}}
  G.news.push(msg);}
function threatMonthly(){const list=threats();if(list.length>40)return;const y=G.y;
  const want=[['bandit',0.9],['tiger',0.35],['locust',0.25],['jurchen',y<1650?0.35:0.1],['mongol',y<1650?0.15:0.05],['wako',y<1600?0.45:0.15],['cbandit',0.4],['cpirate',0.35]];
  for(const[k,pr]of want){let n=Math.random()<pr?1:0;if(k==='bandit'&&Math.random()<0.5)n++;for(let i=0;i<n;i++)spawnThreat(k);}}
// 그리기 (지도 위)
{const _dm=drawMap;drawMap=function(cv,G,UIST){_dm(cv,G,UIST);UIST.thHits=[];if(!G||!G.p)return;threats();if(!G.threats.length)return;const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;
  g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);const k=1/CAM.z;const t=performance.now();
  for(const th of G.threats){const T=THREATS[th.k];const[lon,lat]=threatPos(th);const x=wx(lon),y=wy(lat)-elevAt(lon,lat)*MAP.EH;const r=(11+Math.min(8,Math.sqrt(th.str)/3))*k;const pulse=1+Math.sin(t/300+th.id)*0.08;
    const c=G.cities[th.to];if(c){const[cx,cy]=cityXY(c);g.strokeStyle='rgba(200,40,30,0.5)';g.lineWidth=1.4*k;g.setLineDash([4*k,4*k]);g.beginPath();g.moveTo(x,y);g.lineTo(cx,cy);g.stroke();g.setLineDash([]);}
    g.fillStyle='rgba(0,0,0,0.35)';g.beginPath();g.ellipse(x,y+r*0.9,r*0.9,r*0.3,0,0,7);g.fill();
    g.textAlign='center';
    if(mapThreatArt[th.k]){paintMapResource(g,x,y,r*pulse,mapThreatArt[th.k]);}
    else {
      g.fillStyle=T.col;g.strokeStyle='#f3e2b8';g.lineWidth=2*k;g.beginPath();g.arc(x,y,r*pulse,0,7);g.fill();g.stroke();
      g.fillStyle='#fff6dc';g.font=`700 ${r*1.15}px "Gowun Batang",serif`;g.textBaseline='middle';g.fillText(T.sym,x,y+r*0.05);
    }
    const lab=`${T.n}${intelLv()>=1||T.locust?` ${T.locust?'':fmt(th.str)}`:''}`;g.font=`700 ${11*k}px "Gowun Batang",serif`;const tw=g.measureText(lab).width;g.fillStyle='rgba(90,10,10,0.85)';g.fillRect(x-tw/2-3*k,y+r+2*k,tw+6*k,14*k);g.fillStyle='#ffe9c8';g.textBaseline='top';g.fillText(lab,x,y+r+3.5*k);
    UIST.thHits.push({th,x,y,r:r*1.3});}
  g.setTransform(1,0,0,1,0,0);};}
function threatAt(wxv,wyv){const h=(UI.thHits||[]).find(h=>Math.hypot(h.x-wxv,h.y-wyv)<h.r && G?.threats?.includes(h.th));return h?h.th:null;}
function threatWin(th){const T=THREATS[th.k];const c=G.cities[th.to];const known=intelLv()>=1||T.locust;const p=G.p;const[lon,lat]=threatPos(th);
  const near=Object.values(G.cities).map(x=>[x,Math.hypot(x.lon-lon,x.lat-lat)]).sort((a,b)=>a[1]-b[1])[0];const pth=findPath(p.city,near[0].id);
  openWin(`${T.n}`,`<p class="sub">${near[0].name} 부근 · ${c?`${c.name} 쪽으로 움직이는 중`:''}</p><p>세력: ${known?(T.locust?'하늘을 뒤덮은 떼':`약 ${fmt(th.str)}${th.k==='tiger'?'마리':'명'}`):'알 수 없다 (정보부대가 있으면 알 수 있다)'}</p>
   <p>우리 편: 군인 ${fmt(armyTotal())}명 · 호위 무사 ${fmt(p.guards||0)}명${T.locust?` · 청소부대 ${fmt(corpsMen('clean'))}명`:''}</p>
   <div class="acts"><button class="act" id="th-atk"><span>${T.locust?'방제하러 간다':'공격한다'}</span><small>${pth?`${pth.days}일 거리`:'길이 없다'}</small></button><button class="act" id="th-av"><span>피한다</span><small>지켜보기만 한다</small></button></div>`,w=>{
   $('#th-av').addEventListener('click',()=>{closeWin();toast(`${jo(String(T.n==null?'':T.n),'을')} 피했다`);});
   $('#th-atk').addEventListener('click',async()=>{if(UI.busy||!pth)return;closeWin();UI.busy=true;try{if(pth.days){await passDays(pth.days);p.city=near[0].id;UI.layout=null;}if(!threats().includes(th)){await say(`${jo(String(T.n==null?'':T.n),'은')} 이미 다른 곳으로 사라졌다.`);return;}await fightThreat(th);}finally{UI.busy=false;refresh();}});});}
async function fightThreat(th){const T=THREATS[th.k];const p=G.p;
  if(T.locust){const men=corpsMen('clean')+armyTotal()*0.3+(p.guards||0)*0.3;if(men>=300){threats().splice(threats().indexOf(th),1);p.fame+=3;const c=G.cities[th.to];if(c)c.mind=clamp(c.mind+3,0,100);await say(`불을 놓고 고랑을 파 메뚜기 떼를 몰아냈다! 백성들이 기뻐한다. (명성 +3)`);}else await say('사람이 모자라 메뚜기 떼를 막지 못했다. 청소부대나 군인을 더 모으자. (300명 이상 필요)');return;}
  const r=await hrBattle({title:`${jo(T.n,'과')}의 싸움`,kind:T.n,bg:T.sea?'coast':'field',ours:ourSquads(),theirs:enemySquads({...T,key:th.k},th.str)});applyOurLosses(r.ours);p.battles=(p.battles||0)+1;
  if(r.win){threats().splice(threats().indexOf(th),1);const loot=th.k==='tiger'?R(800,2000):Math.round(th.str*R(2,5)*(['bandit','cbandit'].includes(th.k)?10:1));p.money+=loot;const fg=th.k==='tiger'?8+th.str:Math.min(60,4+Math.round(th.str*(T.pow||1)/6));p.fame+=fg;const tc=G.cities[th.to];if(tc){tc.mind=clamp(tc.mind+3,0,100);tc.safe=clamp((tc.safe||0)+3,0,100);}sfx('victory');grow('tac',1);
    await say(th.k==='tiger'?`호랑이를 잡았다! 가죽과 뼈를 팔아 ${fmt(loot)}냥을 얻었다. 명성 +${fg}${tc?` · ${tc.name} 민심 +3`:''}`:`${jo(T.n,'을')} 무찔렀다! 노획한 재물 ${fmt(loot)}냥. 명성 +${fg}${tc?` · ${tc.name} 민심 +3`:''}`);}
  else{th.str=Math.round(th.str*0.8);await say(`${T.n}에게 밀려 물러났다...`);}}

/* ---------- 전투 부대 구성 ---------- */
function ourSquads(){const p=G.p;const a=army();const sq=[];const core=1+G.ret.length;const coreStr=(eff('str')+eff('tac'))/45+G.ret.reduce((x,r)=>x+(rS(r,'str')+rS(r,'tac'))/70,0);
  sq.push({key:'core',n:`${p.name} 일행`,cls:(EQ[(p.equip||{}).weapon]||{}).cls||'shield',men:core,pow:coreStr/core*1.4,img:'u_guard'});
  if(p.guards){const w=bestWeapon();const st=w.prod?(p.prods[w.prod]||0):0;const cls=st>=p.guards?'bow':'shield';sq.push({key:'guards',n:'호위 무사',cls,men:p.guards,pow:st>=p.guards?w.pow:1.1,img:st>=p.guards&&/총/.test(w.n)?'u_gun':st>=p.guards&&w.prod?'u_xbow':'u_guard'});}
  for(const u of UNITS)if(a[u.k]>0)sq.push({key:u.k,n:`${u.n}대`,cls:u.c,men:a[u.k],pow:u.pow*supplyMult(),img:UIMG[u.k]||'u_spear'});
  if(a.raw>0)sq.push({key:'raw',n:'맨손 장정',cls:'spear',men:a.raw,pow:0.45,img:'u_raw'});
  return sq;}
function enemyImg(T,cls){const k=T.key||'';if(cls==='beast')return'e_tiger';if(k==='wako')return'e_wako';if(k==='cpirate')return'e_cpirate';if(k==='cbandit')return'e_cbandit';if(k==='jurchen')return cls==='cav'||cls==='bow'?'e_jurchen':'e_cbandit';if(k==='mongol')return cls==='cav'?'e_mongol':'e_jurchen';
  if(k==='garrison'){const o=T.owner;if(o==='japan')return cls==='cav'?'e_mongol':'e_wako';if(o==='jurchen'||o==='mongol')return cls==='cav'?'e_jurchen':'e_cbandit';if(o==='china')return cls==='cav'?'e_mongol':'e_cbandit';return cls==='cav'?'e_mongol':'e_garrison';}
  if(k==='해적')return cls==='shield'?'e_wako':'e_cpirate';return cls==='cav'?'e_mongol':'e_bandit';}
function enemySquads(T,str){const out=[];for(const[cls,f]of Object.entries(T.mix)){const men=Math.max(1,Math.round(str*f));out.push({enemyKey:T.key, key:cls,n:cls==='beast'?T.n:`${T.n} ${CLS[cls]||''}`,cls:cls==='beast'?'cav':cls,men,pow:T.pow*(1+Math.max(0,G.y-1400)/300),img:enemyImg(T,cls),beast:cls==='beast'});}return out;}

/* ---------- 하이리워드식 원형 전장 ---------- */
function hrBattle(opt){return new Promise(res=>{const ov=$('#battle');ov.hidden=false;ov.onclick=null;AUD.bgm('battle');
  const ours=opt.ours.map(s=>({...s,men0:s.men})),theirs=opt.theirs.map(s=>({...s,men0:s.men}));let round=0,done=false,fx=[];
  const panel=(list,side)=>`<div class="hr-panel ${side}"><b>${side==='l'?esc(opt.kind||'적'):'우리 편'}</b>${list.map((s,i)=>`<div class="hr-sq" data-i="${side}${i}"><span>${esc(s.n)}</span><span class="hr-hp">${fmt(Math.round(s.men))}/${fmt(s.men0)}</span><span class="bar ${side==='l'?'warn':''}"><i style="width:${s.men/s.men0*100}%"></i></span></div>`).join('')}</div>`;
  ov.innerHTML=`<div class="bt-card hr"><h3>${esc(opt.title)}</h3><div class="hr-top"><div id="hr-l"></div><div id="hr-r"></div></div><canvas id="hr-cv" width="720" height="360"></canvas><p id="hr-log">양쪽 부대가 마주 섰다!</p><div class="hr-btns"><button id="hr-go">계속 싸운다</button><button id="hr-run">후퇴한다</button></div></div>`;
  const cv=$('#hr-cv'),g=cv.getContext('2d');
  const upd=()=>{$('#hr-l').innerHTML=panel(theirs,'l');$('#hr-r').innerHTML=panel(ours,'r');};upd();
  const rankOf=s=>s.key==='core'?3:s.cls==='bow'?2:0;  // 근접(창·검방·기병) 앞 → 원거리 뒤 → 주인공 맨 뒤
  const layout=(list,side)=>{const cols=[];for(const r of[0,2,3]){const ids=list.map((s,i)=>i).filter(i=>rankOf(list[i])===r);for(let k=0;k<ids.length;k+=4)cols.push(ids.slice(k,k+4));}
    const nc=cols.length,sp=nc<=1?0:Math.min(120,235/(nc-1));const out=[];cols.forEach((ids,c)=>ids.forEach((i,row)=>{const x=side==='l'?265-c*sp:455+c*sp;const y=150+(row+0.5)/ids.length*165;out[i]=[x,y];}));return out;};
  const LAY={l:layout(theirs,'l'),r:layout(ours,'r')};
  const pos=(side,i,n)=>LAY[side][i]||[side==='l'?265:455,230];
  const drawUnit=(s,x,y,side,t,hit)=>{const ak=s._atk>t?(s.img.startsWith('u_')?'a_'+s.img.slice(2):s.img.startsWith('e_')?'ea_'+s.img.slice(2):null):null;const im=ak&&IMG[ak]&&IMG[ak].complete&&IMG[ak].naturalWidth?IMG[ak]:IMG[s.img];const cnt=Math.max(s.men>0?1:0,Math.min(3,Math.ceil(s.men/s.men0*3)));const big=/cav|jurchen|mongol|tiger/.test(s.img);
    for(let j=cnt-1;j>=0;j--){const ox=x+(j-1)*(big?30:22)*(side==='l'?-1:1)+(j%2)*6,oy=y+(j===1?-10:j*4);const atk=s._atk>t?Math.sin((s._atk-t)/480*Math.PI)*14:0;const bob=Math.sin(t/140+j*1.7+x)*1.6;
      g.fillStyle='rgba(0,0,0,0.32)';g.beginPath();g.ellipse(ox,oy+22,big?22:12,4,0,0,7);g.fill();
      if(im&&im.complete&&im.naturalWidth){const h=big?56:52,w=h*im.naturalWidth/im.naturalHeight;g.save();g.translate(ox+(side==='l'?atk:-atk),oy+bob);if(side==='r')g.scale(-1,1);if(hit)g.filter='brightness(1.8) saturate(0.4)';g.drawImage(im,-w/2,-h+24,w,h);g.restore();g.filter='none';}
      else{g.fillStyle=side==='l'?'#8a2a1a':'#2a4a8a';g.fillRect(ox-5,oy-14+bob,10,34);}}
    g.font='700 11px "Gowun Batang",serif';g.textAlign='center';const tw=g.measureText(s.n).width;g.fillStyle='rgba(40,25,12,0.78)';g.fillRect(x-tw/2-4,y+27,tw+8,15);g.fillStyle='#ffe9c8';g.textBaseline='top';g.fillText(s.n,x,y+28.5);g.textBaseline='alphabetic';};
  const bgKey=opt.bg==='coast'?'bg_coast':opt.bg==='siege'?'bg_siege':pick(['bg_field1','bg_field2','bg_field3']);
  const t0=performance.now();
  const frame=()=>{if(ov.hidden)return;const t=performance.now();g.clearRect(0,0,720,360);
    const im=IMG[bgKey]||IMG.sc_battle;if(im&&im.complete&&im.naturalWidth){const sc=Math.max(720/im.naturalWidth,360/im.naturalHeight);const w=im.naturalWidth*sc,h=im.naturalHeight*sc;g.drawImage(im,(720-w)/2,(360-h)/2+20,w,h);}else{g.fillStyle='#7d9a52';g.fillRect(0,0,720,360);}const vg=g.createRadialGradient(360,200,120,360,200,420);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.45)');g.fillStyle=vg;g.fillRect(0,0,720,360);
    theirs.forEach((s,i)=>{if(s.men>0){const[x,y]=pos('l',i,theirs.length);drawUnit(s,x,y,'l',t,s._hit>t);}});
    ours.forEach((s,i)=>{if(s.men>0){const[x,y]=pos('r',i,ours.length);drawUnit(s,x,y,'r',t,s._hit>t);}});
    fx=fx.filter(f=>{const k=(t-f.t)/f.d;if(k>1)return false;const x=f.x0+(f.x1-f.x0)*k,y=f.y0+(f.y1-f.y0)*k-Math.sin(k*Math.PI)*(f.arc||0);
      if(f.kind==='shot'){g.strokeStyle=f.c;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x-(f.x1-f.x0)*0.05,y-(f.y1-f.y0)*0.05);g.stroke();}
      else if(f.kind==='num'){g.font='700 15px "Gowun Batang",serif';g.fillStyle=`rgba(200,30,20,${1-k})`;g.textAlign='center';g.fillText(f.txt,f.x0,f.y0-k*24);}
      else if(f.kind==='flash'){g.fillStyle=`rgba(255,240,200,${0.6*(1-k)})`;g.beginPath();g.arc(f.x0,f.y0,10+k*14,0,7);g.fill();}return true;});
    requestAnimationFrame(frame);};frame();
  const alive=l=>l.filter(s=>s.men>=0.5);const tot=l=>l.reduce((a,s)=>a+Math.max(0,s.men),0);const tot0=l=>l.reduce((a,s)=>a+s.men0,0);
  const pickT=(s,foes)=>{let fs=alive(foes);if(!fs.length)return null;const fr=Math.min(...fs.map(rankOf));fs=fs.filter(f=>rankOf(f)===fr);  // 앞줄(근접)부터 손실 → 뒷줄(원거리) → 주인공 일행은 마지막
    return fs.slice().sort((a,b)=>(edge(s.cls,b.cls)-edge(s.cls,a.cls))||(b.men-a.men))[0];};
  const strike=(s,foes,side)=>{const tg=pickT(s,foes);if(!tg)return;const ed=edge(s.cls,tg.cls);const m=ed>0?1.6:ed<0?0.6:1;let dmg=s.men*s.pow*m*(0.7+Math.random()*0.6)*0.11;if(side==='l')dmg*=1;else dmg*=1;
    if(side==='l')dmg*=medSave();tg.men=Math.max(0,tg.men-dmg);tg._hit=performance.now()+180+Math.random()*200;s._atk=performance.now()+480+Math.random()*200;
    const fi=(side==='r'?theirs:ours).indexOf(tg),si=(side==='r'?ours:theirs).indexOf(s);const[x0,y0]=pos(side,si,(side==='r'?ours:theirs).length),[x1,y1]=pos(side==='r'?'l':'r',fi,foes.length);
    const ranged=s.cls==='bow';fx.push({kind:'shot',x0,y0:y0-6,x1,y1:y1-6,arc:ranged?40:4,t:performance.now()+Math.random()*200,d:ranged?520:260,c:ranged?'#3a2a1a':'#c9c9c9'});
    fx.push({kind:'num',x0:x1,y0:y1-20,txt:`-${fmt(Math.max(1,Math.round(dmg)))}`,t:performance.now()+300,d:900});if(ranged&&/조총|소총/.test(s.n))fx.push({kind:'flash',x0,y0:y0-8,t:performance.now(),d:200});
    return ed;};
  const doRound=()=>{if(done)return;round++;let good=0,bad=0;const domi=l=>alive(l).slice().sort((a,b)=>b.men*b.pow-a.men*a.pow)[0];const so=[...new Set(alive(ours).sort((a,b)=>b.men*b.pow-a.men*a.pow).slice(0,2).map(unitSound))];const se=domi(theirs);so.forEach((k,i)=>setTimeout(()=>sfx(k),i*350));if(se)setTimeout(()=>sfx(unitSound(se)),550);
    for(const s of alive(ours)){const e=strike(s,theirs,'r');if(e>0)good++;if(e<0)bad++;}
    for(const s of alive(theirs))strike(s,ours,'l');
    upd();const tr=tot(theirs)/tot0(theirs),or=tot(ours)/tot0(ours);
    $('#hr-log').textContent=`${round}합: ${good?'상성이 맞는 부대가 적을 몰아붙였다! ':''}${bad?'몇몇 부대는 상성이 불리해 고전했다. ':''}적 ${fmt(Math.round(tot(theirs)))}명 · 아군 ${fmt(Math.round(tot(ours)))}명 남음`;
    if(tr<=0.2||!alive(theirs).length)finish(true);else if(or<=0.2||!alive(ours).length)finish(false);else if(round>=12)finish(tot(ours)*1.0>=tot(theirs));};
  const finish=(win,ran)=>{if(done)return;done=true;$('#hr-log').innerHTML=`<b class="${win?'win':'lose'}">${win?'승리!':ran?'후퇴했다...':'패배...'}</b> 화면을 누르면 계속`;$('.hr-btns').style.display='none';
    if(win)sfx('victory');setTimeout(()=>{ov.onclick=()=>{ov.hidden=true;ov.onclick=null;AUD.bgm(UI.mode==='map'?'map':'town');res({win,ran:!!ran,ours,theirs,rounds:round});};},300);};
  let auto=null;const go=()=>{if(auto)return;doRound();auto=setInterval(()=>{if(done){clearInterval(auto);return;}doRound();},UI.reduce?60:1100);$('#hr-go').textContent='싸우는 중…';};
  $('#hr-go').addEventListener('click',e=>{e.stopPropagation();go();});
  $('#hr-run').addEventListener('click',e=>{e.stopPropagation();if(auto)clearInterval(auto);for(const s of ours)s.men*=0.85;finish(false,true);});
  setTimeout(go,900);});}
// 전투 결과를 사병·호위에 반영
function applyOurLosses(ours){const a=army();const p=G.p;for(const s of ours){const left=Math.max(0,Math.round(s.men));if(s.key==='guards')p.guards=left;else if(s.key==='raw')a.raw=left;else if(UNIT[s.key])a[s.key]=left;}}

/* ---------- 산적·해적 조우를 원형 전장으로 ---------- */
skirmish=async function(kind,scale){const p=G.p;syncCarts();UI.busy=true;UI.act=`${kind}${pp(kind,'과')} 싸움`;
  const era=1+Math.max(0,G.y-1400)/150;const n=Math.max(6,Math.round((8+R(0,14))*(scale||1)*(kind==='해적'?1.3:1)));
  const T={n:kind,mix:kind==='해적'?{shield:.5,bow:.35,spear:.15}:{shield:.35,spear:.3,bow:.25,cav:.1},pow:(kind==='해적'?1.05:0.9)*era*0.9};
  const lv=load();const chief=Math.round((30+R(0,35))*era*(kind==='해적'?1.1:1));
  const k=await ask(`${kind} ${intelLv()>=1?`${n}명`:'떼'}가 앞을 막았다! "가진 것 다 내놓아라!" 어떻게 할까?`,['맞서 싸운다',`피해 달아난다 (성공률 ${Math.round(avoidChance()*100)}%)`,`통행료를 준다 (소지금 15%${lv?' · 짐 25%':''})`,`일기토 — 두목과 일대일로 붙는다 (이기면 놈들 재물을 빼앗고, 지면 더 많이 털린다)`]);
  if(k===2){const fee=Math.round(p.money*0.15);p.money-=fee;const lostG=lv?dropGoods(0.25):0;await say(`${fmt(fee)}냥${lostG?`과 짐 ${fmt(lostG)}개`:''}${lostG?'를':'을'} 내주자 ${kind}들이 물러갔다.`);UI.busy=false;refresh();return true;}
  if(k===3){await say(`"${kind} 두목은 나와라! 나와 일대일로 겨루자!" 두목이 칼을 뽑아 들고 앞으로 나섰다.`,npcOf(kind==='해적'?'해적 두목':'산적 두목'));
    const win=await fight(chief,kind+' 두목');p.battles=(p.battles||0)+1;
    if(win){const loot=Math.round((120+R(0,280))*n/10*era*(kind==='산적'?10:1));p.money+=loot;p.fame+=6;grow('str',1.5);grow('tac',0.8);sfx('victory');await say(`두목을 쓰러뜨렸다! 기가 꺾인 ${kind}들이 무릎을 꿇고 모아 둔 재물 ${fmt(loot)}냥을 바쳤다. (명성 +6)`);}
    else{const lm=Math.round(p.money*0.3);p.money-=lm;const lostG=lv?dropGoods(0.4):0;p.sta=Math.max(0,p.sta-25);sfx('hurt');await say(`일기토에서 졌다... ${fmt(lm)}냥${lostG?`과 짐 ${fmt(lostG)}개`:''}${lostG?'를':'을'} 빼앗기고 길가에 내동댕이쳐졌다.`);}
    UI.busy=false;refresh();return win;}
  if(k===1){if(Math.random()<avoidChance()){await say('샛길로 빠져 무사히 따돌렸다.');UI.busy=false;refresh();return true;}await say('따돌리지 못했다! 싸울 수밖에 없다.');}
  const r=await hrBattle({title:`${jo(kind,'과')}의 싸움`,kind,bg:kind==='해적'?'coast':'field',ours:ourSquads(),theirs:enemySquads({...T,key:kind},n)});applyOurLosses(r.ours);p.battles=(p.battles||0)+1;
  if(r.win){const loot=Math.round((40+R(0,160))*n/10*era*(kind==='산적'?10:1));p.money+=loot;p.fame+=3;grow('str',1.2);grow('tac',1.2);await say(`${kind}들이 꽁무니를 뺐다! 놈들이 버린 재물 ${fmt(loot)}냥을 챙겼다. (명성 +3)`);}
  else{const lostG=dropGoods(r.ran?0.25:0.45);const lm=r.ran?0:Math.round(p.money*0.2);p.money-=lm;sfx('hurt');p.sta=Math.max(0,p.sta-20);await say(`${r.ran?'짐을 버리고 간신히 달아났다':'싸움에 졌다'}... ${lostG?`짐 ${fmt(lostG)}개`:''}${lm?` ${fmt(lm)}냥`:''}${lostG||lm?'을 빼앗겼다.':''}`);}
  UI.busy=false;refresh();return r.win;};
function avoidChance(){return Math.min(0.9,0.3+intelLv()*0.06+eff('tac')/300);}

/* ---------- 무력 점령도 원형 전장으로 ---------- */
seize=async function(dst){const p=G.p;
  if(dst.owner==='player'){await say('이미 나의 영지다.');return;}
  if(armyTotal()<20){await say('군인이 없다. 「부대」에서 군인을 모으고 공방 「병사 무장」에서 무장시키자.');return;}
  const pth=dst.id===p.city?{days:0}:findPath(p.city,dst.id);if(!pth){await say('그곳으로 가는 길이 없다.');return;}
  const warn=dst.owner==='joseon'&&!G.king?' · 조선 조정의 고을을 치면 역적이 된다':'';
  const rf0=typeof reinfPlan==='function'?reinfPlan(dst):[];const rfN=rf0.reduce((a,x)=>a+x[1],0);const FL=typeof fleetCheck==='function'?fleetCheck(pth,dst):null;if(FL&&FL.days!=null)pth.days=FL.days;
  const k=await ask(`${dst.name} (${nationName(dst.owner)}) · 수비 ${fmt(dst.soldiers)}명${rfN?` · 주변 원군 약 ${fmt(rfN)}명 (${rf0.map(x=>x[0].name).join('·')})`:' · 원군 없음'} · 성벽 ${Math.round(dst.wall)}${typeof garTr==='function'?` · 수비 훈련도 ${garTr(dst)}`:''}${FL&&FL.note?` · ${FL.note}`:''} · 우리 군인 ${fmt(armyTotal())}명${pth.days?` · ${pth.days}일 행군`:''}${warn}`,['진군한다','그만둔다']);if(k)return;closeWin();
  if(pth.days)await passDays(pth.days);
  if(dst.owner!=='joseon'&&dst.owner!=='player')G.wars[dst.owner]=true;else if(dst.owner==='joseon'&&!G.king){G.rebel=true;G.wars.joseon=true;p.notor+=20;}
  // 주변 같은 편 고을에서 원군이 온다 (다 빼앗겼으면 못 온다)
  const rf=typeof reinfPlan==='function'?reinfPlan(dst):[];let rfMen=0;for(const[x,n]of rf){x.soldiers-=n;rfMen+=n;}dst.soldiers+=rfMen;
  if(rfMen)await say(`${rf.map(([x,n])=>`${x.name}에서 ${fmt(n)}명`).join(', ')}의 원군이 ${dst.name}에 들어왔다! 수비군이 ${fmt(dst.soldiers)}명으로 늘었다.`);
  const mix=garrisonMix(dst);const wallM=1+dst.wall/80;const T={n:`${dst.name} 수비군`,mix,pow:nationMil(dst.owner)*wallM*(G.y>=1592&&dst.owner==='japan'?1.2:1)};
  const ours=ourSquads();for(const s of ours)s.pow*=milMult()*(1+eff('tac')/150)*(FL?FL.mult:1);if(FL&&FL.squad)ours.push(FL.squad);
  const r=await hrBattle({title:`${dst.name} 공략`,kind:`${dst.name} 수비군`,bg:'siege',ours,theirs:enemySquads({...T,key:'garrison',owner:dst.owner},Math.max(30,dst.soldiers))});applyOurLosses(r.ours);
  p.battles=(p.battles||0)+1;grow('tac',1.5);grow('str',0.5);
  if(r.win){const prev=dst.owner;dst.owner='player';dst.soldiers=Math.max(50,splitArmy(0.25));dst.mind=clamp(dst.mind-15,0,100);applyTech(dst);p.fame+=10+dst.size*5;p.city=dst.id;UI.layout=null;voice('win');
    await say(`${dst.name} 함락! 성문에 나의 깃발이 올랐다. ${fmt(dst.soldiers)}명을 수비로 남겼다. (명성 +${10+dst.size*5})`);
    if(dst.id==='hanyang'&&!G.king)await becomeKing('반정');if(prev==='china'&&dst.id==='beijing')await say('북경이 떨어졌다! 대륙이 술렁인다.');}
  else{dst.soldiers=Math.max(0,Math.round(r.theirs.reduce((a,s)=>a+s.men,0)));voice('lose');await say(`패전... ${dst.name}의 수비가 단단했다.`);}
  await spend(R(3,6),20);UI.mode='town';refresh();
  if(!G.hegemony&&Object.values(G.cities).every(c=>c.owner==='player')){G.hegemony=true;G.flags.endHeg=1;await checkEnd();}};

/* ---------- 이동 중 위협과 마주치기 ---------- */
{const _tr=travel;travel=async function(to){const p=G.p;const r=findPath(p.city,to);
  if(r){const pts=r.path.map(id=>G.cities[id]);const hit=threats().find(th=>{if(THREATS[th.k].locust)return false;const[lo,la]=threatPos(th);return pts.some(c=>Math.hypot(c.lon-lo,c.lat-la)<0.45);});
    if(hit){const T=THREATS[hit.k];UI.busy=true;closeWin();const k=await ask(`길목에 ${T.n}${intelLv()>=1?`(${fmt(hit.str)})`:''}${pp(T.n,'이')} 버티고 있다! 어떻게 할까?`,['공격한다',`피해서 돌아간다 (성공률 ${Math.round(avoidChance()*100)}%)`,'이동을 그만둔다']);UI.busy=false;
      if(k===2)return;if(k===0||Math.random()>avoidChance()){if(k===1)await say('피하지 못했다! 싸울 수밖에 없다.');UI.busy=true;try{await fightThreat(hit);}finally{UI.busy=false;}if(p.sta<15){refresh();return;}}else await say(`${jo(String(T.n==null?'':T.n),'을')} 피해 먼 길로 돌아간다.`);}}
  return _tr(to);};}

/* ---------- 매달·매일 연결 ---------- */
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p){corpsMonthly();threatMonthly();}};}
{const _pd=passDays;passDays=async function(n){await _pd(n);if(G&&G.p)threatTick();};}
// 「사병」 버튼을 「부대」 창으로
(function(){const b=document.getElementById('btn-army');if(b){b.textContent='부대';const nb=b.cloneNode(true);b.replaceWith(nb);nb.addEventListener('click',()=>{if(UI.busy)return;sfx('click');closeWinSafe();UI.cmd='army';corpsWin();refresh();});}})();
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);for(const a of A)if(a.l==='의병 모집'){a.l='부대 모집';a.fn=()=>corpsWin();}return A;};}

// 설정 창에 「부대 종류별 최대 인원」
{const _sw=settingsWin;settingsWin=function(){_sw();const box=document.querySelector('#win .vol-box');if(!box)return;const row=document.createElement('label');row.className='vol-row';
  row.innerHTML=`<span>부대 한도</span><input type="number" min="1" max="1000000" step="1" value="${corpsUnitCap()}" id="cap-in" style="width:100%"><b>개</b>`;box.appendChild(row);
  row.querySelector('input').addEventListener('change',e=>{const v=Math.max(1,Math.min(1000000,Math.floor(+e.target.value)||10000));if(!G.settings)G.settings={};G.settings.corpsUnitCap=v;e.target.value=v;toast(`분류별 최대 ${fmt(v)}개 부대 (${fmt(v*CORPS_UNIT)}명). 기존 부대는 유지된다`);});};}
// 능력치가 오를 때 붙는 까닭(UI.act)이 다른 일에 남지 않게 되돌린다
{const _sk=skirmish;skirmish=async function(...a){const prev=UI.act;try{return await _sk(...a);}finally{UI.act=prev;}};}
{const _f=fight;fight=async function(e,l){const prev=UI.act;try{return await _f(e,l);}finally{UI.act=prev;}};}
{const _sz=seize;seize=async function(...a){const prev=UI.act;UI.act='고을 공격';try{return await _sz(...a);}finally{UI.act=prev;}};}
