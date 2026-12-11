/* 조선입지전 — 짐 한도 · 수레 · 호위 무사 · 운송부대 · 산적/해적 전투 */
'use strict';
const CART_CAP=1000,BASE_CAP=1000;
const GUARD_HIRE=30,GUARD_WAGE=3,WAGON_HIRE=300,WAGON_WAGE=8;
// 무기: 활·칼·창은 기본, 나머지는 연구한 뒤 만든 수량만큼 무장한다
const CLS={spear:'창병',shield:'검방',bow:'궁병',cav:'기병'};
// 상성: 창병→기병, 검방→궁병, 궁병→창병·검방, 기병→검방·궁병 (검방과 궁병이 맞붙으면 방패를 든 검방이 이긴다)
const BEATS={spear:['cav'],shield:['bow'],bow:['spear','shield'],cav:['shield','bow']};
function edge(a,b){if(a==='shield'&&b==='bow')return 1;if(a==='bow'&&b==='shield')return -1;return (BEATS[a]||[]).includes(b)?1:(BEATS[b]||[]).includes(a)?-1:0;}
const WEAPONS=[
 {k:'spear',c:'spear',n:'창',pow:1.0,d:'창병. 기병에 강하고, 궁병에 약하다.'},
 {k:'shield',c:'shield',n:'검방',pow:1.0,d:'칼과 방패. 궁병에 강하고, 기병에 약하다.'},
 {k:'bow',c:'bow',n:'활',pow:1.0,d:'궁병. 창병에 강하고, 검방·기병에 약하다.'},
 {k:'cav',c:'cav',n:'기병',pow:1.3,horse:true,d:'말을 탄다. 검방·궁병에 강하고, 창병에 약하다. 가진 말 수만큼 탄다.'},
 {k:'xbow',c:'bow',n:'연노',pow:1.6,prod:'연노',tech:'crossbow',d:'궁병 계열 · 연달아 쏘는 쇠뇌. 만든 수만큼 무장한다.'},
 {k:'gun',c:'bow',n:'조총',pow:2.3,prod:'조총',d:'궁병 계열 · 화승총. 만든 수만큼 무장한다.'},
 {k:'rifle',c:'bow',n:'강선 소총',pow:3.3,prod:'강선 소총',tech:'rifle',d:'궁병 계열 · 멀리 정확하게 쏜다. 만든 수만큼 무장한다.'},
];
function weaponTech(w){if(!w.prod)return true;const t=TECHS.find(x=>x.prod&&x.prod.n===w.prod);return t&&G.p.techs.includes(t.id);}
function weaponStock(w){return w.prod?(G.p.prods[w.prod]||0):w.horse?(G.p.goods['말']||0):Infinity;}
function bestWeapon(){let b=WEAPONS[0];for(const w of WEAPONS)if(w.prod&&weaponTech(w)&&w.pow>b.pow)b=w;return b;}

/* ---------- 짐 한도 ---------- */
function syncCarts(){const p=G.p;if(!p)return;if(p.carts==null)p.carts=0;if(p.guards==null)p.guards=0;if(!p.caravans)p.caravans=[];
  const n=p.prods['수레']||0;if(n>0){p.carts+=n;delete p.prods['수레'];toast(`수레 ${n}대를 끌고 다닌다 — 짐 한도 +${fmt(n*CART_CAP)}`);}}
capacity=function(){const p=G.p;syncCarts();return Math.round(BASE_CAP*(hasProf('porter','peddler')?1.5:1)+(p.carts||0)*CART_CAP);};
load=function(){const p=G.p;let n=0;for(const v of Object.values(p.goods))n+=v;for(const[k,v]of Object.entries(p.prods))if(k!=='수레')n+=v;return n;};

/* ---------- 호위 무사 ---------- */
function guardWin(){const p=G.p;syncCarts();const draw=()=>{const w=bestWeapon();openWin('주막 · 호위 무사',`<p class="sub">길을 함께 다니며 산적·해적과 싸울 무사를 고용한다. 1명당 고용비 ${GUARD_HIRE}냥, 매달 품삯 ${GUARD_WAGE}냥. 소지금 ${fmt(p.money)}냥</p>
  <div class="rt-target">지금 호위 무사 <b>${p.guards}</b>명 · 수레 <b>${p.carts}</b>대 · 짐 ${fmt(load())}/${fmt(capacity())}</div>
  <div class="acts">${[5,10,30].map(k=>`<button class="act" data-h="${k}"${p.money<k*GUARD_HIRE?' disabled':''}><span>무사 ${k}명 고용</span><small>${fmt(k*GUARD_HIRE)}냥</small></button>`).join('')}
  <button class="act" data-f="5"${p.guards>=5?'':' disabled'}><span>5명 내보내기</span><small>품삯을 줄인다</small></button></div>
  <p class="note">무기: 활·칼·창은 늘 쓸 수 있다. 연노·조총·강선 소총은 연구한 뒤 공방에서 만든 수량만큼 무장한다. ${w.prod?`지금 가장 좋은 무기: ${w.n} ${p.prods[w.prod]||0}자루`:''}</p>`,wd=>{
  wd.querySelectorAll('[data-h]').forEach(b=>b.addEventListener('click',()=>{const k=+b.dataset.h;if(p.money<k*GUARD_HIRE)return;p.money-=k*GUARD_HIRE;p.guards+=k;sfx('march');refresh();draw();}));
  wd.querySelector('[data-f]').addEventListener('click',()=>{p.guards=Math.max(0,p.guards-5);draw();refresh();});});};draw();}

/* ---------- 산적 · 해적 전투 ---------- */
const STANCES={spear:'창을 세운 창병을 앞세웠다',shield:'칼과 방패를 든 검방이 밀고 들어온다',bow:'궁병들이 활에 화살을 메기고 있다',cav:'말을 탄 기병이 흙먼지를 일으키며 달려온다'};
function enemyStance(kind){return pick(kind==='해적'?['shield','shield','bow','spear']:['spear','shield','bow','cav']);}
function battleUI(st){return new Promise(res=>{const p=G.p;const ws=WEAPONS.filter(weaponTech);
  const bar=(a,b,cls)=>`<span class="bar ${cls||''}" style="width:160px"><i style="width:${Math.max(0,Math.min(100,a/b*100))}%"></i></span>`;
  openWin(`${jo(st.kind,"과")}의 싸움 · ${st.round}합`,`<div class="bt-field"><div><b>우리 편</b> ${bar(st.our,st.our0)} ${st.our}명<small> (나·가신 ${st.core}, 무사 ${st.our-st.core})</small></div><div><b>${st.kind}</b> ${bar(st.en,st.en0,'warn')} ${st.en}명</div></div>
   <p class="bt-log">${st.log}</p><p><b>${st.kind}들이 ${STANCES[st.stance]}.</b> (적: ${CLS[st.stance]}) 무엇으로 맞설까?</p><p class="note">상성 — 창병→기병 · 검방→궁병 · 궁병→창병·검방 · 기병→검방·궁병</p>
   <div class="acts">${ws.map(w=>{const stock=weaponStock(w);const armed=Math.min(st.our,stock);return`<button class="act" data-w="${w.k}"${(w.prod||w.horse)&&stock<=0?' disabled':''}><span>${w.n}${w.prod?` (${stock}자루 · ${armed}명 무장)`:w.horse?` (말 ${stock}필 · ${armed}명 탑승)`:''}${edge(w.c,st.stance)>0?' ◎':edge(w.c,st.stance)<0?' ✕':''}</span><small>${w.d}</small></button>`;}).join('')}
   <button class="act" data-x="flee"><span>도망친다</span><small>짐의 일부를 버리고 달아난다</small></button>
   <button class="act" data-x="pay"><span>통행료를 준다</span><small>소지금의 15%를 내주고 보낸다</small></button></div>`,w=>{
   w.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>res({w:WEAPONS.find(x=>x.k===b.dataset.w)})));
   w.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>res({x:b.dataset.x})));
   const xb=$('#win-x');if(xb){const nx=xb.cloneNode(true);xb.replaceWith(nx);nx.addEventListener('click',()=>res({x:'flee'}));}});});}
async function skirmish(kind,scale){const p=G.p;syncCarts();UI.busy=true;
  const era=1+Math.max(0,G.y-1400)/150;const en0=Math.max(6,Math.round((8+R(0,14))*(scale||1)*(kind==='해적'?1.3:1)));const epow=(kind==='해적'?1.05:0.9)*era*0.9;
  const coreStr=(eff('str')+eff('tac'))/45+G.ret.reduce((a,r)=>a+(rS(r,'str')+rS(r,'tac'))/70,0);const core=1+G.ret.length;
  const st={kind,our:core+p.guards,our0:core+p.guards,core,en:en0,en0,round:1,log:`${kind} ${en0}명이 길을 막아섰다!`,stance:enemyStance(kind)};
  sfx(kind==='해적'?'battle':'clash');let result=null;
  while(!result){const a=await battleUI(st);
    if(a.x==='pay'){const fee=Math.round(p.money*0.15);p.money-=fee;result='pay';st.log=`${fmt(fee)}냥을 내주자 ${kind}들이 물러갔다.`;break;}
    if(a.x==='flee'){result='flee';break;}
    const w=a.w;const stock=weaponStock(w);const armed=Math.min(st.our-st.core,stock);const basic=WEAPONS[0].pow;
    // 우리 편 힘: 핵심 인물 + 무장한 무사 + 맨손에 가까운 무사
    const me=G.p.equip||{};const mw=EQ[me.weapon];const cm=1+(mw&&mw.cls===w.c?0.35:0)+(me.shield?(w.c==='shield'?0.25:0.15):0);let ours=coreStr*cm*(w.prod?1:1.1)+armed*w.pow+(st.our-st.core-armed)*basic*0.8;const ed=edge(w.c,st.stance);const good=ed>0;ours*=ed>0?1.6:ed<0?0.6:1;ours*=0.8+Math.random()*0.4;ours*=0.6+0.4*(p.sta/100);
    let theirs=st.en*epow*(0.8+Math.random()*0.4)*(ed<0?1.4:ed>0?0.7:1);
    const kill=Math.min(st.en,Math.max(1,Math.round(ours*0.35)));const lose=Math.min(st.our-st.core,Math.round(theirs*0.22*(good?0.6:1)));
    st.en-=kill;st.our-=lose;p.sta=Math.max(0,p.sta-(lose>0?6:3)-(st.our===st.core?8:0));
    if(w.horse&&lose>0){const h=Math.min(lose,G.p.goods['말']||0);if(h){G.p.goods['말']-=h;if(!G.p.goods['말'])delete G.p.goods['말'];}}
    if(w.prod&&armed>0&&Math.random()<0.3){const brk=Math.max(1,Math.round(armed*0.05));p.prods[w.prod]=Math.max(0,(p.prods[w.prod]||0)-brk);}
    sfx(w.k==='gun'||w.k==='rifle'?'battle':'clash');if(lose)sfx('hurt');
    st.log=`${w.n}${pp(w.n,'으로')} 맞섰다! ${ed>0?`${CLS[w.c]}${pp(CLS[w.c],'이')} ${CLS[st.stance]}의 허를 찔렀다! `:ed<0?`${CLS[st.stance]}에게 밀렸다... `:''}${kind} ${kill}명을 쓰러뜨렸고, 우리 무사 ${lose}명을 잃었다.`;
    if(st.en<=Math.ceil(st.en0*0.3)){result='win';break;}
    if(st.our===st.core&&(p.sta<25||theirs>ours*1.4)){result='lose';break;}
    if(st.round>=6){result=ours>=theirs?'win':'lose';break;}
    st.round++;st.stance=enemyStance(kind);}
  closeWin();p.guards=st.our-st.core;p.battles=(p.battles||0)+1;
  if(result==='win'){const loot=Math.round((40+R(0,160))*st.en0/10*era);p.money+=loot;p.fame+=3;grow('str',1.2);grow('tac',1.2);sfx('victory');await say(`${st.log} 남은 ${kind}들이 꽁무니를 뺐다! 놈들이 버린 재물 ${fmt(loot)}냥을 챙겼다. (명성 +3)`);}
  else if(result==='pay'){await say(st.log);}
  else{const lostG=dropGoods(result==='flee'?0.25:0.45);const lm=result==='lose'?Math.round(p.money*0.2):0;p.money-=lm;sfx('hurt');grow('tac',0.5);
    await say(`${result==='flee'?'짐을 버리고 간신히 달아났다':'싸움에 졌다'}... ${lostG?`짐 ${fmt(lostG)}개`:''}${lm?`${lostG?'와 ':''}${fmt(lm)}냥`:''}${lostG||lm?'을 빼앗겼다.':''}`);}
  UI.busy=false;refresh();return result==='win'||result==='pay';}
function dropGoods(f){const p=G.p;let n=0;for(const k of Object.keys(p.goods)){const d=Math.round(p.goods[k]*f);p.goods[k]-=d;n+=d;if(!p.goods[k])delete p.goods[k];}for(const k of Object.keys(p.prods)){if(WEAPONS.some(w=>w.prod===k))continue;const d=Math.round(p.prods[k]*f);p.prods[k]-=d;n+=d;}return n;}

/* ---------- 이동 (산적·해적) ---------- */
travel=async function(to){
  const r=findPath(G.p.city,to);if(!r)return;UI.busy=true;closeWin();sfx('steps');syncCarts();
  const enemy=r.path.slice(1,-1).find(id=>G.wars[G.cities[id].owner]);
  if(enemy)await say(`경로 중 ${jo(G.cities[enemy].name,'은')} 적지다. 위험을 무릅쓰고 지나간다.`);
  let days=typeof travelDays==='function'?travelDays(r.days):r.days;const over=load()>capacity();if(over){days=Math.ceil(days*1.5);await say(`짐이 너무 많다 (${fmt(load())}/${fmt(capacity())}). 걸음이 느려진다.`);}
  let sea=false;for(let i=0;i<r.path.length-1;i++){const e=adj(r.path[i]).find(([v])=>v===r.path[i+1]);if(e&&e[1].sea)sea=true;}
  const rich=Math.min(0.12,load()/20000);const chance=0.08+days*0.004+rich;
  if(Math.random()<chance){const kind=sea&&Math.random()<0.7?'해적':'산적';
    await say(kind==='해적'?'수평선에서 검은 돛이 다가온다! "배를 세워라! 짐을 넘겨라!"':'길에서 산적 떼가 나타났다! "가진 것 다 내놓아라!"',npcOf(kind==='해적'?'해적 두목':'산적 두목'));
    UI.busy=false;await skirmish(kind,1+load()/8000);UI.busy=true;}
  if(typeof animTravel==='function')await animTravel(r.path);
  G.p.city=to;UI.layout=null;UI.path=null;UI._onRoad=1;try{await passDays(days);}finally{UI._onRoad=0;}
  await say(`${days}일 만에 ${G.cities[to].name}에 도착했다.`);
  UI.mode='town';UI.busy=false;refresh();
};

/* ---------- 운송부대 ---------- */
function nearCities(c,n){const out=[];for(const x of Object.values(G.cities)){if(x.id===c.id||!x.bld||!x.bld.includes('market'))continue;const r=findPath(c.id,x.id);if(r&&r.days<=40)out.push([x,r.days,r]);}return out.sort((a,b)=>a[1]-b[1]).slice(0,n);}
function bestGood(a,b){let best=null;for(const g of Object.keys(GOODS)){const buy=price(a,g),sell=Math.round(price(b,g)*0.95);const m=sell-buy;if(!best||m>best[1])best=[g,m,buy,sell];}return best;}
function invCargo(){const p=G.p;return TECHS.filter(t=>t.prod&&(p.techs.includes(t.id)||p.prods[t.prod.n]>0)).map(t=>t.prod.n).filter((n,i,a)=>a.indexOf(n)===i);}
function invTech(n){return TECHS.find(t=>t.prod&&t.prod.n===n);}
function holdText(v){return v.hold&&v.hold.n?`${v.hold.g} ${fmt(v.hold.n)}개${v.hold.inv?' <i class="tag new">발명품</i>':v.hold.ware?' <i class="tag new">내 산물</i>':''}<br><small>${v.hold.inv||v.hold.ware?'내 창고에서 실음':`사들인 값 ${fmt(v.hold.cost)}냥`}</small>`:'<small style="color:#a33;white-space:nowrap">짐 없음</small>';}
function cvCap(v){let c=v.wagons*CART_CAP;if(v.veh&&typeof VEH!=='undefined')for(const[n,k]of Object.entries(v.veh))if(VEH[n])c+=VEH[n].cap*k;return c;}
// 탈것이 짐을 다 실을 수 있으면 탈것 빠르기로 간다
function cvSpd(v){if(!v.veh||typeof VEH==='undefined')return 1;let cap=0,spd=0;for(const[n,k]of Object.entries(v.veh))if(VEH[n]&&k>0){cap+=VEH[n].cap*k;spd=Math.max(spd,VEH[n].spd);}if(!cap)return 1;const need=v.hold?v.hold.n:0;return need<=cap?spd:1-(1-spd)*cap/Math.max(1,need);}
function cvDays(v){return Math.max(1,Math.round(v.days*cvSpd(v)));}
function cvFuel(v){let f=0;if(v.veh)for(const[n,k]of Object.entries(v.veh))f+=k*(/전기/.test(n)?6:/증기/.test(n)?12:10);return f;}
function cvVehBack(v){const p=G.p;if(!v.veh)return;for(const[n,k]of Object.entries(v.veh))p.prods[n]=(p.prods[n]||0)+k;v.veh={};}
function caravanRoom(v){return cvCap(v)-(v.hold?v.hold.n:0);}
// 출발지 장터에서 운송부대 짐을 산다 (10개마다 값이 오른다)
function caravanBuyGood(v,g,want){const p=G.p,a=G.cities[v.from];ensureStock(a);if(v.hold&&v.hold.n&&(v.hold.g!==g||v.hold.inv))return 0;want=Math.min(want,caravanRoom(v),a.stock[g]);let n=0,spent=0;
  while(want>0){const pr=price(a,g);const k=Math.min(want,100,Math.floor(p.money/pr));if(k<=0)break;p.money-=pr*k;spent+=pr*k;a.stock[g]-=k;addPress(a,g,-Math.round(k*0.6));want-=k;n+=k;}
  if(n){v.hold=v.hold&&v.hold.n?v.hold:{g,n:0,cost:0,inv:false};v.hold.n+=n;v.hold.cost+=spent;v.auto=v.auto==null?true:v.auto;v.lastBuy={g,inv:false};}return n;}
function caravanLoadInv(v,nm,want){const p=G.p;if(v.hold&&v.hold.n&&(v.hold.g!==nm||!v.hold.inv))return 0;const n=Math.min(want,caravanRoom(v),p.prods[nm]||0);if(n<=0)return 0;p.prods[nm]-=n;v.hold=v.hold&&v.hold.n?v.hold:{g:nm,n:0,cost:0,inv:true};v.hold.n+=n;v.lastBuy={g:nm,inv:true};return n;}
function caravanUnload(v){const p=G.p,a=G.cities[v.from];if(!v.hold||!v.hold.n)return;if(v.hold.ware){const w=wareOf(v.from);w[v.hold.g]=(w[v.hold.g]||0)+v.hold.n;v.hold=null;return;}if(v.hold.inv)p.prods[v.hold.g]=(p.prods[v.hold.g]||0)+v.hold.n;else{ensureStock(a);const back=Math.min(v.hold.cost,Math.round(price(a,v.hold.g)*Math.min(0.95,sellMult()))*v.hold.n);p.money+=back;a.stock[v.hold.g]+=v.hold.n;addPress(a,v.hold.g,Math.round(v.hold.n/10));}v.hold=null;}
function estSale(v){if(!v.hold||!v.hold.n)return 0;const b=G.cities[v.to];const g=v.hold.g;const t=v.hold.inv?invTech(g):null;const key=t?'#'+g:g;if(!b.press)b.press={};const save=b.press[key];let left=v.hold.n,sum=0;while(left>0){const k=Math.min(left,100);sum+=(t?prodPrice(b,t):Math.round(price(b,g)*Math.min(0.95,sellMult())))*k;addPress(b,key,Math.round(k*0.6));left-=k;}if(save==null)delete b.press[key];else b.press[key]=save;return sum;}
function caravanBuyWin(c,v){const p=G.p;const a=G.cities[v.from],b=G.cities[v.to];const draw=()=>{ensureStock(a);
  const goods=Object.keys(GOODS).map(g=>[g,price(a,g),Math.round(price(b,g)*0.95)]).sort((x,y)=>(y[2]-y[1])-(x[2]-x[1]));const invs=invCargo();
  openWin(`운송부대 짐 싣기 · ${a.name} → ${b.name}`,`<p class="sub">${a.name} 장터에서 물건을 사서 싣거나 내 발명품을 싣는다. 한 부대는 한 가지 물건만 싣는다. 짐 칸 <b>${fmt(v.hold?v.hold.n:0)}/${fmt(cvCap(v))}</b> · 소지금 ${fmt(p.money)}냥</p>
  <p>지금 실은 짐: ${holdText(v).replace('<br>',' ')} ${v.hold&&v.hold.n?`<br>${b.name}에서 팔면 약 <b>${fmt(estSale(v))}냥</b> · 길삯 ${fmt(tripCost(v))}냥 → 예상 순익 <b style="color:${estSale(v)-v.hold.cost-tripCost(v)>=0?'#2e6b2e':'#a33'}">${fmt(estSale(v)-v.hold.cost-tripCost(v))}냥</b> <button class="mini-btn" id="w-un">짐 내리기</button>`:''}</p><p class="note">운송부대는 도매로 거래해서 값이 덜 흔들린다. 돌아올 때 짐: <b>${retLabel(v)}</b> (운송부대 목록에서 바꾼다)</p>
  <h4>${a.name} 장터에서 사기 <small>(${b.name}에서 팔 값 기준, 남는 순)</small></h4><div class="tscroll"><table class="tbl trade"><tr><th>물품</th><th>살 값</th><th>${b.name} 팔 값</th><th>개당</th><th>재고</th><th></th></tr>${goods.map(([g,buy,sell])=>{const stk=a.stock[g];const ok=stk>0&&caravanRoom(v)>0&&p.money>=buy&&!(v.hold&&v.hold.n&&(v.hold.g!==g||v.hold.inv));return`<tr><td>${g}</td><td>${fmt(buy)}</td><td>${fmt(sell)}</td><td style="color:${sell-buy>0?'#2e6b2e':'#a33'}">${sell-buy>0?'+':''}${fmt(sell-buy)}</td><td>${fmt(stk)}</td><td class="tb" style="white-space:nowrap"><button data-bg="${g}" data-n="10"${ok?'':' disabled'}>사기 10</button><button data-bg="${g}" data-n="100"${ok?'':' disabled'}>사기 100</button><button data-bg="${g}" data-n="999999"${ok?'':' disabled'}>가득</button></td></tr>`;}).join('')}</table></div>
  ${invs.length?`<h4>내 발명품 싣기</h4><table class="tbl">${invs.map(n=>{const t=invTech(n);const have=p.prods[n]||0;const ok=have>0&&caravanRoom(v)>0&&!(v.hold&&v.hold.n&&(v.hold.g!==n||!v.hold.inv));return`<tr><td>${n}</td><td>${b.name} 팔 값 약 ${fmt(prodPrice(b,t))}냥</td><td>창고 ${fmt(have)}</td><td class="tb" style="white-space:nowrap"><button data-li="${n}" data-n="10"${ok?'':' disabled'}>싣기 10</button><button data-li="${n}" data-n="100"${ok?'':' disabled'}>싣기 100</button><button data-li="${n}" data-n="999999"${ok?'':' disabled'}>가득</button></td></tr>`;}).join('')}</table>`:''}
  <button class="mini-btn" id="w-back">← 운송부대로</button>`,w=>{
   w.querySelectorAll('[data-bg]').forEach(x=>x.addEventListener('click',()=>{const n=caravanBuyGood(v,x.dataset.bg,+x.dataset.n);if(!n)return toast('돈이나 짐 칸, 장터 재고가 모자란다');sfx('coins');draw();refresh();}));
   w.querySelectorAll('[data-li]').forEach(x=>x.addEventListener('click',()=>{const n=caravanLoadInv(v,x.dataset.li,+x.dataset.n);if(!n)return;draw();refresh();}));
   const un=w.querySelector('#w-un');if(un)un.addEventListener('click',()=>{caravanUnload(v);toast('짐을 내렸다');draw();refresh();});
   w.querySelector('#w-back').addEventListener('click',()=>caravanWin(c));});};draw();}
function isForeign(x){return x.nation!=='joseon'&&x.owner!=='player';}
function canTradeTo(x){return !isForeign(x)||owned().length>0;}
function destOptions(c){const all=Object.values(G.cities).filter(x=>x.id!==c.id&&x.bld&&x.bld.includes('market'));const groups={};
  for(const x of all){const k=isForeign(x)?`외국 · ${x.prov}`:x.prov;(groups[k]=groups[k]||[]).push(x);}
  const keys=Object.keys(groups).sort((a,b)=>(a.startsWith('외국')?1:0)-(b.startsWith('외국')?1:0)||a.localeCompare(b,'ko'));
  return '<option value="">— 도시를 고른다 —</option>'+keys.map(k=>`<optgroup label="${k}${k.startsWith('외국')&&!owned().length?' (영지 필요)':''}">${groups[k].sort((a,b)=>a.name.localeCompare(b.name,'ko')).map(x=>`<option value="${x.id}"${canTradeTo(x)?'':' disabled'}>${x.name}${x.owner==='player'?' (내 영지)':''}</option>`).join('')}</optgroup>`).join('');}
function makeCaravan(c,x,draw){const p=G.p;syncCarts();if(!x)return;if(!canTradeTo(x))return toast('외국 고을과 교역하려면 먼저 영지가 있어야 한다');const cost=0;if(!((p.traders||0)>0))return toast('놀고 있는 상단이 없다. 「부대」에서 상단을 먼저 꾸리자');
  const r=findPath(c.id,x.id);if(!r||!isFinite(r.days))return toast(`${x.name}까지 가는 길이 없다`);const bg=bestGood(c,x);p.traders--;
  p.caravans.push({from:c.id,to:x.id,days:r.days,good:bg[0],wagons:1,guards:10,prep:true,hold:null,auto:true,hire:cost,log:[],total:0,trips:0,sea:r.path.some((id,i)=>i&&adj(r.path[i-1]).some(([u,e])=>u===id&&e.sea))});
  sfx('march');toast(`${x.name}행 운송부대를 편성했다 (${r.days}일 길). 짐을 싣고 출발시켜라`);refresh();draw();}
function caravanWin(c){const p=G.p;syncCarts();for(const v of p.caravans)if(v.hold===undefined){v.hold=null;if(v.auto==null)v.auto=true;}const draw=()=>{const list=p.caravans;
  openWin(`${c.name} 장터 · 운송부대`,`<p class="sub">수레와 호위를 딸린 운송부대를 꾸려 고을 사이를 오가며 장사를 시킨다. <b>먼저 '짐 싣기'로 출발지 장터에서 물건을 사거나 내 발명품을 실은 뒤 출발시킨다.</b> 다음 달 도착지에서 팔고, <b>돌아올 때는 도착지 물건을 사 와서 출발지에서 판다 (왕복 거래)</b>. 수익이 줄거나 적자가 나면 ⚠ 경고가 뜬다. 길 하루마다 길삯(먹을거리·통행세)이 든다. 수레 1대 = 짐 ${CART_CAP}개 (고용 ${WAGON_HIRE}냥, 월 ${WAGON_WAGE}냥) · 호위 1명 (고용 ${GUARD_HIRE}냥, 월 ${GUARD_WAGE}냥). 소지금 ${fmt(p.money)}냥</p>
   ${list.length?`<table class="tbl">${list.map((v,i)=>{const a=G.cities[v.from],b=G.cities[v.to];const full=v.hold&&v.hold.n;return`<tr><td><b>${a.name} → ${b.name}</b><small> ${cvDays(v)}일 길</small><br><small>길삯 ${fmt(tripCost(v))}냥/회</small></td><td>${holdText(v)}</td><td>수레 ${v.wagons} · 호위 ${v.guards}${v.veh&&Object.keys(v.veh).length?`<br><small>${Object.entries(v.veh).map(([n,k])=>n+' '+k).join(' · ')}</small>`:''}</td><td>${v.prep?'<i class="tag hi">대기 중</i>':`<i class="tag lo">운행 중</i>`} <small>${v.trips||0}번 다녀옴 · 누적 ${(v.total||0)>=0?'+':''}${fmt(v.total||0)}냥</small><br><small>${v.prep?(full?'짐을 실었다. 출발시키면 다음 달 판다':'짐 싣기로 물건을 사야 출발할 수 있다'):v.last||'다음 달 도착해서 판다'}</small>${v.warn?`<br><i class="tag" style="background:#c0392b;color:#fff">⚠ ${v.warn}</i>`:''}<br><small>돌아올 때 짐: <select data-rt="${i}" style="font-size:12px;max-width:150px"><option value="none"${retMode(v).mode==='none'?' selected':''}>빈 수레</option><option value="auto"${retMode(v).mode==='auto'?' selected':''}>자동 (가장 남는 것)</option>${Object.keys(GOODS).map(g=>`<option value="${g}"${retMode(v).mode==='g'&&retMode(v).g===g?' selected':''}>${g}</option>`).join('')}</select><br>${retLabel(v)}</small>${v.prep?'':`<br><label style="font-size:12px"><input type="checkbox" data-au="${i}"${v.auto?' checked':''}> 자동: 내 창고·발명품을 먼저 싣고, 없으면 같은 물건을 사서 출발</label>`}</td><td class="tb" style="white-space:nowrap;min-width:150px"><div class="tb-row"><button data-g="${i}"${p.money<10*GUARD_HIRE?' disabled':''}>호위+10</button><button data-w="${i}"${p.money<WAGON_HIRE?' disabled':''}>수레+1</button><button data-vh="${i}">탈것</button></div><div class="tb-row">${v.prep?`<button data-by="${i}">짐 싣기</button><button data-go="${i}"${full?'':' disabled'}>출발</button></div><div class="tb-row">${v.trips?`<button data-rp="${i}">수익 보고</button><button data-x="${i}">운송 그만</button>`:`<button data-cx="${i}">취소</button>`}`:`<button data-rp="${i}">수익 보고</button><button data-x="${i}">운송 그만</button>`}</div></td></tr>`;}).join('')}</table>`:'<p>아직 운송부대가 없다.</p>'}
   <h4>새 운송 시작 (${c.name} 출발) · 놀고 있는 상단 <b>${p.traders||0}</b>개 <button class="mini-btn" id="cv-corps">부대에서 상단 꾸리기 →</button></h4><p class="sub">가까운 곳</p><div class="acts">${nearCities(c,30).filter(([x])=>canTradeTo(x)).slice(0,6).map(([x,d])=>{const bg=bestGood(c,x);return`<button class="act" data-n="${x.id}"><span>${x.name}행 · ${d}일</span><small>${bg&&bg[1]>0?`${bg[0]} 개당 약 +${bg[1]}냥`:'남는 장사가 없다'}</small></button>`;}).join('')}</div>
   <p class="sub" style="margin-top:8px">원하는 도시 고르기</p><div class="tb-row" style="gap:6px;align-items:center"><select id="cv-dest" style="flex:1;padding:4px">${destOptions(c)}</select><button class="mini-btn" id="cv-make"${(p.traders||0)>0?'':' disabled'}>상단 하나를 이 도시로 보내기</button></div>
   <p class="note">${owned().length?'영지가 있어 외국 고을(명·여진·왜·몽골 등)과도 교역할 수 있다.':'외국 고을과 교역하려면 먼저 영지를 가져야 한다 (관직으로 현감이 되거나 무력으로 고을을 빼앗자).'}</p>
   <p class="note">상단은 「부대」 메뉴에서 꾸린다 (상단 하나 = 수레 1대 · 호위 10명, ${fmt(WAGON_HIRE+10*GUARD_HIRE)}냥). 여기서는 놀고 있는 상단을 골라 행선지를 정해 보낸다. 운송을 그만두면 상단은 부대로 돌아가 다른 곳으로 보낼 수 있다. 길이 멀수록, 바닷길일수록 산적·해적·호랑이를 만나기 쉽다. 지면 짐 절반을 빼앗기거나 호위를 잃는다. 호위는 지금 연구한 가장 좋은 무기로 싸운다.</p>`,w=>{
   const cc=w.querySelector('#cv-corps');if(cc)cc.addEventListener('click',()=>{closeWin();corpsWin();});
   const mk=w.querySelector('#cv-make');if(mk)mk.addEventListener('click',()=>{const id=w.querySelector('#cv-dest').value;if(!id)return toast('먼저 목록에서 갈 도시를 고른다');try{makeCaravan(c,G.cities[id],draw);}catch(e){toast('편성 오류: '+e.message);console.error(e);}});
   w.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>makeCaravan(c,G.cities[b.dataset.n],draw)));
   if(0)w.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>{const x=G.cities[b.dataset.n];const cost=WAGON_HIRE+10*GUARD_HIRE;if(p.money<cost)return;const r=findPath(c.id,x.id);const bg=bestGood(c,x);p.money-=cost;const v={from:c.id,to:x.id,days:r.days,good:bg[0],wagons:1,guards:10,prep:true,hold:null,auto:true,hire:cost,log:[],total:0,trips:0,sea:r.path.some((id,i)=>i&&adj(r.path[i-1]).some(([u,e])=>u===id&&e.sea))};p.caravans.push(v);sfx('march');toast(`${x.name}행 운송부대를 편성했다. 짐을 싣고 출발시켜라`);refresh();draw();}));
   w.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>{const v=list[+b.dataset.g];if(p.money<10*GUARD_HIRE)return;p.money-=10*GUARD_HIRE;v.guards+=10;refresh();draw();}));
   w.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>{const v=list[+b.dataset.w];if(p.money<WAGON_HIRE)return;p.money-=WAGON_HIRE;v.wagons++;refresh();draw();}));
   w.querySelectorAll('[data-vh]').forEach(b=>b.addEventListener('click',()=>{if(typeof caravanVehWin==='function')caravanVehWin(c,list[+b.dataset.vh]);}));
   w.querySelectorAll('[data-by]').forEach(b=>b.addEventListener('click',()=>caravanBuyWin(c,list[+b.dataset.by])));
   w.querySelectorAll('[data-rt]').forEach(b=>b.addEventListener('change',()=>{const v=list[+b.dataset.rt];const x=b.value;v.ret=x==='none'||x==='auto'?{mode:x}:{mode:'g',g:x};toast(`돌아올 때 짐: ${retLabel(v)}`);draw();}));
   w.querySelectorAll('[data-au]').forEach(b=>b.addEventListener('change',()=>{list[+b.dataset.au].auto=b.checked;}));
   w.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const v=list[+b.dataset.go];if(v&&v.sea&&typeof cvShip==='function'&&typeof isForeign==='function'&&isForeign(G.cities[v.to]||{})&&!cvShip(v)){toast('직속배가 없어 항구에서 기다린다 (조선소 「승선」에서 배를 정하자)');return;}/*S4FIX22*/if(!v.hold||!v.hold.n)return toast('먼저 짐을 실어야 한다');const est=estSale(v)-v.hold.cost-tripCost(v);v.prep=false;v.idle=false;v.last='';sfx('march');toast(est<0?`⚠ ${G.cities[v.to].name}에서 팔면 약 ${fmt(-est)}냥 손해가 날 것 같다. 그래도 출발했다 (돌아올 짐으로 메울 수 있다)`:`${G.cities[v.to].name}행 운송부대가 ${v.hold.g} ${fmt(v.hold.n)}개를 싣고 출발했다`);draw();}));
   w.querySelectorAll('[data-cx]').forEach(b=>b.addEventListener('click',()=>{const v=list[+b.dataset.cx];caravanUnload(v);cvVehBack(v);const back=Math.round((Math.max(0,v.guards-10)*GUARD_HIRE+Math.max(0,v.wagons-1)*WAGON_HIRE)*0.8);p.money+=back;p.traders=(p.traders||0)+1;list.splice(+b.dataset.cx,1);try{if(typeof ships==='function')ships();}catch(_e){}toast(`편성을 취소했다. 상단은 부대로 돌아가 대기한다${back?` (늘린 수레·호위 값 ${fmt(back)}냥 돌려받음)`:''}`);refresh();draw();}));
   w.querySelectorAll('[data-rp]').forEach(b=>b.addEventListener('click',()=>caravanReport(c,list[+b.dataset.rp])));
   w.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{const v=list[+b.dataset.x];caravanUnload(v);cvVehBack(v);list.splice(+b.dataset.x,1);try{if(typeof ships==='function')ships();}catch(_e){}p.traders=(p.traders||0)+1;toast(`${G.cities[v.from].name}→${G.cities[v.to].name} 운송을 그만두었다. 상단은 부대로 돌아가 대기한다 (누적 ${(v.total||0)>=0?'+':''}${fmt(v.total||0)}냥)`);refresh();draw();}));});};draw();}
function caravanReport(c,v){const a=G.cities[v.from],b=G.cities[v.to];const log=(v.log||[]).slice().reverse();
  openWin(`운송부대 수익 보고 · ${a.name} → ${b.name}`,`<p class="sub">수레 ${v.wagons} · 호위 ${v.guards} · 싣는 물건 ${cargoName(v)} · 길삯 ${fmt(tripCost(v))}냥/회<br>다녀온 횟수 <b>${v.trips||0}</b>번 · 누적 순익 <b>${(v.total||0)>=0?'+':''}${fmt(v.total||0)}냥</b> · 한 번 평균 ${v.trips?fmt(Math.round(v.total/v.trips)):0}냥 <small>(품삯 제외)</small></p>
  ${log.length?`<div class="tscroll"><table class="tbl"><tr><th>때</th><th>결과</th><th>순익</th></tr>${log.map(e=>`<tr><td>${e.t}</td><td><small>${e.s}</small></td><td style="color:${e.p>=0?'#2e6b2e':'#a33'}">${e.p>=0?'+':''}${fmt(e.p)}</td></tr>`).join('')}</table></div>`:'<p>아직 다녀온 기록이 없다.</p>'}
  <button class="mini-btn" id="w-back">← 운송부대로</button>`,w=>{w.querySelector('#w-back').addEventListener('click',()=>caravanWin(c));});}
// 운송 비용: 길 하루마다 수레·호위 먹을거리와 통행세
function tripCost(v){return Math.round(cvDays(v)*(v.wagons*15+v.guards*1.5+cvFuel(v))*(v.sea?1.3:1));}
function cargoName(v){return v.hold&&v.hold.n?`${v.hold.g} ${fmt(v.hold.n)}개`:v.lastBuy?v.lastBuy.g:'없음';}
// 자동 운송: 내 건물에서 난 물건(출발지 내 창고의 농장·목장·특수시설 산물, 공방에서 만든 발명품)을 먼저 싣는다
// 탈것·무기 발명품은 빼고, 도착지에서 가장 많이 받을 수 있는 것을 고른다
const CV_KEEP=new Set(['연노','조총','강선 소총','불랑기포','화약','화약 무기','다이너마이트','어뢰','잠수함','레이더','음파 탐지기','철조망']);
// 무기 발명품: 군사 갈래 발명품과 병사 무장용 물건은 자동 운송에 싣지 않는다 (직접 「짐 싣기」로는 실을 수 있다)
function isWeaponProd(g){if(CV_KEEP.has(g))return true;if(typeof UNITS!=='undefined'&&UNITS.some(u=>u.prod===g))return true;if(WEAPONS.some(w=>w.prod===g))return true;const t=TECHS.find(x=>x.prod&&x.prod.n===g);return!!(t&&t.lane==='mil');}
function caravanOwnPick(v){const p=G.p,b=G.cities[v.to];const cap=cvCap(v);let best=null;
  const w=typeof wareOf==='function'?wareOf(v.from):{};for(const[g,n]of Object.entries(w)){if(!(n>0)||!(g in GOODS))continue;const q=Math.min(n,cap);const val=Math.round(price(b,g)*Math.min(0.95,sellMult()))*q;if(!best||val>best.val)best={g,q,val,ware:true};}
  for(const[g,n]of Object.entries(p.prods||{})){if(!(n>0)||isWeaponProd(g)||(typeof VEH!=='undefined'&&VEH[g]))continue;const t=invTech(g);if(!t)continue;const q=Math.min(n,cap);const val=prodPrice(b,t)*q;if(!best||val>best.val)best={g,q,val,inv:true};}
  return best;}
function caravanLoadOwn(v){if(v.hold&&v.hold.n)return 0;const pk=caravanOwnPick(v);if(!pk)return 0;const lb=v.lastBuy;
  if(pk.ware){const w=wareOf(v.from);w[pk.g]-=pk.q;if(!w[pk.g])delete w[pk.g];v.hold={g:pk.g,n:pk.q,cost:0,inv:false,ware:true};}else caravanLoadInv(v,pk.g,pk.q);
  v.lastBuy=lb||v.lastBuy;v.own=pk.g;return pk.q;}
// 돌아온 부대가 같은 물건을 다시 산다 (자동이면 내 물건부터)
function caravanRebuy(v){if(v.auto!==false){const n=caravanLoadOwn(v);if(n)return n;}if(!v.lastBuy)return 0;const want=cvCap(v);if(v.lastBuy.inv)return caravanLoadInv(v,v.lastBuy.g,want);const g=v.lastBuy.g;const p=G.p;const keep=p.money;
  // 소지금의 60%까지만 쓴다
  const lim=Math.floor(keep*0.6);const saved=p.money;p.money=lim;const n=caravanBuyGood(v,g,want);const used=lim-p.money;p.money=saved-used;return n;}
// 운송부대에 붙인 인재: 상업이 높으면 비싸게 팔고, 무력·전술이 높으면 산적을 잘 막는다
function cvRet(v){return v&&v.rid!=null&&G.ret?G.ret.find(r=>r.id===v.rid)||null:null;}
function cvRetMult(v){const r=cvRet(v);return r?1+Math.min(0.25,rS(r,'biz')/400):1;}
function cvRetDef(v){const r=cvRet(v);return r?(rS(r,'str')+rS(r,'tac'))/4:0;}
// 돌아오는 길 짐: 도착지에서 사서 출발지에서 판다 (왕복 거래)
function retMode(v){if(!v.ret)v.ret={mode:'auto'};return v.ret;}
function retGood(v){const a=G.cities[v.from],b=G.cities[v.to];const r=retMode(v);if(r.mode==='none')return null;ensureStock(b);
  if(r.mode==='auto'){let best=null;for(const g of Object.keys(GOODS)){if(!(b.stock[g]>0))continue;const m=Math.round(price(a,g)*Math.min(0.95,sellMult()))-price(b,g);if(!best||m>best[1])best=[g,m];}return best&&best[1]>0?best:null;}
  return [r.g,Math.round(price(a,r.g)*Math.min(0.95,sellMult()))-price(b,r.g)];}
function retLabel(v){const r=retMode(v);if(r.mode==='none')return '빈 수레';const bg=retGood(v);if(r.mode==='auto')return bg?`자동 · 지금은 ${bg[0]} (개당 ${bg[1]>=0?'+':''}${fmt(bg[1])})`:'자동 · 지금은 남는 물건 없음';return `${r.g} (개당 ${bg[1]>=0?'+':''}${fmt(bg[1])})`;}
function caravanReturnLeg(v,a,b,wp,lines){const p=G.p;const bg=retGood(v);if(!bg)return{s:retMode(v).mode==='none'?' · 빈 수레로 돌아왔다':' · 돌아올 때 남는 물건이 없어 빈 수레로 왔다',p:0};
  if(bg[1]<=0){lines.push(`!⚠ ${b.name}→${a.name} 운송부대: 정해 둔 ${bg[0]}${pp(bg[0],'은')} 지금 사 오면 개당 ${fmt(-bg[1])}냥 손해라 빈 수레로 왔다`);return{s:` · 정해 둔 ${bg[0]}${pp(bg[0],'은')} 사 오면 손해라 빈 수레로 왔다`,p:0};}
  const g=bg[0];ensureStock(a);ensureStock(b);let want=cvCap(v),n=0,spent=0;const lim=Math.floor(p.money*0.6);
  while(want>0&&b.stock[g]>0){const pr=price(b,g);// 사는 값이 오르고 팔 값이 내려가니, 남는 몫이 1할 넘게 남을 때만 더 산다
    if(pr>Math.round(price(a,g)*Math.min(0.95,sellMult())*cvRetMult(v))*0.88)break;const k=Math.min(want,100,b.stock[g],Math.floor((lim-spent)/pr));if(k<=0)break;spent+=pr*k;b.stock[g]-=k;addPress(b,g,-Math.round(k*0.6));want-=k;n+=k;}
  if(!n)return{s:' · 돌아올 짐을 살 돈이나 물건이 없어 빈 수레로 왔다',p:0};p.money-=spent;let s=` · 돌아오는 길: ${b.name}에서 ${g} ${fmt(n)}개를 ${fmt(spent)}냥에 사서`;
  const risk=Math.min(0.45,(0.04+cvDays(v)*0.004)*(v.sea?1.5:1));
  if(Math.random()<risk){const kind=v.sea&&Math.random()<0.7?'해적':'산적';const en=R(10,30)*(1+n/4000);const def=v.guards*wp.pow*(0.8+Math.random()*0.5)+cvRetDef(v);
    if(def<en){const take=Math.ceil(n*0.15);const lost=Math.max(1,Math.ceil(v.guards*0.1));v.guards=Math.max(1,v.guards-lost);n-=take;s+=` ${kind}에게 ${fmt(take)}개를 빼앗기고 (호위 ${lost}명 잃음)`;lines.push(`!${b.name}→${a.name} 돌아오던 운송부대가 ${kind}에게 ${g} ${fmt(take)}개를 잃었다`);}
    else s+=` ${jo(kind,'을')} 물리치고`;}
  let got=0,left=n;while(left>0){const k=Math.min(left,100);got+=Math.round(price(a,g)*Math.min(0.95,sellMult())*cvRetMult(v))*k;addPress(a,g,Math.round(k*0.6));left-=k;}a.stock[g]+=n;p.money+=got;
  const pr=got-spent;s+=` ${a.name}에서 ${fmt(got)}냥에 팔았다 (${pr>=0?'+':''}${fmt(pr)}냥)`;return{s,p:pr,g,n};}
function convoyMonthly(){const p=G.p;syncCarts();let wage=p.guards*GUARD_WAGE;const lines=[];const wp=bestWeapon();
  for(const v of p.caravans.slice()){const a=G.cities[v.from],b=G.cities[v.to];if(!a||!b){p.caravans.splice(p.caravans.indexOf(v),1);continue;}
    if(v.hold===undefined){v.hold=null;if(v.auto==null)v.auto=true;if(!v.prep&&v.good)v.lastBuy={g:v.good,inv:false};}
    if(v.prep&&v.idle&&v.auto){if(caravanRebuy(v)){v.prep=false;v.idle=false;}else continue;}
    if(v.prep)continue;
    if(!canTradeTo(b)){v.prep=true;v.last='영지가 없어 외국 교역길이 막혔다. 출발지에서 기다린다';continue;}
    wage+=v.wagons*WAGON_WAGE+v.guards*GUARD_WAGE;ensureStock(a);ensureStock(b);
    const log=(s,pr)=>{(v.log=v.log||[]).push({t:`${G.y}년 ${G.m}월`,s,p:pr});if(v.log.length>36)v.log.shift();if(pr!==null){v.total=(v.total||0)+pr;v.trips=(v.trips||0)+1;}};
    if(!v.hold||!v.hold.n){if(v.auto&&caravanRebuy(v)){}else{v.prep=true;v.idle=!!v.auto;v.last=v.auto?'짐이 없어 기다린다 (다음 달 내 창고·발명품을 다시 살핀다)':'짐이 없어 출발지에서 기다린다';log(v.last,null);continue;}}
    const h=v.hold,g=h.g,inv=h.inv?invTech(g):null;let qty=h.n;let robLoss=0;
    const cost=tripCost(v);p.money-=cost;let s=`${g} ${fmt(qty)}개 싣고 출발 · 길삯 -${fmt(cost)}냥 · `;
    const risk=Math.min(0.6,(0.06+cvDays(v)*0.006)*(v.sea?1.5:1));
    if(Math.random()<risk){const tiger=!v.sea&&Math.random()<0.35;const kind=tiger?'호랑이':v.sea&&Math.random()<0.7?'해적':'산적';
      const en=tiger?R(15,40):R(10,30)*(1+qty/4000);const def=v.guards*wp.pow*(0.8+Math.random()*0.5)+cvRetDef(v);
      if(def<en){const lost=Math.max(1,Math.ceil(v.guards*0.1));v.guards=Math.max(0,v.guards-lost);
        if(tiger){s+=`호랑이에게 습격당해 호위 ${lost}명을 잃었지만 짐은 지켰다 · `;lines.push(`!${a.name}→${b.name} 운송부대가 호랑이를 만나 호위 ${lost}명을 잃었다`);}
        else{const take=Math.ceil(qty*0.15);robLoss=Math.round(h.cost*take/qty);h.n-=take;h.cost-=robLoss;qty=h.n;s+=`${kind}에게 ${g} ${fmt(take)}개를 빼앗겼다 (호위 ${lost}명 잃음) · `;lines.push(`!${a.name}→${b.name} 운송부대가 ${kind}에게 습격당해 ${g} ${fmt(take)}개를 잃었다`);}
        if(v.guards<=0){v.last=s;caravanUnload(v);cvVehBack(v);p.caravans.splice(p.caravans.indexOf(v),1);try{if(typeof ships==='function')ships();}catch(_e){}lines.push(`!${a.name}→${b.name} 운송부대가 흩어졌다`);continue;}}
      else if(tiger){p.goods['범가죽']=(p.goods['범가죽']||0)+1;s+='호랑이를 잡았다(범가죽 +1)! ';lines.push(`!${a.name}→${b.name} 운송부대 호위가 호랑이를 잡았다`);}
      else s+=`${jo(kind,'을')} 물리쳤다! `;}
    let got=0;
    if(inv){let left=qty;while(left>0){const k=Math.min(left,100);got+=Math.round(prodPrice(b,inv)*cvRetMult(v))*k;addPress(b,'#'+g,Math.round(k*0.6));left-=k;}G.p.fame+=Math.min(3,Math.ceil(qty/50));}
    else{let left=qty;while(left>0){const k=Math.min(left,100);got+=Math.round(price(b,g)*Math.min(0.95,sellMult())*cvRetMult(v))*k;addPress(b,g,Math.round(k*0.6));left-=k;}b.stock[g]+=qty;}
    p.money+=got;let prof=got-h.cost-cost;
    // 직접 팔 때의 85% 정도는 남게: 길삯을 그만큼 덜어 준다
    const tgt=Math.round(0.85*(got-h.cost));if(got>h.cost&&prof<tgt){const _rf=tgt-prof;p.money+=_rf;prof=tgt;s+=`길삯 환급 +${fmt(_rf)} · `;}/*S4FIX26*/prof-=robLoss;
    v.hold=null;
    s+=`${b.name}에서 ${fmt(got)}냥에 팔았다${h.cost?` (산 값 ${fmt(h.cost)}냥)`:''} · 가는 길 순익 ${prof>=0?'+':''}${fmt(prof)}냥`;
    const back=caravanReturnLeg(v,a,b,wp,lines);s+=back.s;const tot=prof+back.p;if(back.n)s+=` · 왕복 순익 ${tot>=0?'+':''}${fmt(tot)}냥`;
    // 수익이 줄면 경고: 최근 세 번 평균보다 크게 줄었거나 적자일 때
    const hist=(v.log||[]).filter(e=>e.p!==null).slice(-3).map(e=>e.p);const avg=hist.length?hist.reduce((x,y)=>x+y,0)/hist.length:0;v.warn=null;
    if(tot<0){v.warn=`적자 ${fmt(tot)}냥`;lines.push(`!⚠ ${a.name}→${b.name} 운송부대가 적자를 봤다 (${fmt(tot)}냥). 물건이나 행선지를 바꿔 보자`);}
    else if(hist.length&&avg>0&&tot<avg*0.6){v.warn=`수익 감소 ${fmt(Math.round(avg))}→${fmt(tot)}냥`;lines.push(`!⚠ ${a.name}→${b.name} 운송부대 수익이 줄었다 (최근 평균 ${fmt(Math.round(avg))}냥 → 이번 ${fmt(tot)}냥). 같은 물건을 자꾸 팔아 값이 떨어졌을 수 있다. 물건이나 행선지를 바꿔 보자`);}
    {const rr=cvRet(v);if(rr){s+=` · 인솔 ${rr.n}`;if(Math.random()<0.3&&rr.st.biz<100){rr.st.biz++;lines.push(`가신 ${rr.n} 상업 +1 (운송부대 인솔)`);}}}
    log(s,tot);
    lines.push(`${a.name}⇄${b.name} ${g} ${fmt(qty)}개${back.n?` · 돌아올 때 ${back.g} ${fmt(back.n)}개`:''} 순익 ${tot>=0?'+':''}${fmt(tot)}냥`);
    if(v.auto){const n=caravanRebuy(v);v.last=s+(n?` · 돌아와 ${v.hold.ware?'내 창고의 ':v.hold.inv?'내 발명품 ':''}${v.hold.g} ${fmt(n)}개를 ${v.hold.ware||v.hold.inv?'실었다':'다시 실었다'}`:' · 다시 실을 물건이나 돈이 없어 기다린다 (다음 달 내 창고를 다시 살핀다)');if(!n){v.prep=true;v.idle=true;}
      else{const est=estSale(v)-v.hold.cost-tripCost(v);if(est<0){v.warn=(v.warn?v.warn+' · ':'')+'다음 번 손해 예상';lines.push(`!⚠ ${a.name}→${b.name} 운송부대: 다시 실은 ${v.hold.g}${pp(v.hold.g,'은')} ${b.name}에서 팔아도 약 ${fmt(-est)}냥 손해가 날 것 같다. 짐을 바꿔 보자`);}}}
    else{v.prep=true;v.last=s+' · 돌아와 짐 싣기를 기다린다';}}
  if(wage)p.money=Math.max(0,p.money-wage);
  for(const l of lines)G.news.push(l.startsWith('!')?l:`운송: ${l}`);
  const warns=lines.filter(l=>l.startsWith('!⚠'));if(warns.length&&typeof toast==='function'){toast(warns[0].slice(1)+(warns.length>1?` 외 ${warns.length-1}건`:''));if(typeof sfx==='function')sfx('gong');}if(wage)G.news.push(`호위·운송 품삯 ${fmt(wage)}냥`);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)convoyMonthly();};}
