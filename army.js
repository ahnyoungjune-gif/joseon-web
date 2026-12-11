/* 조선입지전 — 사병(私兵): 모병 · 무장 · 무력으로 고을 빼앗기 */
'use strict';
// 병종: c=상성 계열(convoy.js의 CLS/edge), cost=1명 무장 비용, prod=만든 발명품을 1자루씩 쓴다, horse=말 1필
const UNITS=[
 {k:'spear',c:'spear',n:'창병',pow:1.0,cost:5,d:'기병에 강함'},
 {k:'shield',c:'shield',n:'검방',pow:1.0,cost:8,d:'궁병에 강함'},
 {k:'bow',c:'bow',n:'궁병',pow:1.0,cost:6,d:'창병·검방에 강함'},
 {k:'cav',c:'cav',n:'기병',pow:1.4,cost:10,horse:true,d:'검방·궁병에 강함 · 말 1필 필요'},
 {k:'xbow',c:'bow',n:'연노병',pow:1.6,cost:2,prod:'연노',d:'궁병 계열 · 연노 1자루 필요'},
 {k:'gun',c:'bow',n:'조총병',pow:2.3,cost:3,prod:'조총',d:'궁병 계열 · 조총 1자루 필요'},
 {k:'rifle',c:'bow',n:'소총병',pow:3.3,cost:4,prod:'강선 소총',d:'궁병 계열 · 강선 소총 1자루 필요'},
 {k:'cannon',c:'bow',n:'포병',pow:4.5,cost:6,prod:'불랑기포',per:10,d:'궁병 계열 · 불랑기포 1문으로 10명 무장 · 대포 소리'},
];
const UNIT=Object.fromEntries(UNITS.map(u=>[u.k,u]));
const RECRUIT_COST=3,ARMY_WAGE=1;
function army(){const p=G.p;if(!p.army)p.army={raw:0};for(const u of UNITS)if(p.army[u.k]==null)p.army[u.k]=0;return p.army;}
function armyTotal(){const a=army();return a.raw+UNITS.reduce((s,u)=>s+a[u.k],0);}
function armed(){const a=army();return UNITS.reduce((s,u)=>s+a[u.k],0);}
function recruitCap(c){if(!c.recruitM||c.recruitM!==G.y*12+G.m){c.recruitM=G.y*12+G.m;c.recruited=0;}return Math.max(0,Math.round(c.pop/POPK*0.04*(1+G.p.fame/200)*(c.owner==='player'?1.5:1))-c.recruited);}

/* ---------- 모병 (주막·관아) ---------- */
function recruitWinArmy(c){const p=G.p;const draw=()=>{const cap=recruitCap(c);openWin(`${c.name} · 의병 모집`,`<p class="sub">뜻을 함께할 장정을 모은다. 1명당 ${RECRUIT_COST}냥, 매달 품삯 ${ARMY_WAGE}냥. 이번 달 이 고을에서 더 모을 수 있는 인원 ${fmt(cap)}명 (인구·명성에 따라 다르다). 소지금 ${fmt(p.money)}냥</p>
  <div class="rt-target">사병 ${fmt(armyTotal())}명 (무장 ${fmt(armed())} · 맨손 ${fmt(army().raw)})</div>
  <div class="acts">${[10,50,100,500].map(n=>`<button class="act" data-r="${n}"${cap<n||p.money<n*RECRUIT_COST?' disabled':''}><span>${n}명 모집</span><small>${fmt(n*RECRUIT_COST)}냥</small></button>`).join('')}</div>
  <p class="note">모은 장정은 대장간의 「병사 무장」에서 창·검방·활·말 등으로 무장시킨다.</p>`,w=>{
  w.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>{const n=+b.dataset.r;if(recruitCap(c)<n||p.money<n*RECRUIT_COST)return;p.money-=n*RECRUIT_COST;army().raw+=n;c.recruited+=n;c.pop=Math.max(200,c.pop-n);sfx('march');grow('cha',0.2);refresh();draw();}));});};draw();}

/* ---------- 무장 (공방) ---------- */
// 기병 말: 짐 → 이 고을 내 창고 → 장터 재고(장터 값) → 웃돈(장터 값의 1.8배)
function horseWare(){const p=G.p;return(p.ware&&p.ware[p.city]&&p.ware[p.city]['말'])||0;}
function horseMarket(){const c=G.cities[G.p.city];ensureStock(c);return Math.max(0,Math.floor(c.stock['말']||0));}
function horsePrice(prem){const c=G.cities[G.p.city];const pr=Math.max(GOODS['말']*0.5,Math.round(price(c,'말')));return prem?Math.round(Math.max(pr,GOODS['말'])*1.8):pr;}
function horseQuote(n){const p=G.p;let left=n;const own=Math.min(left,p.goods['말']||0);left-=own;const wh=Math.min(left,horseWare());left-=wh;const mk=Math.min(left,horseMarket());left-=mk;return{own,wh,mk,prem:left,cost:mk*horsePrice()+left*horsePrice(true)};}
function horseTake(n){const p=G.p;const c=G.cities[p.city];const q=horseQuote(n);
  if(q.own){p.goods['말']-=q.own;if(!p.goods['말'])delete p.goods['말'];}
  if(q.wh){const w=p.ware[p.city];w['말']-=q.wh;if(!w['말'])delete w['말'];}
  if(q.mk){c.stock['말']-=q.mk;addPress(c,'말',-Math.round(q.mk*0.6));}
  p.money-=q.cost;return{bought:q.mk+q.prem,prem:q.prem,cost:q.cost};}
function armWin(){const p=G.p;const draw=()=>{const a=army();
  const lim=u=>{let m=Math.min(a.raw,u.prod?(p.prods[u.prod]||0)*(u.per||1):Infinity);if(!u.horse)return Math.min(m,Math.floor(p.money/Math.max(1,u.cost)));let lo=0,hi=m;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(mid*u.cost+horseQuote(mid).cost<=p.money)lo=mid;else hi=mid-1;}return lo;};
  const can=u=>{if(u.need&&!u.need.every(x=>p.techs.includes(x)))return false;if(!u.prod)return true;const t=TECHS.find(x=>x.prod&&x.prod.n===u.prod);return !!(t&&p.techs.includes(t.id));};
  openWin('대장간 · 병사 무장',`<p class="sub">맨손 장정 <b>${fmt(a.raw)}</b>명을 병종별로 무장시킨다. 소지금 ${fmt(p.money)}냥 · 말: 짐 ${fmt(p.goods['말']||0)}필 · 이 고을 창고 ${fmt(horseWare())}필 · 장터 재고 ${fmt(horseMarket())}필 (장터 값 ${fmt(horsePrice())}냥, 동나면 웃돈 ${fmt(horsePrice(true))}냥)</p>
  <table class="tbl">${UNITS.filter(can).map(u=>{const m=lim(u);return`<tr><td><b>${u.n}</b><small> ${u.d}</small></td><td>${fmt(a[u.k])}명</td><td>1명 ${u.cost}냥${u.horse?' + 말 1필 (모자라면 사서 씀)':''}${u.prod?` + ${u.prod} ${u.per?`1문/${u.per}명`:'1'}(보유 ${p.prods[u.prod]||0})`:''}</td><td class="tb">${[100,500,1000].map(n=>`<button data-a="${u.k}" data-n="${n}"${m<n?' disabled':''}>+${n}</button>`).join('')}<button data-a="${u.k}" data-n="${m}"${m<1?' disabled':''}>전부(${fmt(m)})</button></td></tr>`;}).join('')}</table>
  <p class="note">상성 — 창병→기병 · 검방→궁병 · 궁병→창병·검방 · 기병→검방·궁병. 연노·조총·소총은 공방에서 만든 수만큼만 무장한다. 기병 말은 짐 → 이 고을 내 창고 → 장터 재고 순으로 쓰고, 장터에도 없으면 웃돈을 주고 구해 온다.</p>`,w=>{
  w.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{const u=UNIT[b.dataset.a];const n=Math.min(+b.dataset.n,lim(u));if(n<1)return;a.raw-=n;a[u.k]+=n;p.money-=n*u.cost;if(u.prod)p.prods[u.prod]-=Math.ceil(n/(u.per||1));if(u.horse){const q=horseTake(n);if(q.cost)toast(`말 ${fmt(q.bought)}필을 ${fmt(q.cost)}냥에 사서 붙였다${q.prem?` (웃돈 ${fmt(q.prem)}필)`:''}`);}sfx('anvil');refresh();armWin();}));});};draw();}

/* ---------- 군대 창 ---------- */
function armyWin(){const p=G.p;const a=army();const own=owned();const c=G.cities[p.city];const mine=c.owner==='player';
  openWin('사병',`<p class="sub">나를 따르는 군대. 매달 1명당 ${ARMY_WAGE}냥을 준다 (월 ${fmt(armyTotal()*ARMY_WAGE)}냥). 못 주면 일부가 떠난다.</p>
  <table class="tbl"><tr><td>맨손 장정</td><td>${fmt(a.raw)}명</td><td><small>대장간에서 무장시킨다</small></td></tr>${UNITS.filter(u=>a[u.k]).map(u=>`<tr><td><b>${u.n}</b></td><td>${fmt(a[u.k])}명</td><td><small>${u.d}</small></td></tr>`).join('')}</table>
  <p>총 <b>${fmt(armyTotal())}</b>명 · 전투력 약 <b>${fmt(Math.round(armyPower()))}</b> · 영지 ${own.length}곳</p>
  <div class="acts">${mine?`<button class="act" id="ar-to"><span>사병 절반을 ${c.name} 수비로 남기기</span><small>성 병력 ${fmt(c.soldiers)}</small></button><button class="act" id="ar-from"><span>${c.name} 성 병력 절반을 사병으로</span><small>창병·검방·궁병으로 나뉜다</small></button>`:''}</div>
  <p class="note">모집: 주막의 「의병 모집」 · 무장: 대장간의 「병사 무장」 · 공격: 지도에서 고을을 누르거나, 그 고을 관아에서 「무력으로 빼앗기」.</p>`,w=>{
  const t=$('#ar-to');t&&t.addEventListener('click',()=>{const moved=splitArmy(0.5);c.soldiers+=moved;toast(`${fmt(moved)}명을 ${c.name}에 남겼다`);armyWin();refresh();});
  const f=$('#ar-from');f&&f.addEventListener('click',()=>{const n=Math.floor(c.soldiers/2);c.soldiers-=n;a.spear+=Math.round(n*0.4);a.shield+=Math.round(n*0.3);a.bow+=n-Math.round(n*0.4)-Math.round(n*0.3);toast(`${fmt(n)}명이 사병에 합류했다`);armyWin();refresh();});});}
function splitArmy(f){const a=army();let n=0;for(const k of ['raw',...UNITS.map(u=>u.k)]){const d=Math.floor(a[k]*f);a[k]-=d;n+=d;}return n;}

/* ---------- 전투력 계산 ---------- */
function garrisonMix(c){const y=G.y,o=c.owner;let m={spear:.35,shield:.3,bow:.25,cav:.1};
  if(o==='jurchen'||o==='mongol')m={spear:.2,shield:.15,bow:.25,cav:.4};else if(o==='japan')m=y>=1550?{spear:.3,shield:.3,bow:.3,cav:.1}:{spear:.3,shield:.4,bow:.2,cav:.1};else if(o==='china')m={spear:.3,shield:.25,bow:.3,cav:.15};
  return m;}
function vsMult(cls,mix){let s=0;for(const[e,f]of Object.entries(mix)){const ed=edge(cls,e);s+=f*(ed>0?1.5:ed<0?0.67:1);}return s;}
function armyPower(mix){mix=mix||{spear:.25,shield:.25,bow:.25,cav:.25};const a=army();let s=a.raw*0.5;for(const u of UNITS)s+=a[u.k]*u.pow*vsMult(u.c,mix);
  s+=(eff('str')+eff('tac'))/2+G.ret.reduce((x,r)=>x+rS(r,'str')+rS(r,'tac'),0)/3;return s*milMult()*(1+eff('tac')/120);}
function garrisonPower(c,ourMix){const mix=garrisonMix(c);let s=0;for(const[e,f]of Object.entries(mix))s+=c.soldiers*f*vsMult(e,ourMix)*(e==='bow'&&G.y>=1592&&c.owner==='japan'?1.6:1);return s*nationMil(c.owner)*(1+c.wall/80)+150;}
function ourMix(){const a=army();const t=Math.max(1,armed());const m={spear:0,shield:0,bow:0,cav:0};for(const u of UNITS)m[u.c]+=a[u.k]/t;return m;}

/* ---------- 무력으로 빼앗기 ---------- */
async function seize(dst){const p=G.p;
  if(dst.owner==='player'){await say('이미 나의 영지다.');return;}
  if(armyTotal()<20){await say('군대가 없다. 주막에서 의병을 모으고 공방에서 무장시키자.');return;}
  const pth=dst.id===p.city?{days:0,path:[p.city]}:findPath(p.city,dst.id);if(!pth){await say('그곳으로 가는 길이 없다.');return;}
  const ca=canAttack(dst);
  const warn=dst.owner==='joseon'&&!G.king?'조선 조정의 고을을 치면 역적이 된다. 조정과 전쟁이 벌어진다.':ca.ok?'':`${nationName(dst.owner)}${pp(nationName(dst.owner),'과')} 전쟁이 벌어진다.`;
  const atk0=armyPower(garrisonMix(dst)),def0=garrisonPower(dst,ourMix());const odds=atk0/(atk0+def0);
  const k=await ask(`${dst.name} (${nationName(dst.owner)}) · 수비 ${fmt(dst.soldiers)}명 · 성벽 ${Math.round(dst.wall)} · 우리 사병 ${fmt(armyTotal())}명${pth.days?` · ${typeof armyMarch==='function'?armyMarch(pth.days):pth.days}일 행군`:''} · 예상 승산 ${odds>0.65?'높다':odds>0.45?'비슷하다':'낮다'}${warn?` · ${warn}`:''}`,['진군한다','그만둔다']);if(k)return;
  const tactics=[{l:'정면 돌파',m:1},{l:'기습',m:0.8+eff('tac')/200,note:'전술이 높을수록 유리'},{l:'포위해 굶기기',m:1.15,note:'열흘이 더 걸린다'},{l:'화공',m:1.35,dis:!(p.items.includes('lighter')||p.techs.includes('gunpowder')||p.techs.includes('match')),note:'라이터·성냥·화약 필요'}];
  const tk=await ask('어떤 전술로 칠까?',tactics);const tc=tactics[tk];closeWin();
  if(pth.days)await passDays(typeof armyMarch==='function'?armyMarch(pth.days):pth.days);if(tc.l==='포위해 굶기기')await passDays(10);
  if(dst.owner!=='joseon'&&dst.owner!=='player')G.wars[dst.owner]=true;else if(dst.owner==='joseon'&&!G.king){G.rebel=true;G.wars.joseon=true;p.notor+=20;}
  const atk=armyPower(garrisonMix(dst))*tc.m*(0.85+Math.random()*0.3);const def=garrisonPower(dst,ourMix())*(0.85+Math.random()*0.3);const win=atk>def;const before=armyTotal();
  AUD.bgm('battle');sfx('battle');await battleAnim({name:'나의 사병'},dst,before,dst.soldiers,win,tc.l);AUD.bgm(UI.mode==='map'?'map':'town');
  p.battles=(p.battles||0)+1;grow('tac',1.5);grow('str',0.5);grow('cha',0.3);
  if(win){const lossF=clamp(0.55*def/atk,0.05,0.8);splitArmy(lossF);const lost=before-armyTotal();const prev=dst.owner;dst.owner='player';dst.soldiers=0;dst.soldiers=Math.max(50,splitArmy(0.25));dst.mind=clamp(dst.mind-15,0,100);if(dst.gov===undefined)dst.gov=null;applyTech(dst);
    p.fame+=10+dst.size*5;p.city=dst.id;UI.layout=null;sfx('victory');voice('win');
    await say(`${dst.name} 함락! 성문에 나의 깃발이 올랐다. 우리 군 ${fmt(lost)}명을 잃었고, ${fmt(dst.soldiers)}명을 수비로 남겼다. (명성 +${10+dst.size*5})`);
    if(dst.id==='hanyang'&&!G.king)await becomeKing('반정');if(prev==='china'&&dst.id==='beijing')await say('북경이 떨어졌다! 대륙이 술렁인다.');}
  else{splitArmy(clamp(0.5+0.3*def/atk,0.4,0.85));dst.soldiers=Math.max(0,Math.round(dst.soldiers-atk*0.3));voice('lose');await say(`패전... ${dst.name}의 수비가 단단했다. 살아남은 병사 ${fmt(armyTotal())}명이 흩어졌다가 다시 모였다.`);}
  await spend(R(3,6),20);UI.mode='town';refresh();
  if(!G.hegemony&&Object.values(G.cities).every(c=>c.owner==='player')){G.hegemony=true;G.flags.endHeg=1;await checkEnd();}}

/* ---------- 매달 품삯 ---------- */
function armyMonthly(){const p=G.p;const n=armyTotal();if(!n)return;const wage=n*ARMY_WAGE;
  if(p.money>=wage){p.money-=wage;G.news.push(`사병 ${fmt(n)}명 품삯 ${fmt(wage)}냥`);}else{p.money=0;const left=splitArmy(0.15);G.news.push(`!사병 품삯을 다 주지 못해 ${fmt(left)}명이 떠났다`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)armyMonthly();};}

/* ---------- 메뉴 연결 ---------- */
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);const add=(l,fn,o={})=>{const m=/^(.*?)\s*[(（]([^()（）]*)[)）]\s*(.*)$/.exec(String(l));if(m&&m[1].trim()){l=(m[1]+' '+m[3]).trim();o={...o,note:o.note?m[2]+' · '+o.note:m[2]};}A.push({l,fn,...o});};   /* 괄호 설명은 단추 글이 아니라 아래 설명줄(note)로 (12/09 설계6) */
  if(id==='tavern')add('의병 모집',()=>recruitWinArmy(c));
  if(id==='workshop')add('병사 무장',()=>armWin());
  if(id==='gwana'&&c.owner!=='player')add('무력으로 빼앗기',async()=>{closeWin();UI.busy=true;try{await seize(c);}finally{UI.busy=false;refresh();}},{danger:1});
  if(id==='gwana'&&c.owner==='player')add('의병 모집',()=>recruitWinArmy(c));
  return A;};}
{const _cw=cityWin;cityWin=function(ct){_cw(ct);if(ct.owner==='player')return;const acts=document.querySelector('#win .acts');if(!acts)return;
  const b=document.createElement('button');b.className='act';b.innerHTML=`<span>무력으로 빼앗기</span><small>사병 ${fmt(armyTotal())}명 · 수비 ${fmt(ct.soldiers)}명</small>`;
  b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{await seize(ct);}finally{UI.busy=false;refresh();}});acts.appendChild(b);};}
(function(){const b=document.getElementById('btn-army');if(b)b.addEventListener('click',()=>{if(UI.busy)return;sfx('click');closeWinSafe();UI.cmd='army';armyWin();refresh();});})();

