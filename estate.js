/* 조선입지전 — 내 땅과 군사: 밭·논·목장(소·돼지·닭·누에·말·벌) · 훈련소(사기·훈련도·무장도) · 조선소 */
'use strict';
['camp','shipyard','myfarm','ranch'].forEach(n=>loadImg(n,'img/'+n+'.webp'));
Object.assign(BSPAN,{camp:2.6,shipyard:2.7,myfarm:2.5,ranch:2.6});
Object.assign(BUILD,{camp:{n:'훈련소',d:'창칼 부딪는 소리와 구령이 울린다'},shipyard:{n:'조선소',d:'망치 소리 사이로 큰 배가 모습을 드러낸다'},myfarm:{n:'내 농장',d:'밭과 논에 곡식이 익어 간다'},ranch:{n:'내 목장',d:'소 울음과 닭 우는 소리가 정겹다'}});
Object.assign(BUILD_COST,{camp:2000,shipyard:3000});Object.assign(BUILD_FX,{camp:{safe:5},shipyard:{biz:6}});
Object.assign(BUILD_REQ,{camp:'mil_1_0',shipyard:'sea_1_0'});
Object.assign(BLD_AMB,{camp:'march',shipyard:'chop',myfarm:'rooster',ranch:'boar'});
if(typeof RES_GLYPH!=='undefined')Object.assign(RES_GLYPH,{고기:'肉',달걀:'卵',꿀:'蜜'});
/* ---------- 밭·논·목장 ---------- */
const ESTATE={
 field:{n:'밭',kind:'farm',tech:'agri_1_0',cost:400,up:5,out:{쌀:25,면포:15},d:'보리·콩·목화를 기른다'},
 paddy:{n:'논',kind:'farm',tech:'agri_1_2',cost:600,up:8,out:{쌀:80},d:'모를 내어 벼를 거둔다'},
 cattle:{n:'소 목장',kind:'ranch',tech:'animal_1_0',cost:900,up:12,out:{고기:15,모피:4},d:'소를 키워 고기와 가죽을 얻는다 · 논밭 일소'},
 pig:{n:'양돈장',kind:'ranch',tech:'animal_1_3',cost:700,up:10,out:{고기:25},d:'돼지를 쳐 고기를 얻는다'},
 chicken:{n:'양계장',kind:'ranch',tech:'animal_1_1',cost:400,up:6,out:{달걀:150,고기:4},d:'닭을 쳐 달걀을 얻는다'},
 silk:{n:'잠실(누에)',kind:'ranch',tech:'animal_1_2',cost:800,up:10,out:{비단:15},d:'뽕잎을 먹여 누에를 치고 비단을 짠다'},
 horse:{n:'말 목장',kind:'ranch',tech:'animal_2_0',cost:1500,up:20,out:{말:3},d:'말을 길러 기병과 수레에 쓴다'},
 bee:{n:'양봉장',kind:'ranch',tech:'animal_3_0',cost:600,up:6,out:{꿀:15},d:'벌을 쳐 꿀과 밀랍을 얻는다'}};
const ESTATE_MAX=100;
function estOf(cid){const p=G.p;if(!p.estates)p.estates={};if(!p.estates[cid])p.estates[cid]={};return p.estates[cid];}
function estHas(c,kind){const e=(G.p.estates||{})[c.id];return !!e&&Object.entries(e).some(([k,n])=>n>0&&ESTATE[k].kind===kind);}
function estateWin(c,kind){const p=G.p;const KN=kind==='farm'?'농장 (밭·논·온실)':kind==='ranch'?'목장 (동물)':'농장·목장';const draw=()=>{const e=estOf(c.id);
  openWin(`${c.name} · 내 ${KN}`,`<p class="sub">${kind==='farm'?'이 고을에 내 땅을 사서 밭과 논을 일군다. 유리 온실은 아래 버튼에서.':kind==='ranch'?'이 고을에 내 땅을 사서 소·돼지·닭·누에·말·벌을 친다.':'이 고을에 내 땅을 사서 밭·논·목장을 일군다.'} 어느 나라 고을이든 내 것이다. 매달 난 물건은 ${c.name} 장터의 「내 창고」에 쌓이고, 매달 일꾼 품삯이 나간다. 종류마다 ${ESTATE_MAX}곳까지. 소지금 ${fmt(p.money)}냥</p>
   <table class="tbl">${Object.entries(ESTATE).filter(([k,E])=>!kind||E.kind===kind).map(([k,E])=>{const n=e[k]||0;const ok=!E.tech||p.techs.includes(E.tech);const cost=Math.round(E.cost*(1+n*0.05));return`<tr><td><b>${E.n}</b><br><small>${E.d}</small></td><td>${n}곳<br><small>매달 ${Object.entries(E.out).map(([g,v])=>`${g} ${v*Math.max(1,n)}`).join(' · ')}${n?'':' (1곳 기준)'} · 품삯 ${E.up}냥/곳</small></td><td class="tb" style="white-space:nowrap">${ok?`<button data-b="${k}"${n>=ESTATE_MAX||p.money<cost?' disabled':''}>사기 ${fmt(cost)}냥</button><button data-x="${k}"${n?'':' disabled'}>팔기</button>`:`<small style="color:#a33">연구 필요:<br>${TECH[E.tech].n}</small>`}</td></tr>`;}).join('')}</table>
   ${kind==='farm'&&typeof ghWin==='function'?'<div class="acts"><button class="act" id="es-gh"><span>유리 온실로 →</span><small>연구한 작물을 계절 없이 기른다</small></button></div>':''}<p class="note">창고: ${fmt(typeof wareLoad==='function'?wareLoad(c.id):0)}/${fmt(typeof wareCap==='function'?wareCap(c.id):0)}개 · 비옥한 고을(발명품 투자)에서는 밭·논 수확이 1.5배.</p>`,w=>{
   const gh=w.querySelector('#es-gh');gh&&gh.addEventListener('click',()=>ghWin(c));w.querySelectorAll('[data-b]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.b;const E=ESTATE[k];const n=e[k]||0;const cost=Math.round(E.cost*(1+n*0.05));if(p.money<cost||n>=ESTATE_MAX)return;p.money-=cost;e[k]=n+1;const id=E.kind==='farm'?'myfarm':'ranch';if(!c.bld.includes(id)){c.bld.push(id);UI.layout=null;}sfx(typeof animalSnd==='function'?animalSnd(k):(E.kind==='farm'?'rooster':'boar'));toast(`${c.name}에 ${jo(E.n,'을')} 마련했다`);refresh();draw();}));
   w.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.x;const E=ESTATE[k];if(!(e[k]>0))return;e[k]--;p.money+=Math.round(E.cost*0.6);if(!estHas(c,E.kind)){c.bld=c.bld.filter(x=>x!==(E.kind==='farm'?'myfarm':'ranch'));UI.layout=null;}refresh();draw();}));});};draw();}
function estateMonthly(){const p=G.p;if(!p.estates)return;let up=0;const made={};
  for(const[cid,e]of Object.entries(p.estates)){const c=G.cities[cid];if(!c)continue;const wh=wareOf(cid);const cap=wareCap(cid);
    for(const[k,n]of Object.entries(e)){if(!n)continue;const E=ESTATE[k];up+=E.up*n;const fert=E.kind==='farm'&&c.fertile>0?1.5:1;
      for(const[g,v]of Object.entries(E.out)){const room=Math.max(0,cap-wareLoad(cid));const q=Math.min(room,Math.round(v*n*fert*(typeof mgrMult==='function'?mgrMult(cid,'estate'):1)));if(q>0){wh[g]=(wh[g]||0)+q;made[c.name+' '+g]=(made[c.name+' '+g]||0)+q;}}
      if(E.kind==='farm')c.agri=clamp(c.agri+0.1*n,0,100);}}
  if(up){p.money=Math.max(0,p.money-up);}const s=Object.entries(made);if(s.length||up)G.news.push(`내 농장·목장: ${s.map(([k,n])=>`${k} ${fmt(n)}`).join(' · ')||'수확 없음'}${up?` (품삯 ${fmt(up)}냥)`:''}`);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)estateMonthly();};}
/* ---------- 군대: 사기 · 훈련도 · 무장도 ---------- */
function armyStat(){const a=army();if(a.train==null)a.train=30;if(a.morale==null)a.morale=60;const t=armyTotal();
  // 새로 모은 장정은 훈련이 덜 되어 있어 평균 훈련도가 내려간다
  if(a._n!=null&&t>a._n){a.train=Math.round((a.train*a._n+10*(t-a._n))/t);}a._n=t;
  const arm=t?Math.min(100,Math.round(UNITS.reduce((s,u)=>s+a[u.k]*u.pow,0)/t/1.5*100)):0;return{train:a.train,morale:a.morale,arm};}
function armyMult(){const s=armyStat();return(0.88+s.train/250)*(0.85+s.morale/400);}
{const _ap=armyPower;armyPower=function(mix){return _ap(mix)*armyMult();};}
{const _sm=supplyMult;supplyMult=function(){return _sm()*armyMult();};}
function statBar(n,v){return`<span style="display:inline-block;min-width:76px">${n} <b>${v}</b></span><span class="bar sm" style="display:inline-block;width:80px;vertical-align:middle"><i style="display:block;height:100%;background:${v>=60?'#3a7a3a':v>=35?'#b8860b':'#a33'};width:${Math.min(100,v)}%"></i></span>`;}
function armyStatHtml(){const s=armyStat();return`<div class="rt-target">${statBar('사기',s.morale)} &nbsp; ${statBar('훈련도',s.train)} &nbsp; ${statBar('무장도',s.arm)} <small>· 전투력 ×${armyMult().toFixed(2)}</small></div>`;}
{const _aw=armyWin;armyWin=function(){_aw();const w=$('#win');const sub=w&&w.querySelector('.win-body .sub');if(sub)sub.insertAdjacentHTML('afterend',armyStatHtml()+'<p class="note">사기는 품삯을 제때 주고 싸움에 이기면 오르고, 지거나 품삯이 밀리면 떨어진다. 훈련도는 훈련소에서 훈련시켜 올린다 (새로 모은 장정은 훈련도가 낮다). 무장도는 창·활·총 등으로 얼마나 잘 무장했는지다.</p>');};}
{const _cw=corpsWin;corpsWin=function(){_cw();const w=$('#win');const row=[...w.querySelectorAll('tr')].find(r=>r.textContent.includes('군인'));if(row){const s=armyStat();const td=row.querySelector('td');td&&td.insertAdjacentHTML('beforeend',`<br><small>사기 ${s.morale} · 훈련도 ${s.train} · 무장도 ${s.arm}</small>`);}};}
async function drill(c){const p=G.p;const a=army();const t=armyTotal();if(t<10)return say('훈련시킬 병사가 없다. 먼저 군인을 모으자.');const cost=Math.round(t*0.6)+50;if(p.money<cost)return say(`훈련 비용 ${fmt(cost)}냥이 모자란다.`);if(!(await useDay(20)))return;
  armyStat();p.money-=cost;const gain=Math.max(5,Math.round(8+eff('tac')/15));a.train=Math.max(0,a.train+gain);a.morale=clamp(a.morale+2,0,100);sfx('march');UI.act='병사 훈련';grow('tac',0.6);UI.act=null;
  await say(`${c.name} 훈련소에서 사병 ${fmt(t)}명을 열흘 동안 조련했다. 훈련도 +${gain} (지금 ${a.train}), 사기 +2. (비용 ${fmt(cost)}냥)`);await spend(10,20);}
// 사기: 품삯을 못 주면 떨어지고, 매달 조금씩 60 쪽으로 돌아온다 · 훈련도는 훈련 안 하면 조금씩 녹슨다
function armyMoraleMonthly(){if(!armyTotal())return;const a=army();armyStat();const unpaid=(G.news||[]).some(l=>/사병 품삯을 다 주지 못해/.test(l));a.morale=clamp(Math.round(a.morale+(unpaid?-15:(60-a.morale)*0.15)),5,100);if(a.train>30)a.train=Math.max(30,a.train-1);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)armyMoraleMonthly();};}
// 싸움 결과로 사기가 오르내린다
{const _sz=seize;seize=async function(dst){const before=dst.owner;const r=await _sz(dst);const a=army();armyStat();a.morale=clamp(a.morale+(dst.owner==='player'&&before!=='player'?8:-10),5,100);return r;};}
{const _ft=fightThreat;fightThreat=async function(th){const r=await _ft(th);const a=army();armyStat();a.morale=clamp(a.morale+(r?5:-8),5,100);return r;};}
/* ---------- 조선소: 이 나루의 해상이동이 빠르고 싸진다 ---------- */
function yard(id){const c=G.cities[id];return c&&c.bld.includes('shipyard');}
{const _sp=seaPath;seaPath=function(a,b){const r=_sp(a,b);if(!r)return r;if(yard(a)||yard(b))return{...r,days:Math.max(1,Math.round(r.days*0.8)),yard:true};return r;};}
{const _sf=seaFare;seaFare=function(r){return Math.round(_sf(r)*(r&&r.yard?0.7:1));};}
{const _tc=tripCost;tripCost=function(v){return Math.round(_tc(v)*(v.sea&&(yard(v.from)||yard(v.to))?0.7:1));};}
if(typeof DAILY!=='undefined')DAILY.shipyard=c=>6+(c.size||1)*4;
if(typeof BIZ_ANY!=='undefined'&&!BIZ_ANY.includes('shipyard'))BIZ_ANY.push('shipyard');
/* ---------- 건물 안 할 일 ---------- */
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);const add=(l,fn,o={})=>{const m=/^(.*?)\s*[(（]([^()（）]*)[)）]\s*(.*)$/.exec(String(l));if(m&&m[1].trim()){l=(m[1]+' '+m[3]).trim();o={...o,note:o.note?m[2]+' · '+o.note:m[2]};}A.push({l,fn,...o});};   /* 괄호 설명은 단추 글이 아니라 아래 설명줄(note)로 (12/09 설계6) */
  if(id==='camp'){add(`사병 훈련 (10일 · 약 ${fmt(Math.round(armyTotal()*0.6)+50)}냥)`,()=>drill(c),{note:'훈련도·사기가 오른다'});add('부대 상태 보기',()=>armyWin());}
  if(id==='shipyard'){add('해상이동 (이 조선소 배로 · 20% 빠르고 30% 싸다)',()=>seaWin(c));add(`조선소 장사 보기 (하루 약 ${fmt(DAILY.shipyard(c))}냥)`,()=>say(`${c.name} 조선소는 배를 고치고 지어 하루 약 ${fmt(DAILY.shipyard(c))}냥을 번다. 이 나루를 오가는 해상이동과 운송부대는 더 빠르고 싸다.`));}
  if(id==='myfarm'){add('농장 경영 (밭·논)',()=>estateWin(c,'farm'));if(typeof ghWin==='function')add('유리 온실',()=>ghWin(c));}
  if(id==='ranch')add('목장 경영 (소·돼지·닭·누에·말·벌)',()=>estateWin(c,'ranch'));
  if(id==='gwana'){add('땅 사기 · 농장 (밭·논)',()=>estateWin(c,'farm'));add('땅 사기 · 목장 (동물)',()=>estateWin(c,'ranch'));}
  return A;};}
// 조선소는 바닷가 나루 고을에만 짓는다
{const _bw=buildWin;buildWin=function(c){_bw(c);if(!coastPort(c))document.querySelectorAll('#win [data-b="shipyard"]').forEach(b=>{b.disabled=true;b.insertAdjacentHTML('beforeend','<small> · 바닷가 나루 고을에만</small>');});};}
{const _bz=bizWin;bizWin=function(c){_bz(c);if(!coastPort(c))document.querySelectorAll('#win [data-b="shipyard"]').forEach(b=>b.remove());};}
// 내가 맡긴 장사·제조도 내 능력을 키운다: 운송부대·점포 장사 → 상업, 제작부대·가신 제조 → 제조
{const withAct=(a,f)=>{const prev=UI.act;UI.act=a;try{return f();}finally{UI.act=prev;}};
 const tripsSum=()=>(G.p.caravans||[]).reduce((s,v)=>s+(v.trips||0),0);
 const _cm=convoyMonthly;convoyMonthly=function(){const t0=tripsSum();const r=_cm.apply(this,arguments);const n=tripsSum()-t0;if(n>0)withAct('운송부대 장사',()=>grow('biz',Math.min(1.5,0.4+0.2*n)));return r;};
 const _sm=shopMonthly;shopMonthly=function(){const m0=G.p.money;const r=_sm.apply(this,arguments);if(G.p.money>m0)withAct('점포 장사',()=>grow('biz',0.4));return r;};
 const prodSum=()=>Object.values(G.p.prods||{}).reduce((s,v)=>s+(v||0),0);
 const _mc=monthlyCraft;monthlyCraft=function(){const n0=prodSum();const r=_mc.apply(this,arguments);const made=prodSum()-n0;if(made>0)withAct('대량 제조',()=>grow('cra',Math.min(1.5,0.4+Math.log10(made)/3)));return r;};}
// 분식집·편의점·내 점포도 소문이 나서 매달 명성이 오른다 (종류마다 한 달에 최대 3)
function bizFameMonthly(){const p=G.p;const cs=Object.values(G.cities);const sn=cs.filter(c=>c.bld&&c.bld.includes('snack')).length,cv=cs.filter(c=>c.bld&&c.bld.includes('conv')).length;const sh=Object.values(p.shops||{}).filter(v=>v>0).length;
  const parts=[];let f=0;if(sn){const k=Math.min(3,sn);f+=k;parts.push(`분식집 ${sn}곳 +${k}`);}if(cv){const k=Math.min(3,cv);f+=k;parts.push(`편의점 ${cv}곳 +${k}`);}if(sh){const k=Math.min(3,sh);f+=k;parts.push(`내 점포 ${sh}곳 +${k}`);}
  if(f){p.fame+=f;G.news.push(`가게 소문: ${parts.join(' · ')} · 명성 +${f}`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)bizFameMonthly();};}
/* ---------- 운송부대 · 제작부대에 인재 붙이기 (없이 다녀도 된다) ---------- */
function retById(id){return id!=null&&G.ret?G.ret.find(r=>r.id===id)||null:null;}
function retBusy(id){const p=G.p;for(const v of p.caravans||[])if(v.rid===id)return`운송 ${G.cities[v.from].name}→${G.cities[v.to].name}`;
  for(const[cid,L]of Object.entries(p.crews||{}))if(Array.isArray(L))for(const x of L)if(x.rid===id){const t=TECH[x.tid];return`제작 ${G.cities[cid].name} ${t&&t.prod?t.prod.n:''}`;}
  for(const[key,rid]of Object.entries(p.mgr||{}))if(rid===id){const[k,cid]=key.split(':');return`${G.cities[cid]?G.cities[cid].name:''} ${MGR_KINDS[k]?MGR_KINDS[k].n:k} 관리`;}
  if((p.jobs||[]).some(j=>j.rid===id))return'제작 의뢰';const g=Object.values(G.cities).find(c=>c.owner==='player'&&c.gov===id);if(g)return`${g.name} 대관`;return null;}
function retFree(id){const p=G.p;for(const v of p.caravans||[])if(v.rid===id)v.rid=null;for(const L of Object.values(p.crews||{}))if(Array.isArray(L))for(const x of L)if(x.rid===id){x.rid=null;crewPay(x);}
  if(p.jobs)p.jobs=p.jobs.filter(j=>j.rid!==id);for(const c of Object.values(G.cities))if(c.gov===id)c.gov=null;for(const k of Object.keys(p.mgr||{}))if(p.mgr[k]===id)delete p.mgr[k];}
async function pickRet(q,stat,cur){const L=(G.ret||[]).slice().sort((a,b)=>b.st[stat]-a.st[stat]);if(!L.length){await say('가신이 없다. 주막·저잣거리에서 인재를 등용하자.');return undefined;}
  const SNk=SN;const opts=L.map(r=>{const b=retBusy(r.id);return`${r.n} · ${SNk[stat]} ${r.st[stat]}${stat==='biz'?` · 무력 ${r.st.str}`:''}${r.id===cur?' (지금 맡은 사람)':b?` (지금: ${b} → 옮김)`:''}`;});
  const k=await ask(q,[...opts,'인재 없이 (빼기)','그만둔다']);if(k<L.length)return L[k];if(k===L.length)return null;return undefined;}
// 감독 가신: 제조 능력만큼 일꾼 생산량이 늘고(제조 100이면 2배), 가신 자신이 만드는 몫도 더한다
function retCraBonus(r){return r?Math.min(1,r.st.cra/100):0;}
{const _co=crewOut;crewOut=function(cr){const o=_co(cr);const r=retById(cr&&cr.rid);const t=cr&&cr.tid&&TECH[cr.tid];return r?Math.max(1,Math.round(o*(1+retCraBonus(r))+(t?retOut(r,t):0))):o;};}
// 예전 「제작 의뢰」(가신 혼자 만들기)는 그 가신이 감독하는 생산라인으로 옮긴다 (일꾼 10명은 덤)
function migrateJobs(){const p=G.p;if(!p||!p.jobs||!p.jobs.length)return;const cid=(p.home||[])[0]||p.city;for(const j of p.jobs.slice()){const r=retById(j.rid);const t=TECH[j.tid];if(!r||!t||!t.prod)continue;const L=crewLines(cid);let x=L.find(y=>y.tid===j.tid);if(!x){x={n:10,tid:j.tid,paid:0};L.push(x);}for(const L2 of Object.values(p.crews||{}))if(Array.isArray(L2))for(const y of L2)if(y.rid===r.id)y.rid=null;x.rid=r.id;crewPay(x);G.news.push(`가신 ${r.n}의 「${t.prod.n}」 제작 의뢰를 ${G.cities[cid].name} 제작부대 감독으로 바꿨다 (일꾼 10명)`);}p.jobs=[];}
commissionWin=function(c){const p=G.p;migrateJobs();const draw=()=>{const L=crewLines(c.id);
  openWin(`${c.name} 공방 · 제작 의뢰 (가신 + 대량생산)`,`<p class="sub">가신에게 물건을 맡기면 이 공방에 그 물건의 생산라인을 꾸려 <b>가신이 일꾼들을 감독하며 대량생산</b>한다. 제조가 높을수록 일꾼 생산량이 늘고 (제조 100이면 2배), 가신이 직접 만드는 몫도 더해진다. 새 라인은 일꾼 10명으로 시작 (고용비 ${fmt(10*CREW_HIRE)}냥) · 일꾼은 제작부대 창에서 늘린다. 소지금 ${fmt(p.money)}냥</p>
  ${G.ret.length?`<table class="tbl">${G.ret.slice().sort((a,b)=>b.st.cra-a.st.cra).map(r=>{const here=L.find(x=>x.rid===r.id);const t=here&&TECH[here.tid];const busy=here?null:retBusy(r.id);return`<tr><td><b>${r.n}</b><small> ${r.job}</small></td><td>제조 ${r.st.cra} · 일꾼 생산 +${Math.round(retCraBonus(r)*100)}%</td><td>${t?`「${t.prod.n}」 감독 · 일꾼 ${here.n}명 · 월 <b>${fmt(crewOut(here))}개</b>`:busy?`<small>${busy}</small>`:'쉬는 중'}</td><td class="tb"><button data-a="${r.id}">${t?'바꾸기':'맡기기'}</button>${t?`<button data-s="${r.id}">그만</button>`:''}</td></tr>`;}).join('')}</table>`:'<p>가신이 없다. 주막에서 인재를 등용하자.</p>'}
  <div class="acts"><button class="act" id="cm-crew"><span>제작부대 창 열기</span><small>일꾼을 늘리거나 줄인다</small></button></div>`,w=>{
  w.querySelector('#cm-crew').addEventListener('click',()=>crewWin(c));
  w.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const r=G.ret.find(x=>String(x.id)===b.dataset.a);const t=await pickInv(`${r.n}에게 무엇을 대량생산하게 할까?`);if(!t)return;
    let x=L.find(y=>y.tid===t.id);if(!x){if(L.length>=CREW_LINES){toast('생산라인이 가득 찼다');return;}const mat=Math.round((10*(1.5+eff('cra')/80)*prodMult(t)))*t.prod.cost;if(p.money<10*CREW_HIRE){toast(`일꾼 고용비 ${fmt(10*CREW_HIRE)}냥이 모자란다`);return;}p.money-=10*CREW_HIRE;x={n:10,tid:t.id,paid:0};L.push(x);}
    retFree(r.id);x.rid=r.id;crewPay(x);sfx('anvil');toast(`${r.n}: 「${t.prod.n}」 대량생산을 감독한다 (월 ${fmt(crewOut(x))}개)`);}finally{UI.busy=false;}draw();refresh();}));
  w.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{const x=L.find(y=>y.rid===+b.dataset.s);if(x){x.rid=null;crewPay(x);}draw();refresh();}));});};draw();};
{const _mj=monthlyCraft;monthlyCraft=function(){migrateJobs();return _mj.apply(this,arguments);};}
{const _cw=caravanWin;caravanWin=function(c){_cw(c);const list=G.p.caravans;document.querySelectorAll('#win [data-vh]').forEach(b=>{const v=list[+b.dataset.vh];if(!v)return;const r=cvRet(v);
   const bt=document.createElement('button');bt.textContent=r?`인재: ${r.n}`:'인재 붙이기';bt.title=r?`상업 ${r.st.biz} → 파는 값 +${Math.round((cvRetMult(v)-1)*100)}% · 무력 ${r.st.str} → 산적 방어 +${Math.round(cvRetDef(v))}`:'가신을 인솔자로 붙이면 상업만큼 비싸게 팔고, 무력·전술만큼 산적을 잘 막는다';b.parentElement.appendChild(bt);
   if(r){const td=b.closest('tr').children[2];if(td)td.insertAdjacentHTML('beforeend',`<br><small>인솔 <b>${r.n}</b> · 파는 값 +${Math.round((cvRetMult(v)-1)*100)}%</small>`);}
   bt.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const pk=await pickRet(`${G.cities[v.from].name}→${G.cities[v.to].name} 운송부대를 누구에게 맡길까? (상업이 높을수록 비싸게 판다)`,'biz',v.rid);if(pk===undefined)return;if(pk===null){v.rid=null;toast('인재 없이 다닌다');}else{retFree(pk.id);v.rid=pk.id;toast(`${jo(pk.n,'이')} 운송부대를 이끈다`);}}finally{UI.busy=false;}caravanWin(c);refresh();});});};}
{const _cr=crewWin;crewWin=function(c){_cr(c);const L=crewLines(c.id);document.querySelectorAll('#win [data-c]').forEach(b=>{const x=L[+b.dataset.c];if(!x)return;const r=retById(x.rid);
   const bt=document.createElement('button');bt.textContent=r?`인재: ${r.n}`:'인재 붙이기';bt.title=r?`제조 ${r.st.cra} → 일꾼 생산 +${Math.round(retCraBonus(r)*100)}% + 가신 몫`:'가신을 감독으로 붙이면 제조만큼 더 많이 만든다';b.parentElement.appendChild(bt);
   if(r){const td=b.closest('tr').children[0];if(td)td.insertAdjacentHTML('beforeend',`<br><small>감독 ${r.n} · +${Math.round(retCraBonus(r)*100)}%</small>`);}
   bt.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const t=TECH[x.tid];const pk=await pickRet(`${t&&t.prod?t.prod.n:'이'} 생산라인을 누가 감독할까? (제조가 높을수록 많이 만든다)`,'cra',x.rid);if(pk===undefined)return;if(pk===null){x.rid=null;toast('감독 없이 만든다');}else{retFree(pk.id);x.rid=pk.id;toast(`${jo(pk.n,'이')} 생산라인을 감독한다`);}crewPay(x);}finally{UI.busy=false;}crewWin(c);refresh();});});};}
// 감독한 가신도 솜씨가 는다
{const _mc2=monthlyCraft;monthlyCraft=function(){const r0=_mc2.apply(this,arguments);for(const L of Object.values(G.p.crews||{}))if(Array.isArray(L))for(const x of L){const r=retById(x.rid);if(r&&x.tid&&Math.random()<0.3&&r.st.cra<100){r.st.cra++;G.news.push(`가신 ${r.n} 제조 +1 (생산라인 감독)`);}}return r0;};}
/* ---------- 가신 장비: 무기·갑옷·방패 (주인공처럼 입힌다) ---------- */
const RET_SLOTS=[['weapon','무기'],['shield','방패'],['armor','갑옷'],['glove','장갑'],['hat','모자'],['coat','겉옷'],['robe','도포'],['shoe','신발'],['brace','팔찌'],['ring','반지']];
function retUnequip(r,s){const id=r.eq&&r.eq[s];if(!id)return;delete r.eq[s];G.p.ownEq.push(id);}
// 내 소지품에서 가신에게 줄 수 있는 개수: 가진 개수에서 내가 입은 1개를 뺀다
function spareEq(id){const p=G.p;const n=p.ownEq.filter(x=>x===id).length;return n-Object.values(p.equip||{}).filter(x=>x===id).length;/* 1203 설계2 DEMO-23: ring2~ring5 에 낀 것도 뺀다 */}
// 장비를 받으면 충성이 오른다 (비싼 것일수록 · 같은 장비는 처음 한 번만)
function eqLoy(r,e){if(!r.gifted)r.gifted=[];if(r.gifted.includes(e.id))return 0;r.gifted.push(e.id);const g=Math.min(20,Math.max(3,Math.round(e.p/120)));r.loy=clamp(r.loy+g,0,100);return g;}
function retUnequipAll(r){if(r&&r.eq)for(const[s]of RET_SLOTS)retUnequip(r,s);}
function retEqWin(r){const p=G.p;if(!r.eq)r.eq={};const draw=()=>{const c=G.cities[p.city];const canBuy=e=>!!e.shop;
  openWin(`가신 장비 · ${r.n}`,`<p class="sub">가신에게 무기·갑옷·방패·장갑을 입히면 무력·전술이 올라 전투, 호위, 운송부대 인솔 때 더 강하고, 모자·옷·도포·신발·장신구는 매력을 올려 공연장·점포를 맡길 때 좋다. 내 소지품에 있는 장비를 주거나 (내가 입고 있는 것은 줄 수 없다), 어디서든 바로 사서 입힐 수도 있다. 벗기면 내 소지품으로 돌아온다. <b>장비를 받으면 충성이 오른다</b> (비쌀수록 많이, 같은 장비는 처음 한 번만). 소지금 ${fmt(p.money)}냥</p>
   <div class="rt-target">충성 <b>${r.loy}</b> · ${['str','tac','int','biz','spe','cra','cha'].map(k=>{const b=r.st[k]!=null?r.st[k]:(k==='tac'?30:0);const t=rS(r,k);return`${SN[k]} <b>${b}${t>b?` <span style="color:#2e6b2e">+${t-b} = ${t}</span>`:''}</b>`;}).join(' · ')}</div>
   ${RET_SLOTS.map(([s,sn])=>{const cur=r.eq[s]&&EQ[r.eq[s]];const list=EQUIPS.filter(e=>e.s===s&&e.id!=='modern'&&(e.p>0||p.ownEq.includes(e.id)||Object.values(p.equip||{}).includes(e.id)));/* 1203 설계2 DEMO-18: 값 0 = 보상 전용(한양 점령 반지) — 얻기 전엔 목록에 없다 */return`<h4>${sn}: ${cur?`<b>${cur.n}</b> <button class="mini-btn" data-off="${s}">벗기기</button>`:'없음'}</h4><table class="tbl">${list.map(e=>{const have=spareEq(e.id)>0;const wear=r.eq[s]===e.id;const fx=['str','tac','cha','int','biz','spe','cra'].filter(k=>e[k]).map(k=>`${SN[k]} +${e[k]}`).join(' ');
     return`<tr><td>${e.n}</td><td><small>${fx}</small></td><td class="tb">${wear?'<small>장비함</small>':have?`<button data-give="${e.id}">내 것 주기 (${spareEq(e.id)}개)</button>${canBuy(e)?` <button data-buy="${e.id}"${p.money<e.p?' disabled':''}>사서 입히기 ${fmt(e.p)}냥</button>`:''}`:canBuy(e)?`<button data-buy="${e.id}"${p.money<e.p?' disabled':''}>사서 입히기 ${fmt(e.p)}냥</button>`:`<small>${e.shop==='cloth'?'포목점':'대장간'}에서 살 수 있다</small>`}</td></tr>`;}).join('')}</table>`;}).join('')}
   <button class="mini-btn" id="re-back">← 가신 목록</button>`,w=>{
   w.querySelectorAll('[data-off]').forEach(b=>b.addEventListener('click',()=>{retUnequip(r,b.dataset.off);draw();refresh();}));
   w.querySelectorAll('[data-give]').forEach(b=>b.addEventListener('click',()=>{const e=EQ[b.dataset.give];if(spareEq(e.id)<=0)return;retUnequip(r,e.s);p.ownEq.splice(p.ownEq.indexOf(e.id),1);r.eq[e.s]=e.id;const g=eqLoy(r,e);sfx('anvil');toast(`${r.n}에게 ${jo(e.n,'을')} 주었다${g?` · 충성 +${g}`:''}`);draw();refresh();}));
   w.querySelectorAll('[data-buy]').forEach(b=>b.addEventListener('click',()=>{const e=EQ[b.dataset.buy];if(p.money<e.p)return;p.money-=e.p;retUnequip(r,e.s);r.eq[e.s]=e.id;const g=eqLoy(r,e);sfx('coins');toast(`${r.n}에게 ${jo(e.n,'을')} 사서 입혔다${g?` · 충성 +${g}`:''}`);draw();refresh();}));
   w.querySelector('#re-back').addEventListener('click',()=>retWin());});};draw();}

/* ---------- 내 가게·시설을 가신에게 맡기기 (관리인) ---------- */
const MGR_KINDS={shop:{n:'내 점포',stat:'biz'},snack:{n:'분식집',stat:'biz'},conv:{n:'24시간 편의점',stat:'biz'},theater:{n:'공연장',stat:'cha'},hospital:{n:'병원',stat:'int'},estate:{n:'농장·목장',stat:'int'},shipyard:{n:'조선소',stat:'cra'},camp:{n:'훈련소',stat:'tac'}};
const MGR_SN={biz:'상업',cha:'매력',int:'지력',cra:'제조',tac:'전술'};
function mgrOf(cid,k){const p=G.p;const id=p.mgr&&p.mgr[k+':'+cid];return id!=null?retById(id):null;}
// 능력 150이면 +100%까지: 수입·생산이 맡긴 가신의 능력만큼 는다
function mgrBonus(r,k){return r?Math.min(1,rS(r,MGR_KINDS[k].stat)/150):0;}
function mgrMult(cid,k){return 1+mgrBonus(mgrOf(cid,k),k);}
dailyIncome=function(c){let s=0;for(const[k,f]of Object.entries(DAILY))if(myBiz(c,k))s+=f(c)*mgrMult(c.id,k);return s;};
{const _sg=shopMgr;shopMgr=function(cid){const r=mgrOf(cid,'shop');if(r)return{n:`${r.n}(가신)`,biz:rS(r,'biz'),cha:rS(r,'cha'),sal:0,ret:true};return _sg(cid);};}
// 조선소: 관리인의 제조만큼 뱃길이 더 싸진다 · 훈련소: 관리인이 매달 병사를 조금씩 훈련시킨다
{const _tc2=tripCost;tripCost=function(v){const c=_tc2(v);const r=v.sea?(mgrOf(v.from,'shipyard')||mgrOf(v.to,'shipyard')):null;return r?Math.round(c*(1-mgrBonus(r,'shipyard')*0.3)):c;};}
function campMgrMonthly(){const p=G.p;for(const c of Object.values(G.cities)){if(!c.bld||!c.bld.includes('camp'))continue;const r=mgrOf(c.id,'camp');if(!r||!armyTotal())continue;const a=army();armyStat();const gain=Math.max(1,Math.round(mgrBonus(r,'camp')*6));a.train=Math.max(0,a.train+gain);a.morale=clamp(a.morale+1,0,100);G.news.push(`${c.name} 훈련소: ${r.n}${pp(r.n,'이')} 병사를 훈련시켰다 · 훈련도 +${gain}`);break;}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)campMgrMonthly();};}
function mgrKindOf(id){if(/^myshop/.test(id))return'shop';if(id==='myfarm'||id==='ranch')return'estate';return MGR_KINDS[id]?id:null;}
function mgrCanHere(c,k){const p=G.p;if(k==='shop')return(p.shops||{})[c.id]>0;if(k==='estate')return typeof estHas==='function'&&(estHas(c,'farm')||estHas(c,'ranch'));return c.bld.includes(k)&&(c.owner==='player'||(c.pown||[]).includes(k)||['snack','conv'].includes(k));}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);const k=mgrKindOf(id);if(!k||!mgrCanHere(c,k))return A;const K=MGR_KINDS[k];const r=mgrOf(c.id,k);
  const fx=FACTORIES&&FACTORIES[k]?'생산량':k==='shop'?'판매량·값':k==='estate'?'생산':k==='shipyard'?'뱃길 비용 절감':k==='camp'?'매달 병사 훈련':'하루 수입';
  A.push({l:`인재에게 맡기기`,note:`${r?`지금 ${r.n} · ${fx} +${Math.round(mgrBonus(r,k)*100)}%`:`${MGR_SN[K.stat]} 높은 가신일수록 ${fx}${pp(fx,'이')} 좋아진다`}`,fn:async()=>{const pk=await pickRet(`${c.name} ${K.n}${pp(K.n,'을')} 누구에게 맡길까? (${MGR_SN[K.stat]}${pp(MGR_SN[K.stat],'이')} 높을수록 좋다)`,K.stat,r&&r.id);if(pk===undefined)return;const p=G.p;if(!p.mgr)p.mgr={};
    if(pk===null){delete p.mgr[k+':'+c.id];toast(`${K.n}에서 관리인을 뺐다`);}else{retFree(pk.id);p.mgr[k+':'+c.id]=pk.id;toast(`${jo(pk.n,'이')} ${c.name} ${jo(K.n,'을')} 맡는다 · ${fx} +${Math.round(mgrBonus(pk,k)*100)}%`);}refresh();}});return A;};}
/* ---------- 연구로 얻은 상업 솜씨: 남의 고을에는 안 붙고, 내 운송부대·내 가게 수익을 올린다 (영지가 있으면 영지 상업도) ---------- */
function techBiz(){const p=G.p;if(UI._tbzv===p.techs.length)return UI._tbz;let v=0;for(const id of p.techs){const t=TECH[id];if(t&&t.city&&t.city.biz)v+=t.city.biz;}UI._tbz=Math.round(v*10)/10;UI._tbzv=p.techs.length;return UI._tbz;}
function techBizMult(){return 1+techBiz()/200;}
function techBizNote(){const v=techBiz();if(!v)return'';const own=owned().length;return`연구로 얻은 상업 +${v}: 내 운송부대·가게 수익 +${Math.round((techBizMult()-1)*100)}%${own?` · 내 영지 ${own}곳 상업에도 적용됨`:' · 영지가 생기면 영지 상업에도 적용된다'}`;}
{const _crm=cvRetMult;cvRetMult=function(v){return _crm(v)*techBizMult();};}
{const _di=dailyIncome;dailyIncome=function(c){return _di(c)*techBizMult();};}
{const _sr=shopRetail;shopRetail=function(c,t,cid){return Math.round(_sr(c,t,cid)*techBizMult());};}
{const _tf=techFxText;techFxText=function(t){let s=_tf(t);if(t.city&&t.city.biz){const v=t.city.biz;s=s.replace(`영지 상업 +${v}`,`상업 +${v} (내 운송부대·가게 수익 +${(v/2).toFixed(1)}% · ${owned().length?'내 영지 상업에도 +'+v:'영지가 생기면 영지 상업 +'+v})`);}return s;};}
{const _cw3=caravanWin;caravanWin=function(c){_cw3(c);const n=techBizNote();const sub=document.querySelector('#win .sub');if(n&&sub)sub.insertAdjacentHTML('afterend',`<p class="note" style="color:#2e6b2e">${n}</p>`);};}
{const _rw=researchWin;researchWin=function(){_rw();const n=techBizNote();const top=document.querySelector('#win .tt-top .sub');if(n&&top)top.insertAdjacentHTML('beforeend',` · <span style="color:#2e6b2e">${n}</span>`);};}

// 소지품 창에 적는 발명품 쓰임새
function prodUseText(n){const out=[];const t=TECHS.find(x=>x.prod&&x.prod.n===n);
  if(typeof VEH!=='undefined'&&VEH[n]){const v=VEH[n];out.push(`탈것 · 짐 ${fmt(v.cap)}개 · 길 ${Math.round((1-v.spd)*100)}% 빠르게${v.seat>1?` · ${v.seat}명 탑승`:''}`);}
  const u=(typeof UNITS!=='undefined'?UNITS:[]).find(x=>x.prod===n);if(u)out.push(`병사 무장 · ${u.n}${u.per?` (1개로 ${u.per}명)`:''} · 전투력 ×${u.pow}`);
  const w=(typeof WEAPONS!=='undefined'?WEAPONS:[]).find(x=>x.prod===n);if(w&&!u)out.push(`호위 무장 · 전투력 ×${w.pow}`);
  const sc=(typeof SCI_TOOLS!=='undefined'?SCI_TOOLS:[]).find(x=>x.prod===n);if(sc)out.push(`서원에 들이면 과학치 +${sc.sci}`);
  const gf=typeof gearFx==='function'?gearFx(n):null;if(gf)out.push(`몸에 지니면 ${Object.entries(gf).map(([k,v])=>`${SN[k]} +${v}`).join(' ')}`);
  const uf=typeof useFx==='function'?useFx(n):0;if(uf)out.push(`쓰면 체력 +${uf}`);
  if(n==='수레')out.push(`운송·짐 수레 1대 (짐 +${typeof CART_CAP!=='undefined'?CART_CAP:1000}개)`);
  if(t){const st=(typeof INV_STAT!=='undefined'&&INV_STAT[t.lane])||['biz'];const N={agri:'농업',san:'위생',biz:'상업',road:'도로',edu:'교육',mind:'민심',safe:'치안',wall:'성벽'};out.push(`고을에 투자하면 ${st.map(k=>N[k]||k).join('·')} 상승`);out.push(`시세 약 ${fmt(t.prod.price)}냥`);}
  return out.join(' · ');}
/* ---------- 주인공 장비 창: 가신처럼 어디서든 사서 바로 입는다 ---------- */
function myEqWin(){const p=G.p;const draw=()=>{const slots=EQUIP_SLOTS;
  openWin('내 장비',`<p class="sub">입고 있는 장비와 바꿔 입을 장비. 내 소지품에 있는 것은 「입기」, 없는 것은 어디서든 「사서 입기」로 바로 산다 (가게 값과 같다). 소지금 ${fmt(p.money)}냥</p>
   <div class="rt-target">${['str','tac','cha','int','biz','spe','cra'].map(k=>`${SN[k]} <b>${eff(k)}</b>`).join(' · ')}</div>
   ${slots.map(([s,sn])=>{const cur=p.equip[s]&&EQ[p.equip[s]];const list=EQUIPS.filter(e=>e.s===s&&e.id!=='modern'&&(e.p>0||p.ownEq.includes(e.id)||Object.values(p.equip||{}).includes(e.id)));/* 1203 설계2 DEMO-18: 값 0 = 보상 전용(한양 점령 반지) — 얻기 전엔 목록에 없다 */return`<h4>${sn}: ${cur?`<b>${cur.n}</b> <button class="mini-btn" data-off="${s}">벗기</button>`:'없음'}</h4>${list.length?`<table class="tbl">${list.map(e=>{const n=p.ownEq.filter(x=>x===e.id).length;const wear=p.equip[s]===e.id;const fx=['str','tac','cha','int','biz','spe','cra'].filter(k=>e[k]).map(k=>`${SN[k]} ${e[k]>0?'+':''}${e[k]}`).join(' ');
     return`<tr><td>${e.n}${n?` <small>(가진 것 ${n})</small>`:''}</td><td><small>${fx}${e.cls?` · ${CLS[e.cls]} 싸움에 유리`:''}</small></td><td class="tb" style="white-space:nowrap">${wear?'<small>장비함</small>':n?`<button data-w="${e.id}">입기</button>`:''} ${e.p>0?`<button data-buy="${e.id}"${p.money<e.p?' disabled':''}>${wear||n?'하나 더 사기':'사서 입기'} ${fmt(e.p)}냥</button>`:''}</td></tr>`;}).join('')}</table>`:''}`;}).join('')}`,w=>{
   w.querySelectorAll('[data-off]').forEach(b=>b.addEventListener('click',()=>{delete p.equip[b.dataset.off];draw();refresh();}));
   w.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>{const e=EQ[b.dataset.w];p.equip[e.s]=e.id;sfx('click');draw();refresh();}));
   w.querySelectorAll('[data-buy]').forEach(b=>b.addEventListener('click',()=>{const e=EQ[b.dataset.buy];if(!(e.p>0)||p.money<e.p)return;p.money-=e.p;const had=p.ownEq.includes(e.id);p.ownEq.push(e.id);if(!had&&p.equip[e.s]!==e.id){p.equip[e.s]=e.id;toast(`${jo(e.n,'을')} 사서 입었다`);}else toast(`${jo(e.n,'을')} 하나 더 샀다 (가신에게 줄 수 있다)`);sfx('coins');draw();refresh();}));});};draw();}
{const _iw2=invWin;invWin=function(){_iw2();const w=$('#win');const eq=w&&[...w.querySelectorAll('h4')].find(h=>h.textContent.startsWith('장비'));if(eq){const b=document.createElement('button');b.className='mini-btn';b.textContent='장비 사기·바꿔 입기';b.style.marginLeft='8px';b.addEventListener('click',()=>myEqWin());eq.appendChild(b);}};}
{const _sw=statusWin;statusWin=function(){_sw();const w=$('#win');const eq=w&&[...w.querySelectorAll('h4')].find(h=>h.textContent.startsWith('장비'));if(eq){const b=document.createElement('button');b.className='mini-btn';b.textContent='장비 사기·바꿔 입기';b.style.marginLeft='8px';b.addEventListener('click',()=>myEqWin());eq.appendChild(b);}};}
/* ---------- 부대 창 정리: 상단·제조부대·공연단은 여기서 꾸리고, 하는 일은 시장·공방·공연장에서 본다 ---------- */
const TRADER_HIRE=WAGON_HIRE+10*GUARD_HIRE;
function migrateCorps(){const p=G.p;if(!p||!p.corps)return;for(const e of p.corps.slice()){
  if(e.k==='trade'){const n=Math.max(1,Math.round(e.men/CORPS_UNIT));p.traders=(p.traders||0)+n;p.corps.splice(p.corps.indexOf(e),1);G.news.push(`부대 정리: ${G.cities[e.city]?G.cities[e.city].name:''} 상단 ${fmt(e.men)}명을 운송용 상단 ${n}개로 바꿨다 (시장 운송부대에서 보낸다)`);}
  else if(e.k==='craft'){const t=TECH[p.craftCorpsT];p.corps.splice(p.corps.indexOf(e),1);if(t&&t.prod){const L=crewLines(e.city);let x=L.find(y=>y.tid===t.id);const add=Math.min(CREW_LINE_MAX,Math.round(e.men*0.5));if(x)x.n=Math.min(CREW_LINE_MAX,x.n+add);else L.push({n:Math.max(10,add),tid:t.id,paid:0});G.news.push(`부대 정리: 제조부대를 ${G.cities[e.city].name} 공방 대량생산 라인(${t.prod.n})으로 옮겼다`);}else p.money+=Math.round(e.men/CORPS_UNIT*CORPS_K.craft.hire*0.8);}}}
function crewSummary(){const p=G.p;let lines=0,men=0;const cs=[];for(const[cid,L]of Object.entries(p.crews||{}))if(Array.isArray(L)&&L.length){lines+=L.length;men+=L.reduce((a,x)=>a+x.n,0);cs.push(G.cities[cid]?G.cities[cid].name:cid);}return{lines,men,cs};}
{const _cw4=corpsWin;corpsWin=function(){migrateCorps();_cw4();const p=G.p;const c=G.cities[p.city];const w=$('#win');if(!w)return;
  const rowOf=k=>{const b=w.querySelector(`[data-h="${k}"]`);return b?b.closest('tr'):null;};
  // 상단
  {const tr=rowOf('trade');if(tr){const run=(p.caravans||[]).filter(v=>!v.prep).length,wait=(p.caravans||[]).filter(v=>v.prep).length,idle=p.traders||0;
    tr.children[0].innerHTML=`<b>상단</b><small>꾸린 상단은 시장 「운송부대」에서 행선지를 정해 보낸다. 상단 하나 = 수레 1대 · 호위 10명.</small>`;
    tr.children[1].innerHTML=`${run+wait+idle}개<small>운송 중 ${run} · 출발 대기 ${wait} · 놀고 있음 ${idle}</small>`;
    tr.children[2].innerHTML=`<small>상단 하나 ${fmt(TRADER_HIRE)}냥<br>월 품삯은 운송할 때 수레·호위별로</small>`;
    tr.children[3].innerHTML=`<div class="tb-row"><button data-tr="1"${p.money<TRADER_HIRE?' disabled':''}>+1 상단</button><button data-tr="-1"${idle?'':' disabled'}>-1 (놀고 있는 것)</button></div><div class="tb-row"><button data-go="market">시장 운송부대로 →</button></div>`;}}
  // 제조부대
  {const tr=rowOf('craft');if(tr){const s=crewSummary();
    tr.children[0].innerHTML=`<b>제조부대</b><small>여기서 생산라인을 꾸리고, 일꾼 늘리기·재료·감독 가신은 공방 「대량제조」에서 본다.</small>`;
    tr.children[1].innerHTML=`생산라인 ${s.lines}개<small>일꾼 ${fmt(s.men)}명${s.cs.length?` · ${s.cs.join(', ')}`:''}</small>`;
    tr.children[2].innerHTML=`<small>새 라인 일꾼 10명 ${fmt(10*CREW_HIRE)}냥<br>+ 첫 달 재료비 · 일꾼 월 ${CREW_WAGE}냥</small>`;
    tr.children[3].innerHTML=`<div class="tb-row"><button data-cr="new"${p.money<10*CREW_HIRE?' disabled':''}>+ 생산라인 (${c.name})</button></div><div class="tb-row"><button data-go="crew">대량제조로 →</button></div>`;}}
  // 공연단
  {const tr=rowOf('show');if(tr){const tot=corpsMen('show');const where=[...new Set(corpsList().filter(x=>x.k==='show').map(x=>G.cities[x.city]?G.cities[x.city].name:'?'))];const th=Object.values(G.cities).filter(x=>x.bld&&x.bld.includes('theater')).length;
    tr.children[1].innerHTML=`${fmt(tot)}명<small>${where.join(', ')||'-'} · 공연장 ${th}곳</small>`;
    const box=tr.children[3];box.insertAdjacentHTML('beforeend',`<div class="tb-row"><button data-go="theater">공연장으로 →</button></div>`);}}
  // 군인 → 훈련
  {const tr=rowOf('army');if(tr)tr.children[3].insertAdjacentHTML('beforeend',`<div class="tb-row"><button data-go="train">훈련 →</button></div>`);}
  w.querySelectorAll('[data-tr]').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.tr;if(d>0){if(p.money<TRADER_HIRE)return;p.money-=TRADER_HIRE;p.traders=(p.traders||0)+1;sfx('march');toast(`상단 하나를 꾸렸다 (놀고 있는 상단 ${p.traders}개) · 시장 운송부대에서 보내자`);}else{if(!(p.traders>0))return;p.traders--;p.money+=Math.round(TRADER_HIRE*0.5);toast('놀고 있는 상단 하나를 해산했다 (반값 돌려받음)');}refresh();corpsWin();}));
  w.querySelectorAll('[data-cr]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;let made=false;try{const L=crewLines(c.id);if(L.length>=CREW_LINES)return toast('생산라인이 가득 찼다');const t=await pickInv(`${c.name}에 새 생산라인 · 무엇을 대량생산할까?`,new Set(L.map(x=>x.tid)));if(!t)return;if(p.money<10*CREW_HIRE)return toast('돈이 모자란다');p.money-=10*CREW_HIRE;const x={n:10,tid:t.id,paid:0};L.push(x);crewPay(x);made=true;sfx('anvil');toast(`${c.name}에 「${t.prod.n}」 생산라인을 꾸렸다 (월 ${fmt(crewOut(x))}개)`);}finally{UI.busy=false;}refresh();corpsWin();}));
  w.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.go;
    if(g==='market'){if(!c.bld.includes('market'))return toast(`${c.name}에는 시장이 없다. 시장이 있는 고을에서 운송부대를 본다`);closeWin();caravanWin(c);}
    else if(g==='crew'){const s=crewSummary();const cid=(p.crews&&p.crews[c.id]&&p.crews[c.id].length)?c.id:Object.keys(p.crews||{}).find(k=>Array.isArray(p.crews[k])&&p.crews[k].length)||c.id;closeWin();crewWin(G.cities[cid]);}
    else if(g==='theater'){if(!c.bld.includes('theater'))return toast(`${c.name}에는 공연장이 없다`);closeWin();openBuilding('theater');}
    else if(g==='train'){closeWin();trainWin();}}));};}
{const _cm3=corpsMonthly;corpsMonthly=function(){migrateCorps();return _cm3.apply(this,arguments);};}
{const _cvm=convoyMonthly;convoyMonthly=function(){migrateCorps();return _cvm.apply(this,arguments);};}

/* ---------- 훈련: 병종마다 따로 훈련시킨다 (훈련소가 있는 고을이면 효과가 크다) ---------- */
const TRAIN_KEYS=()=>['raw',...UNITS.map(u=>u.k)];
function trOf(k){const a=army();if(!a.tr)a.tr={};if(a.tr[k]==null)a.tr[k]=k==='raw'?Math.min(a.train||30,20):(a.train||30);return a.tr[k];}
// 병종별 인원이 늘면 새로 온 사람은 맨손 장정의 훈련도(맨손은 10)로 섞인다 · 전체 훈련도는 병종별 가중 평균
{const _as=armyStat;armyStat=function(){const a=army();if(!a.tr){a.tr={};const t0=a.train==null?30:a.train;for(const k of TRAIN_KEYS())a.tr[k]=k==='raw'?Math.min(t0,20):t0;a._nk={};for(const k of TRAIN_KEYS())a._nk[k]=a[k]||0;}
  if(!a._nk)a._nk={};const rawTr=trOf('raw');let sum=0,tot=0;
  for(const k of TRAIN_KEYS()){const n=a[k]||0,n0=a._nk[k]||0;if(n>n0){const src=k==='raw'?10:rawTr;a.tr[k]=Math.round((trOf(k)*n0+src*(n-n0))/n);}a._nk[k]=n;sum+=trOf(k)*n;tot+=n;}
  a.train=tot?Math.round(sum/tot):a.train||30;a._n=armyTotal();return _as();};}
function trainCost(k){const n=army()[k]||0;return Math.round(n*0.8)+30;}
async function trainUnit(keys){const p=G.p;const a=army();const c=G.cities[p.city];const camp=c.bld.includes('camp');armyStat();const ks=keys.filter(k=>(a[k]||0)>0);if(!ks.length)return say('훈련시킬 병사가 없다.');
  const cost=ks.reduce((s,k)=>s+trainCost(k),0);if(p.money<cost)return say(`훈련 비용 ${fmt(cost)}냥이 모자란다.`);if(!(await useDay(15)))return;p.money-=cost;
  const r=mgrOf(c.id,'camp');const out=[];for(const k of ks){const tr=trOf(k);const gain=Math.max(5,Math.round((8+eff('tac')/15)*(camp?1.5:1)*(1+mgrBonus(r,'camp')*0.5)));a.tr[k]=Math.max(0,tr+gain);out.push(`${k==='raw'?'맨손 장정':UNIT[k].n} +${gain}`);}
  a.morale=clamp(a.morale+2,0,100);armyStat();sfx('march');UI.act='병사 훈련';grow('tac',0.5);UI.act=null;
  await say(`${c.name}${camp?' 훈련소':' 들판'}에서 닷새 동안 조련했다. 훈련도 ${out.join(' · ')}${camp?' (훈련소라 효과가 크다)':''}. 비용 ${fmt(cost)}냥.`);await spend(5,15);}
function trainWin(){const p=G.p;const a=army();const c=G.cities[p.city];armyStat();const camp=c.bld.includes('camp');const ks=TRAIN_KEYS().filter(k=>(a[k]||0)>0);
  openWin('훈련',`<p class="sub">병종마다 따로 훈련시켜 훈련도를 올린다. 훈련 한 번에 닷새 · 체력 15. ${camp?`<b>${c.name}에는 훈련소가 있어 효과가 1.5배다.</b>`:'훈련소가 있는 고을에서 하면 효과가 1.5배다.'} 소지금 ${fmt(p.money)}냥</p>${armyStatHtml()}
   ${ks.length?`<table class="tbl">${ks.map(k=>`<tr><td><b>${k==='raw'?'맨손 장정':UNIT[k].n}</b></td><td>${fmt(a[k])}명</td><td>${statBar('훈련도',trOf(k))}</td><td class="tb"><button data-tk="${k}"${p.money<trainCost(k)?' disabled':''}>훈련 ${fmt(trainCost(k))}냥</button></td></tr>`).join('')}</table>
   <div class="acts"><button class="act" id="tr-all"${p.money<ks.reduce((s,k)=>s+trainCost(k),0)?' disabled':''}><span>모든 병종 함께 훈련</span><small>${fmt(ks.reduce((s,k)=>s+trainCost(k),0))}냥 · 닷새</small></button></div>`:'<p>병사가 없다. 「부대」에서 군인을 모으자.</p>'}
   <p class="note">새로 모은 장정은 훈련도 10에서 시작하고, 무장시키면 맨손 때의 훈련도를 가지고 간다. 훈련하지 않으면 훈련도가 조금씩 녹슨다. 전체 훈련도는 병종별 인원으로 평균 낸 값이다.</p>`,w=>{
   w.querySelectorAll('[data-tk]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{await trainUnit([b.dataset.tk]);}finally{UI.busy=false;refresh();}}));
   const all=w.querySelector('#tr-all');all&&all.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{await trainUnit(ks);}finally{UI.busy=false;refresh();}});});}
// 훈련소의 「훈련」·매달 녹스는 것도 병종별로
drill=async function(c){return trainUnit(TRAIN_KEYS());};
{const _amm=armyMoraleMonthly;armyMoraleMonthly=function(){_amm();const a=army();if(a.tr)for(const k of Object.keys(a.tr))if(a.tr[k]>30)a.tr[k]=Math.max(30,a.tr[k]-1);armyStat();};}
{const _cmm=campMgrMonthly;campMgrMonthly=function(){const a=army();const before=a.train;_cmm();const d=(a.train||0)-(before||0);if(d>0&&a.tr)for(const k of Object.keys(a.tr))a.tr[k]=Math.max(0,a.tr[k]+d);};}
(function(){const ab=document.getElementById('btn-army');if(!ab||document.getElementById('btn-train'))return;const b=document.createElement('button');b.id='btn-train';b.textContent='훈련';ab.insertAdjacentElement('afterend',b);b.addEventListener('click',()=>{if(UI.busy)return;sfx('click');closeWinSafe();UI.cmd='train';trainWin();refresh();});})();
/* ---------- 부대 창: 원래 창이 스스로 다시 그릴 때도 정리된 모습이 유지되게 ---------- */
{const _cw5=corpsWin;corpsWin=function(){_cw5();const w=$('#win');if(!w||w._cwHook)return;w._cwHook=true;
  w.addEventListener('click',e=>{if(w.dataset.title!=='부대')return;if(e.target.closest('[data-h],[data-m],[data-x],[data-c]'))setTimeout(()=>{if(!UI.busy&&$('#win')&&$('#win').querySelector('[data-tr]')===null)corpsWin();},40);},true);};}

/* ---------- 운송 추천: 도시별로 가장 남는 짐 (정보부대가 있으면 더 자세히) ---------- */
function simBuy(a,g,q){ensureStock(a);if(!a.press)a.press={};const sp=a.press[g],ss=a.stock[g];let left=Math.min(q,a.stock[g]),cost=0,n=0;while(left>0){const k=Math.min(left,100);cost+=price(a,g)*k;a.stock[g]-=k;addPress(a,g,-Math.round(k*0.6));left-=k;n+=k;}
  if(sp==null)delete a.press[g];else a.press[g]=sp;a.stock[g]=ss;return{n,cost};}
function simSell(b,g,q){ensureStock(b);if(!b.press)b.press={};const sp=b.press[g];let left=q,sum=0;const m=Math.min(0.95,sellMult())*techBizMult();while(left>0){const k=Math.min(left,100);sum+=Math.round(price(b,g)*m)*k;addPress(b,g,Math.round(k*0.6));left-=k;}if(sp==null)delete b.press[g];else b.press[g]=sp;return sum;}
function bestLoad(a,b,cap){let best=null;ensureStock(a);for(const g of Object.keys(GOODS)){if(!(a.stock[g]>0))continue;let q=Math.min(cap,a.stock[g]);
  // 많이 살수록 값이 오르니, 남는 양까지만 산다 (반·4분의 1도 견줘 본다)
  for(const f of[1,0.5,0.25]){const qq=Math.max(10,Math.floor(q*f));const bu=simBuy(a,g,qq);if(!bu.n)continue;const sale=simSell(b,g,bu.n);const prof=sale-bu.cost;if(!best||prof>best.prof)best={g,q:bu.n,cost:bu.cost,sale,prof};}}
  return best&&best.prof>0?best:null;}
function tradeRecs(c,cap){const intel=intelLv()>0;const near=nearCities(c,intel?30:12).filter(([x])=>canTradeTo(x));const vtmp={wagons:Math.max(1,Math.round(cap/CART_CAP)),guards:10,days:0,veh:{}};
  const out=[];for(const[x,d,r]of near){const bl=bestLoad(c,x,cap);if(!bl)continue;vtmp.days=d;vtmp.sea=false;const trip=tripCost(vtmp);let ret=null;if(intel){const back=bestLoad(x,c,cap);if(back)ret=back;}
    out.push({x,d,bl,trip,ret,tot:bl.prof-trip+(ret?ret.prof:0)});}
  out.sort((a,b)=>b.tot-a.tot);return{intel,list:out.slice(0,intel?12:5)};}
function recHtml(c,cap,R){R=R||tradeRecs(c,cap);if(!R.list.length)return'<p class="note">지금은 남는 장사 길이 보이지 않는다.</p>';const rough=n=>`약 ${n>=0?'+':''}${fmt(Math.round(n/100)*100)}냥`;
  return`<h4>추천 행선지 ${R.intel?`<small>(정보부대 보고 · 왕복 셈 · ${R.list.length}곳)</small>`:'<small>(소문 · 가까운 곳 · 정보부대를 두면 더 자세히 안다)</small>'}</h4>
  <table class="tbl"><tr><th>행선지</th><th>실을 짐</th><th>예상</th><th></th></tr>${R.list.map((o,i)=>`<tr><td><b>${o.x.name}</b><small> ${o.d}일</small></td><td>${o.bl.g} ${R.intel?`${fmt(o.bl.q)}개 <small>(산 값 ${fmt(o.bl.cost)} → 판 값 ${fmt(o.bl.sale)})</small>`:''}${R.intel&&o.ret?`<br><small>돌아올 때 ${o.ret.g} ${fmt(o.ret.q)}개 +${fmt(o.ret.prof)}</small>`:''}</td><td>${R.intel?`<b style="color:${o.tot>=0?'#2e6b2e':'#a33'}">${o.tot>=0?'+':''}${fmt(o.tot)}냥</b><small><br>길삯 -${fmt(o.trip)}</small>`:rough(o.bl.prof-o.trip)}</td><td class="tb"><button data-rec="${i}"${(G.p.traders||0)>0?'':' disabled'}>상단 보내고 이 짐 싣기</button></td></tr>`).join('')}</table>`;}
{const _cw6=caravanWin;caravanWin=function(c){_cw6(c);const w=$('#win');if(!w)return;const h=[...w.querySelectorAll('h4')].find(x=>x.textContent.startsWith('새 운송 시작'));if(!h)return;const R=tradeRecs(c,CART_CAP);const box=document.createElement('div');box.innerHTML=recHtml(c,CART_CAP,R);h.insertAdjacentElement('afterend',box);
  box.querySelectorAll('[data-rec]').forEach(b=>b.addEventListener('click',()=>{const o=R.list[+b.dataset.rec];if(!o)return;const p=G.p;const n0=p.caravans.length;makeCaravan(c,o.x,()=>{});const v=p.caravans[n0];if(!v)return;const n=caravanBuyGood(v,o.bl.g,o.bl.q);toast(n?`${o.x.name}행 상단에 ${o.bl.g} ${fmt(n)}개를 실었다. 「출발」을 누르자`:`${o.x.name}행 상단을 꾸렸다. 짐 살 돈이 모자란다`);caravanWin(c);}));};}
// 짐 싣기 창: 이 행선지에 가장 남는 짐을 맨 위에 추천
{const _cb=caravanBuyWin;caravanBuyWin=function(c,v){_cb(c,v);const w=$('#win');if(!w||v.hold&&v.hold.n)return;const a=G.cities[v.from],b=G.cities[v.to];const cap=cvCap(v);const intel=intelLv()>0;
  const opts=[];ensureStock(a);for(const g of Object.keys(GOODS)){if(!(a.stock[g]>0))continue;const q=Math.min(cap,a.stock[g]);const bu=simBuy(a,g,q);const sale=simSell(b,g,bu.n);opts.push({g,q:bu.n,cost:bu.cost,sale,prof:sale-bu.cost});}
  const own=typeof caravanOwnPick==='function'?caravanOwnPick(v):null;opts.sort((x,y)=>y.prof-x.prof);const top=opts.filter(o=>o.prof>0).slice(0,intel?5:1);const trip=tripCost(v);
  const html=`<div class="rt-target" style="display:block">${own?`<b>내 물건:</b> ${own.g} ${fmt(own.q)}개 (거저 · 팔면 약 ${fmt(own.val)}냥) <button class="mini-btn" data-own="1">이것 싣기</button><br>`:''}${top.length?top.map((o,i)=>`<b>${i?'':'추천: '}${o.g}</b> ${fmt(o.q)}개 · ${intel?`산 값 ${fmt(o.cost)} → ${b.name}에서 ${fmt(o.sale)} · 길삯 ${fmt(trip)} → 순익 <b style="color:${o.prof-trip>=0?'#2e6b2e':'#a33'}">${fmt(o.prof-trip)}냥</b>`:`약 ${fmt(Math.round((o.prof-trip)/100)*100)}냥 남을 듯`} <button class="mini-btn" data-rbuy="${o.g}" data-q="${o.q}"${G.p.money<o.cost?' disabled':''}>추천대로 싣기</button>`).join('<br>'):'지금 이 길로 남는 물건이 없다'}${intel?'':'<br><small>정보부대를 두면 여러 물건의 산 값·판 값·순익까지 자세히 알려 준다</small>'}</div>`;
  const sub=w.querySelector('.sub');if(sub)sub.insertAdjacentHTML('afterend',html);
  w.querySelectorAll('[data-rbuy]').forEach(x=>x.addEventListener('click',()=>{const n=caravanBuyGood(v,x.dataset.rbuy,+x.dataset.q);if(!n)return toast('돈이나 장터 재고가 모자란다');sfx('coins');caravanBuyWin(c,v);refresh();}));
  const ob=w.querySelector('[data-own]');ob&&ob.addEventListener('click',()=>{if(caravanLoadOwn(v)){sfx('coins');caravanBuyWin(c,v);refresh();}});};}
/* ---------- 공연단 + 공연장: 같은 고을에 있으면 공연이 커진다 ---------- */
function troupeU(c){return Math.min(10,corpsIn('show',c.id)/CORPS_UNIT);}
function troupeFx(c){const u=troupeU(c);return{u,mind:+(0.5*u).toFixed(1),fame:Math.round(0.5*u),inc:0.25*u};}
{const _dt=DAILY.theater;DAILY.theater=c=>_dt(c)*(1+troupeFx(c).inc);}
function troupeMonthly(){const p=G.p;const parts=[];let fame=0;for(const c of Object.values(G.cities)){if(!c.bld||!c.bld.includes('theater'))continue;const f=troupeFx(c);if(!f.u)continue;c.mind=clamp(c.mind+f.mind,0,100);fame+=f.fame;parts.push(`${c.name} 공연단 ${fmt(corpsIn('show',c.id))}명`);}
  if(parts.length){p.fame+=fame;G.news.push(`공연장 큰 공연: ${parts.join(' · ')} → 민심 더 오름${fame?` · 명성 +${fame}`:''}`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)troupeMonthly();};}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id!=='theater')return A;const f=troupeFx(c);const men=corpsIn('show',c.id);const i=A.findIndex(a=>String(a.l).startsWith('정기 공연 보기'));
  const day=Math.round(DAILY.theater(c)*(typeof mgrMult==='function'?mgrMult(c.id,'theater'):1)*(typeof techBizMult==='function'?techBizMult():1));
  const mind=+(thMind()+f.mind).toFixed(1),fame=1+thBonus('fame')+f.fame;
  const item={l:`정기 공연 보기 (자동 · 매달 민심 +${mind}, 명성 +${fame} · 하루 약 ${fmt(day)}냥${men?` · 공연단 ${fmt(men)}명`:''})`,fn:async()=>{sfx('crowd');await say(`${c.name} 공연장 정기 공연 — 매달 민심 +${mind}, 명성 +${fame}, 하루 수입 약 ${fmt(day)}냥.${men?` 이 고을의 공연단 ${fmt(men)}명이 함께 무대에 서서 민심 +${f.mind}, 명성 +${f.fame}, 수입 +${Math.round(f.inc*100)}%가 더해졌다.`:' 「부대」에서 이 고을에 공연단을 꾸리면 공연이 커진다 (100명마다 민심 +0.5 · 명성 +0.5 · 수입 +25%, 1000명까지).'}`);}};
  if(i>=0)A[i]=item;else A.push(item);return A;};}
{const _cw7=corpsWin;corpsWin=function(){_cw7();const w=$('#win');const b=w&&w.querySelector('[data-h="show"]');const tr=b&&b.closest('tr');if(tr){const c=G.cities[G.p.city];const f=troupeFx(c);tr.children[0].insertAdjacentHTML('beforeend',`<small>공연장이 있는 고을에 머물면 100명마다 그 공연장 민심 +0.5 · 명성 +0.5 · 수입 +25% (1000명까지)${c.bld.includes('theater')?` · 지금 ${c.name}: 민심 +${f.mind} · 명성 +${f.fame} · 수입 +${Math.round(f.inc*100)}%`:''}</small>`);}};}
/* ---------- 부대 창 표기 통일: 모두 「개」 (1개 = 100명 · 상단 1개 = 수레 1대·호위 10명 · 제조부대 1개 = 생산라인 1줄) ---------- */
{const _cw8=corpsWin;corpsWin=function(){_cw8();const w=$('#win');const tb=w&&w.querySelector('table.corps');if(!tb)return;
  if(!tb.querySelector('tr.hd')){const hd=document.createElement('tr');hd.className='hd';hd.innerHTML='<th>종류</th><th>개수</th><th>모집 · 품삯</th><th></th>';tb.querySelector('tbody')?tb.querySelector('tbody').prepend(hd):tb.prepend(hd);}
  for(const tr of tb.querySelectorAll('tr:not(.hd)')){const b=tr.querySelector('[data-h],[data-tr],[data-cr]');if(!b)continue;const k=b.dataset.h||(b.dataset.tr?'trade':b.dataset.cr?'craft':'');const c2=tr.children[1];
    if(k&&k!=='trade'&&k!=='craft'){const men=corpsMen(k);const small=c2.querySelector('small');c2.innerHTML=`${fmt(Math.floor(men/CORPS_UNIT))}개<small>${fmt(men)}명${small?' · '+small.textContent:''}</small>`;}
    else if(k==='craft'){const s=crewSummary();c2.innerHTML=`${s.lines}개<small>생산라인 · 일꾼 ${fmt(s.men)}명${s.cs.length?` · ${s.cs.join(', ')}`:''}</small>`;}
    for(const x of tr.querySelectorAll('button')){const t=x.textContent.trim();if(t==='+100')x.textContent='+1개';else if(t==='+1000')x.textContent='+10개';else if(t==='-100')x.textContent='-1개';else if(t==='+1 상단')x.textContent='+1개';else if(t.startsWith('-1 (놀고'))x.textContent='-1개 (놀고 있는 것)';else if(t.startsWith('+ 생산라인'))x.textContent=`+1개 (${G.cities[G.p.city].name} 공방)`;}
    const c3=tr.children[2];if(c3)c3.innerHTML=c3.innerHTML.replace('100명 모집','1개(100명) 모집').replace('상단 하나','1개').replace('새 라인 일꾼 10명','1개 (일꾼 10명)');}
  const sub=w.querySelector('.sub');if(sub&&!sub.dataset.u){sub.dataset.u=1;sub.insertAdjacentHTML('beforeend',' · 부대는 모두 「개」로 센다: 1개 = 100명 (상단 1개 = 수레 1대·호위 10명, 제조부대 1개 = 생산라인 1줄)');}};}
/* ---------- 청소·세금징수·건축부대는 관아 의뢰로 일한다 ---------- */
async function solveByCorps(c,is,o){const p=G.p;const d=ISSUES[is.type];const K=CORPS_K[o.corps];const u=Math.floor(corpsIn(o.corps,c.id)/CORPS_UNIT);if(!u){await say(`이 고을에 ${jo(K.n,'이')} 없다.`);return;}closeWin();
  const ch=Math.min(0.97,0.55+0.15*u-0.12*(is.sev-1));const ok=Math.random()<ch;sfx({build:'anvil',clean:'chop',police:'clash',intel:'pages'}[o.corps]||'coins');
  if(!ok){await say(`${jo(K.n,'을')} 보냈지만 일이 커서 다 끝내지 못했다. (성공 가능성 ${Math.round(ch*100)}% · 부대를 늘리면 쉬워진다)`);await spend(1,0);return;}
  c.issues.splice(c.issues.indexOf(is),1);for(const[kk,v]of Object.entries(d.fx||{})){if(kk==='pop')continue;c[kk]=clamp((c[kk]||0)+v*is.sev*0.6,0,100);}
  let pay;if(o.corps==='tax'){const base=Math.round(c.pop/POPK/40*is.sev*(1+0.3*(u-1)));pay=c.owner==='player'?base:Math.round(base*0.3);}else pay=Math.round((c.owner==='player'?40:90)*is.sev*c.size*(1+0.2*(u-1)));
  p.money+=pay;const fm=2+is.sev*2;p.fame+=fm;p.solved++;
  await say(`${K.n} ${u}개가 ${c.name}의 「${d.n}」${pp(d.n,'을')} 해냈다! ${o.corps==='tax'?(c.owner==='player'?'거둔 세금':'거둔 세금 중 내 몫'):'품삯'} ${fmt(pay)}냥 · 명성 +${fm}.`,npcOf(c.name+' 관아'));await spend(1,0);}
// 부대가 머무는 고을에는 그 부대가 할 의뢰가 자주 들어온다 · 다른 고을에도 가끔
function seasonClean(){const s=seasonIdx(G.m);return s===2?'leaves':s===3?'snow':'sewer';}
function corpsQuestMonthly(){const QK={clean:[seasonClean(),seasonClean(),'cleanup','sanit'],tax:['taxdue','taxevade'],build:['wallfix','road'],police:['patrol','thug','gang'],intel:['spy','corrupt']};const seen=new Set();
  for(const e of corpsList()){if(!QK[e.k])continue;const c=G.cities[e.city];if(!c||seen.has(e.k+c.id))continue;seen.add(e.k+c.id);if(Math.random()<0.7){const t=pick(QK[e.k]);if(!c.issues.some(i=>i.type===t))spawnIssue(c,t);}}
  for(const c of Object.values(G.cities))if(c.nation==='joseon'||c.owner==='player'){if(Math.random()<0.06)spawnIssue(c,pick(['cleanup','taxdue','wallfix','patrol','spy']));if(Math.random()<(seasonIdx(G.m)===3?0.12:0.06))spawnIssue(c,seasonClean());}
  // 철 지난 청소 의뢰는 사라진다 (봄에 눈 치우기는 없다)
  for(const c of Object.values(G.cities))if(c.issues)c.issues=c.issues.filter(i=>!ISSUES[i.type].season||ISSUES[i.type].season.includes(seasonIdx(G.m)));}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)corpsQuestMonthly();};}
/* ---------- 다른 고을 의뢰에도 부대를 보낸다 (가는 길 이동비 · 끝나면 최종 수익 보고) ---------- */
corpsIn=function(k,cid){return corpsList().filter(c=>c.k===k&&!c.busy&&(!cid||c.city===cid)).reduce((a,c)=>a+c.men,0);};
function questPay(c,is,k,u){if(k==='tax'){const base=Math.round(c.pop/POPK/40*is.sev*(1+0.3*(u-1)));return c.owner==='player'?base:Math.round(base*0.3);}return Math.round((c.owner==='player'?40:90)*is.sev*c.size*(1+0.2*(u-1)));}
function questChance(is,u){return Math.min(0.97,0.55+0.15*u-0.12*(is.sev-1));}
function missions(){const p=G.p;if(!p.missions)p.missions=[];return p.missions;}
// 그 종류 부대 중 가장 가까운 무리를 고른다
function nearestCorps(k,to){let best=null;for(const e of corpsList()){if(e.k!==k||e.busy)continue;const d=e.city===to?0:((findPath(e.city,to)||{}).days);if(d==null||!isFinite(d))continue;if(!best||d<best.d)best={e,d};}return best;}
function moveCost(u,d){return Math.round(u*d*8);}
async function dispatchCorps(c,is,o){const p=G.p;const nb=nearestCorps(o.corps,c.id);const K=CORPS_K[o.corps];if(!nb){await say(`보낼 ${jo(K.n,'이')} 없다. 「부대」에서 먼저 꾸리자.`);return;}
  const u=Math.max(1,Math.floor(nb.e.men/CORPS_UNIT));const days=Math.max(1,nb.d);const cost=moveCost(u,days);if(p.money<cost){await say(`이동비 ${fmt(cost)}냥이 모자란다.`);return;}
  p.money-=cost;const id=G.seq++;nb.e.busy=id;is.reserved=id;missions().push({id,k:o.corps,from:nb.e.city,to:c.id,iid:is.id,left:days,days,u,cost});sfx('march');
  toast(`${G.cities[nb.e.city].name}의 ${K.n} ${u}개가 ${jo(c.name,'으로')} 떠났다 · ${days}일 뒤 도착 · 이동비 ${fmt(cost)}냥`);refresh();}
function missionDaily(){const p=G.p;if(!p||!p.missions||!p.missions.length)return;for(const m of p.missions.slice()){m.left--;if(m.left>0)continue;p.missions.splice(p.missions.indexOf(m),1);
  const e=corpsList().find(x=>x.busy===m.id);const c=G.cities[m.to];const K=CORPS_K[m.k];if(e){e.busy=null;e.city=m.to;}
  const is=c&&c.issues.find(i=>i.id===m.iid);if(!is){G.news.push(`!${c?c.name:''}에 간 ${K.n}: 도착해 보니 의뢰가 이미 풀렸다 · 최종 수익 -${fmt(m.cost)}냥 (이동비)`);toast(`${K.n} 도착 · 의뢰가 이미 풀려 있었다`);continue;}
  is.reserved=null;const u=e?Math.floor(e.men/CORPS_UNIT):m.u;const ok=Math.random()<questChance(is,u);const d=ISSUES[is.type];
  if(!ok){G.news.push(`!${c.name} ${K.n}: 「${d.n}」${pp(d.n,'을')} 끝내지 못했다 · 부대는 ${c.name}에 머문다 · 최종 수익 -${fmt(m.cost)}냥 (이동비)`);toast(`${c.name} ${K.n}: 의뢰 실패 · 다시 보낼 수 있다`);continue;}
  c.issues.splice(c.issues.indexOf(is),1);for(const[kk,v]of Object.entries(d.fx||{})){if(kk==='pop')continue;c[kk]=clamp((c[kk]||0)+v*is.sev*0.6,0,100);}
  const pay=questPay(c,is,m.k,u);p.money+=pay;const fm=2+is.sev*2;p.fame+=fm;p.solved++;const net=pay-m.cost;
  G.news.push(`!${c.name} ${K.n} ${u}개: 「${d.n}」 해결 · 품삯 ${fmt(pay)}냥 - 이동비 ${fmt(m.cost)}냥 = 최종 수익 ${net>=0?'+':''}${fmt(net)}냥 · 명성 +${fm}`);toast(`${c.name} 의뢰 완료 · 최종 수익 ${net>=0?'+':''}${fmt(net)}냥`);}}
{const _dt2=dailyTick;dailyTick=function(){_dt2();if(G&&G.p)missionDaily();};}
// 이 고을 의뢰도 끝나면 최종 수익을 함께 알려 준다 (이동비 없음)
solveByCorps=async function(c,is,o){const p=G.p;const d=ISSUES[is.type];const K=CORPS_K[o.corps];const u=Math.floor(corpsIn(o.corps,c.id)/CORPS_UNIT);if(!u)return dispatchCorps(c,is,o);closeWin();
  const ch=questChance(is,u);const ok=Math.random()<ch;sfx({build:'anvil',clean:'chop',police:'clash',intel:'pages'}[o.corps]||'coins');
  if(!ok){await say(`${jo(K.n,'을')} 보냈지만 일이 커서 다 끝내지 못했다. (성공 가능성 ${Math.round(ch*100)}% · 부대를 늘리면 쉬워진다)`);await spend(1,0);return;}
  c.issues.splice(c.issues.indexOf(is),1);for(const[kk,v]of Object.entries(d.fx||{})){if(kk==='pop')continue;c[kk]=clamp((c[kk]||0)+v*is.sev*0.6,0,100);}
  const pay=questPay(c,is,o.corps,u);p.money+=pay;const fm=2+is.sev*2;p.fame+=fm;p.solved++;G.news.push(`${c.name} ${K.n}: 「${d.n}」 해결 · 최종 수익 +${fmt(pay)}냥`);
  await say(`${K.n} ${u}개가 ${c.name}의 「${d.n}」${pp(d.n,'을')} 해냈다! ${o.corps==='tax'?(c.owner==='player'?'거둔 세금':'거둔 세금 중 내 몫'):'품삯'} ${fmt(pay)}냥 · 이동비 없음 → <b>최종 수익 +${fmt(pay)}냥</b> · 명성 +${fm}.`,npcOf(c.name+' 관아'));await spend(1,0);};
// 이 고을에 부대가 없어도 다른 고을에 있으면 보낼 수 있게
{const _ok=optOk;optOk=function(o,c){if(o&&o.corps){c=c||G.cities[G.p.city];const here=Math.floor(corpsIn(o.corps,c.id)/CORPS_UNIT);if(here)return _ok(o,c);const nb=nearestCorps(o.corps,c.id);const K=CORPS_K[o.corps];
  if(!nb)return{ok:0,note:`${jo(K.n,'이')} 없다 (「부대」에서 꾸린다)`};const u=Math.max(1,Math.floor(nb.e.men/CORPS_UNIT));return{ok:1,note:`${G.cities[nb.e.city].name}에서 ${u}개 출발 · ${nb.d}일 · 이동비 ${fmt(moveCost(u,nb.d))}냥`};}return _ok(o,c);};}
// 관아 민원 창: 다른 고을 의뢰도 보여 주고, 부대를 바로 보낸다
{const _iw3=issuesWin;issuesWin=function(c){_iw3(c);const w=$('#win');if(!w)return;const body=w.querySelector('.win-body')||w;
  const list=[];for(const x of Object.values(G.cities)){if(x.id===c.id||!x.issues)continue;for(const is of x.issues){const d=ISSUES[is.type];const co=d.o.filter(o=>o.corps);if(!co.length)continue;const pth=findPath(c.id,x.id);if(!pth||pth.days>40)continue;list.push({x,is,d,co,days:pth.days});}}
  list.sort((a,b)=>a.days-b.days);const ms=missions();
  const html=`<h4 style="margin-top:12px">다른 고을 의뢰 · 부대를 보낼 수 있는 것 (${list.length}건)</h4>${ms.length?`<p class="note">가는 중: ${ms.map(m=>`${CORPS_K[m.k].n} ${m.u}개 → ${G.cities[m.to].name} (${m.left}일 남음)`).join(' · ')}</p>`:''}
   ${list.length?`<div class="tscroll" style="max-height:300px"><table class="tbl"><tr><th>고을</th><th>의뢰</th><th>보낼 부대</th></tr>${list.slice(0,25).map(({x,is,d,co})=>`<tr><td><b>${x.name}</b><small> ${x.owner==='player'?'내 영지':nationName(x.owner)}</small></td><td>${d.n} <span class="sev">${'●'.repeat(is.sev)}</span></td><td class="tb">${is.reserved?'<small>부대가 가는 중</small>':co.map(o=>{const nb=nearestCorps(o.corps,x.id);const K=CORPS_K[o.corps];if(!nb)return`<small>${jo(K.n,'이')} 없다</small>`;const u=Math.max(1,Math.floor(nb.e.men/CORPS_UNIT));const cost=moveCost(u,Math.max(1,nb.d));const pay=questPay(x,is,o.corps,u);
     return`<button data-dq="${x.id}:${is.id}:${o.corps}"${G.p.money<cost?' disabled':''}>${K.n} ${u}개 보내기</button><small> ${G.cities[nb.e.city].name}에서 ${Math.max(1,nb.d)}일 · 이동비 ${fmt(cost)} · 예상 품삯 ${fmt(pay)} → <b>예상 수익 ${pay-cost>=0?'+':''}${fmt(pay-cost)}냥</b> · 성공 ${Math.round(questChance(is,u)*100)}%</small>`;}).join('<br>')}</td></tr>`).join('')}</table></div>`:'<p class="note">가까운 고을에 부대가 맡을 의뢰가 없다.</p>'}`;
  body.insertAdjacentHTML('beforeend',html);
  body.querySelectorAll('[data-dq]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;const[xid,iid,k]=b.dataset.dq.split(':');const x=G.cities[xid];const is=x.issues.find(i=>i.id===+iid);if(!is)return;UI.busy=true;try{await dispatchCorps(x,is,{corps:k});}finally{UI.busy=false;}issuesWin(c);}));};}
/* ---------- 매력 장비를 입으면 공연이 더 흥한다: 공연장 수입·명성 ---------- */
function eqCha(){const p=G.p;let v=0;for(const id of Object.values(p.equip||{})){const e=EQ[id];if(e&&e.cha>0)v+=e.cha;}return v;}
function eqShowBonus(){return Math.min(0.8,eqCha()/150);}
{const _dt3=DAILY.theater;DAILY.theater=c=>_dt3(c)*(1+eqShowBonus());}
{const _tm=troupeMonthly;troupeMonthly=function(){_tm();const p=G.p;const n=Object.values(G.cities).filter(c=>c.bld&&c.bld.includes('theater')).length;const f=Math.floor(eqCha()/30);if(n&&f){const g=Math.min(3,f);p.fame+=g;G.news.push(`공연장: 내 고운 차림(매력 장비 +${eqCha()})에 소문이 나 명성 +${g}`);}};}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id!=='theater')return A;const b=eqShowBonus();if(!b)return A;const i=A.findIndex(a=>String(a.l).startsWith('정기 공연 보기'));if(i<0)return A;const o=A[i];const ch=eqCha();
  A[i]={...o,l:o.l.replace(/\)$/,` · 내 차림 +${Math.round(b*100)}%)`),fn:async()=>{await o.fn();await say(`내가 입은 매력 장비(매력 +${ch})가 무대를 빛내 공연장 수입 +${Math.round(b*100)}%${ch>=30?`, 매달 명성 +${Math.min(3,Math.floor(ch/30))}`:''}. 비단 철릭·학창의·갓·팔찌 같은 고운 차림일수록 좋다.`);}};return A;};}
{const _mew=myEqWin;myEqWin=function(){_mew();const t=document.querySelector('#win .rt-target');if(t)t.insertAdjacentHTML('beforeend',` · 매력 장비 +${eqCha()} → 공연장 수입 +${Math.round(eqShowBonus()*100)}%${eqCha()>=30?` · 명성 +${Math.min(3,Math.floor(eqCha()/30))}/월`:''}`);};}
/* ---------- 빵집 (제빵) · 커피전문점 (커피 볶기) ---------- */
Object.assign(BUILD,{bakery:{n:'빵집',d:'갓 구운 빵 냄새가 골목에 퍼진다'},cafe:{n:'커피전문점',d:'볶은 커피 향이 나는 미래의 찻집'}});['bakery','cafe'].forEach(n=>loadImg(n,'img/'+n+'.webp'));
Object.assign(BUILD_COST,{bakery:1000,cafe:1600});Object.assign(BUILD_FX,{bakery:{agri:2,mind:4},cafe:{mind:6,biz:3}});Object.assign(BUILD_REQ,{bakery:'food_4_0',cafe:'food_4_1'});
Object.assign(BLD_AMB,{bakery:'amb_snack',cafe:'amb_conv'});Object.assign(BSPAN,{bakery:2.2,cafe:2.3});
DAILY.bakery=c=>10+c.size*5+c.biz/10;DAILY.cafe=c=>16+c.size*7+c.mind/8;
BIZ_ANY.push('bakery','cafe');Object.assign(MGR_KINDS,{bakery:{n:'빵집',stat:'biz'},cafe:{n:'커피전문점',stat:'cha'}});
if(BLD_BLOCK){BLD_BLOCK.bakery=['famine'];}
{const _mch=mgrCanHere;mgrCanHere=function(c,k){if(k==='bakery'||k==='cafe')return c.bld.includes(k);return _mch(c,k);};}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);const p=G.p;
  if(id==='bakery'){A.unshift({l:'빵 사 먹기',note:'15냥 · 체력 +20',fn:async()=>{if(p.money<15)return say('돈이 없다.');p.money-=15;p.sta=Math.min(p.st.hp,p.sta+20);sfx('gulp');await say('갓 구운 단팥빵을 먹었다. 사람들이 처음 보는 빵을 신기해한다.');}},{l:`오늘 장사 보기`,note:`하루 약 ${fmt(Math.round(dailyIncome({...c,bld:['bakery']})))}냥`,fn:()=>say(`${c.name} 빵집은 하루 약 ${fmt(Math.round(dailyIncome({...c,bld:['bakery']})))}냥을 번다. 굶주림이 줄고 민심이 오른다.`)});}
  if(id==='cafe'){A.unshift({l:'커피 한 잔',note:'25냥 · 체력 +15 · 지력 연구 기분',fn:async()=>{if(p.money<25)return say('돈이 없다.');p.money-=25;p.sta=Math.min(p.st.hp,p.sta+15);sfx('gulp');UI.act='커피';grow('int',0.2);UI.act=null;await say('쌉싸름한 커피를 마셨다. 정신이 번쩍 든다. 선비들이 모여 이야기꽃을 피운다.');}},{l:`오늘 장사 보기`,note:`하루 약 ${fmt(Math.round(dailyIncome({...c,bld:['cafe']})))}냥`,fn:()=>say(`${c.name} 커피전문점은 하루 약 ${fmt(Math.round(dailyIncome({...c,bld:['cafe']})))}냥을 번다. 민심과 상업이 오른다.`)});}
  return A;};}
{const _bf=bizFameMonthly;bizFameMonthly=function(){_bf();const p=G.p;const cs=Object.values(G.cities);const bk=cs.filter(c=>c.bld&&c.bld.includes('bakery')).length,cf=cs.filter(c=>c.bld&&c.bld.includes('cafe')).length;const f=Math.min(3,bk)+Math.min(3,cf);if(f){p.fame+=f;G.news.push(`가게 소문: ${bk?`빵집 ${bk}곳 `:''}${cf?`커피전문점 ${cf}곳 `:''}· 명성 +${f}`);}};}
if(TECH.food_4_0)TECH.food_4_0.d+=' · 빵집을 지을 수 있다';if(TECH.food_4_1)TECH.food_4_1.d+=' · 커피전문점을 지을 수 있다';if(TECH.chem_1_1)TECH.chem_1_1.d+=' · 다음에 「색깔옷 짓기」로 이어진다';if(TECH.chem_5_1)TECH.chem_5_1.d+=' · 다음에 「나일론 섬유」로 이어진다';
/* ---------- 공장: 연구하면 마을에 세우고, 한 품목을 매달 1000개 단위로 대량생산한다 ---------- */
const FACTORY_ONLY=new Set(['오토바이','자동차','트럭','전기 자전거','전기차','전기 트럭']);
const FACTORIES={
 clothworks:{n:'옷공장',req:'nylon',cost:6000,wage:300,items:['나일론 옷','색동옷','표백 면포','쪽빛 염료'],d:'재봉틀이 줄지어 돌아가는 옷공장'},
 metalworks:{n:'금속 공장',req:'chem_3_0',cost:8000,wage:400,items:['정련 구리','강철','놋그릇','나사','톱니바퀴','표준 부품'],d:'용광로와 압연기가 쉬지 않는 금속 공장'},
 powderworks:{n:'화약 공장',req:'gunpowder',cost:9000,wage:400,items:['화약','화약 무기','초석','다이너마이트','성냥'],d:'초석과 유황을 섞어 화약을 만드는 공장 (불조심!)'},
 arsenal:{n:'군수 공장',req:'rifle',cost:15000,wage:600,items:['강선 소총','조총','연노','불랑기포','강선포','기관총','기관포','철조망'],d:'총과 대포를 찍어 내는 군수 공장'},
 motorworks:{n:'오토바이 공장',req:'motorbike',cost:20000,wage:700,items:['오토바이','전기 자전거','자전거'],d:'오토바이를 조립하는 공장'},
 carworks:{n:'자동차 공장',req:'car',cost:30000,wage:900,items:['자동차','전기차'],d:'자동차를 줄지어 조립하는 공장'},
 truckworks:{n:'트럭 공장',req:'truck',cost:35000,wage:1000,items:['트럭','전기 트럭','증기 수레','수레'],d:'트럭을 만드는 큰 공장'}};
const FAC_BASE=1000,FAC_UP=0.6;
for(const[k,F]of Object.entries(FACTORIES)){BUILD[k]={n:F.n,d:F.d,inn:'factory'};BUILD_COST[k]=F.cost;BUILD_REQ[k]=F.req;BUILD_FX[k]={biz:5};BLD_AMB[k]='amb_factory';BSPAN[k]=2.6;BIZ_ANY.push(k);MGR_KINDS[k]={n:F.n,stat:'cra'};loadImg(k,'img/'+k+'.webp');
  const t=TECH[F.req];if(t)t.d+=` · ${jo(String(F.n==null?'':F.n),'을')} 세울 수 있다`;}
// 그림이 아직 없으면 기존 공장 그림을 쓴다
for(const k of Object.keys(FACTORIES)){IMG[k].addEventListener('error',()=>{BUILD[k].spr='factory';BUILD[k].inn='factory';},{once:true});}
{const _mch2=mgrCanHere;mgrCanHere=function(c,k){if(FACTORIES[k])return c.bld.includes(k);return _mch2(c,k);};}
function facOf(cid,k){const p=G.p;if(!p.fac)p.fac={};if(!p.fac[cid])p.fac[cid]={};if(!p.fac[cid][k])p.fac[cid][k]={lv:1,item:null};return p.fac[cid][k];}
function facTech(n){return TECHS.find(t=>t.prod&&t.prod.n===n);}
function facItems(k){return FACTORIES[k].items.filter(n=>{const t=facTech(n);return t&&G.p.techs.includes(t.id);});}
function facCap(cid,k){const f=facOf(cid,k);return Math.round(FAC_BASE*f.lv*mgrMult(cid,k));}
function facUnitCost(n){const t=facTech(n);return t?Math.max(1,Math.round(t.prod.cost*0.8)):0;}// 공장은 재료를 도매로 사서 2할 싸다
function facUpCost(cid,k){return Math.round(FACTORIES[k].cost*FAC_UP*facOf(cid,k).lv);}
function facMonthly(){const p=G.p;if(!p.fac)return;const lines=[];let wage=0;
  for(const[cid,fs]of Object.entries(p.fac)){const c=G.cities[cid];if(!c)continue;for(const[k,f]of Object.entries(fs)){if(!c.bld.includes(k))continue;const F=FACTORIES[k];wage+=F.wage*f.lv;
    if(!f.item){lines.push(`${c.name} ${F.n}: 만들 품목을 정하지 않았다`);continue;}const uc=facUnitCost(f.item);const cap=facCap(cid,k);const n=Math.min(cap,Math.floor(Math.max(0,p.money)/uc));
    if(n<=0){lines.push(`!${c.name} ${F.n}: 재료비가 없어 쉬었다`);continue;}p.money-=n*uc;p.prods[f.item]=(p.prods[f.item]||0)+n;f.last=n;lines.push(`${c.name} ${F.n} ${f.item} ${fmt(n)}개 (재료비 ${fmt(n*uc)}냥)`);}}
  if(wage){p.money=Math.max(0,p.money-wage);}if(lines.length)G.news.push(`공장: ${lines.filter(l=>!l.startsWith('!')).join(' · ')||'생산 없음'}${wage?` (품삯 ${fmt(wage)}냥)`:''}`);for(const l of lines.filter(l=>l.startsWith('!')))G.news.push(l);
  if(lines.some(l=>/개 \(재료비/.test(l))){const prev=UI.act;UI.act='공장 운영';grow('cra',0.4);grow('biz',0.2);UI.act=prev;}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)facMonthly();};}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);const F=FACTORIES[id];if(!F)return A;const p=G.p;const f=facOf(c.id,id);const items=facItems(id);const cap=facCap(c.id,id);
  const head=[{l:`생산 품목 정하기 (지금: ${f.item||'없음'})`,fn:async()=>{if(!items.length)return say('이 공장에서 만들 수 있는 물건을 아직 연구하지 않았다.');const k=await ask(`${F.n}에서 무엇을 만들까? (매달 최대 ${fmt(cap)}개)`,[...items.map(n=>`${n} · 개당 재료 ${fmt(facUnitCost(n))}냥 · 시세 약 ${fmt(facTech(n).prod.price)}냥`),'그만둔다']);if(k<items.length){f.item=items[k];sfx('anvil');toast(`${F.n}: ${f.item} 생산을 시작한다 (매달 ${fmt(cap)}개)`);}}},
   {l:`이번 달 생산 보기 (Lv ${f.lv} · 매달 ${fmt(cap)}개${f.item?` · 재료비 ${fmt(cap*facUnitCost(f.item))}냥`:''} · 품삯 ${fmt(F.wage*f.lv)}냥)`,fn:()=>say(`${c.name} ${F.n} (Lv ${f.lv}) — ${f.item?`「${f.item}」${pp(f.item,'을')} 매달 최대 ${fmt(cap)}개 만든다. 개당 재료비 ${fmt(facUnitCost(f.item))}냥(공방보다 2할 싸다), 시세 약 ${fmt(facTech(f.item).prod.price)}냥. 지난달 ${fmt(f.last||0)}개.`:'아직 만들 품목을 정하지 않았다.'} 매달 품삯 ${fmt(F.wage*f.lv)}냥. 돈이 모자라면 살 수 있는 재료만큼만 만든다. 만든 물건은 내 소지품(발명품)으로 들어와 장터·운송부대·점포로 판다. 만들 수 있는 것: ${F.items.join(', ')}.`)},
   {l:`공장 증설 (Lv ${f.lv} → ${f.lv+1} · 매달 +${fmt(FAC_BASE)}개 · ${fmt(facUpCost(c.id,id))}냥)`,dis:p.money<facUpCost(c.id,id),fn:async()=>{const cost=facUpCost(c.id,id);if(p.money<cost)return say('돈이 모자란다.');p.money-=cost;f.lv++;sfx('anvil');await say(`${jo(String(F.n==null?'':F.n),'을')} 늘렸다. 이제 매달 ${fmt(facCap(c.id,id))}개까지 만든다.`);}}];
  return [...head,...A];};}
/* ---------- 유리 온실: 연구한 어떤 작물이든 기른다 (최대 100개, 온실마다 작물을 정한다) ---------- */
const GH_MAX=100,GH_COST=1500,GH_UP=20;
const CROPS={쌀:{tech:null,out:60},면포:{tech:'cotton',out:20},담배:{tech:'tobacco',out:20},차:{tech:'teafarm',out:15},약재:{tech:'herbfarm',out:15},인삼:{tech:'ginsengfarm',out:4},과일:{tech:'orchard',out:30}};
BUILD.greenhouse={n:'유리 온실',d:'유리 지붕 아래 계절을 가리지 않고 작물이 자란다'};BSPAN.greenhouse=2.5;BLD_AMB.greenhouse='amb_chime';loadImg('greenhouse','img/greenhouse.webp');
IMG.greenhouse.addEventListener('error',()=>{BUILD.greenhouse.spr='myfarm';},{once:true});BUILD.greenhouse.inn='myfarm';
function ghList(){const p=G.p;if(!p.gh)p.gh=[];return p.gh;}
function cropOk(g){const c=CROPS[g];return c&&(!c.tech||G.p.techs.includes(c.tech));}
function ghWin(c){const p=G.p;const draw=()=>{const L=ghList();const here=L.map((g,i)=>({g,i})).filter(x=>x.g.cid===c.id);const crops=Object.keys(CROPS).filter(cropOk);const cost=GH_COST+Math.floor(L.length/10)*200;const cost10=Array.from({length:10},(_,k)=>GH_COST+Math.floor((L.length+k)/10)*200).reduce((a,b)=>a+b,0);
  openWin(`${c.name} · 유리 온실`,`<p class="sub">온실은 날씨와 땅을 가리지 않고 연구한 작물을 기른다. 온실마다 작물을 하나씩 정하고, 거둔 것은 이 고을 <b>내 창고</b>에 쌓인다 (운송부대가 자동으로 실어 간다). 온실 하나 ${fmt(cost)}냥 · 매달 관리비 ${GH_UP}냥. 전체 ${L.length}/${GH_MAX}개 · 소지금 ${fmt(p.money)}냥</p>
   <div class="rt-target">기를 수 있는 작물: ${Object.entries(CROPS).map(([g,v])=>`${cropOk(g)?`<b>${g}</b> ${v.out}/월`:`<span style="color:#999">${g} (${TECH[v.tech].n} 필요)</span>`}`).join(' · ')}</div>
   <div class="acts"><button class="act" id="gh-add"${L.length>=GH_MAX||p.money<cost?' disabled':''}><span>온실 +1</span><small>${fmt(cost)}냥 · 처음엔 ${crops[0]}</small></button><button class="act" id="gh-add10"${L.length+10>GH_MAX||p.money<cost10?' disabled':''}><span>온실 +10</span><small>${fmt(cost10)}냥</small></button></div>
   ${here.length?`<div class="tscroll" style="max-height:320px"><table class="tbl"><tr><th>#</th><th>작물</th><th>매달</th><th></th></tr>${here.map(({g,i},n)=>`<tr><td>${n+1}</td><td><select data-gc="${i}">${crops.map(k=>`<option${k===g.crop?' selected':''}>${k}</option>`).join('')}</select></td><td>${g.crop} ${Math.round(CROPS[g.crop].out*ghMult(c.id))}</td><td><button data-gx="${i}">철거</button></td></tr>`).join('')}</table></div>
   <div class="tb-row" style="margin-top:6px">모두 바꾸기: ${crops.map(k=>`<button class="mini-btn" data-ga="${k}">${k}</button>`).join(' ')}</div>`:'<p>이 고을에는 아직 온실이 없다.</p>'}`,w=>{
   const add=n=>{for(let k=0;k<n;k++){const L2=ghList();const cs=GH_COST+Math.floor(L2.length/10)*200;if(L2.length>=GH_MAX||p.money<cs)break;p.money-=cs;L2.push({cid:c.id,crop:crops[0]});}if(!c.bld.includes('greenhouse')){c.bld.push('greenhouse');UI.layout=null;}sfx('anvil');refresh();draw();};
   w.querySelector('#gh-add').addEventListener('click',()=>add(1));w.querySelector('#gh-add10').addEventListener('click',()=>add(10));
   w.querySelectorAll('[data-gc]').forEach(s=>s.addEventListener('change',()=>{ghList()[+s.dataset.gc].crop=s.value;draw();}));
   w.querySelectorAll('[data-ga]').forEach(b=>b.addEventListener('click',()=>{for(const g of ghList())if(g.cid===c.id)g.crop=b.dataset.ga;toast(`${c.name} 온실을 모두 ${b.dataset.ga}${pp(b.dataset.ga,'으로')} 바꿨다`);draw();}));
   w.querySelectorAll('[data-gx]').forEach(b=>b.addEventListener('click',()=>{const L2=ghList();L2.splice(+b.dataset.gx,1);p.money+=Math.round(GH_COST*0.5);if(!L2.some(g=>g.cid===c.id)){c.bld=c.bld.filter(x=>x!=='greenhouse');UI.layout=null;}refresh();draw();}));});};draw();}
function ghMult(cid){return 1+0.1*(typeof invLv==='function'?invLv(cid,'greenhouse'):0);}
function ghMonthly(){const p=G.p;const L=ghList();if(!L.length)return;let up=0;const made={};for(const g of L){up+=GH_UP;const c=G.cities[g.cid];if(!c)continue;const w=wareOf(g.cid);const room=Math.max(0,wareCap(g.cid)-wareLoad(g.cid));const q=Math.min(room,Math.round(CROPS[g.crop].out*ghMult(g.cid)));if(q>0){w[g.crop]=(w[g.crop]||0)+q;const k=c.name+' '+g.crop;made[k]=(made[k]||0)+q;}}
  p.money=Math.max(0,p.money-up);const parts=Object.entries(made).map(([k,v])=>`${k} ${fmt(v)}`);G.news.push(`온실 ${L.length}개: ${parts.slice(0,8).join(' · ')||'창고가 가득 차 거두지 못했다'}${parts.length>8?' …':''} (관리비 ${fmt(up)}냥)`);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)ghMonthly();};}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='greenhouse')return[{l:`온실 관리`,note:`${ghList().filter(g=>g.cid===c.id).length}개`,fn:()=>ghWin(c)},...A];if(id==='gwana'&&G.p.techs.includes('greenhouse'))A.push({l:`유리 온실 짓기·관리`,note:`전체 ${ghList().length}/${GH_MAX}`,fn:()=>ghWin(c)});return A;};}

/* ---------- 건물 투자: 어느 건물이든 돈을 대어 키운다 (Lv 10까지 · 지분 수익 + 건물마다 특별한 효과) ---------- */
const INV_MAX=10;
function invOf(cid){const p=G.p;if(!p.binv)p.binv={};if(!p.binv[cid])p.binv[cid]={};return p.binv[cid];}
function invLv(cid,id){if(!G)return 0;const p=G.p;return(p&&p.binv&&p.binv[cid]&&p.binv[cid][id])||0;}
function invCost(id,lv){const base=Math.max(600,BUILD_COST[id]||(FACTORIES[id]?FACTORIES[id].cost:800));return Math.round(base*0.6*(lv+1));}
function invDiv(c,lv){return lv*(3+c.size*2);}// 하루 지분 수익
const INV_FX={
 dojo:lv=>`이 고을에서 훈련하면 훈련도 +${lv*10}% · 매달 모든 병종 훈련도 +${(lv*0.3).toFixed(1)} · 내 무력이 가끔 오른다`,
 theater:lv=>`공연장 하루 수입 +${lv*15}%`,snack:lv=>`분식집 하루 수입 +${lv*15}%`,conv:lv=>`편의점 하루 수입 +${lv*15}%`,bakery:lv=>`빵집 하루 수입 +${lv*15}%`,cafe:lv=>`커피전문점 하루 수입 +${lv*15}%`,hospital:lv=>`병원 하루 수입 +${lv*15}% · 위생`,
 market:lv=>`이 고을 상업이 매달 오르고, 운송부대가 이 고을에서 팔면 +${lv*2}%`,tavern:lv=>`이 고을에서 모을 수 있는 병사 +${lv*10}% · 인재가 더 자주 찾아온다`,
 cloth:lv=>`포목점·대장간 장비 값 -${lv*3}% (이 고을)`,smith:lv=>`포목점·대장간 장비 값 -${lv*3}% (이 고을)`,pharmacy:lv=>`이 고을 위생 · 이 고을에 있으면 매달 체력 +${lv*3}`,gamble:lv=>`놀이판 지분 수익 2배`,
 hunt:lv=>`매달 모피 ${lv*5} · 고기 ${lv*8}이 내 창고로`,home:lv=>`자택에서 연구 기간 -${lv*4}% · 매달 체력 +${lv*3}`,gwana:lv=>`내 영지 세수 +${lv*5}% · 민심`,academy:lv=>`서원 과학치 +${lv*5}`,
 greenhouse:lv=>`이 고을 온실 수확 +${lv*10}%`,camp:lv=>`이 고을에서 훈련하면 훈련도 +${lv*10}%`};
function invFxText(id,lv){const f=INV_FX[id]||(FACTORIES[id]?(l=>`공장 생산량 +${l*10}%`):(l=>`이 고을 ${Object.keys(BUILD_FX[id]||{biz:1}).map(k=>({agri:'농업',biz:'상업',san:'위생',road:'도로',safe:'치안',mind:'민심',edu:'교육',wall:'성벽'}[k]||k)).join('·')}이 매달 오른다`));return f(lv);}
function canInvest(id,c){if(/^myshop/.test(id)||id==='port')return false;if(id==='gwana')return c.owner==='player';return true;}
// 하루 지분 수익 · 가게 수입 늘리기
{const _di3=dailyIncome;dailyIncome=function(c){let s=_di3(c);const inv=(G.p.binv||{})[c.id];if(inv)for(const[id,lv]of Object.entries(inv)){if(!lv||!c.bld.includes(id))continue;s+=invDiv(c,lv)*(id==='gamble'?2:1);if(DAILY[id]&&myBiz(c,id))s+=DAILY[id](c)*0.15*lv;}return s;};}
// 훈련 (무술도장·훈련소)
{const _tu=trainUnit;trainUnit=async function(keys){const c=G.cities[G.p.city];const lv=invLv(c.id,'dojo')+invLv(c.id,'camp');if(!lv)return _tu(keys);const a=army();const before={};for(const k of TRAIN_KEYS())before[k]=trOf(k);const r=await _tu(keys);for(const k of TRAIN_KEYS()){const d=trOf(k)-before[k];if(d>0)a.tr[k]=Math.max(0,a.tr[k]+Math.round(d*0.1*lv));}armyStat();return r;};}
// 모병 (주막) · 장비 값 (포목점·대장간)
{const _rc=recruitCap;recruitCap=function(c){return Math.round(_rc(c)*(1+0.1*invLv(c.id,'tavern')));};}
// 연구 (자택) · 서원
{const _rs2=researchSpan;researchSpan=function(t){const s=_rs2(t);const p=G.p;const lv=(p.home||[]).includes(p.city)?invLv(p.city,'home'):0;return lv?{...s,d:s.d*(1-0.04*lv)}:s;};}
{const _sv=sciVal;sciVal=function(cid){return _sv(cid)+invLv(cid,'academy')*5;};}
// 공장 · 시장 · 관아 세수
{const _fc=facCap;facCap=function(cid,k){return Math.round(_fc(cid,k)*(1+0.1*invLv(cid,k)));};}
{const _crm2=cvRetMult;cvRetMult=function(v){return _crm2(v)*(1+0.02*invLv(v.to,'market'));};}
function invMonthly(){const p=G.p;if(!p.binv)return;const a=armyTotal()?army():null;let dojo=0;
  for(const[cid,inv]of Object.entries(p.binv)){const c=G.cities[cid];if(!c)continue;for(const[id,lv]of Object.entries(inv)){if(!lv||!c.bld.includes(id))continue;
    if(id!=='workshop')for(const k of Object.keys(BUILD_FX[id]||{}))if(c[k]!=null)c[k]=clamp(c[k]+0.2*lv,0,100);
    if(id==='dojo')dojo+=lv;if(id==='pharmacy'){c.san=clamp(c.san+0.2*lv,0,100);if(p.city===cid)p.sta=Math.min(p.st.hp,p.sta+3*lv);}
    if(id==='home'){if(p.city===cid)p.sta=Math.min(p.st.hp,p.sta+3*lv);}
    if(id==='hunt'){const w=wareOf(cid);w['모피']=(w['모피']||0)+lv*5;w['고기']=(w['고기']||0)+lv*8;}
    if(id==='gwana'&&c.owner==='player'){const tax=Math.round(c.pop/POPK/65*0.05*lv);p.money+=tax;c.mind=clamp(c.mind+0.2*lv,0,100);}}}
  if(dojo&&a){for(const k of Object.keys(a.tr||{}))a.tr[k]=Math.max(0,a.tr[k]+0.3*dojo);armyStat();if(Math.random()<Math.min(0.6,dojo*0.06)){const prev=UI.act;UI.act='무술도장 투자';grow('str',0.5);UI.act=prev;}}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)invMonthly();};}
async function investIn(id,c){const p=G.p;const inv=invOf(c.id);const lv=inv[id]||0;if(lv>=INV_MAX)return say('이미 더 키울 수 없을 만큼 키웠다 (Lv 10).');const cost=invCost(id,lv);if(p.money<cost)return say(`${fmt(cost)}냥이 필요하다.`);
  p.money-=cost;inv[id]=lv+1;const n=BUILD[id]?BUILD[id].n:id;sfx('coins');let extra='';
  if(lv+1===5){p.fame+=10;extra=' 이제 이 고을에서 이름난 곳이 되었다! (명성 +10)';G.news.push(`!${c.name} ${n}: 투자 Lv 5 · 고을의 명소가 되었다`);}
  if(lv+1===10){p.fame+=30;extra=' 팔도에 소문난 최고의 '+n+'이 되었다! (명성 +30)';G.news.push(`!${c.name} ${n}: 투자 Lv 10 · 팔도 제일의 ${n}`);}
  UI.layout=null;refresh();await say(`${c.name} ${n}에 ${fmt(cost)}냥을 투자했다 (Lv ${lv+1}). 하루 지분 수익 약 ${fmt(invDiv(c,lv+1)*(id==='gamble'?2:1))}냥 · ${invFxText(id,lv+1)}.${extra}`);}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(!canInvest(id,c))return A;const lv=invLv(c.id,id);const cost=invCost(id,lv);
  A.push({l:lv>=INV_MAX?'투자 완료 ★10':'투자하기',note:lv>=INV_MAX?invFxText(id,lv):`Lv ${lv} → ${lv+1} · ${fmt(cost)}냥 · 하루 +${fmt(invDiv(c,lv+1)*(id==='gamble'?2:1))}냥 · ${invFxText(id,lv+1)}`,dis:lv>=INV_MAX||G.p.money<cost,fn:()=>investIn(id,c)});return A;};}
// 마을 그림 이름표에 투자 단계 ★ 표시
{const _sb=sprB;sprB=function(g,o,x,y,hw,hh,UIST,city,t){_sb(g,o,x,y,hw,hh,UIST,city,t);const lv=invLv(city.id,o.id);if(lv){const h=UIST.hits[UIST.hits.length-1];if(h&&h.id===o.id)h.n+=` ★${lv}`;}};}
// 투자 현황 (개인정보)
function invWinAll(){const p=G.p;const rows=[];let day=0;for(const[cid,inv]of Object.entries(p.binv||{})){const c=G.cities[cid];if(!c)continue;for(const[id,lv]of Object.entries(inv)){if(!lv)continue;const d=c.bld.includes(id)?invDiv(c,lv)*(id==='gamble'?2:1):0;day+=d;rows.push(`<tr><td><b>${c.name}</b></td><td>${BUILD[id]?BUILD[id].n:id}</td><td>${'★'.repeat(lv)}<small> Lv ${lv}</small></td><td>하루 +${fmt(d)}냥<br><small>${invFxText(id,lv)}</small></td></tr>`);}}
  openWin('투자 현황',`<p class="sub">건물에 투자하면 Lv마다 하루 지분 수익이 들어오고 건물마다 특별한 효과가 붙는다. Lv 5면 고을의 명소(명성 +10), Lv 10이면 팔도 제일(명성 +30). 투자는 그 건물에 들어가 「투자하기」로 한다.</p><div class="rt-target">투자한 곳 ${rows.length}곳 · 하루 지분 수익 약 <b>${fmt(day)}냥</b> (한 달 약 ${fmt(day*30)}냥)</div>${rows.length?`<div class="tscroll" style="max-height:380px"><table class="tbl"><tr><th>고을</th><th>건물</th><th>단계</th><th>효과</th></tr>${rows.join('')}</table></div>`:'<p>아직 투자한 건물이 없다.</p>'}`);}
{const _sw2=statusWin;statusWin=function(){_sw2();const w=$('#win');const b=w&&w.querySelector('#st-rep');if(b){const x=document.createElement('button');x.className='mini-btn';x.textContent='투자 현황';x.style.marginLeft='6px';x.addEventListener('click',()=>invWinAll());b.insertAdjacentElement('afterend',x);}};}
function eqPrice(e){const c=G.cities[G.p.city];const lv=c?invLv(c.id,e.shop||''):0;return Math.round(e.p*(1-0.03*lv));}
/* ---------- 기아: 분식집·편의점이 있는 고을에는 기아 민원이 생기지 않는다 ---------- */
function noFamine(c){return c&&c.bld&&(c.bld.includes('snack')||c.bld.includes('conv')||c.bld.includes('bakery'));}
{const _si2=spawnIssue;spawnIssue=function(c,type,sev){const r=_si2(c,type,sev);if(noFamine(c)&&c.issues)c.issues=c.issues.filter(i=>i.type!=='famine');return r;};}
function famineSweep(){for(const c of Object.values(G.cities))if(noFamine(c)&&c.issues)c.issues=c.issues.filter(i=>i.type!=='famine');}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.cities)famineSweep();};}
INV_FX.snack=lv=>`분식집 하루 수입 +${lv*15}% · 매달 명성 +${(lv*0.2).toFixed(1)} · 이 고을 기아 없음`;
INV_FX.conv=lv=>`편의점 하루 수입 +${lv*15}% · 매달 명성 +${(lv*0.2).toFixed(1)} · 이 고을 기아 없음`;
INV_FX.theater=lv=>`공연장 하루 수입 +${lv*15}% · 매달 명성 +${(lv*0.3).toFixed(1)}`;
INV_FX.workshop=lv=>`이 고을 공방 제조 수량 +${lv*10}% (직접 제조·제작부대·가신 감독 모두)`;
INV_FX.mansion=lv=>`세도가 호감·명성이 오르고 관직 승진 조건(명성·호감)이 ${Math.min(40,lv*4)}% 낮아진다 (모든 대갓집 합계 최대 40%)`;
// 투자로 오르는 명성 (소수점은 모아 둔다) · 대갓집은 세도가 호감
{const _im=invMonthly;invMonthly=function(){_im();const p=G.p;let f=0;for(const[cid,inv]of Object.entries(p.binv||{})){const c=G.cities[cid];if(!c)continue;for(const[id,lv]of Object.entries(inv)){if(!lv||!c.bld.includes(id))continue;
    if(id==='snack'||id==='conv')f+=0.2*lv;if(id==='theater')f+=0.3*lv;if(id==='mansion'){f+=0.4*lv;for(const k of Object.keys(G.favor||{}))G.favor[k]=Math.min(100,G.favor[k]+0.3*lv);}}}
  p.fameAcc=(p.fameAcc||0)+f;const g=Math.floor(p.fameAcc);if(g>0){p.fame+=g;p.fameAcc-=g;G.news.push(`투자한 가게·대갓집의 소문으로 명성 +${g}`);}};}
// 공방 투자: 제조 수량
{const _cn=craftN;craftN=function(home){const n=_cn(home);const lv=invLv(G.p.city,'workshop');return lv?Math.max(1,Math.round(n*(1+0.1*lv))):n;};}
{const _co2=crewOut;crewOut=function(cr){const o=_co2(cr);const p=G.p;let cid=null;for(const[k,L]of Object.entries(p.crews||{}))if(Array.isArray(L)&&L.includes(cr)){cid=k;break;}const lv=cid?invLv(cid,'workshop'):0;return lv?Math.round(o*(1+0.1*lv)):o;};}
// 대갓집 투자: 승진이 쉬워진다
function mansionEase(){const p=G.p;let s=0;for(const inv of Object.values(p.binv||{}))s+=inv.mansion||0;return Math.min(0.4,s*0.04);}
{const _pr=promote;promote=async function(){const p=G.p;const nx=RANKS[p.rank+1];const e=mansionEase();if(!nx||!e)return _pr();const f0=nx.fame,v0=nx.fav;nx.fame=Math.round(f0*(1-e));if(v0)nx.fav=Math.round(v0*(1-e));try{return await _pr();}finally{nx.fame=f0;nx.fav=v0;}};}
{const _ii=investIn;investIn=async function(id,c){const lv0=invLv(c.id,id);await _ii(id,c);if(id==='mansion'&&invLv(c.id,id)>lv0){for(const k of Object.keys(G.favor||{}))G.favor[k]=Math.min(100,G.favor[k]+2);G.p.fame+=3;toast('세도가들이 내 이름을 기억한다 · 호감 +2 · 명성 +3');}};}
// 투자 공통 효과(고을 수치)는 공방에는 붙이지 않는다 — 공방은 제조 수량

/* ---------- 군인: 보급병·의무병 · 무기와 발명품 지급 ---------- */
function armyKit(){const a=army();if(!a.kit)a.kit={};return a.kit;}
// 시대가 늦은 무기일수록 크게 강해진다 (상한 없음): 군사·항해 발명품은 시대마다 +30%, 화약·폭약은 +12%, 기계·전기는 +7%, 그 밖은 +3%
function kitW(n){const t=TECHS.find(x=>x.prod&&x.prod.n===n);if(!t)return 0;const l=t.lane;const per=['mil','sea'].includes(l)?0.3:l==='chem'?0.12:['eng','phys','craft'].includes(l)?0.07:0.03;return per*t.t;}
function kitBonus(){const t=armyTotal();if(!t)return 0;let b=0;for(const[n,k]of Object.entries(armyKit()))b+=kitW(n)*Math.min(1,k/t);return b;}
function kitMed(){const t=armyTotal();if(!t)return 0;let m=0;for(const[n,k]of Object.entries(armyKit())){const tt=TECHS.find(x=>x.prod&&x.prod.n===n);if(tt&&tt.lane==='med')m+=0.15*Math.min(1,k/t);}return Math.min(0.3,m);}
{const _ap2=armyPower;armyPower=function(mix){return _ap2(mix)*(1+kitBonus());};}
{const _md=medSave;medSave=function(){const p=G.p;const t=armyTotal();const medN=(p.armyMedN||0);const extra=t?Math.min(0.1,medN/t*0.5):0;return Math.max(0.4,_md()-kitMed()-extra);};}
{const _sp=supplyMult;supplyMult=function(){const p=G.p;const t=armyTotal();return _sp()*(1+(t?Math.min(0.1,(p.armySupN||0)/t*0.5):0))*(1+kitBonus());};}
function kitWin(){const p=G.p;const draw=()=>{const kit=armyKit();const t=armyTotal();const list=Object.entries(p.prods||{}).filter(([n,k])=>k>0&&kitW(n)>0&&!(typeof VEH!=='undefined'&&VEH[n]));
  openWin('군인 · 무장과 지급품',`<p class="sub">병사 ${fmt(t)}명 · 보급병 ${fmt(p.armySupN||0)}명 · 의무병 ${fmt(p.armyMedN||0)}명. 창·검방·활·말·연노·조총처럼 병종을 바꾸는 무장은 「병종 무장」에서 하고, 그 밖의 내 발명품(화약·다이너마이트·망원경·무전기·구급 붕대·약…)은 여기서 병사들에게 나눠 준다. 병사 수만큼 지급하면 효과가 가득 찬다. 소지금 ${fmt(p.money)}냥</p>
   <div class="rt-target">지급품 전투력 <b>+${Math.round(kitBonus()*100)}%</b> · 의약품 손실 감소 <b>${Math.round(kitMed()*100)}%</b> · 보급병·의무병 효과 포함 전투력 ×${armyMult?armyMult().toFixed(2):'1'}</div>
   <div class="acts"><button class="act" id="kw-arm"><span>병종 무장 (창·검·활·말·총)</span><small>맨손 장정 ${fmt(army().raw)}명을 무장시킨다</small></button></div>
   ${Object.keys(kit).length?`<h4>지급한 것</h4><table class="tbl">${Object.entries(kit).filter(([,k])=>k>0).map(([n,k])=>`<tr><td><b>${n}</b></td><td>${fmt(k)}개 / 병사 ${fmt(t)}</td><td><small>전투력 +${(kitW(n)*Math.min(1,k/Math.max(1,t))*100).toFixed(1)}%</small></td><td class="tb"><button data-kb="${n}">회수</button></td></tr>`).join('')}</table>`:''}
   <h4>내 발명품 지급</h4>${list.length?`<div class="tscroll" style="max-height:300px"><table class="tbl">${list.map(([n,k])=>{const need=Math.max(0,t-(kit[n]||0));return`<tr><td>${n} <small>보유 ${fmt(k)}</small></td><td><small>병사 모두에게 주면 전투력 +${(kitW(n)*100).toFixed(1)}%</small></td><td class="tb"><button data-kg="${n}" data-n="100">100</button><button data-kg="${n}" data-n="${Math.min(k,need)||k}">${need?`부족분 ${fmt(Math.min(k,need))}`:'전부'}</button></td></tr>`;}).join('')}</table></div>`:'<p>나눠 줄 발명품이 없다.</p>'}`,w=>{
   w.querySelector('#kw-arm').addEventListener('click',()=>armWin());
   w.querySelectorAll('[data-kg]').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.kg;const k=Math.min(+b.dataset.n,p.prods[n]||0);if(k<=0)return;p.prods[n]-=k;if(!p.prods[n])delete p.prods[n];kit[n]=(kit[n]||0)+k;sfx('anvil');draw();refresh();}));
   w.querySelectorAll('[data-kb]').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.kb;p.prods[n]=(p.prods[n]||0)+(kit[n]||0);delete kit[n];draw();refresh();}));});};draw();}
{const _cw9=corpsWin;corpsWin=function(){_cw9();const w=$('#win');const b=w&&w.querySelector('[data-h="army"]');const tr=b&&b.closest('tr');if(!tr)return;const p=G.p;
  const c2=tr.children[1];if(c2)c2.insertAdjacentHTML('beforeend',`<small>보급병 ${fmt(p.armySupN||0)} · 의무병 ${fmt(p.armyMedN||0)}${Object.keys(armyKit()).length?` · 지급품 +${Math.round(kitBonus()*100)}%`:''}</small>`);
  const c3=tr.children[2];if(c3)c3.innerHTML=`<small>1개 = 병사 100 + 보급병 5 + 의무병 5<br>병사 300 + 보급 50 + 의료 80 = <b>430냥</b><br>월 ${fmt(CORPS_K.army.wage)}냥</small>`;
  tr.children[3].insertAdjacentHTML('beforeend',`<div class="tb-row"><button data-go2="kit">무장·지급품 →</button></div>`);
  tr.querySelector('[data-go2="kit"]').addEventListener('click',()=>{closeWin();kitWin();});};}
// 예전 저장: 모은 군인 수에 맞춰 보급병·의무병을 채워 준다
{const _cmm2=corpsMonthly;corpsMonthly=function(){const p=G.p;if(p&&p.armySup&&p.armyMedN==null){p.armyMedN=Math.round(p.armySup*0.05);p.armySupN=Math.round(p.armySup*0.05);}return _cmm2.apply(this,arguments);};}
/* ---------- 부대 탈것: 군인은 군대 수송, 나머지 부대는 「부대 수송대」 탈것을 타고 다닌다 (빠르고, 싸움·일도 잘한다) ---------- */
function corpsVeh(){const p=G.p;if(!p.corpsVeh)p.corpsVeh={};return p.corpsVeh;}
function vehMob(pool,men){let seats=0,ws=0;for(const[n,v]of Object.entries(pool)){if(!VEH[n]||!v)continue;const s=VEH[n].seat*v;seats+=s;ws+=s*VEH[n].spd;}const f=Math.min(1,seats/Math.max(1,men));return{f,spd:seats?ws/seats:1,seats};}
function mobGain(m){return m.f*(1-m.spd);}// 0 ~ 0.55
function vehPow(m){return(1+0.2*m.f)*(1+0.8*mobGain(m))-1;}
// 군대: 탈것을 탄 만큼 전투력도 오른다 (기동력)
{const _ap3=armyPower;armyPower=function(mix){return _ap3(mix)*(1+0.8*mobGain(armyMob()));};}
{const _sp3=supplyMult;supplyMult=function(){return _sp3()*(1+0.8*mobGain(armyMob()));};}
// 다른 부대: 의뢰 파견 기간이 줄고 성공 가능성이 오른다
{const _dc=dispatchCorps;dispatchCorps=async function(c,is,o){const nb=nearestCorps(o.corps,c.id);if(!nb)return _dc(c,is,o);const m=vehMob(corpsVeh(),nb.e.men);if(!m.seats)return _dc(c,is,o);const n0=missions().length;await _dc(c,is,o);const ms=missions();if(ms.length>n0){const x=ms[ms.length-1];const d=Math.max(1,Math.round(x.days*(1-mobGain(m))));if(d<x.days){x.left=x.days=d;x.veh=1;toast(`부대 수송대 탈것을 타고 가서 ${d}일이면 닿는다`);}}};}
{const _qc=questChance;questChance=function(is,u){const m=vehMob(corpsVeh(),u*CORPS_UNIT);return Math.min(0.99,_qc(is,u)+0.25*m.f);};}
{const _oc=optOk;optOk=function(o,c){const r=_oc(o,c);if(o&&o.corps&&r.ok){const m=vehMob(corpsVeh(),CORPS_UNIT);if(m.seats)r.note+=` · 탈것 수송`;}return r;};}
function vehPoolHtml(pool,men,key){const own=Object.entries(G.p.prods||{}).filter(([n,v])=>VEH[n]&&v>0);const m=vehMob(pool,men);
  return`<div class="rt-target">탈것 ${fmt(m.seats)}자리 / ${fmt(men)}명 · 이동 기간 -${Math.round(mobGain(m)*100)}%${key==='army'?` · 전투력 +${Math.round(vehPow(m)*100)}%`:` · 의뢰 성공 +${Math.round(25*m.f)}%`}</div>
   <table class="tbl">${[...new Set([...Object.keys(pool),...own.map(x=>x[0])])].filter(n=>VEH[n]).map(n=>`<tr><td><b>${n}</b><small> ${VEH[n].seat}명 · 빠르기 ${Math.round((1-VEH[n].spd)*100)}%</small></td><td>배치 ${fmt(pool[n]||0)} · 창고 ${fmt(G.p.prods[n]||0)}</td><td class="tb"><button data-vp="${key}:${n}:10"${(G.p.prods[n]||0)>0?'':' disabled'}>+10</button><button data-vp="${key}:${n}:all"${(G.p.prods[n]||0)>0?'':' disabled'}>모두</button><button data-vm="${key}:${n}"${pool[n]?'':' disabled'}>빼기</button></td></tr>`).join('')||'<tr><td>탈것이 없다. 자전거·증기 수레·오토바이·트럭 등을 만들자.</td></tr>'}</table>`;}
function bindVehPool(w,redraw){w.querySelectorAll('[data-vp]').forEach(b=>b.addEventListener('click',()=>{const[key,n,k]=b.dataset.vp.split(':');const pool=key==='army'?armyVeh():corpsVeh();const have=G.p.prods[n]||0;const q=k==='all'?have:Math.min(+k,have);if(q<=0)return;G.p.prods[n]-=q;if(!G.p.prods[n])delete G.p.prods[n];pool[n]=(pool[n]||0)+q;sfx('march');redraw();refresh();}));
  w.querySelectorAll('[data-vm]').forEach(b=>b.addEventListener('click',()=>{const[key,n]=b.dataset.vm.split(':');const pool=key==='army'?armyVeh():corpsVeh();G.p.prods[n]=(G.p.prods[n]||0)+(pool[n]||0);delete pool[n];redraw();refresh();}));}
function corpsVehWin(){const draw=()=>{const men=Math.max(CORPS_UNIT,corpsList().filter(e=>e.k!=='trade'&&e.k!=='craft').reduce((a,e)=>Math.max(a,e.men),0));
  openWin('부대 탈것',`<p class="sub">이동하는 부대는 연구해 만든 탈것을 타고 다닌다. <b>군인</b>은 군대 수송 탈것으로 행군이 빨라지고 전투력이 오른다 (기동력). <b>청소·세금징수·건축·경찰·정보부대</b>는 「부대 수송대」 탈것을 함께 써서 다른 고을 의뢰에 빨리 닿고 일도 잘한다. 상단은 운송부대 창의 「탈것」에서 붙인다.</p>
   <h4>군인 (병사 ${fmt(armyTotal())}명)</h4>${vehPoolHtml(armyVeh(),armyTotal(),'army')}
   <h4>부대 수송대 (가장 큰 부대 ${fmt(men)}명 기준)</h4>${vehPoolHtml(corpsVeh(),men,'corps')}`,w=>bindVehPool(w,draw));};draw();}
{const _cw10=corpsWin;corpsWin=function(){_cw10();const w=$('#win');const sub=w&&w.querySelector('.sub');if(!sub||w.querySelector('#cv-veh'))return;const b=document.createElement('button');b.className='mini-btn';b.id='cv-veh';b.textContent='부대 탈것 (이동·전투)';b.style.marginLeft='6px';b.addEventListener('click',()=>{closeWin();corpsVehWin();});sub.appendChild(b);};}
{const _kw=kitWin;kitWin=function(){_kw();const w=$('#win');const a=w&&w.querySelector('.acts');if(a&&!w.querySelector('#kw-veh')){a.insertAdjacentHTML('beforeend',`<button class="act" id="kw-veh"><span>탈것 태우기</span><small>행군 -${Math.round(mobGain(armyMob())*100)}% · 전투력 +${Math.round(vehPow(armyMob())*100)}%</small></button>`);w.querySelector('#kw-veh').addEventListener('click',()=>corpsVehWin());}};}
/* ---------- 창 바깥(빈 곳)을 누르면 열린 창이 닫힌다 ---------- */
document.addEventListener('pointerdown',e=>{const w=document.getElementById('win');if(!w||w.hidden)return;if(typeof UI!=='undefined'&&UI.busy)return;
  const m=document.getElementById('msg');if(m&&!m.hidden)return;const bt=document.getElementById('battle');if(bt&&!bt.hidden)return;
  const t=e.target;if(w.contains(t)||(m&&m.contains(t))||t.closest('#toast'))return;
  // 오른쪽 메뉴·윗줄 버튼은 그 버튼이 알아서 새 창을 연다
  if(t.closest('button'))return;closeWin();},true);
/* ---------- 내 영지 건물도 가신에게 맡긴다: 서원·시장·관아·공방·약방·무술도장·주막·포목점·대장간·사냥터 등 ---------- */
Object.assign(MGR_KINDS,{academy:{n:'서원',stat:'int'},market:{n:'시장',stat:'biz'},gwana:{n:'관아',stat:'spe'},workshop:{n:'공방',stat:'cra'},pharmacy:{n:'약방',stat:'int'},dojo:{n:'무술도장',stat:'str'},tavern:{n:'주막',stat:'cha'},cloth:{n:'포목점',stat:'cha'},smith:{n:'대장간',stat:'cra'},hunt:{n:'사냥터',stat:'str'},school:{n:'학교',stat:'int'},mansion:{n:'대갓집',stat:'spe'},gamble:{n:'놀이판',stat:'biz'},station:{n:'역참',stat:'tac'},factory:{n:'공장',stat:'cra'},police:{n:'경찰서',stat:'str'},clean:{n:'청소서',stat:'cra'},intel:{n:'정보부',stat:'int'},store:{n:'창고',stat:'biz'}});
const OWN_MGR=['academy','market','gwana','workshop','pharmacy','dojo','tavern','cloth','smith','hunt','school','mansion','gamble','station','factory','police','clean','intel','store'];
{const _mch3=mgrCanHere;mgrCanHere=function(c,k){if(OWN_MGR.includes(k))return c.owner==='player'&&c.bld.includes(k);return _mch3(c,k);};}
// 맡긴 일에 따라 그 건물에서 생기는 효과
const MGR_FX={academy:b=>`서원 과학치 +${Math.round(b*30)}`,market:b=>`매달 시장세 · 상업 +${b.toFixed(1)}`,gwana:b=>`대관으로 고을을 다스린다 (매달 고을 발전)`,workshop:b=>`이 고을 제조 수량 +${Math.round(b*50)}%`,pharmacy:b=>`위생 · 내 체력 회복`,dojo:b=>`이 고을 훈련 효과 +${Math.round(b*50)}% · 매달 병사 훈련`,tavern:b=>`모을 수 있는 병사 +${Math.round(b*50)}%`,cloth:b=>`장비 값 -${Math.round(b*15)}%`,smith:b=>`장비 값 -${Math.round(b*15)}%`,hunt:b=>`매달 모피 ${Math.round(b*10)} · 고기 ${Math.round(b*15)}`};
function mgrFxText(k,b){return(MGR_FX[k]||(x=>`고을 ${Object.keys(BUILD_FX[k]||{biz:1}).map(q=>({agri:'농업',biz:'상업',san:'위생',road:'도로',safe:'치안',mind:'민심',edu:'교육',wall:'성벽'}[q]||q)).join('·')} 상승`))(b);}
{const _sv2=sciVal;sciVal=function(cid){return _sv2(cid)+Math.round(mgrBonus(mgrOf(cid,'academy'),'academy')*30);};}
{const _cn2=craftN;craftN=function(home){const n=_cn2(home);const b=mgrBonus(mgrOf(G.p.city,'workshop'),'workshop');return b?Math.max(1,Math.round(n*(1+b*0.5))):n;};}
{const _co3=crewOut;crewOut=function(cr){const o=_co3(cr);const p=G.p;let cid=null;for(const[k,L]of Object.entries(p.crews||{}))if(Array.isArray(L)&&L.includes(cr)){cid=k;break;}const b=cid?mgrBonus(mgrOf(cid,'workshop'),'workshop'):0;return b?Math.round(o*(1+b*0.5)):o;};}
{const _rc2=recruitCap;recruitCap=function(c){const b=mgrBonus(mgrOf(c.id,'tavern'),'tavern');return Math.round(_rc2(c)*(1+b*0.5));};}
{const _ep=eqPrice;eqPrice=function(e){const c=G.cities[G.p.city];const b=c&&e.shop?mgrBonus(mgrOf(c.id,e.shop),e.shop):0;return Math.round(_ep(e)*(1-b*0.15));};}
{const _tu2=trainUnit;trainUnit=async function(keys){const c=G.cities[G.p.city];const b=mgrBonus(mgrOf(c.id,'dojo'),'dojo');if(!b)return _tu2(keys);const a=army();const before={};for(const k of TRAIN_KEYS())before[k]=trOf(k);const r=await _tu2(keys);for(const k of TRAIN_KEYS()){const d=trOf(k)-before[k];if(d>0)a.tr[k]=Math.max(0,a.tr[k]+Math.round(d*b*0.5));}armyStat();return r;};}
// 매달: 건물 효과 + 맡은 가신의 능력치가 그 일에 맞게 자란다
function GW(id){const t=(MGR_GROW[id]||[]).map(x=>SN[x]).join('·');return t+pp(t,'이');}
const MGR_GROW={academy:['int'],market:['biz'],gwana:['spe','int'],workshop:['cra'],pharmacy:['int'],dojo:['str','tac'],tavern:['cha','spe'],cloth:['cha'],smith:['cra','str'],hunt:['str'],school:['int'],mansion:['spe','cha'],gamble:['biz'],station:['tac'],factory:['cra'],police:['str'],clean:['cra'],intel:['int','tac'],store:['biz'],shop:['biz'],snack:['biz'],conv:['biz'],bakery:['biz','cra'],cafe:['cha'],theater:['cha'],hospital:['int'],estate:['int'],shipyard:['cra'],camp:['tac','str']};
function mgrMonthly2(){const p=G.p;if(!p.mgr)return;const grown=[];for(const[key,rid]of Object.entries(p.mgr)){const[k,cid]=key.split(':');const r=retById(rid);const c=G.cities[cid];if(!r||!c)continue;const b=mgrBonus(r,k);
  if(OWN_MGR.includes(k)&&c.owner==='player'&&c.bld.includes(k)){
    if(k==='market'){c.biz=clamp(c.biz+b,0,100);const tax=Math.round(c.size*40*b);p.money+=tax;}
    else if(k==='pharmacy'){c.san=clamp(c.san+b,0,100);if(p.city===cid)p.sta=Math.min(p.st.hp,p.sta+Math.round(10*b));}
    else if(k==='dojo'){const a=army();if(a.tr)for(const q of Object.keys(a.tr))a.tr[q]=Math.max(0,a.tr[q]+b);}
    else if(k==='hunt'){const w=wareOf(cid);w['모피']=(w['모피']||0)+Math.round(b*10);w['고기']=(w['고기']||0)+Math.round(b*15);}
    else if(k==='gwana'){c.gov=rid;}
    else if(!MGR_FX[k])for(const q of Object.keys(BUILD_FX[k]||{}))if(c[q]!=null)c[q]=clamp(c[q]+0.5*b,0,100);}
  for(const st of MGR_GROW[k]||[])if(Math.random()<0.3&&r.st[st]<100){r.st[st]++;grown.push(`${r.n} ${SN[st]}+1`);}}
  if(grown.length)G.news.push(`가신 성장 (맡은 일): ${grown.slice(0,8).join(' · ')}${grown.length>8?' …':''}`);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)mgrMonthly2();};}
// 관아를 맡기면 대관으로도 임명된다 · 맡기기 버튼에 효과를 보여 준다
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(!OWN_MGR.includes(id)||!mgrCanHere(c,id))return A;const i=A.findIndex(a=>String(a.l).startsWith('인재에게 맡기기'));if(i<0)return A;const r=mgrOf(c.id,id);const o=A[i];
  A[i]={...o,l:r?`인재에게 맡기기 (지금 ${r.n} · ${mgrFxText(id,mgrBonus(r,id))} · ${GW(id)} 자란다)`:`인재에게 맡기기 (${SN[MGR_KINDS[id].stat]} 높은 가신일수록 좋다 · 맡은 가신의 ${GW(id)} 자란다)`,fn:async()=>{await o.fn();const r2=mgrOf(c.id,id);if(id==='gwana'){c.gov=r2?r2.id:null;}refresh();}};return A;};}
Object.assign(MGR_SN,{str:'무력',spe:'화술'});

/* ---------- 수비병 훈련도: 조선 기존 수비병은 30 이하 ---------- */
function garTr(c){if(!c)return 60;if(c.owner==='player'){if(c.gtr==null)c.gtr=30;return Math.round(c.gtr);}
  if(c.owner==='joseon'){if(c.gtr==null||c.gtr>30)c.gtr=10+Math.floor(Math.random()*21);return c.gtr;}
  if(c.gtr==null)c.gtr=60;return c.gtr;}
function garTrM(c){const t=garTr(c);return 0.55+t/200;}  // 훈련 30 → ×0.70, 60 → ×0.85
{const _gp=garrisonPower;garrisonPower=function(c,mix){return(_gp(c,mix)-150)*garTrM(c)+150;};}
{const _es=enemySquads;enemySquads=function(T,str){const out=_es(T,str);if(T&&T.key==='garrison'&&T.n){const c=Object.values(G.cities).find(x=>T.n===`${x.name} 수비군`);if(c){const m=garTrM(c);for(const s of out)s.pow*=m;}}return out;};}

/* ---------- 영지 주변 땅 개발 목록 (특산 시설) ---------- */
function landTiles(c){if(!HEX)buildHex();hexOwners(true);const ci=HEX_CITIES.indexOf(c);const out=[];if(ci<0)return out;
  for(let j=0;j<HEX.own.length;j++)if(HEX.own[j]===ci&&HEX.land[j]&&!HEX.city[j])out.push(j);
  return out.sort((a,b)=>(HEX.res[b]?1:0)-(HEX.res[a]?1:0)||(impAt(b)?1:0)-(impAt(a)?1:0));}
let LAND_BACK=null;
function landWin(c){const p=G.p;const js=landTiles(c);LAND_BACK=c;
  const resN=js.filter(j=>HEX.res[j]).length,built=js.filter(j=>impAt(j)).length;
  const rows=js.map(j=>{const im=impAt(j);const I=im&&IMPS[im.k];const ch=im?[]:impChoices(j);const ok=ch.filter(k=>impTechOk(IMPS[k]));
    const st=im?`<b>${I.n}</b>${im.done?(im.broken?' <span style="color:#a33">부서짐</span>':' 가동 중'):` 짓는 중 (${Math.ceil(im.left)}일)`}`:(ch.length?`빈 땅 · 지을 수 있는 것 ${ok.length}/${ch.length}`:'지을 것 없음');
    const o=im&&im.done?impOut(im,j):null;
    return`<tr><td>${TER[HEX.ter[j]].n}${HEX.forest[j]?'·숲':''}</td><td>${HEX.res[j]?`<b style="color:#8a4a10">${HEX.res[j]}</b>`:'-'}</td><td>${st}${o?` · 매달 ${Object.entries(o).map(([g,n])=>`${g} ${n}`).join(', ')}`:''}</td><td><button data-j="${j}">${im?'보기':'개발'}</button></td></tr>`;}).join('');
  openWin(`${c.name} 주변 땅 개발`,`<p class="sub">${c.name}이 거느린 땅 ${js.length}칸 · 특산 ${resN}칸 · 개발 ${built}칸 · 소지금 ${fmt(p.money)}냥</p>
   <p class="note">특산 칸에 시설(인삼밭·광산·염전·차밭 등)을 지으면 매달 특산물이 ${c.name} 장터의 「내 창고」에 쌓인다. 운송부대가 ${c.name}에서 출발하면 창고 물건을 공짜로 싣는다. 지도에서 땅 칸을 직접 눌러도 된다.</p>
   ${js.length?`<div class="tscroll"><table class="tbl"><tr><th>지형</th><th>특산</th><th>상태</th><th></th></tr>${rows}</table></div>`:'<p>이 고을이 거느린 땅이 없다.</p>'}
   ${wareLoad(c.id)?`<button id="ld-ware">내 창고 보기 (${fmt(wareLoad(c.id))}/${fmt(wareCap(c.id))})</button>`:''}`,
   w=>{w.querySelectorAll('[data-j]').forEach(b=>b.addEventListener('click',()=>tileWin(+b.dataset.j)));const wb=w.querySelector('#ld-ware');wb&&wb.addEventListener('click',()=>wareWin(c));});}
// 땅 창에 목록으로 돌아가는 버튼
{const _tw=tileWin;tileWin=function(j){_tw(j);const c=LAND_BACK;const ct=tileCity(j);if(!c||ct!==c)return;const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;
  const b=document.createElement('button');b.textContent=`← ${c.name} 땅 목록`;b.style.marginTop='8px';b.addEventListener('click',()=>landWin(c));body.appendChild(b);};}
// 영지 창(내 고을 목록)에서도 바로 가기
{const _rw=realmWin;realmWin=function(){_rw();const list=owned();const w=$('#win');const tb=w&&w.querySelector('.tbl');if(!tb||!list.length)return;const trs=tb.querySelectorAll('tr');
  trs[0]&&trs[0].insertAdjacentHTML('beforeend','<th>땅</th>');list.forEach((c,i)=>{const tr=trs[i+1];if(!tr)return;const js=landTiles(c);const rn=js.filter(j=>HEX.res[j]).length,bn=js.filter(j=>impAt(j)).length;
    const td=document.createElement('td');td.innerHTML=`<button>개발 ${bn}/${js.length}${rn?` · 특산 ${rn}`:''}</button>`;td.querySelector('button').addEventListener('click',()=>landWin(c));tr.appendChild(td);});};}
{const _cw=cityWin;cityWin=function(ct){_cw(ct);if(ct.owner!=='player')return;const acts=document.querySelector('#win .acts');if(!acts)return;const js=landTiles(ct);const rn=js.filter(j=>HEX.res[j]).length,bn=js.filter(j=>impAt(j)).length;
  const b=document.createElement('button');b.className='act';b.innerHTML=`<span>주변 땅 개발</span><small>땅 ${js.length}칸 · 특산 ${rn}칸 · 개발 ${bn}칸</small>`;b.addEventListener('click',()=>landWin(ct));acts.prepend(b);};}

/* ---------- 영지 수비군 관리: 훈련 · 편입 · 주둔 ---------- */
function garPM(c){return garTrM(c)/0.7;}   // 내 수비군: 훈련 30 = 그대로, 100 = ×1.5
function garMo(){return G.y*12+G.m;}
function garCost(c){return Math.round(c.soldiers*0.5)+30;}
function garGain(c){return Math.max(5,Math.round((8+eff('tac')/15)*(c.bld&&c.bld.includes('camp')?1.5:1)));}
function garCanTrain(c){return c.soldiers>0&&c.gtrMo!==garMo();}
function garTrainOne(c){const p=G.p;if(!garCanTrain(c))return 0;const cost=garCost(c);if(p.money<cost)return 0;p.money-=cost;garTr(c);const g=garGain(c);c.gtr+=g;c.gtrMo=garMo();return g;}
function garWin(){const p=G.p;const draw=()=>{const list=owned();const here=G.cities[p.city];armyStat();
  const tr=list.filter(garCanTrain);const allCost=tr.reduce((s,c)=>s+garCost(c),0);
  openWin('영지 수비군',`<p class="sub">내 고을마다 주둔한 수비군을 관리한다. 훈련은 고을마다 한 달에 한 번, 돈만 들고 주인공이 가지 않아도 된다 (그 고을에 훈련소가 있으면 1.5배). 징병은 각 고을 관아에서 한다. 소지금 ${fmt(p.money)}냥</p>
   ${list.length?`<div class="tscroll"><table class="tbl"><tr><th>고을</th><th>수비군</th><th>훈련도</th><th>훈련</th><th>이동</th></tr>${list.map(c=>{const t=garTr(c);const can=garCanTrain(c);const isHere=here===c;
     return`<tr><td><b>${c.name}</b>${c.bld&&c.bld.includes('camp')?'<small> 훈련소</small>':''}</td><td>${fmt(garDefMen(c))}명${isHere&&armyTotal()?`<br><small>성 병력 ${fmt(c.soldiers)} + 내 군대 ${fmt(armyTotal())}</small>`:''}<br><small>전투력 ×${garPM(c).toFixed(2)}</small></td><td>${statBar('훈련도',t)}</td>
      <td class="tb">${c.soldiers>0?(can?`<button data-gt="${c.id}"${p.money<garCost(c)?' disabled':''}>훈련 ${fmt(garCost(c))}냥<br><small>+${garGain(c)}</small></button>`:'<small>이번 달 훈련함</small>'):'<small>병력 없음</small>'}</td>
      <td class="tb">${isHere?`<div class="tb-row"><button data-gin="${c.id}" data-f="0.5"${c.soldiers<2?' disabled':''}>절반 편입</button><button data-gin="${c.id}" data-f="1"${c.soldiers<1?' disabled':''}>전부 편입</button></div><div class="tb-row"><button data-gout="${c.id}" data-f="0.25"${armyTotal()<4?' disabled':''}>내 군인 1/4 주둔</button><button data-gout="${c.id}" data-f="0.5"${armyTotal()<2?' disabled':''}>절반 주둔</button></div>`:'<small>그 고을에 가면 편입·주둔</small>'}</td></tr>`;}).join('')}</table></div>
   <div class="acts"><button class="act" id="g-all"${!tr.length||p.money<allCost?' disabled':''}><span>모든 수비군 훈련</span><small>${tr.length}곳 · ${fmt(allCost)}냥</small></button></div>`:'<p>영지가 없다.</p>'}
   <p class="note">편입: 수비군을 내 군인(맨손 장정)으로 데려간다. 주둔: 내 군인 일부를 이 고을 수비로 남긴다. 훈련도는 인원 비율로 섞인다. 훈련도 30을 넘으면 매달 1씩 녹슨다.</p>`,w=>{
   w.querySelectorAll('[data-gt]').forEach(b=>b.addEventListener('click',()=>{const c=G.cities[b.dataset.gt];const g=garTrainOne(c);if(g){sfx('march');toast(`${c.name} 수비군 훈련도 +${g}`);}draw();refresh();}));
   const all=w.querySelector('#g-all');all&&all.addEventListener('click',()=>{let n=0;for(const c of owned())if(garTrainOne(c))n++;if(n){sfx('march');toast(`수비군 ${n}곳을 훈련했다`);}draw();refresh();});
   w.querySelectorAll('[data-gin]').forEach(b=>b.addEventListener('click',()=>{const c=G.cities[b.dataset.gin];const n=Math.floor(c.soldiers*+b.dataset.f);if(n<1)return;const a=army();const r0=a.raw||0;const t0=trOf('raw');
     a.raw=r0+n;a.tr.raw=Math.round((t0*r0+garTr(c)*n)/(r0+n));if(a._nk)a._nk.raw=a.raw;c.soldiers-=n;armyStat();toast(`${c.name} 수비군 ${fmt(n)}명을 내 군인으로 편입했다`);draw();refresh();}));
   w.querySelectorAll('[data-gout]').forEach(b=>b.addEventListener('click',()=>{const c=G.cities[b.dataset.gout];const t=armyStat().train||30;const n=splitArmy(+b.dataset.f);if(n<1)return;const s0=c.soldiers;c.gtr=Math.round((garTr(c)*s0+t*n)/(s0+n));c.soldiers=s0+n;armyStat();toast(`내 군인 ${fmt(n)}명을 ${c.name}에 주둔시켰다`);draw();refresh();}));});};draw();}
// 점령하면 남긴 군사의 훈련도를 이어받는다
{const _sz=seize;seize=async function(dst){const before=dst.owner;const t=armyStat().train||30;const r=await _sz(dst);if(dst.owner==='player'&&before!=='player')dst.gtr=Math.round(t);return r;};}
// 매달 녹슮
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{for(const c of owned())if(c.gtr>30)c.gtr=Math.max(30,c.gtr-1);}catch(e){}};}
// 부대 창 · 훈련 창에서 바로 가기
{const _cwg=corpsWin;corpsWin=function(){_cwg();const w=$('#win');const sub=w&&w.querySelector('.sub');if(!sub||w.querySelector('#cv-gar')||!owned().length)return;const b=document.createElement('button');b.id='cv-gar';b.textContent=`영지 수비군 (${owned().length}곳 · ${fmt(owned().reduce((s,c)=>s+c.soldiers,0))}명) →`;b.style.margin='4px 6px 4px 0';b.addEventListener('click',garWin);sub.after(b);};}
{const _twg=trainWin;trainWin=function(){_twg();const w=$('#win');const sub=w&&w.querySelector('.sub');if(!sub||!owned().length)return;const b=document.createElement('button');b.textContent='영지 수비군 훈련 →';b.style.margin='4px 0';b.addEventListener('click',garWin);sub.after(b);};}

/* ---------- 지도 땅 시설: 그려 둔 건물 그림으로 ---------- */
const IMP_SPR={paddy:'myfarm',farm:'myfarm',ginseng:'t_ginseng',mine:'t_mine',quarry:'t_mine',ranch:'ranch',lodge:'hunt',saltpan:'t_saltpan',fishery:'t_fishery',teafield:'t_teafield',silk:'t_silk',cotton:'t_cotton',paper:'t_paper',kiln:'t_kiln',herb:'t_herb',tealumber:'t_lumber',lumber:'t_lumber',barracks:'camp',college:'academy',fair:'market',fort:'t_fort',beacon:'t_beacon',granary:'store'};
['t_ginseng','t_mine','t_saltpan','t_fishery','t_teafield','t_silk','t_cotton','t_paper','t_kiln','t_herb','t_lumber','t_fort','t_beacon'].forEach(n=>{if(!IMG[n])loadImg(n,'img/'+n+'.webp');});
{const _di=drawImp;drawImp=function(g,j,x,y,k){const im=impAt(j);if(!im)return;const I=IMPS[im.k];const sp=IMG[IMP_SPR[im.k]];
  if(!sp||!sp.complete||!sp.naturalWidth)return _di(g,j,x,y,k);
  g.save();const w=HX.W*1.0,h=w*sp.naturalHeight/sp.naturalWidth;
  if(!im.done){g.strokeStyle='rgba(255,230,150,.9)';g.lineWidth=0.35;g.setLineDash([0.8,0.6]);hexPath(g,x,y,HX.R*0.92);g.stroke();g.setLineDash([]);g.globalAlpha=0.5;}
  g.drawImage(sp,x-w/2,y-h*0.62,w,h);g.globalAlpha=1;
  const lb=I.n+(im.done?'':' (공사 중)');g.font=`700 1.05px "Gowun Batang",serif`;const tw=g.measureText(lb).width+0.8;g.fillStyle='rgba(28,18,10,.85)';g.fillRect(x-tw/2,y+h*0.38,tw,1.3);g.fillStyle='#f6e7b8';g.textAlign='center';g.textBaseline='middle';g.fillText(lb,x,y+h*0.38+0.67);
  if(im.broken){g.strokeStyle='#e03020';g.lineWidth=0.5;g.beginPath();g.moveTo(x-1.6,y-1.6);g.lineTo(x+1.6,y+1.6);g.moveTo(x+1.6,y-1.6);g.lineTo(x-1.6,y+1.6);g.stroke();}
  g.restore();};}

/* ---------- 축산 시설: 연구하면 초원·평야·언덕 어디든 (특산 없어도) ---------- */
const LIVE_IMPS={
 cowfarm:{n:'소 목장',live:true,ter:[10,11,16],noForest:true,tech:'animal_1_0',cost:500,days:30,out:{고기:50},city:{agri:2},d:'한우를 놓아 기른다 · 고기와 거름',spr:'t_cowfarm'},
 horsefarm:{n:'말 목장',live:true,ter:[10,11,16],noForest:true,tech:'animal_2_0',cost:900,days:45,out:{말:4},d:'말을 길러 군마·짐말로 쓴다 (말 특산 땅이면 두 배)',spr:'ranch',resBonus:{말:2}},
 pigfarm:{n:'양돈장',live:true,ter:[10,11,16],noForest:true,tech:'animal_1_3',cost:450,days:30,out:{고기:70},city:{agri:1},d:'돼지를 쳐 고기를 얻는다',spr:'t_pigfarm'},
 henfarm:{n:'양계장',live:true,ter:[10,11,16],noForest:true,tech:'animal_1_1',cost:350,days:25,out:{달걀:400,고기:10},d:'닭을 쳐 달걀과 고기를 얻는다',spr:'t_henfarm'},
 silkhouse:{n:'양잠장',live:true,ter:[10,11,16],noForest:true,tech:'animal_1_2',cost:800,days:45,out:{비단:12},d:'뽕나무를 심고 누에를 친다 (비단 특산 땅이면 두 배)',spr:'t_silk',resBonus:{비단:2}},
 beefarm:{n:'양봉장',live:true,ter:[10,11,16],tech:'animal_3_0',cost:600,days:35,out:{꿀:35},city:{agri:1},d:'벌을 쳐 꿀을 뜬다 · 숲 땅에도 놓을 수 있다',spr:'t_beefarm'},
};
Object.assign(IMPS,LIVE_IMPS);for(const[k,v]of Object.entries(LIVE_IMPS)){IMP_SPR[k]=v.spr;if(!IMG[v.spr])loadImg(v.spr,'img/'+v.spr+'.webp');}
{const _ic=impChoices;impChoices=function(j){const out=_ic(j).filter(k=>!IMPS[k].live);if(!HEX.land[j]||HEX.city[j])return out;const t=HEX.ter[j];
  for(const[k,I]of Object.entries(LIVE_IMPS)){if(I.ter&&!I.ter.includes(t))continue;if(I.noForest&&HEX.forest[j])continue;out.push(k);}return out;};}
{const _io=impOut;impOut=function(im,j){const o=_io(im,j);const I=IMPS[im.k];if(o&&I&&I.resBonus&&j!=null&&HEX.res[j]&&I.resBonus[HEX.res[j]]){const r={};for(const[g,n]of Object.entries(o))r[g]=g===HEX.res[j]?n*I.resBonus[HEX.res[j]]:n;return r;}return o;};}

/* ---------- 땅 시설 투자: 다 지은 뒤 단계마다 산출이 는다 (10단계 = 10.5배 · 말 목장 1년 약 500필) ---------- */
const IMP_INV_MAX=10;
function impLv(im){return im&&im.lv||0;}
function impMul(im){return 1+impLv(im)*0.95;}
function impInvCost(im){const I=IMPS[im.k];return Math.round(I.cost*0.6*(impLv(im)+1));}
{const _io=impOut;impOut=function(im,j){const o=_io(im,j);if(!o||!impLv(im))return o;const m=impMul(im);const r={};for(const[g,n]of Object.entries(o))r[g]=Math.round(n*m);return r;};}
{const _tw=tileWin;tileWin=function(j){_tw(j);const im=impAt(j);const ct=tileCity(j);if(!im||!im.done||!ct||ct.owner!=='player')return;const I=IMPS[im.k];if(!I.out)return;
  const w=$('#win');const h=w&&w.querySelector('.win-body h4');if(!h)return;const p=G.p;const lv=impLv(im);const o=impOut(im,j);const yr=Object.entries(o).map(([g,n])=>`${g} ${fmt(n*12)}`).join(', ');
  const box=document.createElement('div');
  if(lv<IMP_INV_MAX){const nx={...im,lv:lv+1};const o2=impOut(nx,j);const cost=impInvCost(im);
    box.innerHTML=`<p>투자 <b>${lv}/${IMP_INV_MAX}단계</b> · 1년에 ${yr}</p><div class="acts"><button class="act" id="ti-inv"${p.money<cost||im.broken?' disabled':''}><span>투자하기 → ${lv+1}단계 · ${fmt(cost)}냥</span><small>매달 ${Object.entries(o2).map(([g,n])=>`${g} ${fmt(n)}`).join(', ')} (1년 ${Object.entries(o2).map(([g,n])=>`${g} ${fmt(n*12)}`).join(', ')})</small></button></div>`;}
  else box.innerHTML=`<p>투자 <b>${lv}/${IMP_INV_MAX}단계 (최대)</b> · 1년에 ${yr}</p>`;
  h.after(box);const b=box.querySelector('#ti-inv');b&&b.addEventListener('click',()=>{const cost=impInvCost(im);if(p.money<cost||impLv(im)>=IMP_INV_MAX)return;p.money-=cost;im.lv=impLv(im)+1;sfx('coins');toast(`${ct.name} ${I.n} ${im.lv}단계`);refresh();tileWin(j);});};}
// 땅 목록에 단계 표시
{const _lw=landWin;landWin=function(c){_lw(c);const w=$('#win');if(!w)return;w.querySelectorAll('[data-j]').forEach(b=>{const im=impAt(+b.dataset.j);if(im&&im.done&&IMPS[im.k].out){const td=b.closest('tr').children[2];td.insertAdjacentHTML('afterbegin',`<span class="pill">Lv${impLv(im)}</span> `);if(impLv(im)<IMP_INV_MAX)b.textContent='보기·투자';}});};}
// 창고가 넘치지 않게: 땅 시설 투자 단계만큼 창고도 넓어진다
{const _wc=wareCap;wareCap=function(cid){let cap=_wc(cid);for(const im of Object.values(imps()))if(im.cid===cid&&im.done)cap+=impLv(im)*500;return cap;};}


/* ---------- 개량종: 연구하면 목장·축사에서 「개량종 들이기」로 산출을 올린다 (공방에서 만들지 않는다) ---------- */
FACTORY_ONLY.add('개량 송아지');
if(TECH.breed){TECH.breed.n='개량 소';TECH.breed.d='튼튼한 한우 씨소. 땅의 소 목장에서 「개량종 들이기」로 고기가 1.6배가 된다.';}
const BREEDS=[
 {id:'breed_pig',n:'개량 돼지',t:1,req:['animal_1_3','breed'],d:'살이 잘 붙는 씨돼지. 양돈장에서 「개량종 들이기」로 고기 1.6배.'},
 {id:'breed_hen',n:'개량 닭',t:1,req:['animal_1_1','breed_pig'],d:'알을 많이 낳는 닭. 양계장에서 「개량종 들이기」로 달걀·고기 1.6배.'},
 {id:'breed_silk',n:'개량 누에',t:1,req:['animal_1_2','breed_hen'],d:'실을 많이 뽑는 누에. 양잠장에서 「개량종 들이기」로 비단 1.6배.'},
 {id:'breed_horse',n:'개량 말',t:2,req:['animal_2_0','breed'],d:'크고 날랜 군마. 말 목장·목장에서 「개량종 들이기」로 말 1.6배.',mil:0.03},
 {id:'breed_bee',n:'개량 벌',t:3,req:['animal_3_0','breed_silk'],d:'꿀을 많이 모으는 벌. 양봉장에서 「개량종 들이기」로 꿀 1.6배.'},
];
for(const b of BREEDS)if(!TECH[b.id]){const t={id:b.id,n:b.n,f:['animal'],t:b.t,d:b.d,city:{agri:1},sp:true,lane:'animal',cat:'prod',req:b.req};if(b.mil)t.mil=b.mil;TECHS.push(t);TECH[t.id]=t;if(CHAINS.animal&&!CHAINS.animal.includes(t.id))CHAINS.animal.push(t.id);}
if(typeof TT!=='undefined'&&TT.cache)TT.cache={};
const BREED_OF={cowfarm:'breed',pigfarm:'breed_pig',henfarm:'breed_hen',silkhouse:'breed_silk',silk:'breed_silk',horsefarm:'breed_horse',ranch:'breed_horse',beefarm:'breed_bee'};
function breedCost(im){return Math.round(IMPS[im.k].cost*1.5);}
{const _io=impOut;impOut=function(im,j){const o=_io(im,j);if(!o||!im||!im.breed)return o;const r={};for(const[g,n]of Object.entries(o))r[g]=Math.round(n*1.6);return r;};}
{const _tw=tileWin;tileWin=function(j){_tw(j);const im=impAt(j);const ct=tileCity(j);const bt=im&&BREED_OF[im.k];if(!im||!im.done||!bt||!ct||ct.owner!=='player')return;const w=$('#win');const h=w&&w.querySelector('.win-body h4');if(!h)return;const p=G.p;const T=TECH[bt];
  const box=document.createElement('div');
  if(im.breed)box.innerHTML=`<p>★ <b>${T.n}</b> 개량종을 기르고 있다 (산출 ×1.6)</p>`;
  else if(!p.techs.includes(bt))box.innerHTML=`<p class="note">생활 연구 「${T.n}」을 마치면 개량종을 들여 산출을 1.6배로 올릴 수 있다.</p>`;
  else{const cost=breedCost(im);box.innerHTML=`<div class="acts"><button class="act" id="ti-breed"${p.money<cost||im.broken?' disabled':''}><span>개량종 들이기 (${T.n}) · ${fmt(cost)}냥</span><small>이 시설의 산출이 1.6배가 된다 (투자 단계와 함께 곱해진다)</small></button></div>`;}
  h.after(box);const b=box.querySelector('#ti-breed');b&&b.addEventListener('click',()=>{const cost=breedCost(im);if(p.money<cost||im.breed)return;p.money-=cost;im.breed=true;sfx('coins');toast(`${ct.name} ${IMPS[im.k].n}: ${T.n} 개량종을 들였다`);refresh();tileWin(j);});};}
{const _lw=landWin;landWin=function(c){_lw(c);const w=$('#win');if(!w)return;w.querySelectorAll('[data-j]').forEach(b=>{const im=impAt(+b.dataset.j);if(im&&im.breed){const td=b.closest('tr').children[2];td.insertAdjacentHTML('afterbegin','<span class="pill">개량</span> ');}});};}

/* ---------- 윗줄: 내 영지 한눈에 ---------- */
(function(){const st=document.createElement('style');st.textContent=`#tb-realm{display:flex;gap:6px;flex-wrap:wrap;align-items:center;cursor:pointer;font-size:13px}#tb-realm .rl{background:rgba(255,240,200,.12);border:1px solid rgba(255,220,150,.35);padding:1px 7px;border-radius:3px;white-space:nowrap}#tb-realm .rl.bad{border-color:#e06050;color:#ffb0a0}#tb-realm .rl b{color:#ffe2a0}`;document.head.appendChild(st);
  const tb=document.getElementById('tb-money');if(tb&&!document.getElementById('tb-realm')){const s=document.createElement('span');s.id='tb-realm';s.title='영지 · 정세 보기';tb.before(s);s.addEventListener('click',()=>{if(UI.busy)return;sfx('click');realmWin();});}})();
function realmBar(){const el=document.getElementById('tb-realm');if(!el)return;const list=(G&&G.cities)?owned():[];if(!list.length){el.hidden=true;el.innerHTML='';return;}el.hidden=false;
  const pop=list.reduce((s,c)=>s+c.pop,0),sol=list.reduce((s,c)=>s+garDefMen(c),0),mind=Math.round(list.reduce((s,c)=>s+c.mind,0)/list.length);
  const low=list.filter(c=>c.mind<30).sort((a,b)=>a.mind-b.mind);
  const each=list.length<=3?list.map(c=>`<span class="rl${c.mind<30?' bad':''}"><b>${c.name}</b> 민심 ${Math.round(c.mind)} · 수비 ${fmt(garDefMen(c))}</span>`).join(''):
    `<span class="rl">영지 <b>${list.length}</b>곳 · 인구 ${fmt(pop)} · 수비 ${fmt(sol)} · 민심 평균 ${mind}</span>${low.length?`<span class="rl bad">민심 낮음: ${low.slice(0,3).map(c=>`${c.name} ${Math.round(c.mind)}`).join(', ')}</span>`:''}`;
  el.innerHTML=(list.length<=3?`<span class="rl">영지 <b>${list.length}</b>곳</span>`:'')+each;}
{const _rf=refresh;refresh=function(){_rf.apply(this,arguments);try{realmBar();}catch(e){}};}

/* ---------- 정화조: 초석 제조 앞 단계 · 위생 + 분뇨를 모아 초석(화약 원료)으로 · 청소부대가 주기적으로 퍼낸다 ---------- */
if(!TECH.septic){const t={id:'septic',n:'정화조',f:['chem'],t:2,d:'고을마다 똥을 모으는 정화조를 묻는다. 위생이 오르고, 모인 분뇨는 청소부대가 주기적으로 퍼내 초석(화약 원료)을 굳힌다. 안 퍼내면 넘쳐서 위생이 떨어진다.',city:{san:6},sp:true,lane:'chem',cat:'prod',req:['chem_1_2']};
  TECHS.push(t);TECH.septic=t;if(CHAINS.chem&&!CHAINS.chem.includes('septic'))CHAINS.chem.push('septic');
  if(TECH.chem_2_0&&!TECH.chem_2_0.req.includes('septic'))TECH.chem_2_0.req.push('septic');if(typeof TT!=='undefined'&&TT.cache)TT.cache={};}
function septicFill(c){return 20+c.size*15;}
function septicCap(c){return septicFill(c)*3;}
function septicMonthly(){const p=G.p;if(!p.techs.includes('septic'))return;const own=owned();if(!own.length)return;
  for(const c of own)c.septic=Math.min(septicCap(c)*1.5,(c.septic||0)+septicFill(c));
  // 청소부대: 100명마다 한 달에 100통을 퍼낸다. 부대가 머무는 고을부터, 그다음 가장 찬 고을 순
  const clean=corpsList().filter(x=>x.k==='clean'&&x.men>0);let cap=clean.reduce((s,x)=>s+x.men,0)/100*100;let dug=0;const done=[];
  const order=own.slice().sort((a,b)=>(clean.some(x=>x.city===b.id)-clean.some(x=>x.city===a.id))||((b.septic||0)-(a.septic||0)));
  for(const c of order){if(cap<=0)break;const k=Math.min(cap,c.septic||0);if(k<=0)continue;c.septic-=k;cap-=k;dug+=k;c.san=clamp(c.san+Math.min(2,k/septicFill(c)),0,100);done.push(c.name);}
  if(dug>0){const salt=p.techs.includes('chem_2_0')?Math.floor(dug/4):0;if(salt){p.prods['초석']=(p.prods['초석']||0)+salt;}
    G.news.push(`청소부대가 ${done.slice(0,4).join('·')}${done.length>4?` 외 ${done.length-4}곳`:''} 정화조 ${fmt(Math.round(dug))}통을 퍼냈다 (위생 +)${salt?` · 초석 ${fmt(salt)}개를 굳혔다`:' · 「초석 제조」를 연구하면 초석을 얻는다'}`);}
  for(const c of own)if((c.septic||0)>septicCap(c)){c.san=clamp(c.san-2,0,100);c.mind=clamp(c.mind-1,0,100);G.news.push(`!${c.name} 정화조가 넘쳐 냄새가 진동한다 (위생 -2 · 민심 -1). 청소부대를 두자`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)try{septicMonthly();}catch(e){console.error(e);}};}
// 부대 창: 청소부대 줄에 정화조 상황
{const _cws=corpsWin;corpsWin=function(){_cws();const p=G.p;if(!p.techs.includes('septic'))return;const w=$('#win');const b=w&&w.querySelector('[data-h="clean"]');const tr=b&&b.closest('tr');if(!tr)return;const own=owned();if(!own.length)return;
  const full=own.filter(c=>(c.septic||0)>septicCap(c)*0.66);const capM=Math.round(corpsMen("clean"));const need=own.reduce((s,c)=>s+septicFill(c),0);
  tr.children[1].insertAdjacentHTML('beforeend',`<small>정화조: 매달 ${fmt(need)}통 쌓임 · 부대가 ${fmt(capM)}통 퍼냄${capM<need?' <b style="color:#b3261e">(모자람)</b>':''}${full.length?` · 가득 찬 곳 ${full.map(c=>c.name).slice(0,3).join(', ')}`:''}</small>`);};}

/* ---------- 인재에게 맡긴 건물: 그 건물 일은 가신이 대신 한다 (내 날짜·체력이 들지 않는다) ---------- */
const DELEG_SKIP=/쉬|휴식|잠자|숙박|과거|승진|왕위|도전|수련|대련|도박|털기|훔치|사냥|구입|맡기기|투자|증설|정하기|학문|독서|등용|모집|혼인|연회/;
function delegOf(id,c){if(!c||c.owner!=='player'&&!(G.p.home||[]).includes(c.id)&&!(G.p.shops||{})[c.id])return mgrOf(c.id,id);return mgrOf(c.id,id);}
function delegOk(id,c,a){const r=delegOf(id,c);return !!r&&!DELEG_SKIP.test(String(a.l));}
// 맡긴 건물에서 열린 하위 창(민원·제조·개발 등)도 그 가신이 맡는다
UI.delegScope=null;
function delegFromWin(){const S=UI.delegScope;const w=$('#win');if(!S||!w||S.cid!==G.p.city)return null;return S.titles.has(w.dataset.title)?retById(S.rid):null;}
{const _ow=openWin;openWin=function(title,html,bind){const r=_ow(title,html,bind);if(UI.delegNext){const S=UI.delegScope&&UI.delegScope.rid===UI.delegNext.id&&UI.delegScope.cid===G.p.city?UI.delegScope:(UI.delegScope={rid:UI.delegNext.id,cid:G.p.city,titles:new Set()});S.titles.add(title);}return r;};}
{const _ob=openBuilding;openBuilding=function(id,quiet){const c=G.cities[G.p.city];const r=c&&mgrOf(c.id,id);UI.delegScope=r?{rid:r.id,cid:c.id,titles:new Set()}:null;const out=_ob(id,quiet);
  // 맡긴 건물: 창 맨 위 제목 옆에 「○○ 위임」
  if(r){const t=document.querySelector('#win .win-title span');if(t&&!t.querySelector('.deleg'))t.insertAdjacentHTML('beforeend',` <small class="deleg" style="font-size:.72em;color:#c9a24a;margin-left:8px">${esc(r.n)} 위임</small>`);}
  return out;};}
{const _ud=useDay;useDay=async function(sta=10){if(!UI.delegate){const r=delegFromWin();if(r)UI.delegate=r;}if(UI.delegate){closeWin();return true;}return _ud(sta);};}
{const _sp=spend;spend=async function(days=1,sta=10){if(!UI.delegate){const r0=delegFromWin();if(r0)UI.delegate=r0;}if(UI.delegate){const r=UI.delegate;UI.delegate=null;toast(`${jo(r.n,'이')} 대신 맡아 했다 · 내 시간은 그대로다`);return;}return _sp(days,sta);};}
{const _pd=passDays;passDays=async function(n){if(UI.delegate)return;return _pd(n);};}
// 맡긴 건물 일에서 싸움이 나면 가신이 대신 싸운다 (가신 무력·전술로 판정 · 내 체력은 그대로)
{const _fg=fight;fight=async function(enemy,label){const r=UI.delegate||delegFromWin();if(!r)return _fg(enemy,label);
  const pow=rS(r,'str')*1.0+rS(r,'tac')*0.4+40;const win=Math.random()<pow*pow/(pow*pow+enemy*enemy);sfx(label==='범'?'tiger':'clash');
  await say(win?`${jo(r.n,'이')} ${jo(label,'과')} 맞붙어 이겼다!`:`${jo(r.n,'이')} ${jo(label,'과')} 맞붙었지만 물러섰다...`);if(win&&typeof grow==='function'&&r.st)r.st.str=Math.min(100,(r.st.str||0)+0.5);return win;};}
// 판정도 가신의 능력치로
{const _sv=solve;solve=async function(c,isId,k){const r=mgrOf(c.id,'gwana');if(!r)return _sv(c,isId,k);const _e=eff;const is=c.issues.find(i=>i.id===isId);const o=is&&ISSUES[is.type].o[k];
  if(o&&o.st&&!o.corps){eff=s=>s===o.st?Math.max(rS(r,s),0):_e(s);}try{UI.delegate=r;return await _sv(c,isId,k);}finally{eff=_e;UI.delegate=null;}};}

/* ---------- 훈련소를 맡기면: 가신이 10일짜리 훈련을 세 번 한다 (내 시간·체력은 안 든다) ---------- */
async function delegDrill(c,r){const p=G.p;const a=army();armyStat();const ks=TRAIN_KEYS().filter(k=>(a[k]||0)>0);if(!ks.length)return say('훈련시킬 병사가 없다.');
  const one=ks.reduce((s,k)=>s+trainCost(k),0);const camp=c.bld.includes('camp');const tot={};let done=0,spent=0;
  for(let i=0;i<3;i++){if(p.money<one)break;p.money-=one;spent+=one;done++;
    for(const k of ks){const gain=Math.max(10,Math.round((16+rS(r,'tac')/8)*(camp?1.5:1)*(1+mgrBonus(r,'camp')*0.5)));a.tr[k]=Math.max(0,trOf(k)+gain);tot[k]=(tot[k]||0)+gain;}
    a.morale=clamp(a.morale+2,0,100);}
  armyStat();if(!done)return say(`훈련 비용 ${fmt(one)}냥이 모자란다.`);sfx('march');if(r.st)r.st.tac=Math.min(100,(r.st.tac||0)+0.5*done);
  await say(`${jo(r.n,'이')} ${c.name} 훈련소에서 열흘짜리 조련을 ${done}번 치렀다. 훈련도 ${Object.entries(tot).map(([k,g])=>`${k==='raw'?'맨손 장정':UNIT[k].n} +${g}`).join(' · ')} · 비용 ${fmt(spent)}냥. 나는 그동안 다른 일을 할 수 있다.${done<3?' (돈이 모자라 다 하지 못했다)':''}`);}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id!=='camp')return A;const r=mgrOf(c.id,'camp');if(!r)return A;const i=A.findIndex(a=>String(a.l).startsWith('사병 훈련'));if(i<0)return A;
  const ks=TRAIN_KEYS().filter(k=>(army()[k]||0)>0);const one=ks.reduce((s,k)=>s+trainCost(k),0);
  A[i]={...A[i],l:`사병 훈련 ×3 (${r.n} 위임 · 10일 훈련 세 번 · 약 ${fmt(one*3)}냥)`,day:0,note:'가신이 대신 조련한다 · 내 시간·체력은 안 든다',fn:()=>delegDrill(c,r)};return A;};}

/* ==================== 묶음 개편 ==================== */
// 1) 내가 머무는 영지에서는 내 군대도 그대로 영지 수비군이다
function garDefMen(c){if(!c)return 0;return c.soldiers+(c.owner==='player'&&G.p.city===c.id?armyTotal():0);}

// 2) 위탁 훈련: 무술도장(무력)·훈련소(전술)·시장(상술)·서원(지력)·주막(화술) — 가신을 맡겨 능력치를 올린다 (내 시간 안 듦)
const RET_TRAIN={dojo:['str','무술'],camp:['tac','전략'],market:['biz','상술'],academy:['int','학문'],tavern:['spe','화술']};
function rtGain(r,id,c){const k=RET_TRAIN[id][0];const v=r.st[k]||0;return Math.max(2,Math.round((100-v)/9))+invLv(c.id,id);}
function rtCost(r,id){const v=r.st[RET_TRAIN[id][0]]||0;return 150+Math.round(v*8);}
function retTrainWin(c,id){const p=G.p;const[k,nm]=RET_TRAIN[id];const mo=G.y*12+G.m;const draw=()=>{
  openWin(`${c.name} ${BUILD[id].n} · ${nm} 위탁 훈련`,`<p class="sub">가신을 맡겨 ${SN[k]}${pp(SN[k],'을')} 키운다. 낮은 가신일수록 많이 오른다 (폐급 인재 갱생). 가신마다 한 달에 한 번 · 내 시간·체력은 들지 않는다. 소지금 ${fmt(p.money)}냥</p>
   ${G.ret.length?`<table class="tbl"><tr><th>가신</th><th>${SN[k]}</th><th></th></tr>${G.ret.slice().sort((a,b)=>(a.st[k]||0)-(b.st[k]||0)).map(r=>{const done=(r.rtm||{})[id]===mo;const g=rtGain(r,id,c),cs=rtCost(r,id);
     return`<tr><td><b>${r.n}</b><small> ${r.job||''}</small></td><td>${statBar(SN[k],Math.round(r.st[k]||0))}</td><td class="tb">${done?'<small>이번 달 훈련함</small>':`<button data-rt="${r.id}"${p.money<cs||(r.st[k]||0)>=100?' disabled':''}>위탁 ${fmt(cs)}냥 · +${g}</button>`}</td></tr>`;}).join('')}</table>`:'<p>가신이 없다.</p>'}`,w=>{
   w.querySelectorAll('[data-rt]').forEach(b=>b.addEventListener('click',()=>{const r=retById(+b.dataset.rt)||G.ret.find(x=>String(x.id)===b.dataset.rt);if(!r)return;const cs=rtCost(r,id);if(p.money<cs)return;p.money-=cs;const g=rtGain(r,id,c);r.st[k]=Math.min(100,(r.st[k]||0)+g);if(!r.rtm)r.rtm={};r.rtm[id]=mo;sfx(id==='dojo'||id==='camp'?'march':'pages');toast(`${r.n} ${SN[k]} +${g}`);refresh();draw();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(RET_TRAIN[id]&&G.ret.length)A.push({l:`인재 위탁 훈련`,note:`${RET_TRAIN[id][1]} · ${SN[RET_TRAIN[id][0]]}`,fn:()=>retTrainWin(c,id),note:'가신 능력치를 올린다 · 내 시간 안 듦'});return A;};}

// 3) 서원을 맡기면 가장 낮은 단계 연구를 알아서 한다 (내 연구와 따로)
function acadAuto(){const p=G.p;const lines=[];for(const key of Object.keys(p.mgr||{})){if(!key.startsWith('academy:'))continue;const cid=key.split(':')[1];const c=G.cities[cid];const r=mgrOf(cid,'academy');if(!c||!r||!c.bld.includes('academy'))continue;
    let pts=Math.round(30+rS(r,'int')*1.2+invLv(cid,'academy')*8);let guard=0;
    while(pts>0&&guard++<5){const av=TECHS.filter(t=>techAvailable(p,t)&&t.id!==G.rt).sort((a,b)=>techCost(a)-techCost(b));const t=av[0];if(!t)break;const need=techCost(t)-(p.research[t.id]||0);const use=Math.min(need,pts);p.research[t.id]=(p.research[t.id]||0)+use;pts-=use;
      if(p.research[t.id]>=techCost(t)){finishTech(t,true);lines.push(`${r.n}(${c.name} 서원) 「${t.n}」`);}}
    if(r.st)r.st.int=Math.min(100,(r.st.int||0)+0.3);}
  if(lines.length)G.news.push(`!서원 연구 완료: ${lines.join(' · ')}`);}

// 4) 주막을 맡기면 인재 등용도 알아서 한다
function tavernAuto(){const p=G.p;for(const key of Object.keys(p.mgr||{})){if(!key.startsWith('tavern:'))continue;const cid=key.split(':')[1];const c=G.cities[cid];const r=mgrOf(cid,'tavern');if(!c||!r||G.ret.length>=9999)continue;
    if(Math.random()>0.55)continue;const cands=[0,1,2].map(()=>makeNpc(c));const sum=n=>Object.values(n.st).reduce((a,b)=>a+b,0);const n=cands.sort((a,b)=>sum(b)-sum(a))[0];
    const v=(rS(r,'cha')+rS(r,'spe'))/2+R(0,40)+p.rank*5;if(v<=(n.pride||50)){G.news.push(`${r.n}(${c.name} 주막)이 ${jo(n.n,'을')} 설득했지만 등용하지 못했다`);continue;}
    const s=sum(n);G.ret.push({id:n.id,n:n.n,job:n.job,st:n.st,loy:R(55,75),sal:Math.round(10+s/25),seed:n.seed,sex:n.sex,age:n.age});G.news.push(`!${r.n}(${c.name} 주막)이 ${jo(n.n,'을')} 가신으로 들였다 (녹봉 월 ${Math.round(10+s/25)}냥)`);}}

// 5) 창고 투자: 보관 갯수 + 상업 / 청소서 투자: 부산물 재활용 / 병원: 위생·이주민·전투 손실 감소
Object.assign(INV_FX,{store:lv=>`이 고을 내 창고 +${fmt(lv*1000)}칸 · 상업이 매달 오른다`,clean:lv=>`부산물 재활용: 매달 초석 ${lv*3} · 목재 ${lv*4} · 철 ${lv*2} · 한지 ${lv*3}이 창고로`,hospital:lv=>`위생 · 이주민 증가 · 전투 손실 -${Math.min(30,5+lv*2)}%`});
{const _wc2=wareCap;wareCap=function(cid){return _wc2(cid)+invLv(cid,'store')*1000+((G.cities[cid]&&G.cities[cid].bld.includes('store'))?2000:0);};}
function bldMonthly2(){const p=G.p;for(const c of Object.values(G.cities)){const b=c.bld;if(!b)continue;
    const sl=invLv(c.id,'store');if(sl)c.biz=clamp(c.biz+0.3*sl,0,100);
    const cl=invLv(c.id,'clean');if(cl&&b.includes('clean')){const w=wareOf(c.id);w['목재']=(w['목재']||0)+cl*4;w['철']=(w['철']||0)+cl*2;w['한지']=(w['한지']||0)+cl*3;p.prods['초석']=(p.prods['초석']||0)+cl*3;}
    if(b.includes('hospital')&&c.owner==='player'){const hl=invLv(c.id,'hospital');c.san=clamp(c.san+0.5+0.15*hl,0,100);c.pop=Math.round(c.pop*(1+0.003*(1+hl*0.3)));}
    if(b.includes('police')&&c.owner==='player'){if(p.techs.includes('adm_1_1'))c.safe=clamp(c.safe+0.3,0,100);if(p.techs.includes('adm_1_2')){c.safe=clamp(c.safe+0.3,0,100);c.mind=clamp(c.mind+0.2,0,100);}}}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)try{bldMonthly2();acadAuto();tavernAuto();campAuto();}catch(e){console.error(e);}};}
{const _md=medSave;medSave=function(){let h=0;for(const c of owned())if(c.bld.includes('hospital'))h+=5+invLv(c.id,'hospital')*2;return _md()*(1-Math.min(0.3,h/100));};}

// 6) 호패법 → 경찰서. 경찰부대는 경찰서가 있는 고을에서 더 잘 한다 (향약·경국대전이 더 보탠다)
BUILD_REQ.police='adm_1_0';
function policeMult(c){if(!c||!c.bld||!c.bld.includes('police'))return 1;let m=1.5;if(G.p.techs.includes('adm_1_1'))m+=0.25;if(G.p.techs.includes('adm_1_2'))m+=0.25;return m+invLv(c.id,'police')*0.05;}
{const _qc=questChance;questChance=function(is,u){const d=ISSUES[is.type];if(d&&(d.qc==='police'||(d.o||[]).some(o=>o.corps==='police'&&['patrol','thug','gang'].includes(is.type)))){const c=Object.values(G.cities).find(x=>x.issues&&x.issues.includes(is));const m=policeMult(c);if(m>1)return Math.min(0.99,_qc(is,u*m)+0.05);}return _qc(is,u);};}
if(TECH.adm_1_0)TECH.adm_1_0.d=(TECH.adm_1_0.d||'')+' · 경찰서를 지을 수 있다 (경찰부대 효과 1.5배)';
if(TECH.adm_1_1)TECH.adm_1_1.d=(TECH.adm_1_1.d||'')+' · 경찰서: 경찰부대 +25%, 치안이 매달 더 오른다';
if(TECH.adm_1_2)TECH.adm_1_2.d=(TECH.adm_1_2.d||'')+' · 경찰서: 경찰부대 +25%, 치안·민심이 매달 더 오른다';

// 7) 훈련소를 맡기면 매달 알아서 10일 훈련을 세 번 한다 (돈은 든다)
function campAuto(){const p=G.p;let best=null;for(const key of Object.keys(p.mgr||{})){if(!key.startsWith('camp:'))continue;const cid=key.split(':')[1];const c=G.cities[cid];const r=mgrOf(cid,'camp');if(c&&r&&c.bld.includes('camp'))if(!best||rS(r,'tac')>rS(best[1],'tac'))best=[c,r];}
  if(!best||!armyTotal())return;const[c,r]=best;const a=army();armyStat();const ks=TRAIN_KEYS().filter(k=>(a[k]||0)>0);const one=ks.reduce((s,k)=>s+trainCost(k),0);let done=0;const tot={};
  for(let i=0;i<3;i++){if(p.money<one)break;p.money-=one;done++;for(const k of ks){const g=Math.max(10,Math.round((16+rS(r,'tac')/8)*1.5*(1+mgrBonus(r,'camp')*0.5)));a.tr[k]=trOf(k)+g;tot[k]=(tot[k]||0)+g;}a.morale=clamp(a.morale+2,0,100);}
  armyStat();if(done)G.news.push(`${r.n}(${c.name} 훈련소)이 이번 달 10일 훈련을 ${done}번 치렀다 · 훈련도 ${Object.entries(tot).map(([k,g])=>`${k==='raw'?'맨손':UNIT[k].n} +${g}`).join(' · ')} · 비용 ${fmt(one*done)}냥`);}

// 8) 운송부대: 노선(출발·도착 고을) 바꾸기
function routeWin(c,v){const p=G.p;const a=G.cities[v.from],b=G.cities[v.to];const opts=(sel,ex)=>Object.values(G.cities).filter(x=>x.bld&&x.bld.includes('market')&&canTradeTo(x)).sort((x,y)=>x.name.localeCompare(y.name,'ko')).map(x=>`<option value="${x.id}"${x.id===sel?' selected':''}>${x.name} (${x.prov||nationName(x.owner)})</option>`).join('');
  openWin('운송부대 노선 바꾸기',`<p class="sub">지금 노선: <b>${a.name} → ${b.name}</b> (${cvDays(v)}일 길) · ${v.prep?'대기 중이라 바로 바뀐다':'운행 중이라 이번 길을 마치면 새 노선으로 다닌다'}</p>
   <div class="tb-row" style="gap:6px;align-items:center;margin:6px 0"><span>출발</span><select id="rt-a" style="flex:1;padding:4px">${opts(v.from)}</select></div>
   <div class="tb-row" style="gap:6px;align-items:center;margin:6px 0"><span>도착</span><select id="rt-b" style="flex:1;padding:4px">${opts(v.to)}</select></div>
   <div class="acts"><button class="act" id="rt-ok"><span>이 노선으로 바꾸기</span></button><button class="act" id="rt-back"><span>돌아가기</span></button></div>`,w=>{
   w.querySelector('#rt-back').addEventListener('click',()=>caravanWin(c));
   w.querySelector('#rt-ok').addEventListener('click',()=>{const fa=w.querySelector('#rt-a').value,fb=w.querySelector('#rt-b').value;if(fa===fb)return toast('출발과 도착이 같다');const r=findPath(fa,fb);if(!r||!isFinite(r.days))return toast('그 두 고을 사이에 길이 없다');
     const nr={from:fa,to:fb,days:r.days,sea:r.path.some((id,i)=>i&&adj(r.path[i-1]).some(([u,e])=>u===id&&e.sea))};
     if(v.prep){if(fa!==v.from&&v.hold&&v.hold.n){caravanUnload(v);}Object.assign(v,nr);v.lastBuy=null;toast(`노선을 ${G.cities[fa].name} → ${G.cities[fb].name}로 바꿨다`);}else{v.nextRoute=nr;toast(`이번 길을 마치면 ${G.cities[fa].name} → ${G.cities[fb].name}로 다닌다`);}
     refresh();caravanWin(c);});});}
{const _cwr=caravanWin;caravanWin=function(c){_cwr(c);const w=$('#win');if(!w)return;const list=G.p.caravans||[];w.querySelectorAll('table.tbl tr').forEach((tr,i)=>{const v=list[i];const b=tr.querySelector('td b');if(!v||!b||!/→/.test(b.textContent))return;b.style.cursor='pointer';b.style.textDecoration='underline dotted';b.title='눌러서 노선 바꾸기';b.insertAdjacentHTML('afterend',' <button class="mini-btn" data-route="'+i+'">노선 ✎</button>');});
  w.querySelectorAll('[data-route]').forEach(x=>x.addEventListener('click',e=>{e.stopPropagation();routeWin(c,list[+x.dataset.route]);}));
  w.querySelectorAll('table.tbl td b').forEach(b=>{const tr=b.closest('tr');const bt=tr&&tr.querySelector('[data-route]');if(bt)b.addEventListener('click',()=>bt.click());});};}
{const _ms=monthlyStock;monthlyStock=function(){_ms();for(const v of (G&&G.p&&G.p.caravans)||[])if(v.nextRoute){Object.assign(v,v.nextRoute);v.nextRoute=null;v.lastBuy=null;}};}

// 9) 땅 시설: 병영·장시·서원 분원·창고도 10단계 투자 / 농장·목장 투자는 둘레 칸 산출도 올린다
const FARMISH=new Set(['paddy','farm','ranch','cowfarm','horsefarm','pigfarm','henfarm','silkhouse','beefarm']);
{const _io=impOut;impOut=function(im,j){const o=_io(im,j);if(!o||j==null||!HEX)return o;const c=j%HEX.cols,r=(j/HEX.cols)|0;let b=0;for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(c,r,k));if(jj<0)continue;const n=impAt(jj);if(n&&n.done&&FARMISH.has(n.k)&&impLv(n))b+=0.03*impLv(n);}if(!b)return o;const out={};for(const[g,v]of Object.entries(o))out[g]=Math.round(v*(1+b));return out;};}
const SP_INV={barracks:lv=>`매달 병력 +${Math.round(60*(1+lv*0.95))}`,fair:lv=>`매달 장세 +${Math.round(40*(1+lv*0.95))}냥`,college:lv=>`국가 연구력 +${Math.round(5*(1+lv*0.95))}`,granary:lv=>`창고 +${fmt(3000+lv*1000)}칸`};
{const _tw=tileWin;tileWin=function(j){_tw(j);const im=impAt(j);const ct=tileCity(j);if(!im||!im.done||!ct||ct.owner!=='player')return;const I=IMPS[im.k];if(I.out||!SP_INV[im.k])return;
  const w=$('#win');const h=w&&w.querySelector('.win-body h4');if(!h)return;const p=G.p;const lv=impLv(im);const box=document.createElement('div');
  if(lv<IMP_INV_MAX){const cost=impInvCost(im);box.innerHTML=`<p>투자 <b>${lv}/${IMP_INV_MAX}단계</b> · 지금 ${SP_INV[im.k](lv)}</p><div class="acts"><button class="act" id="ti-inv2"${p.money<cost||im.broken?' disabled':''}><span>투자하기 → ${lv+1}단계 · ${fmt(cost)}냥</span><small>${SP_INV[im.k](lv+1)}</small></button></div>`;}
  else box.innerHTML=`<p>투자 <b>${lv}/${IMP_INV_MAX}단계 (최대)</b> · ${SP_INV[im.k](lv)}</p>`;
  h.after(box);const b=box.querySelector('#ti-inv2');b&&b.addEventListener('click',()=>{const cost=impInvCost(im);if(p.money<cost||impLv(im)>=IMP_INV_MAX)return;p.money-=cost;im.lv=impLv(im)+1;sfx('coins');toast(`${ct.name} ${I.n} ${im.lv}단계`);refresh();tileWin(j);});};}
function spImpMonthly(){let inc=0;for(const im of Object.values(imps())){if(!im.done||im.broken||im.lost||!impLv(im))continue;const ct=G.cities[im.cid];if(!ct||ct.owner!=='player')continue;const lv=impLv(im);
  if(im.k==='barracks')ct.soldiers+=Math.round(60*lv*0.95);if(im.k==='fair')inc+=Math.round(40*lv*0.95);}
  if(inc){G.p.money+=inc;G.news.push(`장시 투자 장세 +${fmt(inc)}냥`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p&&typeof HEX!=='undefined'&&HEX)try{spImpMonthly();}catch(e){}};}
{const _nr=nationalResearch;nationalResearch=function(){let s=_nr();for(const im of Object.values(G.imps||{}))if(im.k==='college'&&im.done&&!im.broken&&!im.lost&&impLv(im))s+=Math.round(5*impLv(im)*0.95);return s;};}
{const _wc3=wareCap;wareCap=function(cid){let cap=_wc3(cid);for(const im of Object.values(imps()))if(im.cid===cid&&im.k==='granary'&&im.done)cap+=impLv(im)*1000;return cap;};}

// 10) 발명품 값 올리기 (대체로 두 배, 몇몇은 따로 정한 값)
(function(){const SET={'양수기':390,'비누':100,'쪽빛 염료':350,'정제염':100,'상감 그릇':300,'나전칠기':50,'천일염':50};
  for(const t of TECHS){if(!t.prod||t.prod._px)continue;const pr=t.prod;pr._px=1;if(SET[pr.n]!=null){pr.price=SET[pr.n];pr.cost=Math.max(Math.round(pr.cost*1.5),Math.round(pr.price*0.2));}else{pr.price=Math.round(pr.price*2);pr.cost=Math.round(pr.cost*1.5);}}})();

// 11) 목장 효과음: 소·닭·말·벌·돼지가 제각각
Object.assign(SND.sfx,{moo:'snd/sfx_moo.mp3',hen:'snd/sfx_hen.mp3',bee:'snd/sfx_bee.mp3'});
function animalSnd(k){return{cattle:'moo',cowfarm:'moo',chicken:'hen',henfarm:'hen',pig:'boar',pigfarm:'boar',horse:'neigh',horsefarm:'neigh',bee:'bee',beefarm:'bee',silk:'rooster',silkhouse:'rooster',field:'rooster',paddy:'rooster'}[k]||'rooster';}
if(!SND.sfx.neigh)SND.sfx.neigh=(SND.bt&&SND.bt.horse)||'snd/bt_horse.mp3';
BLD_AMB.ranch=()=>{const c=G.cities[G.p.city];const e=(G.p.estates||{})[c&&c.id]||{};const ks=Object.keys(e).filter(k=>e[k]>0&&ESTATE[k]&&ESTATE[k].kind==='ranch');return animalSnd(ks.length?pick(ks):pick(['cattle','chicken','pig']));};

/* ---------- 영지 물자를 수도(가장 발전한 내 고을)로 매달 자동으로 모은다 ---------- */
function capitalCity(){const p=G.p;const own=owned();if(!own.length)return null;if(p.capital&&G.cities[p.capital]&&G.cities[p.capital].owner==='player')return G.cities[p.capital];
  const score=c=>c.size*1e4+(c.biz+c.agri+c.edu+c.san)*10+c.pop/POPK/1000;return own.slice().sort((a,b)=>score(b)-score(a))[0];}
{const _wc4=wareCap;wareCap=function(cid){const cap=capitalCity();return _wc4(cid)+(cap&&cap.id===cid?30000:0);};}
const HAUL_KEEP=new Set(['쌀','고기','달걀','과일','건어물','꿀']); // 식량은 그 고을에 남긴다
function haulMonthly(){const p=G.p;if(p.autoHaul===false)return;const cap=capitalCity();if(!cap)return;const own=owned().filter(c=>c.id!==cap.id);if(!own.length)return;
  const dst=wareOf(cap.id);const moved={};let left=false;
  for(const c of own){const src=(p.ware||{})[c.id];if(!src)continue;for(const[g,n]of Object.entries(src)){if(!(n>0)||HAUL_KEEP.has(g))continue;const room=Math.max(0,wareCap(cap.id)-wareLoad(cap.id));const k=Math.min(n,room);if(k<n)left=true;if(k<=0)continue;src[g]-=k;if(!src[g])delete src[g];dst[g]=(dst[g]||0)+k;moved[g]=(moved[g]||0)+k;}}
  const m=Object.entries(moved);if(m.length)G.news.push(`영지 물자를 수도 ${jo(cap.name,'으로')} 옮겼다 (식량 제외): ${m.map(([g,n])=>`${g} ${fmt(n)}`).join(' · ')}${left?' (수도 창고가 가득 차 일부는 남았다)':''}`);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)try{haulMonthly();}catch(e){console.error(e);}};}
// 영지 창: 수도 고르기 · 자동 운반 켜고 끄기
{const _rw2=realmWin;realmWin=function(){_rw2();const own=owned();if(own.length<1)return;const w=$('#win');const tb=w&&w.querySelector('.tbl');if(!tb)return;const p=G.p;const cap=capitalCity();
  const box=document.createElement('div');box.innerHTML=`<h4>수도와 물자 모으기</h4><div class="tb-row" style="gap:8px;align-items:center;flex-wrap:wrap"><span>수도</span><select id="cap-sel" style="padding:4px"><option value="">자동 (가장 발전한 고을 · 지금 ${cap?cap.name:'-'})</option>${own.map(c=>`<option value="${c.id}"${p.capital===c.id?' selected':''}>${c.name}</option>`).join('')}</select>
   <label style="display:flex;gap:4px;align-items:center"><input type="checkbox" id="cap-auto"${p.autoHaul!==false?' checked':''}> 매달 영지 창고 물자(식량 빼고)를 수도로 옮긴다</label></div>
   <p class="note">수도 창고는 3만 칸 더 넓다. 영지 시설·목장 등에서 난 물건(쌀·고기·달걀·과일·건어물·꿀 같은 식량은 그 고을에 남는다)이 다음 달 초에 수도 ${cap?cap.name:''} 장터의 「내 창고」로 모인다. 운송부대가 수도에서 출발하면 창고 물건을 공짜로 싣는다.</p>`;
  tb.after(box);box.querySelector('#cap-sel').addEventListener('change',e=>{p.capital=e.target.value||null;toast(`수도: ${capitalCity().name}`);realmWin();});box.querySelector('#cap-auto').addEventListener('change',e=>{p.autoHaul=e.target.checked;toast(p.autoHaul?'물자를 수도로 모은다':'물자 자동 운반을 껐다');});};}

/* ---------- 건설 창: 연구가 모자라 못 짓는 건물도 보여 준다 ---------- */
function lockedBuilds(c){const p=G.p;return Object.keys(BUILD_COST).filter(b=>!c.bld.includes(b)&&BUILD[b]&&BUILD_REQ[b]&&!p.techs.includes(BUILD_REQ[b])&&(b!=='port'||c.port)&&(b!=='shipyard'||typeof coastPort!=='function'||coastPort(c)));}
{const _ow2=openWin;openWin=function(title,html,bind){const c=G&&G.p&&G.cities[G.p.city];if(c&&title===`${c.name} 건설`){const L=lockedBuilds(c);if(L.length){const p=G.p;
    html+=`<h4 style="margin-top:10px">연구하면 지을 수 있는 건물</h4><table class="tbl">${L.map(b=>{const t=TECH[BUILD_REQ[b]];const cat=t?(TCATS.find(x=>x[2].includes(t.lane||(t.f&&t.f[0])))||[])[1]:'';const ready=t&&techAvailable(p,t);
      return`<tr><td><b style="color:#8a7a60">${BUILD[b].n}</b></td><td>${fmt(BUILD_COST[b])}냥</td><td><small style="color:#b3261e">「${t?t.n:BUILD_REQ[b]}」 연구 필요${cat?` (${cat} · ${ERA_N[t.t]||''})`:''}${ready?' · 지금 연구할 수 있다':''}</small></td><td><button disabled>잠김</button></td></tr>`;}).join('')}</table>`;}}
  return _ow2(title,html,bind);};}

/* ---------- 한양 수비 1만 · 공격하면 주변 같은 편 고을에서 원군 ---------- */
function reinfPlan(dst){if(!dst||dst.owner==='player')return[];const out=[];for(const[id]of adj(dst.id)){const x=G.cities[id];if(!x||x===dst||x.owner!==dst.owner)continue;const n=Math.floor(Math.max(0,x.soldiers-100)*0.3);if(n>=50)out.push([x,n]);}return out;}
function hy10k(){try{const h=G&&G.cities&&G.cities.hanyang;if(h&&h.owner!=='player'&&h.soldiers<10000)h.soldiers=10000;}catch(e){}}
{const _sg=startGame;startGame=function(...a){const r=_sg.apply(this,a);hy10k();return r;};}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{const h=G.cities.hanyang;if(h&&!G.flags.hy10k){hy10k();G.flags.hy10k=1;}if(h&&h.owner==='joseon'&&h.soldiers<10000)h.soldiers=Math.min(10000,h.soldiers+300);}catch(e){}};}

/* ==================== 묶음 개편 2 ==================== */
// 승리 나레이션 없애기 · 임금은 과거 응시 없음 · 대사창은 화면 아무 데나 눌러도 넘어간다
{const _vo=voice;voice=function(k){if(k==='win')return;return _vo(k);};}
{const _ba=bActions;bActions=function(id,c){let A=_ba(id,c);if(G.king)A=A.filter(a=>!/과거 응시/.test(String(a.l)));return A;};}
document.addEventListener('pointerdown',e=>{const m=document.getElementById('msg');if(!m||m.hidden||m.contains(e.target))return;if(m._options)return;if(e.target.closest&&e.target.closest('.mg1207,[class*="1211-screen"]'))return;e.stopPropagation();e.preventDefault();msgClick();},true);
// 도시 점령은 조금 더 어렵게: 수비군 전투력 2배
{const _gp2=garrisonPower;garrisonPower=function(c,mix){return _gp2(c,mix)*2;};}
{const _es2=enemySquads;enemySquads=function(T,str){const out=_es2(T,str);if(T&&T.key==='garrison')for(const s of out)s.pow*=2;return out;};}
// 출병: 이웃 고을만이 아니라 길로 이어진 가까운 적지(15일 이내)도 칠 수 있다
attackWin=function(c){const tg=Object.values(G.cities).filter(x=>x.owner!=='player').map(x=>[x,findPath(c.id,x.id)]).filter(([,r])=>r&&isFinite(r.days)&&r.days<=15).sort((a,b)=>a[1].days-b[1].days).slice(0,16);
  openWin(`${c.name}에서 출병`,`<p class="sub">길로 15일 안에 닿는 적지를 칠 수 있다. <b>내 군인부대 ${fmt(armyTotal())}명이 나가 싸우고, 수비군 ${fmt(c.soldiers)}명은 고을에 남는다.</b> 군사력 배율 ×${milMult().toFixed(2)} · 전술 ${eff('tac')}</p>${tg.length?`<table class="tbl">${tg.map(([x,r])=>`<tr><td><b>${x.name}</b><small> ${nationName(x.owner)} · ${r.days}일</small></td><td>수비 ${fmt(x.soldiers)}</td><td>성벽 ${Math.round(x.wall)}</td><td><button data-t="${x.id}">진군</button></td></tr>`).join('')}</table>`:'<p>가까운 적지가 없다.</p>'}`,w=>{
   w.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{closeWin();await seize(G.cities[b.dataset.t]);}finally{UI.busy=false;refresh();}}));});};
// 온실은 연구해야 살 수 있다 (버그 고침)
{const _gh=ghWin;ghWin=function(c){if(!G.p.techs.includes('greenhouse')){say(`유리 온실은 「${TECH.greenhouse?TECH.greenhouse.n:'유리 온실'}」을 연구해야 지을 수 있다.`);return;}return _gh(c);};}
// 운송부대 창은 옆으로 넓게
(function(){const st=document.createElement('style');st.textContent='#win.wide{width:min(1180px,calc(100% - 24px))}#win.wide .tbl td{vertical-align:middle}';document.head.appendChild(st);})();
{const _ow3=openWin;openWin=function(title,html,bind){const r=_ow3(title,html,bind);const w=document.getElementById('win');if(w)w.classList.toggle('wide',/운송|장터 · 운송|상단|무역|외교|회의/.test(title));return r;};}

// 시설 투자비: 1단계 1만 냥, 단계마다 두 배
invCost=function(id,lv){return 10000*Math.pow(2,lv);};
// 사냥터 투자: 모피·고기에 약재도
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{for(const[cid,inv]of Object.entries(G.p.binv||{})){const lv=inv.hunt||0;if(!lv)continue;const w=wareOf(cid);w['약재']=(w['약재']||0)+lv*4;}}catch(e){}};}
Object.assign(INV_FX,{hunt:lv=>`매달 모피 ${lv*5} · 고기 ${lv*8} · 약재 ${lv*4}이 내 창고로`,market:lv=>`이 고을 상업이 오르고, 특산물 생산량 +${lv*15}%${lv>=3?` · 새 특산물 ${Math.floor(lv/3)}가지`:''} · 운송부대가 이 고을에서 팔면 +${lv*2}%`,gwana:lv=>`내 영지 세수 +${lv*5}% · 민심 · 영향력 칸 +${(lv>=4?1:0)+(lv>=8?1:0)}`});
// 시장 투자: 특산물 양이 늘고, 3단계마다 새 특산물
{const _sb=stockBase;stockBase=function(c,g){const v=_sb(c,g);const lv=invLv(c.id,'market');return lv&&c.goods&&c.goods.includes(g)?Math.round(v*(1+lv*0.15)):v;};}
function marketSpecials(){for(const c of Object.values(G.cities)){const lv=invLv(c.id,'market');const want=Math.floor(lv/3);c.newSp=c.newSp||[];while(c.newSp.length<want){const cand=Object.keys(GOODS).filter(g=>!c.goods.includes(g)&&!c.demand.includes(g));if(!cand.length)break;const g=pick(cand);c.goods.push(g);c.newSp.push(g);if(c.stock)c.stock[g]=Math.round((c.stock[g]||0)+stockBase(c,g)*0.5);G.news.push(`!${c.name} 시장 투자로 새 특산물 「${g}」${pp(g,'이')} 나기 시작했다`);}}}
// 관아 투자로 영향력(땅) 칸이 넓어진다
function terrUpdate(){let ch=false;for(const c of Object.values(G.cities)){const lv=c.owner==='player'?invLv(c.id,'gwana'):0;const t=(lv>=4?1:0)+(lv>=8?1:0);if((c.terr||0)!==t){c.terr=t;ch=true;}}if(ch&&typeof hexOwners==='function'&&HEX)hexOwners(true);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{marketSpecials();terrUpdate();}catch(e){console.error(e);}};}
{const _iv=investIn;investIn=async function(id,c){await _iv(id,c);try{marketSpecials();terrUpdate();}catch(e){}};}

// 연구 속도: 내 분야 발명 한 달 · 다른 분야 두 달 (치트 모드는 설정에서)
function cheatOn(){return !!(G&&G.settings&&G.settings.cheat);}
{const _ed=estDays;estDays=function(t){if(cheatOn())return Math.max(1,Math.round(_ed(t)/3));const p=G.p;const pf=profById(p.prof);const mine=pf.fields.includes('all')||t.f.some(f=>pf.fields.includes(f));const left=1-Math.min(0.9,(p.research[t.id]||0)/techCost(t));return Math.max(3,Math.min(typeof researchSpan==='function'?researchSpan(t).cap:999,Math.round((mine?30:60)*left*(p.known.includes(t.id)?0.5:1))));};}
{const _nr2=nationalResearch;nationalResearch=function(){return Math.round(_nr2()*(cheatOn()?3:0.35));};}
{const _sw=settingsWin;settingsWin=function(){_sw();const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;const box=document.createElement('div');box.id='st-cheatbox';box.style.display=UI.cheatShow?'':'none';box.innerHTML=`<h4>테스트</h4><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="st-cheat"${cheatOn()?' checked':''}> 치트 모드 (연구가 매우 빠르다 · 테스트용)</label>`;body.appendChild(box);box.querySelector('#st-cheat').addEventListener('change',e=>{if(!G.settings)G.settings={};G.settings.cheat=e.target.checked;toast(e.target.checked?'치트 모드 켬':'치트 모드 끔');});};}

// 분식집·편의점: 공방에서 만든 먹거리를 알아서 가져가 판다
const SNACK_FOOD=new Set(['국밥','떡','된장','김치','막걸리','두부','고추장','냉면','약과','빵','라면','과자','도시락','김밥','삼각김밥','통조림','아이스크림']);
function snackSell(){const p=G.p;const shops=[];for(const c of owned())for(const b of ['snack','conv'])if(c.bld.includes(b))shops.push([c,b]);if(!shops.length)return;let got=0,n=0;const sold={};
  for(const[c,b]of shops){let cap=150+invLv(c.id,b)*60;for(const t of TECHS){if(cap<=0)break;if(!t.prod||!SNACK_FOOD.has(t.prod.n))continue;const have=p.prods[t.prod.n]||0;if(have<=0)continue;const k=Math.min(have,cap);p.prods[t.prod.n]-=k;cap-=k;n+=k;const m=Math.round(prodPrice(c,t)*1.1)*k;got+=m;sold[t.prod.n]=(sold[t.prod.n]||0)+k;}}
  if(got){p.money+=got;G.news.push(`분식집·편의점이 공방 먹거리를 팔았다: ${Object.entries(sold).map(([g,k])=>`${g} ${fmt(k)}`).join(' · ')} → +${fmt(got)}냥`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{snackSell();}catch(e){console.error(e);}};}

// 경찰부대: 내 영지를 노리는 도적부터 잡으러 간다. 없으면 고을마다 나눠 순찰
function policeMonthly(){const p=G.p;const men=corpsMen('police');if(men<100)return;const own=owned();if(!own.length)return;let force=men;const done=[];
  const ths=threats().filter(th=>['bandit','cbandit','wako','cpirate'].includes(th.k)&&G.cities[th.to]&&G.cities[th.to].owner==='player').sort((a,b)=>b.str-a.str);
  for(const th of ths){if(force<100)break;const c=G.cities[th.to];const pw=force/100*30*policeMult(c);const need=th.str*(THREATS[th.k].pow||1);if(pw>=need*0.8||Math.random()<pw/(need+1)){G.threats.splice(G.threats.indexOf(th),1);force-=Math.min(force,Math.ceil(need/30/policeMult(c))*100);done.push(`${c.name} 근처 ${THREATS[th.k].n}`);c.safe=clamp(c.safe+2,0,100);p.fame+=1;}}
  if(done.length)G.news.push(`!경찰부대가 출동해 ${done.join(', ')}을 소탕했다`);
  if(force>=100){const per=force/own.length/100;for(const c of own)c.safe=clamp(c.safe+0.3*per*policeMult(c),0,100);G.news.push(`경찰부대 ${fmt(force)}명이 영지 ${own.length}곳을 나눠 순찰했다 (치안 +)`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{policeMonthly();}catch(e){console.error(e);}};}

// 바다 칸 개발 (어장·양식장) · 특산이 없는 땅에도 특산 시설 (산출 절반)
Object.assign(IMPS,{seafarm:{n:'양식장',sea:true,tech:null,cost:500,days:30,out:{건어물:90,소금:30},d:'바다에 그물 우리를 쳐 물고기와 소금을 거둔다'},seafish:{n:'바다 어장',sea:true,tech:null,cost:350,days:25,out:{건어물:110},d:'앞바다에 그물을 놓는다'}});
IMP_SPR.seafarm='t_fishery';IMP_SPR.seafish='t_fishery';
const ANYLAND={ranch:{ter:[10,11,16]},lodge:{ter:[10,11,13,15,16,17]},ginseng:{ter:[10,11,16]},teafield:{ter:[10,11,16,17]},silk:{ter:[10,11]},cotton:{ter:[10,11]},paper:{ter:[10,11,16]},kiln:{ter:[10,11,16]},herb:{ter:[10,11,15,16]},tealumber:{ter:[10,11,13,15,16],forest:true},mine:{ter:[16,17]},fishery:{coast:true},saltpan:{coast:true}};
function nearSea(j){const c=j%HEX.cols,r=(j/HEX.cols)|0;for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(c,r,k));if(jj>=0&&!HEX.land[jj])return true;}return false;}
{const _ic2=impChoices;impChoices=function(j){if(!HEX.land[j]){if(HEX.own[j]>=0)return['seafarm','seafish'];return[];}const out=_ic2(j);if(HEX.res[j]||HEX.city[j])return out;const t=HEX.ter[j];
  for(const[k,cnd]of Object.entries(ANYLAND)){if(out.includes(k))continue;if(cnd.ter&&!cnd.ter.includes(t))continue;if(cnd.forest&&!HEX.forest[j])continue;if(cnd.coast&&!nearSea(j))continue;out.push(k);}return out;};}
{const _io3=impOut;impOut=function(im,j){const o=_io3(im,j);if(!o)return o;const I=IMPS[im.k];if(j!=null&&HEX&&HEX.land[j]&&!HEX.res[j]&&I&&I.res&&!I.gen){const r={};const r0=[].concat(I.res)[0];for(const[g,v]of Object.entries(o)){const key=(g==='undefined'||!GOODS[g])?r0:g;r[key]=(r[key]||0)+Math.max(1,Math.round(v*0.5));}return r;}return o;};}

// 외국 고을과의 교역: 영지가 있으면 가능하고 이익이 크다
{const _crm=cvRetMult;cvRetMult=function(v){const m=_crm(v);const b=G.cities[v.to];return b&&isForeign(b)&&owned().length?m*1.3:m;};}

/* ==================== 조선소: 전투선 · 수송선 (대항해시대 배 참고) ==================== */
const SHIPS=[
 {k:'hyeop',n:'협선',tech:'sea_1_0',cap:100,pow:1,cost:1500,d:'노 젓는 작은 싸움배 · 병사 100명'},
 {k:'panok',n:'판옥선',tech:'sea_1_0',cap:200,pow:3,cost:4000,d:'2층 갑판의 조선 주력 전함 · 병사 200명'},
 {k:'turtle',n:'거북선',tech:'sea_2_0',cap:150,pow:8,cost:9000,d:'철갑 덮개와 용머리 화포 · 병사 150명'},
 {k:'junk',n:'정크',tech:'sea_1_2',cap:500,pow:2,cost:6000,d:'대륙의 큰 돛배 · 병사 500명'},
 {k:'carrack',n:'카락',tech:'sea_3_0',cap:800,pow:4,cost:12000,d:'높은 선루의 대형 범선 · 병사 800명'},
 {k:'galleon',n:'갤리온',tech:'sea_3_1',cap:1000,pow:6,cost:18000,d:'원양을 건너는 대형 전열 범선 · 병사 1,000명'},
 {k:'frigate',n:'프리깃',tech:'sea_4_1',cap:600,pow:10,cost:22000,d:'빠르고 포가 많은 쾌속 전함 · 병사 600명'},
 {k:'steam',n:'증기선',tech:'steamship',cap:1500,pow:8,cost:30000,d:'바람 없이 달리는 증기선 · 병사 1,500명'},
 {k:'iron',n:'철갑함',tech:'ironclad',cap:1200,pow:18,cost:45000,d:'쇠로 덮은 포함 · 병사 1,200명'},
 {k:'troop',n:'대형 수송함',tech:'sea_5_1',cap:5000,pow:3,cost:50000,d:'철선 수송함 · 병사 5,000명'}];
const SHIP=Object.fromEntries(SHIPS.map(s=>[s.k,s]));
SHIPS.forEach(s=>loadImg('ship_'+s.k,'img/ship_'+s.k+'.webp'));
function fleet(){const p=G.p;if(!p.fleet)p.fleet={};return p.fleet;}
function fleetCap(){return Object.entries(fleet()).reduce((a,[k,n])=>a+(SHIP[k]?SHIP[k].cap*n:0),0);}
function fleetPow(){return Object.entries(fleet()).reduce((a,[k,n])=>a+(SHIP[k]?SHIP[k].pow*n:0),0);}
function fleetN(){return Object.values(fleet()).reduce((a,n)=>a+n,0);}
// 내 영지 조선소·투자·함대가 많을수록 뱃길이 싸고 빠르다 (운송부대·군대 모두)
function seaBonus(){let b=0;for(const c of owned())if(c.bld.includes('shipyard'))b+=0.05+invLv(c.id,'shipyard')*0.02;b+=Math.min(0.2,fleetN()*0.01);return Math.min(0.5,b);}
{const _tc3=tripCost;tripCost=function(v){const c=_tc3(v);return v.sea?Math.round(c*(1-seaBonus())):c;};}
{const _cd=cvDays;cvDays=function(v){const d=_cd(v);return v.sea?Math.max(1,Math.round(d*(1-seaBonus()*0.6))):d;};}
function pathSea(pth){if(!pth||!pth.path)return false;for(let i=1;i<pth.path.length;i++){const e=adj(pth.path[i-1]).find(([u])=>u===pth.path[i]);if(e&&e[1].sea)return true;}return false;}
function fleetCheck(pth,dst){const sea=pathSea(pth);const cap=fleetCap(),men=armyTotal(),fp=fleetPow();const coast=coastPort(dst);let mult=1,note='',days=null,squad=null;
  if(sea){if(cap>=men){days=Math.max(1,Math.round((pth.days||1)*(0.7-seaBonus()*0.4)));note=`바닷길 · 함대 ${fleetN()}척이 병사를 모두 싣는다`;}else{mult=Math.max(0.15,cap/Math.max(1,men));note=cap?`<b style="color:#b3261e">배가 모자라 ${fmt(cap)}명만 건넌다 (싸움 힘 ×${mult.toFixed(2)})</b>`:`<b style="color:#b3261e">바다를 건너야 하는데 배가 없다 (×${mult.toFixed(2)})</b> · 조선소에서 배를 짓자`;}}
  if(coast&&fp>0){const best=SHIPS.filter(x=>fleet()[x.k]).sort((a,b)=>b.pow-a.pow)[0];squad={key:'fleet',n:`함대 포격 (${fleetN()}척)`,cls:'bow',men:Math.max(10,fleetN()*20),pow:1+fp/Math.max(1,fleetN())*0.6,img:best&&IMG['ship_'+best.k]&&IMG['ship_'+best.k].naturalWidth?'ship_'+best.k:'u_gun'};note+=(note?' · ':'')+'바닷가 고을 · 함대 포격 지원';}
  return{mult,note,days,squad};}
function shipWin(c){const p=G.p;let _f1=1;const draw=()=>{if(!_f1)return shipWin(c);_f1=0;/*S4FIX*/const F=fleet();const men=armyTotal();const disc=Math.min(0.3,invLv(c.id,'shipyard')*0.03);
  openWin(`${c.name} 조선소 · 배 짓기`,`<p class="sub">전투선과 수송선을 지어 함대를 꾸린다. 바다를 건너 공격하려면 병사를 다 실을 만큼 배가 있어야 하고, 바닷가 고을을 칠 때는 함대가 포격으로 돕는다. 내 영지의 조선소·투자·함대가 많을수록 운송부대와 군대의 뱃길 비용·시간이 준다 (지금 -${Math.round(seaBonus()*100)}%). 배마다 매달 짓는 값의 1%가 유지비로 든다.${disc?` 이 조선소 투자로 짓는 값 -${Math.round(disc*100)}%.`:''} 소지금 ${fmt(p.money)}냥</p>
   <div class="rt-target">함대 ${fleetN()}척 · 실을 수 있는 병사 <b>${fmt(fleetCap())}</b>명 / 내 군대 ${fmt(men)}명${fleetCap()<men?' <b style="color:#b3261e">(모자람)</b>':''} · 함포 ${fmt(fleetPow())}</div>
   <table class="tbl">${SHIPS.map(s=>{const ok=p.techs.includes(s.tech);const n=F[s.k]||0;const cs=Math.round(s.cost*(1-disc));return`<tr><td style="width:96px"><img src="img/ship_${s.k}.webp" alt="" style="width:90px;height:auto;${ok?'':'filter:grayscale(1) opacity(.5)'}" onerror="this.style.display='none'"></td><td><b>${s.n}</b><br><small>${s.d} · 함포 ${s.pow}</small>${ok?'':`<br><small style="color:#b3261e">「${TECH[s.tech]?TECH[s.tech].n:s.tech}」 연구 필요</small>`}</td><td>${n}척<br><small>${fmt(cs)}냥</small></td>
     <td class="tb">${ok?`<div class="tb-row"><button data-sh="${s.k}" data-n="1"${p.money<cs?' disabled':''}>+1척</button><button data-sh="${s.k}" data-n="5"${p.money<cs*5?' disabled':''}>+5척</button></div>${n?`<button data-sx="${s.k}">팔기 (반값)</button>`:''}`:'<button disabled>잠김</button>'}</td></tr>`;}).join('')}</table>`,w=>{
   w.querySelectorAll('[data-sh]').forEach(b=>b.addEventListener('click',()=>{const s=SHIP[b.dataset.sh];const n=+b.dataset.n;const cost=Math.round(s.cost*(1-disc))*n;if(p.money<cost)return;p.money-=cost;F[s.k]=(F[s.k]||0)+n;sfx('chop');toast(`${s.n} ${n}척을 지었다 · 이제 병사 ${fmt(fleetCap())}명을 실을 수 있다`);refresh();draw();}));
   w.querySelectorAll('[data-sx]').forEach(b=>b.addEventListener('click',()=>{const s=SHIP[b.dataset.sx];if(!(F[s.k]>0))return;F[s.k]--;if(!F[s.k])delete F[s.k];p.money+=Math.round(s.cost*0.5);sfx('coins');refresh();draw();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='shipyard')A.unshift({l:`배 짓기 · 함대`,note:`지금 ${fleetN()}척 · 병사 ${fmt(fleetCap())}명 수송`,fn:()=>shipWin(c)});return A;};}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(!G||!G.p||!fleetN())return;const up=Object.entries(fleet()).reduce((a,[k,n])=>a+(SHIP[k]?SHIP[k].cost*0.01*n:0),0);if(up){G.p.money=Math.max(0,G.p.money-Math.round(up));G.news.push(`함대 ${fleetN()}척 유지비 ${fmt(Math.round(up))}냥`);}};}
{const _sk=skirmish;skirmish=async function(kind,scale){if(kind==='해적'&&fleetPow()>0)scale=Math.max(0.2,(scale||1)/(1+fleetPow()/40));return _sk(kind,scale);};}
// 바다 칸: 지도에서 눌러 양식장·바다 어장을 짓는다
{const _tw=tileWin;tileWin=function(j){_tw(j);if(HEX.land[j]||impAt(j))return;const ct=tileCity(j);if(!ct||ct.owner!=='player')return;const p=G.p;const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;
  const box=document.createElement('div');box.innerHTML=`<h4>바다 개발 (${ct.name} 앞바다)</h4><div class="acts">${['seafarm','seafish'].map(k=>{const I=IMPS[k];const o=impOut({k},j);return`<button class="act" data-sb="${k}"${p.money<I.cost?' disabled':''}><span>${I.n} · ${fmt(I.cost)}냥 · ${I.days}일</span><small>${I.d} · 매달 ${Object.entries(o).map(([g,n])=>`${g} ${n}`).join(', ')}</small></button>`;}).join('')}</div>`;body.appendChild(box);
  box.querySelectorAll('[data-sb]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.sb;const I=IMPS[k];if(p.money<I.cost)return;p.money-=I.cost;imps()[hexKey(j)]={k,cid:ct.id,left:I.days,done:false};sfx('chop');toast(`${ct.name} 앞바다에 ${jo(I.n,'을')} 짓기 시작했다`);refresh();tileWin(j);}));};}

/* ==================== 운송부대: 전국 자동 · 경유지 · 어느 고을에서든 추천 노선 ==================== */
function cvBestDest(from,g,n){let best=null;for(const[x,dd]of nearCities(G.cities[from],40)){if(x.id===from||!x.bld||!x.bld.includes('market')||!canTradeTo(x))continue;const r=findPath(from,x.id);if(!r||!isFinite(r.days)||r.days>40)continue;const t=invTech(g);const pr=t?prodPrice(x,t):price(x,g);const val=(pr*n)/Math.max(3,r.days);if(!best||val>best[1])best=[x.id,val,r];}return best;}
function viaDays(v){let d=0,cur=v.from;for(const id of [...(v.via||[]),v.routeTo||v.to]){const r=findPath(cur,id);if(!r)return null;d+=r.days;cur=id;}return d;}
{const _cm=convoyMonthly;convoyMonthly=function(){const L=G.p.caravans||[];
  for(const v of L){if(!v.hold||!v.hold.n)continue;
    if(v.roam){const b=cvBestDest(v.from,v.hold.g,v.hold.n);if(b&&b[0]!==v.to){v.to=b[0];v.days=b[2].days;v.sea=b[2].path.some((id,i)=>i&&adj(b[2].path[i-1]).some(([u,e])=>u===id&&e.sea));}}
    else if(v.via&&v.via.length){v.routeTo=v.routeTo||v.to;const stops=[...v.via,v.routeTo];const t=invTech(v.hold.g);let best=stops[stops.length-1],bp=-1;for(const id of stops){const x=G.cities[id];if(!x||!canTradeTo(x))continue;ensureStock(x);const pr=t?prodPrice(x,t):price(x,v.hold.g);if(pr>bp){bp=pr;best=id;}}v.to=best;const d=viaDays(v);if(d)v.days=d;}}
  _cm();for(const v of L)if(v.routeTo&&v.via&&v.via.length)v.to=v.routeTo;};}
// 노선 창: 경유지 최대 3곳 · 전국 자동
{const _rtw=routeWin;routeWin=function(c,v){_rtw(c,v);const w=$('#win');const acts=w&&w.querySelector('.acts');if(!acts)return;const opts=sel=>`<option value="">(없음)</option>`+Object.values(G.cities).filter(x=>x.bld&&x.bld.includes('market')&&canTradeTo(x)).sort((x,y)=>x.name.localeCompare(y.name,'ko')).map(x=>`<option value="${x.id}"${x.id===sel?' selected':''}>${x.name}</option>`).join('');
  const via=v.via||[];const box=document.createElement('div');box.innerHTML=`<h4>경유지 (가장 비싸게 사 주는 곳에서 판다)</h4>${[0,1,2].map(i=>`<div class="tb-row" style="gap:6px;align-items:center;margin:4px 0"><span>경유 ${i+1}</span><select data-via="${i}" style="flex:1;padding:4px">${opts(via[i])}</select></div>`).join('')}
   <label style="display:flex;gap:6px;align-items:center;margin:8px 0"><input type="checkbox" id="rt-roam"${v.roam?' checked':''}> 전국 자동 — 시세를 보고 가장 많이 남는 고을로 알아서 다닌다 (경유지·도착지는 무시)</label>
   <div class="acts"><button class="act" id="rt-via"><span>경유지·자동 설정 저장</span></button></div>`;acts.before(box);
  box.querySelector('#rt-via').addEventListener('click',()=>{v.via=[...box.querySelectorAll('[data-via]')].map(s=>s.value).filter(x=>x&&x!==v.from);v.routeTo=v.via.length?(v.routeTo||v.to):null;v.roam=box.querySelector('#rt-roam').checked;const d=v.via.length?viaDays(v):null;if(d)v.days=d;toast(v.roam?'전국 자동으로 다닌다':v.via.length?`경유지 ${v.via.map(id=>G.cities[id].name).join('·')}`:'경유지 없음');caravanWin(c);});};}
// 운송 창 맨 위: 정보부대 추천 노선 (어느 고을에서 출발하든)
function bestRoutes(){const key=G.y*12+G.m+':'+corpsMen('intel')+':'+owned().length+':'+G.p.city;if(UI._br&&UI._br.key===key)return UI._br.v;const v=bestRoutes0();UI._br={key,v};return v;}
function bestRoutes0(){const ms=Object.values(G.cities).filter(x=>x.bld&&x.bld.includes('market')&&canTradeTo(x));const out=[];const intel=corpsMen('intel')>0;const pool=intel?ms:ms.filter(x=>x.owner==='player'||x.id===G.p.city);
  const P=pool.sort((x,y)=>(y.owner==='player')-(x.owner==='player')||y.size-x.size).slice(0,intel?14:6);
  for(const a of P)for(const[b,d]of nearCities(a,30)){if(b===a||!b.bld||!b.bld.includes('market')||!canTradeTo(b))continue;const bg=bestGood(a,b);if(!bg||bg[1]<=0)continue;out.push([a,b,bg,d,bg[1]*CART_CAP/Math.max(3,d)]);}
  return out.sort((x,y)=>y[4]-x[4]).slice(0,8);}
{const _cw7b=caravanWin;caravanWin=function(c){_cw7b(c);const w=$('#win');const h=[...(w?w.querySelectorAll('h4'):[])].find(x=>/새 운송/.test(x.textContent));if(!h)return;const p=G.p;const R=bestRoutes();if(!R.length)return;
  const box=document.createElement('div');box.innerHTML=`<h4>${corpsMen('intel')>0?'정보부대 추천 노선 (전국 · 출발지가 달라도 된다)':'추천 노선 (내 영지·지금 고을 출발 · 정보부대가 있으면 전국)'}</h4><table class="tbl">${R.map(([a,b,bg,d],i)=>`<tr><td><b>${a.name} → ${b.name}</b> <small>${d}일</small></td><td>${bg[0]} 개당 약 +${fmt(bg[1])}냥</td><td><button data-rr="${i}"${(p.traders||0)>0?'':' disabled'}>상단 보내기</button></td></tr>`).join('')}</table>`;h.before(box);
  box.querySelectorAll('[data-rr]').forEach(b=>b.addEventListener('click',()=>{const[a,x]=R[+b.dataset.rr];makeCaravan(a,x,()=>caravanWin(c));}));};}

/* ==================== 백성 살림: 민심은 쌀과 생필품으로 ==================== */
const NEC=['면포','소금']; // 생필품
function stockTake(cid,g,n){const p=G.p;let left=n;const take=w=>{if(!w||!(w[g]>0))return;const k=Math.min(left,w[g]);w[g]-=k;if(!w[g])delete w[g];left-=k;};take((p.ware||{})[cid]);const cap=capitalCity();if(left>0&&cap)take((p.ware||{})[cap.id]);if(left>0)take(p.goods);for(const c of owned()){if(left<=0)break;take((p.ware||{})[c.id]);}return n-left;}
function stockHave(cid,g){const p=G.p;let n=(p.goods[g]||0);for(const[id,w]of Object.entries(p.ware||{}))n+=w[g]||0;return n;}
// 돈으로 민심을 올리는 「도시 개발 · 민심」은 없앤다 → 쌀 뿌리기·생필품 보급으로
{const i=DEV.findIndex(d=>d[0]==='mind');if(i>=0)DEV.splice(i,1);}
function cityNeed(c){const n=c.pop/POPK;return{rice:Math.max(5,Math.round(n/150)),nec:Math.max(2,Math.round(n/400))};}
function peopleMonthly(){const lines=[];for(const c of owned()){const nd=cityNeed(c);{const w=wareOf(c.id);w['쌀']=(w['쌀']||0)+Math.round(nd.rice*(0.4+c.agri/100));const ne=Math.round(nd.nec*(0.2+c.biz/150)/2);w['면포']=(w['면포']||0)+ne;w['소금']=(w['소금']||0)+ne;} // 고을 소출: 농업이 높으면 쌀이, 상업이 높으면 생필품이 스스로 돈다
const r=stockTake(c.id,'쌀',nd.rice);let ne=0;for(const g of NEC)ne+=stockTake(c.id,g,Math.ceil(nd.nec/NEC.length));
    const f=(r/nd.rice)*0.6+(ne/nd.nec)*0.4;c.supply=Math.round(f*100);const dm=f>=0.95?0.6:f>=0.6?0:f>=0.3?-1:-2;c.mind=clamp(c.mind+dm,0,100);if(f<0.6)lines.push(`${c.name} ${Math.round(f*100)}%`);}
  if(lines.length)G.news.push(`!영지 백성에게 쌀·생필품(면포·소금)이 모자란다: ${lines.join(', ')} → 민심이 떨어진다. 창고에 쌀과 생필품을 채우자`);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{peopleMonthly();}catch(e){console.error(e);}};}
async function riceWin(c){const p=G.p;const draw=()=>{const nd=cityNeed(c);const rice=stockHave(c.id,'쌀'),nec=NEC.reduce((s,g)=>s+stockHave(c.id,g),0);
  openWin(`${c.name} · 백성 구휼`,`<p class="sub">민심은 돈이 아니라 쌀과 생필품(면포·소금)으로 오른다. 매달 고을이 ${fmt(nd.rice)}석의 쌀과 ${fmt(nd.nec)}개의 생필품을 쓰고, 모자라면 민심이 떨어진다 (지난달 공급 ${c.supply!=null?c.supply+'%':'-'}). 내 창고·짐에 쌀 ${fmt(rice)} · 생필품 ${fmt(nec)} · 민심 ${Math.round(c.mind)}</p>
   <div class="acts">${[100,500,2000].map(n=>`<button class="act" data-r="${n}"${rice<n?' disabled':''}><span>쌀 ${fmt(n)}석 뿌리기</span><small>민심 +${(n/100).toFixed(0)}</small></button>`).join('')}${[50,200].map(n=>`<button class="act" data-n="${n}"${nec<n?' disabled':''}><span>생필품 ${n}개 나눠 주기</span><small>민심 +${(n/40).toFixed(1)}</small></button>`).join('')}</div>`,w=>{
   w.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>{const n=+b.dataset.r;const k=stockTake(c.id,'쌀',n);c.mind=clamp(c.mind+k/100,0,100);p.fame+=Math.round(k/500);sfx('coins');toast(`쌀 ${fmt(k)}석을 뿌렸다 · 민심 ${Math.round(c.mind)}`);refresh();draw();}));
   w.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>{const n=+b.dataset.n;let k=0;{let left=n;for(const g of NEC){const t=stockTake(c.id,g,Math.min(left,Math.ceil(n/NEC.length)));k+=t;left-=t;}for(const g of NEC){if(left<=0)break;const t=stockTake(c.id,g,left);k+=t;left-=t;}}c.mind=clamp(c.mind+k/40,0,100);sfx('coins');toast(`생필품 ${fmt(k)}개를 나눠 주었다 · 민심 ${Math.round(c.mind)}`);refresh();draw();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='gwana'&&c.owner==='player')A.push({l:'백성 구휼',note:'쌀 뿌리기 · 생필품',fn:()=>riceWin(c)});return A;};}

/* ==================== 부대 보급: 월급 + 쌀·생필품 · 부대 충성 ==================== */
function corpsLoy(){const p=G.p;if(p.corpsLoy==null)p.corpsLoy=70;return p.corpsLoy;}
function troopsMonthly(){const p=G.p;const men=armyTotal()+corpsList().reduce((s,e)=>s+e.men,0)+(p.guards||0);if(!men)return;const cap=capitalCity();const cid=cap?cap.id:p.city;
  const nr=Math.ceil(men/50),nn=Math.ceil(men/200);const r=stockTake(cid,'쌀',nr);let ne=0;for(const g of NEC)ne+=stockTake(cid,g,Math.ceil(nn/NEC.length));const f=(r/nr)*0.6+(ne/Math.max(1,nn))*0.4;
  p.corpsLoy=clamp(corpsLoy()+(f>=0.95?2:f>=0.6?0:f>=0.3?-4:-8),0,100);
  if(f<0.95)G.news.push(`!부대 보급이 모자랐다 (쌀 ${fmt(r)}/${fmt(nr)} · 생필품 ${fmt(ne)}/${fmt(nn)}) · 부대 충성 ${Math.round(p.corpsLoy)}`);
  if(p.corpsLoy<30){const f2=0.05;for(const e of corpsList())e.men=Math.floor(e.men*(1-f2));splitArmy(f2);G.news.push('!충성이 낮아 병사 일부가 탈영했다 (5%)');}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{troopsMonthly();}catch(e){console.error(e);}};}
{const _cwL=corpsWin;corpsWin=function(){_cwL();const w=$('#win');const sub=w&&w.querySelector('.sub');if(!sub)return;const men=armyTotal()+corpsList().reduce((s,e)=>s+e.men,0);sub.insertAdjacentHTML('beforeend',`<br><b>부대 충성 ${Math.round(corpsLoy())}</b> · 매달 월급 외에 쌀 ${fmt(Math.ceil(men/50))}석 · 생필품 ${fmt(Math.ceil(men/200))}개가 수도 창고에서 나간다 (모자라면 충성이 떨어지고 30 아래면 탈영)`);};}
// 훈련은 돈에 더해 쌀·생필품·화살(목재)·무기(철)를 쓴다
function trainGoods(men){return{쌀:Math.ceil(men/20),면포:Math.ceil(men/100),목재:Math.ceil(men/40),철:Math.ceil(men/80)};}
function payTrainGoods(men,quiet){const need=trainGoods(men);const cid=G.p.city;const miss=Object.entries(need).filter(([g,n])=>stockHave(cid,g)<n);if(miss.length){if(!quiet)say(`훈련 물자가 모자란다: ${miss.map(([g,n])=>`${g} ${fmt(n)} (있는 것 ${fmt(stockHave(cid,g))})`).join(', ')}. 화살은 목재, 무기 손질은 철로 친다.`);return false;}for(const[g,n]of Object.entries(need))stockTake(cid,g,n);return true;}
trainCost=function(k){const n=army()[k]||0;return Math.round(n*1.6)+60;};
{const _tu=trainUnit;const TRAIN_STA_1203=15;trainUnit=async function(keys){const a=army();const men=keys.reduce((s,k)=>s+(a[k]||0),0);/* 1203 설계2 DEMO-13: 돈·체력이 모자라 훈련이 거절될 때는 물자를 먼저 걷지 않는다(원래 함수가 거절 안내) */if(men&&(G.p.sta<TRAIN_STA_1203||G.p.money<keys.filter(k=>(a[k]||0)>0).reduce((s,k)=>s+trainCost(k),0)))return _tu(keys);if(men&&!payTrainGoods(men))return;return _tu(keys);};}
{const _dd=delegDrill;delegDrill=async function(c,r){if(!payTrainGoods(armyTotal()*3))return;return _dd(c,r);};}
{const _ca=campAuto;campAuto=function(){if(!armyTotal())return;const ok=[...Object.keys(G.p.mgr||{})].some(k=>k.startsWith('camp:'));if(!ok)return;if(!payTrainGoods(armyTotal()*3,true)){G.news.push('!훈련소: 쌀·생필품·목재·철이 모자라 이번 달 위임 훈련을 쉬었다');return;}return _ca();};}

/* ==================== 양반가 (옛 대갓집) ==================== */
BUILD.mansion.n='양반가';
const YB_TITLES=[['영의정','정1품'],['좌의정','정1품'],['우의정','정1품'],['판서','정2품'],['참판','종2품'],['관찰사','종2품'],['참의','정3품'],['부사','종3품'],['목사','정3품'],['군수','종4품'],['정랑','정5품'],['현령','종5품'],['좌랑','정6품'],['현감','종6품'],['진사','유생'],['생원','유생'],['유학','선비']];
const YB_SURN=['김','이','박','최','정','윤','권','안','홍','조','민','송','한','서','신','류','심','남'];
function ybOf(c){if(!G.yb)G.yb={};if(!G.yb[c.id]){const n=1+Math.min(3,Math.floor(c.size/2));const L=[];for(let i=0;i<n;i++){const t=c.id==='hanyang'?YB_TITLES[R(0,5)]:YB_TITLES[R(5,YB_TITLES.length-1)];const nm=pick(YB_SURN)+pick(['대감','진사','참봉','영감'])==='x'?'':pick(YB_SURN)+pick(['명','석','윤','호','준','헌','규','상'])+pick(['수','원','길','중','보','형','택','희']);
    L.push({id:'yb'+c.id+i+'_'+R(100,999),n:nm,title:t[0],grade:t[1],wealth:R(3000,30000)*(1+c.size*0.3)|0,favor:R(10,40),st:{int:R(40,85),biz:R(30,80),spe:R(40,85),cha:R(30,80),str:R(10,50),tac:R(10,60),cra:R(5,40),hp:R(30,60)}});}G.yb[c.id]=L;}return G.yb[c.id];}
function ybName(y){return`${y.title} ${y.n}`;}
function yangbanWin(c){const p=G.p;const draw=()=>{const L=ybOf(c);const own=c.owner==='player';
  openWin(`${c.name} 양반가`,`<p class="sub">이 고을 양반 집안들. 뇌물·선물로 호감을 사면 인물을 소개받거나 일을 맡길 수 있다. ${p.fame>=200?'<b>명성 200 이상 — 대화로 인재로 들일 수 있다.</b>':`명성 200이 되면 양반도 대화로 등용할 수 있다 (지금 ${Math.round(p.fame)}).`} 소지금 ${fmt(p.money)}냥</p>
   <table class="tbl">${L.map((y,i)=>`<tr><td><b>${ybName(y)}</b><br><small>${y.grade} · 재산 약 ${fmt(y.wealth)}냥 · 호감 ${y.favor}</small></td><td class="tb"><div class="tb-row"><button data-yb="gift" data-i="${i}"${p.money<500?' disabled':''}>뇌물 500냥</button><button data-yb="talk" data-i="${i}">대화</button></div><div class="tb-row">${p.fame>=200?`<button data-yb="hire" data-i="${i}">등용 권유</button>`:''}${own?`<button data-yb="seize" data-i="${i}">재산 몰수</button>`:''}<button data-yb="rob" data-i="${i}">약탈</button></div></td></tr>`).join('')}</table>`,w=>{
   w.querySelectorAll('[data-yb]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;const y=L[+b.dataset.i];const k=b.dataset.yb;UI.busy=true;try{
     if(k==='gift'){p.money-=500;y.favor=Math.min(100,y.favor+8);y.wealth+=500;toast(`${ybName(y)} 호감 ${y.favor}`);}
     else if(k==='talk'){const ev=y.favor>=50?pick(['intro','intro','invest','issue']):pick(['bribe','invest','issue']);
       if(ev==='intro'){const n=makeNpc(c);n.st.int=Math.max(n.st.int,R(55,85));n.pride=Math.max(10,(n.pride||50)-20);G.met.push(n);await say(`"쓸 만한 사람을 하나 아오. ${n.n}이라 하오." (인재 등용에서 만날 수 있다)`,{n:ybName(y),seed:3,sex:'m'});}
       else if(ev==='bribe'){const amt=R(5,20)*100;const a=await ask(`"요즘 살림이 팍팍하구려…" ${jo(ybName(y),'이')} ${fmt(amt)}냥을 은근히 바란다.`,[`${fmt(amt)}냥 준다`,'못 들은 척한다'],{n:ybName(y),seed:3,sex:'m'});if(a===0&&p.money>=amt){p.money-=amt;y.favor=Math.min(100,y.favor+15);G.favor&&Object.keys(G.favor).forEach(f=>G.favor[f]=Math.min(100,G.favor[f]+1));}else y.favor=Math.max(0,y.favor-10);}
       else if(ev==='invest'){const bl=c.bld.filter(x=>canInvest(x,c))[0]||'market';const cost=invCost(bl,invLv(c.id,bl));const a=await ask(`"이 고을 ${BUILD[bl].n}에 돈을 대 보시오. 내가 뒤를 봐 주리다." (${fmt(cost)}냥 · 투자 1단계)`,['투자한다','거절한다'],{n:ybName(y),seed:3,sex:'m'});if(a===0){if(p.money>=cost){await investIn(bl,c);y.favor=Math.min(100,y.favor+12);}else await say('돈이 모자란다.');}else y.favor=Math.max(0,y.favor-5);}
       else{spawnIssue(c,pick(Object.keys(ISSUES)),R(1,2));y.favor=Math.min(100,y.favor+3);await say(`"우리 고을에 골치 아픈 일이 있소. 관아 민원을 풀어 주면 크게 사례하리다."`,{n:ybName(y),seed:3,sex:'m'});}}
     else if(k==='hire'){const v=(eff('cha')+eff('spe'))/2+y.favor/2+R(0,40);if(v>90){G.ret.push({id:'R'+y.id,n:y.n,job:y.title,st:y.st,loy:R(60,80),sal:Math.round(30+y.wealth/1000),seed:7,sex:'m',age:R(30,55)});L.splice(L.indexOf(y),1);await say(`"그대의 명성을 들었소. 함께하리다." ${jo(y.n,'이')} 가신이 되었다.`);}else{y.favor=Math.max(0,y.favor-5);await say('"아직은 때가 아니오."');}}
     else if(k==='seize'){const got=Math.round(y.wealth*0.8);p.money+=got;y.wealth-=got;c.mind=clamp(c.mind-4,0,100);y.favor=0;p.notor=(p.notor||0)+3;await say(`${ybName(y)} 집안의 재산 ${fmt(got)}냥을 몰수했다. (민심 -4)`);}
     else if(k==='rob'){if(!(await useDay(15)))return;const ok=eff('str')*0.5+eff('tac')*0.3+R(0,60)>70;if(ok){const got=Math.round(y.wealth*R(20,45)/100);p.money+=got;y.wealth-=got;p.notor=(p.notor||0)+8;c.safe=clamp(c.safe-3,0,100);await say(`밤을 틈타 ${ybName(y)} 댁 곳간을 털었다! ${fmt(got)}냥.`);}else{p.sta=Math.max(0,p.sta-30);p.notor=(p.notor||0)+4;await say('하인들에게 들켜 몽둥이찜질을 당하고 도망쳤다.');}await spend(1,15);}
     }finally{UI.busy=false;refresh();draw();}}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='mansion')A.unshift({l:'양반 집안들',note:'뇌물 · 대화 · 등용 · 몰수 · 약탈',fn:()=>yangbanWin(c)});return A;};}
// 매달 양반이 먼저 청을 넣기도 한다 (소식으로)
function ybMonthly(){for(const c of owned()){if(!c.bld.includes('mansion')||Math.random()>0.25)continue;const y=pick(ybOf(c));G.news.push(`${c.name} ${jo(ybName(y),'이')} 만나기를 청한다 (양반가에서 대화)`);}}

/* ==================== 빈민가 ==================== */
BUILD.slum={n:'빈민가',spr:'cho3',inn:'home',d:'다닥다닥 붙은 초가와 굶주린 사람들'};BSPAN.slum=2.0;
function ensureSlums(){for(const c of Object.values(G.cities))if(c.size>=2&&c.bld&&!c.bld.includes('slum')&&c.nation==='joseon')c.bld.push('slum');}
function slumAct(c,k){const p=G.p;if(k==='issue'){spawnIssue(c,pick(['poverty','famine','sanit','disease','thug'].filter(x=>ISSUES[x])),R(1,3));toast('빈민가 사람들의 하소연을 들었다 · 관아 민원이 늘었다');}
  else if(k==='supply'){const r=stockTake(c.id,'쌀',200);let ne=0;for(const g of NEC)ne+=stockTake(c.id,g,30);if(!r&&!ne)return say('나눠 줄 쌀이나 생필품이 없다 (짐·창고).');c.mind=clamp(c.mind+r/80+ne/30,0,100);p.fame+=2;say(`빈민가에 쌀 ${fmt(r)}석 · 생필품 ${fmt(ne)}개를 나눠 주었다. 민심이 오른다.`);}
  else if(k==='talent'){if(Math.random()<0.5){const n=makeNpc(c);const best=pick(['str','cra','spe','biz']);n.st[best]=R(60,90);n.pride=R(5,30);G.met.push(n);say(`"이 사람 손재주가 남다르오." 빈민가에서 ${jo(String(n.n==null?'':n.n),'을')} 천거받았다 (${SN[best]} ${n.st[best]} · 인재 등용에서 만날 수 있다).`);}else say('오늘은 쓸 만한 사람이 없다고 한다.');}}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='slum'){A.push({l:'하소연 듣기',note:'민원 요청',fn:()=>slumAct(c,'issue')});A.push({l:'물자 보급',note:'쌀 200 · 생필품 60',fn:()=>slumAct(c,'supply')});A.push({l:'인재 천거 받기',fn:()=>slumAct(c,'talent'),day:1});}return A;};}

/* ==================== 장수 · 감옥 ==================== */
const GEN_NAT={joseon:['김','이','박','정','윤','권'],china:['장','왕','유','조','마','손'],japan:['다케다','우에스기','오다','시마즈','모리','가토'],jurchen:['누르','아이','버일','완안'],ryukyu:['쇼','기마'],russia:['이반','표트르']};
function gensOf(c){if(!G.gens)G.gens={};if(!G.gens[c.id]&&c.owner!=='player'){const n=1+Math.floor(c.size/2);const sur=GEN_NAT[c.owner]||GEN_NAT.joseon;const L=[];for(let i=0;i<n;i++){const jp=c.owner==='japan';L.push({id:'g'+c.id+i+R(100,999),n:pick(sur)+(jp?' '+pick(['노부','요시','가쓰','다다'])+pick(['나가','이에','모토','하루']):pick(['광','무','용','충','성','덕'])+pick(['수','철','원','호','진','길'])),nat:c.owner,st:{str:R(55,95),tac:R(50,95),int:R(30,80),cha:R(30,80),spe:R(20,70),biz:R(10,50),cra:R(10,40),hp:R(50,90)},loy:R(50,95)});}G.gens[c.id]=L;}return G.gens[c.id]||[];}
function genBonus(c){const L=(G.gens||{})[c.id]||[];return 1+L.reduce((s,g)=>s+(g.st.str+g.st.tac)/1000,0);}
{const _gp3=garrisonPower;garrisonPower=function(c,mix){gensOf(c);return _gp3(c,mix)*genBonus(c);};}
BUILD.prison={n:'감옥',spr:'police',inn:'police',d:'두꺼운 나무 창살 너머 사로잡힌 장수들'};BUILD_COST.prison=2500;BUILD_FX.prison={safe:4};BSPAN.prison=2.3;
function prisoners(){if(!G.p.pris)G.p.pris=[];return G.p.pris;}
function captureGens(c,how){const L=(G.gens||{})[c.id]||[];if(!L.length)return;const hasPrison=owned().some(x=>x.bld.includes('prison'));const got=[],gone=[];for(const g of L)(hasPrison||Math.random()<0.3?got:gone).push(g);delete G.gens[c.id];
  for(const g of got)prisoners().push(g);G.news.push(`!${c.name} ${how}: 장수 ${got.map(g=>g.n).join(', ')||'없음'}을 사로잡았다${gone.length?` · ${gone.map(g=>g.n).join(', ')}은 달아났다${hasPrison?'':' (감옥이 없어 대부분 놓쳤다 — 내 영지 관아에서 감옥을 짓자)'}`:''}`);}
{const _sz2=seize;seize=async function(dst){const before=dst.owner;const r=await _sz2(dst);if(dst.owner==='player'&&before!=='player')captureGens(dst,'함락');return r;};}
function prisonWin(){const p=G.p;const draw=()=>{const L=prisoners();openWin('감옥 · 사로잡은 장수',`<p class="sub">사로잡은 장수를 설득해 등용하거나 풀어 준다. 매력·화술·명성이 높을수록 넘어온다. 소지금 ${fmt(p.money)}냥</p>${L.length?`<table class="tbl">${L.map((g,i)=>`<tr><td><b>${g.n}</b><small> ${nationName(g.nat)} 장수 · 충성 ${g.loy}</small><br><small>무력 ${g.st.str} · 전술 ${g.st.tac} · 지력 ${g.st.int}</small></td><td class="tb"><button data-pr="hire" data-i="${i}">설득해 등용</button><button data-pr="free" data-i="${i}">풀어 주기 (명성+)</button></td></tr>`).join('')}</table>`:'<p>사로잡은 장수가 없다.</p>'}`,w=>{
  w.querySelectorAll('[data-pr]').forEach(b=>b.addEventListener('click',async()=>{const g=L[+b.dataset.i];if(!g)return;if(b.dataset.pr==='free'){L.splice(L.indexOf(g),1);p.fame+=5;toast(`${jo(String(g.n==null?'':g.n),'을')} 풀어 주었다 · 명성 +5`);draw();return;}
    const v=(eff('cha')+eff('spe'))/2+p.fame/20+R(0,40)-g.loy/2;if(v>40){L.splice(L.indexOf(g),1);G.ret.push({id:'R'+g.id,n:g.n,job:'장수',st:g.st,loy:R(45,70),sal:Math.round(40+(g.st.str+g.st.tac)/4),seed:11,sex:'m',age:R(25,50)});await say(`"패장이 무슨 말을 하리오… 그대를 따르겠소." ${jo(g.n,'이')} 가신이 되었다.`);}else{g.loy=Math.max(0,g.loy-10);await say(`"죽여라!" ${jo(String(g.n==null?'':g.n),'은')} 아직 마음을 열지 않는다. (충성 ${g.loy})`);}draw();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='prison')A.push({l:`사로잡은 장수`,note:`${prisoners().length}명`,fn:()=>prisonWin()});return A;};}
// 적 장수: 뇌물로 꼬이기 · 명성이 높으면 스스로 합류
function genWin(c){const p=G.p;const L=gensOf(c);openWin(`${c.name} 장수들`,`<p class="sub">${nationName(c.owner)} 장수. 수비군 전투력을 높인다 (지금 ×${genBonus(c).toFixed(2)}). 뇌물로 꼬이면 내 가신이 된다. 소지금 ${fmt(p.money)}냥</p>${L.length?`<table class="tbl">${L.map((g,i)=>{const cost=1000+g.loy*60;return`<tr><td><b>${g.n}</b><small> 충성 ${g.loy}</small><br><small>무력 ${g.st.str} · 전술 ${g.st.tac}</small></td><td><button data-gb="${i}"${p.money<cost?' disabled':''}>뇌물 ${fmt(cost)}냥</button></td></tr>`;}).join('')}</table>`:'<p>장수가 없다.</p>'}`,w=>{
  w.querySelectorAll('[data-gb]').forEach(b=>b.addEventListener('click',async()=>{const g=L[+b.dataset.gb];const cost=1000+g.loy*60;if(p.money<cost)return;p.money-=cost;if(Math.random()<0.35+p.fame/1000-g.loy/300){L.splice(L.indexOf(g),1);G.ret.push({id:'R'+g.id,n:g.n,job:'장수',st:g.st,loy:R(40,65),sal:Math.round(40+(g.st.str+g.st.tac)/4),seed:11,sex:'m',age:R(25,50)});await say(`${jo(g.n,'이')} 뇌물을 받고 우리 편으로 넘어왔다!`);}else{g.loy=Math.max(0,g.loy-8);await say(`${jo(String(g.n==null?'':g.n),'은')} 뇌물만 받고 움직이지 않았다… (충성 ${g.loy})`);}refresh();genWin(c);}));});}
{const _cw=cityWin;cityWin=function(ct){_cw(ct);if(ct.owner==='player')return;const acts=document.querySelector('#win .acts');if(!acts)return;const L=gensOf(ct);const b=document.createElement('button');b.className='act';b.innerHTML=`<span>장수들 (${L.length}명)</span><small>뇌물로 꼬이기 · 수비 ×${genBonus(ct).toFixed(2)}</small>`;b.addEventListener('click',()=>genWin(ct));acts.appendChild(b);};}
function genMonthly(){const p=G.p;if(p.fame<150)return;for(const[cid,L]of Object.entries(G.gens||{})){for(const g of L.slice()){if(Math.random()<Math.min(0.03,(p.fame-150)/20000)&&g.loy<70){L.splice(L.indexOf(g),1);G.ret.push({id:'R'+g.id,n:g.n,job:'장수',st:g.st,loy:R(50,75),sal:Math.round(40+(g.st.str+g.st.tac)/4),seed:11,sex:'m',age:R(25,50)});G.news.push(`!${nationName(g.nat)} 장수 ${jo(g.n,'이')} 내 명성을 듣고 스스로 찾아와 가신이 되었다`);}}}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{ensureSlums();ybMonthly();genMonthly();}catch(e){console.error(e);}};}
{const _sg2=startGame;startGame=function(...a){const r=_sg2.apply(this,a);try{ensureSlums();}catch(e){}return r;};}

/* ==================== 외교 ==================== */
// 조선 말기(1860년~) 서양 세력이 나타난다
Object.assign(NATIONS,{britain:{n:'영국',c:'#a83250'},france:{n:'프랑스',c:'#3a5aa8'},usa:{n:'미국',c:'#3a7a9a'}});
{const _nn=nationName;nationName=function(id){if(NATIONS[id]&&['britain','france','usa'].includes(id))return NATIONS[id].n;return _nn(id);};}
function rel(n){if(!G.rel)G.rel={};if(G.rel[n]==null)G.rel[n]=n==='joseon'?(G.rebel?-40:20):0;return G.rel[n];}
function addRel(n,d){rel(n);G.rel[n]=clamp(G.rel[n]+d,-100,100);}
function natCities(n){return Object.values(G.cities).filter(c=>c.owner===n);}
function natPow(n){return natCities(n).reduce((s,c)=>s+c.soldiers*nationMil(n),0);}
function myPow(){return armyTotal()*milMult()+owned().reduce((s,c)=>s+c.soldiers,0)+fleetPow()*50;}
function diploNations(){return Object.keys(NATIONS).filter(n=>n!=='player'&&natCities(n).length);}
function diploWin(){const p=G.p;if(!owned().length){openWin('외교',`<p class="sub">영지가 있어야 다른 세력과 외교를 할 수 있다.</p>`);return;}const draw=()=>{const L=diploNations();
  openWin('외교',`<p class="sub">세력마다 관계(-100~100)가 있다. 친선으로 관계를 올리고, 무역 협정을 맺으면 그 나라 고을과의 운송 이익이 오른다. 힘이 세면 특산물·도시를 요구하거나 항복을 받아낼 수 있다. 내 힘 약 ${fmt(Math.round(myPow()))} · 소지금 ${fmt(p.money)}냥</p>
   <table class="tbl"><tr><th>세력</th><th>관계</th><th>고을·힘</th><th></th></tr>${L.map(n=>{const cs=natCities(n);return`<tr><td><b style="color:${NATIONS[n].c}">${nationName(n)}</b>${G.wars[n]?' <i class="tag lo">전쟁</i>':''}${(G.trade||{})[n]?' <i class="tag hi">무역</i>':''}</td><td>${Math.round(rel(n))}</td><td>${cs.length}곳 · 힘 ${fmt(Math.round(natPow(n)))}</td>
     <td class="tb"><div class="tb-row"><button data-d="gift" data-n="${n}"${p.money<2000?' disabled':''}>친선 (2,000냥)</button><button data-d="trade" data-n="${n}">무역 요청</button><button data-d="goods" data-n="${n}">특산물 요구</button></div><div class="tb-row"><button data-d="city" data-n="${n}">도시 상납 요청</button><button data-d="sur" data-n="${n}">항복 요구</button>${G.wars[n]?`<button data-d="peace" data-n="${n}">화친</button>`:''}</div></td></tr>`;}).join('')}</table>`,w=>{
   w.querySelectorAll('[data-d]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{await diploAct(b.dataset.d,b.dataset.n);}finally{UI.busy=false;refresh();draw();}}));});};draw();}
async function diploAct(k,n){const p=G.p;const ratio=myPow()/Math.max(1,natPow(n));const nm=nationName(n);const r=rel(n);const cap=capitalCity();
  if(k==='gift'){p.money-=2000;addRel(n,12);if(G.wars[n]&&rel(n)>10){G.wars[n]=false;await say(`${nm}과의 싸움이 멎었다.`);}await say(`${nm}에 예물을 보냈다. 관계 ${Math.round(rel(n))}`);}
  else if(k==='peace'){if(r>-20||ratio>1.5){G.wars[n]=false;if(n==='joseon')G.rebel=false;addRel(n,10);await say(`${nm}과 화친을 맺었다.`);}else await say(`${nm}이 화친을 받아들이지 않는다. (관계를 올리거나 힘을 키우자)`);}
  else if(k==='trade'){if(r>=20||ratio>2){if(!G.trade)G.trade={};G.trade[n]=true;addRel(n,5);await say(`${nm}과 무역 협정을 맺었다. 그 나라 고을과의 운송 이익 +20%`);}else{addRel(n,-3);await say(`${nm}: "아직 그대를 믿을 수 없소." (관계 20 이상이 필요하다)`);}}
  else if(k==='goods'){const cs=natCities(n);if(ratio>1.2||r>40){const g=pick(cs.flatMap(c=>c.goods));const amt=Math.round(200+ratio*150);if(cap){const w=wareOf(cap.id);w[g]=(w[g]||0)+amt;}addRel(n,-8);await say(`${nm}이 ${g} ${fmt(amt)}개를 보내왔다 (수도 창고). 관계 -8`);}else{addRel(n,-12);await say(`${nm}: "무슨 해괴한 소리인가!" 관계 -12`);}}
  else if(k==='city'){const cs=natCities(n).sort((a,b)=>a.size-b.size);if(cs.length>1&&(ratio>2.5||(ratio>1.5&&r>50))){const c=cs[0];c.owner='player';c.soldiers=Math.max(100,Math.round(c.soldiers*0.3));applyTech(c);addRel(n,-20);captureGens(c,'상납');await say(`${nm}이 ${jo(c.name,'을')} 바쳤다! 관계 -20`);}else{addRel(n,-15);await say(`${nm}이 도시를 내줄 생각이 없다. (힘이 2.5배 넘거나, 1.5배에 관계 50이 필요하다)`);}}
  else if(k==='sur'){const cs=natCities(n);if(ratio>4||(ratio>3&&r>30)){for(const c of cs){c.owner='player';c.soldiers=Math.round(c.soldiers*0.5);applyTech(c);captureGens(c,'항복');}G.wars[n]=false;p.fame+=50;await say(`${nm}이 항복했다! 고을 ${cs.length}곳이 내 것이 되었다. (명성 +50)`);}else{addRel(n,-25);G.wars[n]=true;await say(`${nm}: "어림없다!" 전쟁이 벌어졌다. (힘이 4배 넘어야 항복을 받는다)`);}}}
{const _crm2=cvRetMult;cvRetMult=function(v){const m=_crm2(v);const b=G.cities[v.to];return b&&(G.trade||{})[b.owner]?m*1.2:m;};}
// 조선 말기 서양 세력: 함대가 와서 바닷가 고을을 차지하거나, 무역·기술 거래를 청한다
function westMonthly(){if(G.y<1860||Math.random()>0.12)return;const p=G.p;const n=pick(['britain','france','usa','russia']);const coast=Object.values(G.cities).filter(c=>coastPort(c)&&c.owner!==n&&c.nation!=='player');
  const ev=Math.random();if(ev<0.35&&coast.length){const c=pick(coast);const atk=R(2000,6000);const def=(c.owner==='player'?garDefMen(c):c.soldiers)*2;if(atk>def){const prev=c.owner;c.owner=n;c.soldiers=Math.round(atk*0.4);G.news.push(`!${nationName(n)} 함대가 ${jo(c.name,'을')} 점령했다${prev==='player'?' — 내 영지를 빼앗겼다!':''}`);if(prev==='player')G.wars[n]=true;}else G.news.push(`!${nationName(n)} 함대가 ${c.name}에 포격했지만 물러갔다`);}
  else if(owned().length){(G.westOffer=G.westOffer||[]).push({n,k:ev<0.7?'tech':'trade',y:G.y,m:G.m});G.news.push(`!${nationName(n)} 사절이 ${ev<0.7?'기술 거래':'무역'}를 청한다 (외교 · 「서양 사절」)`);}}
function westWin(){const p=G.p;const L=(G.westOffer||[]).filter(o=>G.y*12+G.m-(o.y*12+o.m)<6);G.westOffer=L;openWin('서양 사절',`<p class="sub">서양 세력이 거래를 청한다. 기술을 사면 바로 연구가 끝나고, 무역을 맺으면 운송 이익이 오른다.</p>${L.length?`<table class="tbl">${L.map((o,i)=>{const t=o.k==='tech'?TECHS.filter(x=>techAvailable(p,x)).sort((a,b)=>b.t-a.t)[0]:null;const cost=t?techCost(t)*40:0;o.tid=t&&t.id;return`<tr><td><b>${nationName(o.n)}</b> · ${o.k==='tech'?`기술 「${t?t.n:'-'}」 ${fmt(cost)}냥`:'무역 협정'}</td><td><button data-w="${i}"${o.k==='tech'&&(!t||p.money<cost)?' disabled':''}>받아들인다</button></td></tr>`;}).join('')}</table>`:'<p>지금 찾아온 사절이 없다.</p>'}`,w=>{
  w.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',async()=>{const o=L[+b.dataset.w];if(o.k==='tech'){const t=TECH[o.tid];const cost=techCost(t)*40;if(p.money<cost)return;p.money-=cost;await finishTech(t);}else{if(!G.trade)G.trade={};G.trade[o.n]=true;addRel(o.n,15);toast(`${nationName(o.n)}과 무역 협정`);}L.splice(L.indexOf(o),1);refresh();westWin();}));});}
{const _dw=diploWin;diploWin=function(){_dw();const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body||G.y<1860)return;const b=document.createElement('div');b.className='acts';b.innerHTML=`<button class="act" id="dw-west"><span>서양 사절 (${(G.westOffer||[]).length})</span><small>기술 거래 · 무역</small></button>`;body.appendChild(b);b.querySelector('#dw-west').addEventListener('click',westWin);};}

/* ==================== 월초 회의: 성주 결재 · 장수 명령 ==================== */
const ORD={none:'대기',develop:'고을 발전',conquer:'점령',found:'새 고을 세우기',patrol:'순찰·도적 토벌'};
function govProposals(){const out=[];for(const c of owned()){if(c.gov==null)continue;const r=retById(c.gov)||G.ret.find(x=>x.id===c.gov);if(!r)continue;const ks=['agri','biz','san','road','safe','edu'].filter(x=>(c[x]||0)<100);if(!ks.length)continue;const k=pick(ks);const cost=Math.round(2000+c.size*800);out.push({cid:c.id,rid:r.id,k,cost});}return out;}
function councilWin(){const p=G.p;if(!G.council)G.council={m:-1,props:[]};const key=G.y*12+G.m;if(G.council.m!==key){G.council={m:key,props:govProposals()};}const C=G.council;const own=owned();
  const draw=()=>{openWin('월초 회의',`<p class="sub">${G.y}년 ${G.m}월 회의. 성주(대관)들이 고을 발전 계획을 올리면 결재하고, 장수들에게 이달 할 일을 맡긴다. 명령은 매달 알아서 진행된다. 소지금 ${fmt(p.money)}냥 · 내 군대 ${fmt(armyTotal())}명</p>
   <h4>성주 결재</h4>${C.props.length?`<table class="tbl">${C.props.map((o,i)=>{const c=G.cities[o.cid],r=G.ret.find(x=>x.id===o.rid);const nm=(DEV.find(d=>d[0]===o.k)||[0,o.k])[1];return`<tr><td><b>${c.name}</b> 성주 ${r?r.n:'-'}: "${nm}에 ${fmt(o.cost)}냥을 쓰겠습니다."</td><td>${o.done?`<i>${o.done}</i>`:`<button data-ok="${i}"${p.money<o.cost?' disabled':''}>결재</button><button data-no="${i}">반려</button>`}</td></tr>`;}).join('')}</table>`:'<p class="note">성주가 없다. 영지 관아(또는 도시경영)에서 가신을 성주(대관)로 두자.</p>'}
   <h4>장수 명령</h4><table class="tbl">${G.ret.map(r=>{const o=r.order||{k:'none'};return`<tr><td><b>${r.n}</b><small> 무${rS(r,'str')} 전${rS(r,'tac')} 지${rS(r,'int')}</small><br><small>지금: ${ORD[o.k]}${o.cid?` · ${G.cities[o.cid].name}`:''}${o.troops?` · 병력 ${fmt(o.troops)}`:''}</small></td>
     <td class="tb"><select data-ok2="${r.id}">${Object.entries(ORD).map(([k,n])=>`<option value="${k}"${o.k===k?' selected':''}>${n}</option>`).join('')}</select><select data-city="${r.id}"><option value="">(대상 고을)</option>${(o.k==='conquer'?Object.values(G.cities).filter(x=>x.owner!=='player'):own).map(x=>`<option value="${x.id}"${o.cid===x.id?' selected':''}>${x.name}</option>`).join('')}</select><button data-go="${r.id}">명령</button></td></tr>`;}).join('')||'<tr><td>가신이 없다</td></tr>'}</table>
   <p class="note">점령: 내 군대의 일부(장수 전술·무력이 높을수록 많이)를 떼어 맡기고, 다음 달에 그 고을을 친다. 새 고을 세우기: 고른 내 고을 근처 빈 땅에 3,000냥으로 고을을 세운다. 고을 발전: 그 고을 개발을 매달 돕는다.</p>`,w=>{
   w.querySelectorAll('[data-ok]').forEach(b=>b.addEventListener('click',()=>{const o=C.props[+b.dataset.ok];const c=G.cities[o.cid];const r=G.ret.find(x=>x.id===o.rid);if(p.money<o.cost)return;p.money-=o.cost;let g=Math.round(4+(r?rS(r,{agri:'int',biz:'biz',san:'int',road:'cra',safe:'str',edu:'int'}[o.k]||'int'):40)/12);{const _b0=c[o.k]||0;c[o.k]=clamp(c[o.k]+g,0,100);g=c[o.k]-_b0;}o.done=`결재 · +${g}`;sfx('coins');refresh();draw();}));
   w.querySelectorAll('[data-no]').forEach(b=>b.addEventListener('click',()=>{C.props[+b.dataset.no].done='반려';draw();}));
   w.querySelectorAll('select[data-ok2]').forEach(s=>s.addEventListener('change',()=>{const id=s.dataset.ok2;const cs=w.querySelector(`select[data-city="${id}"]`);const L=s.value==='conquer'?Object.values(G.cities).filter(x=>x.owner!=='player'):own;cs.innerHTML='<option value="">(대상 고을)</option>'+L.map(x=>`<option value="${x.id}">${x.name}</option>`).join('');}));
   w.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const r=G.ret.find(x=>String(x.id)===b.dataset.go);const k=w.querySelector(`select[data-ok2="${b.dataset.go}"]`).value;const cid=w.querySelector(`select[data-city="${b.dataset.go}"]`).value;
     if(k!=='none'&&k!=='patrol'&&!cid)return toast('대상 고을을 고르자');/*S4FIX*/if(r.order&&r.order.troops){army().raw+=r.order.troops;}r.order={k};if(k!=='none'&&k!=='patrol'){r.order.cid=cid;}
     if(k==='conquer'){const f=Math.min(0.6,0.15+(rS(r,'tac')+rS(r,'str'))/500);const n=splitArmy(f);if(n<50){army().raw+=n;r.order={k:'none'};draw();return toast('맡길 군대가 모자란다');}r.order.troops=n;}
     toast(`${r.n}: ${ORD[k]}${cid?' · '+G.cities[cid].name:''}`);armyStat();refresh();draw();}));});};draw();}
function autoFound(base,r){const p=G.p;if(p.money<3000)return null;for(let t=0;t<40;t++){const lon=base.lon+(Math.random()-0.5)*1.6,lat=base.lat+(Math.random()-0.5)*1.2;if(!isLand(lon,lat))continue;if(Object.values(G.cities).some(c=>Math.hypot(c.lon-lon,c.lat-lat)<0.35))continue;
    p.money-=3000;const id='f'+G.seq++;const nm=pick(['신평','새말','희망','태평','만세','부강','신흥','풍년','금빛','동산','서포','남창'])+'촌';const c=makeCity([id,nm,lat,lon,'개척지',1,0,['목재'],['소금','쌀'],'player'],G.y);
    c.port=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>!rawLand(lon+dx*0.15,lat+dy*0.15));if(c.port)c.bld.push('port');c.pop=600*POPK;c.soldiers=100;c.founded=true;c.issues=[];c.mind=70;G.cities[id]=c;applyTech(c);
    const near2=Object.values(G.cities).filter(x=>x.id!==id).map(x=>[x,Math.hypot(x.lon-lon,x.lat-lat)]).sort((a,b)=>a[1]-b[1]).slice(0,2);for(const[x,d]of near2)G.routes.push({a:id,b:x.id,sea:false,d});p.fame+=10;return c;}return null;}
function ordersMonthly(){const p=G.p;for(const r of G.ret){const o=r.order;if(!o||o.k==='none')continue;const c=o.cid&&G.cities[o.cid];
    if(o.k==='develop'&&c&&c.owner==='player'){const k=pick(['agri','biz','san','road','safe','edu']);c[k]=clamp(c[k]+1+rS(r,'int')/40,0,100);}
    else if(o.k==='patrol'){for(const x of owned())x.safe=clamp(x.safe+0.3+rS(r,'str')/200,0,100);const th=threats().find(t=>G.cities[t.to]&&G.cities[t.to].owner==='player'&&['bandit','cbandit'].includes(t.k));if(th&&rS(r,'str')+R(0,60)>th.str){G.threats.splice(G.threats.indexOf(th),1);G.news.push(`!${jo(r.n,'이')} ${G.cities[th.to].name} 근처 ${jo(String(THREATS[th.k].n==null?'':THREATS[th.k].n),'을')} 토벌했다`);}}
    else if(o.k==='found'&&c){const nc=autoFound(c,r);if(nc){G.news.push(`!${jo(r.n,'이')} ${c.name} 근처에 새 고을 ${jo(nc.name,'을')} 세웠다`);r.order={k:'none'};if(HEX)hexOwners(true);}else G.news.push(`${r.n}: 새 고을 세울 자리나 돈(3,000냥)이 없다`);}
    else if(o.k==='conquer'&&c){if(c.owner==='player'){army().raw+=o.troops||0;r.order={k:'none'};continue;}
      if(c.owner!=='joseon'&&c.owner!=='player')G.wars[c.owner]=true;else if(c.owner==='joseon'&&!G.king){G.rebel=true;G.wars.joseon=true;}
      const atk=(o.troops||0)*milMult()*(1+(rS(r,'tac')+rS(r,'str'))/150)*(0.85+Math.random()*0.3);const def=garrisonPower(c,ourMix())*(0.85+Math.random()*0.3);
      if(atk>def){const prev=c.owner;c.owner='player';c.soldiers=Math.max(50,Math.round((o.troops||0)*(1-0.5*def/atk)));c.mind=clamp(c.mind-15,0,100);applyTech(c);p.fame+=8+c.size*4;captureGens(c,'함락');G.news.push(`!${jo(r.n,'이')} ${nationName(prev)}의 ${jo(c.name,'을')} 점령했다! 남은 군사 ${fmt(c.soldiers)}명이 지킨다`);if(r.st)r.st.tac=Math.min(100,r.st.tac+1);r.order={k:'develop',cid:c.id};if(HEX)hexOwners(true);}
      else{const back=Math.round((o.troops||0)*0.35);army().raw+=back;c.soldiers=Math.max(0,Math.round(c.soldiers-atk*0.3));G.news.push(`!${jo(r.n,'이')} ${c.name} 공격에 실패했다. 살아 돌아온 ${fmt(back)}명은 내 군대로 돌아왔다`);r.order={k:'none'};}armyStat();}}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{ordersMonthly();westMonthly();}catch(e){console.error(e);}if(G&&G.p&&(owned().length||G.ret.length))setTimeout(()=>{if(!UI.busy&&$('#msg').hidden&&(!$('#win')||$('#win').hidden))councilWin();},400);};}

/* ==================== 메뉴: 외교 · 회의 · 감옥 ==================== */
function addCmd(label,fn){const nav=document.getElementById('cmd');if(!nav)return;const host=(typeof COMMAND_DOM!=='undefined'&&COMMAND_DOM.nation)||nav;const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{if(!G||UI.busy)return;sfx('click');fn();});try{const _m=String(fn).match(/(diplo|council|prison|mission|report)Win\(/);if(_m)b.dataset.k=_m[1];}catch(_e){}host.appendChild(b);}
setTimeout(()=>{addCmd('외교',()=>diploWin());addCmd('월초 회의',()=>councilWin());addCmd('감옥',()=>prisonWin());},0);

/* ==================== 지도: 내 부대의 움직임 ==================== */
{const _dm2=drawMap;drawMap=function(cv,G2,UIST){_dm2(cv,G2,UIST);if(!G||!G.p)return;const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);const k=1/CAM.z;const t=performance.now();const prog=Math.min(1,(G.d||1)/30);
  const mark=(a,b,f,txt,col,dash)=>{const[x1,y1]=cityXY(a),[x2,y2]=cityXY(b);g.strokeStyle=col;g.lineWidth=2*k;g.setLineDash(dash?[6*k,4*k]:[]);g.globalAlpha=0.7;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([]);g.globalAlpha=1;const x=x1+(x2-x1)*f,y=y1+(y2-y1)*f;g.fillStyle=col;g.beginPath();g.arc(x,y,6*k,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5*k;g.stroke();g.font=`700 ${11*k}px "Gowun Batang",serif`;g.textAlign='center';g.fillStyle='rgba(20,12,6,.8)';const tw=g.measureText(txt).width;g.fillRect(x-tw/2-3*k,y-20*k,tw+6*k,14*k);g.fillStyle='#ffe9b0';g.fillText(txt,x,y-9*k);};
  for(const v of window.JIGE?[]:G.p.caravans||[]){if(v.prep)continue;const a=G.cities[v.from],b=G.cities[v.to];if(!a||!b)continue;const f=prog<0.5?prog*2:2-prog*2;mark(a,b,f,`상단 ${v.hold?v.hold.g:''}`,'#c08a2a',v.sea);}
  for(const m of G.p.missions||[]){const a=G.cities[m.from],b=G.cities[m.to||m.cid];if(a&&b)mark(a,b,Math.min(1,1-(m.left||0)/Math.max(1,m.days||1)),(CORPS_K[m.k]||{}).n||'부대','#3a7ac0',false);}
  for(const r of G.ret){const o=r.order;if(!o||o.k==='none'||!o.cid)continue;const b=G.cities[o.cid];if(!b)continue;const a=o.k==='conquer'?(capitalCity()||G.cities[G.p.city]):b;if(o.k==='conquer')mark(a,b,0.5+Math.sin(t/600)*0.1,`${r.n} 점령군 ${fmt(o.troops||0)}`,'#c0392b',false);else{const[x,y]=cityXY(b);g.font=`700 ${10*k}px "Gowun Batang",serif`;g.textAlign='center';g.fillStyle='rgba(30,60,20,.85)';const txt=`${r.n} ${ORD[o.k]}`;const tw=g.measureText(txt).width;g.fillRect(x-tw/2-3*k,y+14*k,tw+6*k,13*k);g.fillStyle='#e8ffd0';g.fillText(txt,x,y+24*k);}}
  g.restore();};}
// 부대 모집·관리를 눈에 잘 띄게: 「도시경영」 맨 위와 「나라정보창」에도 둔다
setTimeout(()=>{if(typeof COMMAND_DOM==='undefined')return;for(const key of ['manage','nation']){const host=COMMAND_DOM[key];if(!host)continue;const b=document.createElement('button');b.type='button';b.textContent='부대 모집·관리';b.addEventListener('click',()=>{if(!G||UI.busy)return;sfx('click');corpsWin();});host.prepend(b);}},0);
// 오른쪽 메뉴 맨 위에 「부대」 단추를 다시 둔다 (접이식 메뉴 밖, 늘 보이게)
function ensureCorpsTop(){const nav=document.getElementById('cmd');if(!nav||document.getElementById('btn-corps-top'))return;const b=document.createElement('button');b.id='btn-corps-top';b.type='button';b.textContent='부대';b.addEventListener('click',()=>{if(!G||UI.busy)return;sfx('click');if(typeof closeWinSafe==='function')closeWinSafe();corpsWin();refresh();});
  const first=nav.querySelector('details.command-group');if(first)nav.insertBefore(b,first);else{const st=nav.querySelector('#btn-save');st?nav.insertBefore(b,st):nav.appendChild(b);}}
setTimeout(ensureCorpsTop,0);
{const _rfC=refresh;refresh=function(){_rfC.apply(this,arguments);ensureCorpsTop();};}
// 도적·호랑이를 지도에 훨씬 많이 푼다: 늘 도적 18무리 · 호랑이 10마리 안팎이 돌아다닌다
const THREAT_HARD_MAX=300;/* 어떤 모듈이 소환하든 지도 위 위협 총수 상한 — polish.js 호랑이 굴 등 상한 없는 소환이 100년 진행에서 2천 개까지 쌓였음 */
{const _stH=spawnThreat;spawnThreat=function(){try{if(G&&G.threats&&G.threats.length>=THREAT_HARD_MAX)return;}catch(e){}return _stH.apply(this,arguments);};}
const THREAT_SOFT_MAX=160;/* 위협 최대 수(도적·호랑이·왜구 등) */
function threatTopUp(){if(!G||!G.p)return;const L=threats();if(L.length>160)return;const cnt=k=>L.filter(t=>t.k===k).length;let g=0;
  while(cnt('bandit')<18&&g++<30)spawnThreat('bandit');g=0;while(cnt('tiger')<10&&g++<20)spawnThreat('tiger');g=0;while(cnt('cbandit')<6&&g++<10)spawnThreat('cbandit');
  // 남쪽 바다엔 왜구, 북쪽엔 여진·몽골이 늘 들끓는다
  g=0;while(cnt('wako')<14&&g++<20)spawnThreat('wako');g=0;while(cnt('jurchen')<12&&g++<20)spawnThreat('jurchen');g=0;while(cnt('mongol')<8&&g++<14)spawnThreat('mongol');}
{const _tm=threatMonthly;threatMonthly=function(){_tm();if(threats().length>THREAT_SOFT_MAX)return;/* 12/07 설계4: 달마다 5무리씩 상한 없이 쌓여 100년 진행이 느려짐 → 상한 */for(let i=0;i<R(1,3);i++)spawnThreat('bandit');if(Math.random()<0.7)spawnThreat('tiger');for(let i=0;i<R(1,2);i++)spawnThreat('wako');spawnThreat('jurchen');if(Math.random()<0.6)spawnThreat('mongol');threatTopUp();};}
{const _sd=seedThreats;seedThreats=function(){_sd();threatTopUp();};}
setTimeout(()=>{try{if(G&&G.p)threatTopUp();}catch(e){}},500);
{const _ls=loadSlot;loadSlot=function(i){const r=_ls(i);if(!r)return r;try{threatTopUp();}catch(e){}return r;};}
/* 위협 추격: 공격하러 가는 동안 그 자리에 붙잡아 둔다 */
{const _tp=threatPos;threatPos=function(th){if(th.hold){if(G.p.days<=th.hold)return[th.lon0,th.lat0,0];th.t0=G.p.days;delete th.hold;}return _tp(th);};}
{const _tw=threatWin;threatWin=function(th){_tw(th);const b=document.getElementById('th-atk');if(!b)return;b.addEventListener('click',()=>{try{const[lon,lat]=threatPos(th);const near=Object.values(G.cities).map(x=>[x,Math.hypot(x.lon-lon,x.lat-lat)]).sort((a,b)=>a[1]-b[1])[0];const pth=findPath(G.p.city,near[0].id);if(!pth)return;th.lon0=lon;th.lat0=lat;th.hold=G.p.days+pth.days+2;}catch(e){}},{capture:true});};}
/* ---------- 탄도학 Ⅰ~Ⅴ: 활·총의 사거리·연사·위력 (주인공과 부대 모두) ---------- */
(function(){const N=['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'];const D=['활을 쏘는 각도와 바람을 익힌다','화살 무게와 깃을 맞춰 멀리 쏜다','총알이 날아가는 길을 계산한다','강선으로 총알을 돌려 곧게 쏜다','탄도표를 만들어 먼 적도 맞힌다'];let prev=null;
  for(let i=0;i<5;i++){const id='ballis'+(i+1);if(TECH[id]){prev=id;continue;}const req=[];if(prev)req.push(prev);const base=`mil_${i+1}_0`;if(TECH[base])req.push(base);
    const t={id,n:'탄도학 '+N[i],f:['mil'],t:i+1,sp:true,lane:'mil',cat:'mil',req,d:`${D[i]}. 전투에서 주인공과 부대의 활·총 사거리 +, 쏘는 속도 +, 위력 +${i<1?'':'· 주인공이 활을 들면 한 번에 '+(1+Math.floor((i+1)/2))+'발씩 쏜다'}`,mil:0.02};
    TECHS.push(t);TECH[id]=t;if(CHAINS.mil&&!CHAINS.mil.includes(id))CHAINS.mil.push(id);prev=id;}
  if(CHAINS.mil)CHAINS.mil.sort((a,b)=>TECH[a].t-TECH[b].t||(TECH[a].sp?1:0)-(TECH[b].sp?1:0)||(TECH[a].j||0)-(TECH[b].j||0));
  if(typeof TT!=='undefined'&&TT.cache)TT.cache={};
  const add=e=>{if(!EQ[e.id]){EQUIPS.push(e);EQ[e.id]=e;}};
  add({id:'w10',s:'weapon',n:'조총',str:6,tac:4,p:900,shop:'smith',cls:'bow',gun:1,req:'mil_3_0'});
  add({id:'w11',s:'weapon',n:'강선 소총',str:12,tac:6,p:3200,shop:'smith',cls:'bow',gun:1,req:'rifle'});})();
function ballisLv(){if(!G||!G.p)return 0;let n=0;for(let i=1;i<=5;i++)if(G.p.techs.includes('ballis'+i))n=i;return n;}

/* 치트: ` 키로 설정창의 테스트 칸을 보이기/숨기기 · 부대 10개(1만 명) + 훈련 100 */
function cheatArmy(){const a=army();const plan=[['spear',3],['shield',2],['bow',2],['xbow',1],['cav',1],['gun',1]];for(const[k,n]of plan)a[k]=(a[k]||0)+n*1000;a._n=armyTotal();a.train=100;a.morale=100;armyStat();if(typeof refresh==='function')refresh();toast('부대 10개(1만 명) 지급 · 훈련도 100 · 사기 100');}
{const _sw=settingsWin;settingsWin=function(){_sw();const box=document.getElementById('st-cheatbox');if(!box)return;const d=document.createElement('div');d.style.marginTop='6px';d.innerHTML='<button class="act" id="st-army10"><span>부대 10개 + 훈련 100</span><small>창3·검방2·궁2·연노1·기병1·조총1 (각 1000명)</small></button>';box.appendChild(d);d.querySelector('#st-army10').addEventListener('click',()=>{if(!G||!G.p)return;cheatArmy();});};}
window.addEventListener('keydown',e=>{if(e.key!=='`'&&e.code!=='Backquote')return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;UI.cheatShow=!UI.cheatShow;const box=document.getElementById('st-cheatbox');if(box)box.style.display=UI.cheatShow?'':'none';});

/* ---------- 조선 말기(1860년~) 서양 열강 군대가 중국·일본·조선 해안을 노린다 ---------- */
Object.assign(THREATS,{
 russia:{n:'러시아군',sym:'露',col:'#2a3a6a',str:[600,2400],mix:{bow:.6,spear:.25,shield:.15},pow:1.7,speed:0.12,sea:true,west:true},
 britain:{n:'영국군',sym:'英',col:'#8a1a2a',str:[500,2200],mix:{bow:.65,spear:.2,shield:.15},pow:1.8,speed:0.13,sea:true,west:true},
 france:{n:'프랑스군',sym:'佛',col:'#1a3a8a',str:[500,2000],mix:{bow:.6,spear:.25,shield:.15},pow:1.75,speed:0.13,sea:true,west:true},
 germany:{n:'독일군',sym:'獨',col:'#3a3a3a',str:[500,2000],mix:{bow:.65,spear:.2,shield:.15},pow:1.85,speed:0.12,sea:true,west:true},
 spain:{n:'스페인군',sym:'西',col:'#a8741a',str:[400,1600],mix:{bow:.55,spear:.3,shield:.15},pow:1.6,speed:0.12,sea:true,west:true}});
const WEST_KEYS=['russia','britain','france','germany','spain'];
loadImg('e_west','img/e_west.webp');loadImg('ea_west','img/ea_west.webp');
{const _ei=enemyImg;enemyImg=function(T,cls){if(T&&T.key&&THREATS[T.key]&&THREATS[T.key].west)return'e_west';return _ei(T,cls);};}
function spawnWest(k){const T=THREATS[k];const all=Object.values(G.cities);
  const pool=all.filter(c=>c.port&&(c.nation==='china'||c.nation==='japan'||c.nation==='joseon'||c.owner==='player'||inKorea(c)));if(!pool.length)return;
  // 러시아는 북쪽 바다, 나머지는 남쪽 바다에서 주로 온다
  const tg=k==='russia'?(pool.filter(c=>c.lat>36).length?pick(pool.filter(c=>c.lat>36)):pick(pool)):pick(pool);
  const dlat=k==='russia'?0.6+Math.random()*0.5:-0.6-Math.random()*0.5,dlon=tg.lon>128?0.9:-0.9;
  const str=R(T.str[0],T.str[1])*(1+Math.max(0,G.y-1860)/40);
  threats().push({id:Date.now()%1e7+R(0,99999),k,lon0:tg.lon+dlon,lat0:tg.lat+dlat,to:tg.id,t0:G.p.days,str:Math.round(str)});}
function westTopUp(){if(!G||!G.p||G.y<1860)return;const L=threats();const want=G.y>=1880?10:6;let g=0;while(L.filter(t=>THREATS[t.k]&&THREATS[t.k].west).length<want&&g++<20)spawnWest(pick(WEST_KEYS));}
{const _tm=threatMonthly;threatMonthly=function(){_tm();if(G.y>=1860){if(Math.random()<0.5)spawnWest(pick(WEST_KEYS));westTopUp();}};}
{const _tu=threatTopUp;threatTopUp=function(){_tu();westTopUp();};}
