/* 조선입지전 — 외국 군대의 뇌물 요구 · 거절하면 전쟁 · 성벽 전투 · 적대가 깊을수록 대군 · 외국 상인 특별세 */
'use strict';
// 나라 군대 위협 (영지가 생긴 뒤 나라 사이 싸움에서 온다)
Object.assign(THREATS,{
 jparmy:{n:'일본군',sym:'日',col:'#2f5f9e',str:[300,1200],mix:{shield:.4,bow:.35,spear:.15,cav:.1},pow:1.15,speed:0.11,sea:true,nat:'japan'},
 cnarmy:{n:'명군',sym:'明',col:'#7a4fa0',str:[400,1500],mix:{spear:.35,shield:.25,bow:.25,cav:.15},pow:1.05,speed:0.09,nat:'china'},
 usarmy:{n:'미군',sym:'美',col:'#3a7a9a',str:[300,1000],mix:{bow:.6,shield:.25,spear:.15},pow:1.6,speed:0.14,sea:true,west:true,nat:'usa'}});
{const _ei=enemyImg;enemyImg=function(T,cls){const k=T&&T.key;if(k==='jparmy')return cls==='cav'?'e_mongol':'e_wako';if(k==='cnarmy')return cls==='cav'?'e_mongol':'e_garrison';if(k==='usarmy')return'e_west';return _ei(T,cls);};}
{const _nn=nationName;nationName=function(id){const r=_nn(id);return r;};}
// 위협 → 나라
const TH_NAT={jurchen:'jurchen',wako:'japan',cpirate:'china',russia:'russia',britain:'britain',france:'france',jparmy:'japan',cnarmy:'china',usarmy:'usa',germany:'germany',spain:'spain'};
const FOREIGN_ARMY=new Set(['jurchen','mongol','wako','cpirate','russia','britain','france','germany','spain','jparmy','cnarmy','usarmy']);
function thName(th){const T=THREATS[th.k];if(th.k==='cnarmy')return G.y>=1636?'청군':'명군';return T.n;}
function hostMult(n){if(!n)return 1;const r=rel(n);return(1+Math.max(0,-r)/45)*(window.Diplo1207?Diplo1207.alertMul(n):1);/*1207 경계도 배율*/}
// 적대가 깊을수록 대군이 온다
{const _sp=spawnThreat;spawnThreat=function(k){const L=threats();const n0=L.length;_sp(k);if(L.length>n0){const th=L[L.length-1];const n=TH_NAT[th.k]&&NATIONS[TH_NAT[th.k]]?TH_NAT[th.k]:null;if(n&&owned().length)th.str=Math.round(th.str*hostMult(n));}};}
function natArmyKey(n){return{japan:'jparmy',china:'cnarmy',jurchen:'jurchen',russia:'russia',britain:'britain',france:'france',usa:'usarmy',germany:'germany',spain:'spain'}[n];}
function spawnNationArmy(n,tgt){const k=natArmyKey(n);const T=THREATS[k];if(!T||!tgt)return null;const src=Object.values(G.cities).filter(c=>c.owner===n).sort((a,b)=>Math.hypot(a.lon-tgt.lon,a.lat-tgt.lat)-Math.hypot(b.lon-tgt.lon,b.lat-tgt.lat))[0];
  let lon0,lat0;if(src){const d=Math.hypot(src.lon-tgt.lon,src.lat-tgt.lat)||1;const f=Math.min(1,2.2/d);lon0=tgt.lon+(src.lon-tgt.lon)*f;lat0=tgt.lat+(src.lat-tgt.lat)*f;}else{lon0=tgt.lon+(T.sea?(tgt.lon>128?1:-1):0.5);lat0=tgt.lat-0.8;}
  const era=1+Math.max(0,G.y-1500)/300;const str=Math.round(R(T.str[0],T.str[1])*era*hostMult(n)*(typeof nationMil==='function'?nationMil(n):1));
  const th={id:Date.now()%1e7+R(0,99999),k,lon0,lat0,to:tgt.id,t0:G.p.days,str,war:n};threats().push(th);return th;}
// 전쟁 중인 나라는 다달이 내 영지로 군대를 보낸다 (관계가 나쁠수록 더 많이)
function warMonthly(){const own=owned();if(!own.length)return;for(const n of Object.keys(G.wars||{})){if(!G.wars[n]||n==='player'||!natArmyKey(n))continue;if(window.Diplo1207&&Diplo1207.blocks(n))continue;/*1207 불가침·동맹국은 군대를 안 보냄*/if(['russia','britain','france','usa','germany','spain'].includes(n)&&G.y<1840)continue;
    const cnt=Math.min(5,1+Math.floor(Math.max(0,-rel(n))/35));let sent=0;for(let i=0;i<cnt;i++){if(Math.random()>0.55)continue;const TT=THREATS[natArmyKey(n)];const pool=TT&&TT.sea?own.filter(c=>coastPort(c)):own;const tgt=pick(pool.length?pool:own);const th=spawnNationArmy(n,tgt);if(th)sent++;}
    if(sent)G.news.push(`!${jo(nationName(n),'이')} 군대 ${sent}부대를 내 영지로 보냈다 (관계 ${Math.round(rel(n))})`);}}
/* ---------- 외국 상인 특별세 ---------- */
const FTAX_N=['없음','낮음 (5%)','보통 (12%)','무거움 (25%)'];
function ftaxLv(){return(G.p&&G.p.ftax)|0;}
function ftaxIncome(lv){return owned().reduce((a,c)=>a+Math.round((c.biz||20)*(c.port||(c.bld||[]).includes('port')?3:1.4)*(1+(c.size||1)*0.3)*[0,1.2,3,6.5][lv]),0);}
function ftaxNations(){return Object.keys(NATIONS).filter(n=>n!=='player'&&n!=='joseon'&&n!=='neutral'&&(natCities(n).length||(G.trade||{})[n])&&(G.y>=1860||!['britain','france','usa'].includes(n)));}
function ftaxMonthly(){const lv=ftaxLv();if(!lv||!owned().length)return;const inc=ftaxIncome(lv);G.p.money+=inc;const drop=[0,1.2,3,6][lv];const angry=[];
  for(const n of ftaxNations()){addRel(n,-drop*((G.trade||{})[n]?1.5:1));if(rel(n)<-40&&!G.wars[n]&&Math.random()<(-rel(n)-40)/110){G.wars[n]=true;angry.push(nationName(n));}}
  G.news.push(`외국 상인 특별세 +${fmt(inc)}냥 (외국과의 관계 하락)`);if(angry.length)G.news.push(`!특별세에 분노한 ${jo(angry.join('·'),'이')} 전쟁을 선포했다! 군대가 몰려온다`);}
function ftaxWin(){const p=G.p;const draw=()=>{const lv=ftaxLv();openWin('외국 상인 특별세',`<p class="sub">내 영지 고을에서 장사하는 외국 상인에게 특별세를 매긴다. 세율이 높을수록 돈이 많이 들어오지만 외국과의 관계가 다달이 나빠지고, 관계가 -40 아래로 떨어지면 그 나라가 화가 나 전쟁을 일으켜 침략해 온다. (무역 협정을 맺은 나라는 더 크게 화낸다)</p>
   <div class="acts">${FTAX_N.map((n,i)=>`<button class="act${i===lv?' on':''}" data-t="${i}"><span>${i===lv?'✔ ':''}${n}</span><small>${i?`매달 약 ${fmt(ftaxIncome(i))}냥 · 관계 매달 -${[0,1.2,3,6][i]}`:'세금을 매기지 않는다'}</small></button>`).join('')}</div>
   <table class="tbl">${ftaxNations().map(n=>`<tr><td><b style="color:${NATIONS[n].c}">${nationName(n)}</b>${G.wars[n]?' <i class="tag lo">전쟁</i>':''}</td><td>관계 ${Math.round(rel(n))}</td></tr>`).join('')}</table>`,w=>{
    w.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{p.ftax=+b.dataset.t;sfx('click');toast(`외국 상인 특별세: ${FTAX_N[p.ftax]}`);draw();}));});};draw();}
{const _mm=manageMenu;manageMenu=function(){_mm();try{if(!G||!G.p)return;const c=G.cities[G.p.city];if(!c||c.owner!=='player')return;const sub=COMMAND_DOM.manage.querySelector('.command-subgroup');if(!sub||sub.querySelector('.ftax-b'))return;const b=commandButton(`외국 상인 특별세 (${FTAX_N[ftaxLv()].split(' ')[0]})`,()=>ftaxWin());b.classList.add('ftax-b');sub.appendChild(b);}catch(e){}};}
{const _dw=diploWin;diploWin=function(){_dw();const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body||!owned().length)return;const d=document.createElement('div');d.className='acts';d.innerHTML=`<button class="act" id="dw-ftax"><span>외국 상인 특별세: ${FTAX_N[ftaxLv()]}</span><small>세금을 올리면 돈이 들어오지만 관계가 나빠져 침략을 부른다</small></button>`;body.appendChild(d);d.querySelector('#dw-ftax').addEventListener('click',ftaxWin);};}

/* ---------- 뇌물 요구 → 거절하면 전쟁 → 성벽 전투 / 들판 전투 ---------- */
async function siegeDefense(c,th){const p=G.p;const T=THREATS[th.k];const n=TH_NAT[th.k]&&NATIONS[TH_NAT[th.k]]?TH_NAT[th.k]:null;const ours=ourSquads();const wall=c.wall||10;
  ours.push({key:'gar_def',n:`${c.name} 수비군`,cls:'spear',men:Math.max(20,c.soldiers),pow:1+wall/70,img:'u_spear'});
  const r=await hrBattle({title:`${c.name} 성벽 전투`,kind:thName(th),bg:'siege',ours,theirs:enemySquads({...T,key:th.k},th.str)});applyOurLosses(r.ours);p.battles=(p.battles||0)+1;try{if(window.Diplo1207&&n)Diplo1207.onBattle(n,!!r.win,c.id);}catch(e){}/*1207 전쟁 점수*/
  const g=r.ours.find(s=>s.key==='gar_def');if(g)c.soldiers=Math.max(0,Math.round(g.men));
  const i=threats().indexOf(th);if(r.win){if(i>=0)threats().splice(i,1);const loot=Math.round(th.str*R(4,9));p.money+=loot;p.fame+=Math.min(80,6+Math.round(th.str/25));c.mind=clamp(c.mind+5,0,100);sfx('victory');await say(`${c.name} 성벽에서 ${jo(thName(th),'을')} 물리쳤다! 노획 ${fmt(loot)}냥 · 민심 +5`);}
  else{if(i>=0)threats().splice(i,1);if(n&&NATIONS[n]&&natCities(n).length){c.owner=n;c.soldiers=Math.round(th.str*0.4);if(HEX)hexOwners(true);await say(`${c.name} 성이 무너졌다... ${jo(nationName(n),'이')} ${jo(c.name,'을')} 차지했다.`);}else{c.pop=Math.round(c.pop*0.9);c.biz=clamp(c.biz-8,0,100);c.mind=clamp(c.mind-10,0,100);await say(`${c.name} 성벽 전투에서 졌다. ${jo(thName(th),'이')} 고을을 약탈했다.`);}}}
async function extortion(th){const p=G.p;const c=G.cities[th.to];if(!c||c.owner!=='player')return;const n=TH_NAT[th.k]&&NATIONS[TH_NAT[th.k]]?TH_NAT[th.k]:null;const nm=thName(th);G.bribeN=G.bribeN||{};const times=G.bribeN[th.k]||0;
  const ask0=Math.round(th.str*R(8,15)*(1+times*0.25)*(n?1+Math.max(0,-rel(n))/100:1));sfx('battle');
  const k=await ask(`${nm} ${fmt(th.str)}명이 ${c.name} 앞에 진을 쳤다. 사신이 와서 말한다: "${fmt(ask0)}냥을 바치면 조용히 물러가겠다. 거절하면 크게 후회할 것이다!"${n?` (관계 ${Math.round(rel(n))})`:''}`,
    [`뇌물을 준다 (${fmt(ask0)}냥)${p.money<ask0?' — 돈이 모자람':''}`,'거절한다 — 성벽에서 맞서 싸운다 (성벽 전투)','거절한다 — 들판으로 나가 싸운다 (지도 위 전투)','거절하고 수비군에게 맡긴다']);
  if(k===0&&p.money>=ask0){p.money-=ask0;G.bribeN[th.k]=times+1;const i=threats().indexOf(th);if(i>=0)threats().splice(i,1);if(n)addRel(n,2);c.mind=clamp(c.mind-2,0,100);await say(`${fmt(ask0)}냥을 바치자 ${jo(nm,'이')} 물러갔다. 다음엔 더 많이 요구할지도 모른다. (민심 -2)`);return;}
  if(k===0){await say('바칠 돈이 모자란다! 싸울 수밖에 없다.');}
  if(n){addRel(n,-15);if(!G.wars[n]){G.wars[n]=true;G.news.push(`!${jo(nationName(n),'과')} 전쟁이 벌어졌다 (뇌물 거절 · 관계 -15)`);}}
  th.refused=true;
  if(k===1||k===0){if(G.p.city!==c.id){await say(`${jo(c.name,'으로')} 달려가 성문을 닫았다.`);}await siegeDefense(c,th);}
  else if(k===2){await fightThreat(th);}
  else await say(`${c.name} 수비군 ${fmt(c.soldiers)}명이 성을 지킨다. ${jo(nm,'이')} 곧 들이닥친다.`);}
async function diploEvents(){if(!G||!G.p||!owned().length)return;let n=0;for(const th of threats().slice()){if(n>=2)break;if(th.asked||!FOREIGN_ARMY.has(th.k))continue;const c=G.cities[th.to];if(!c||c.owner!=='player')continue;const[,,f]=threatPos(th);if(f<0.35)continue;th.asked=true;if(Math.random()<0.65){n++;await extortion(th);}}}
{const _pd=passDays;passDays=async function(d){await _pd(d);if(G&&G.p&&!UI._dipBusy){UI._dipBusy=true;try{await diploEvents();}catch(e){console.error(e);}finally{UI._dipBusy=false;}}};}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{if(G&&G.p){warMonthly();ftaxMonthly();}}catch(e){console.error(e);}};}
