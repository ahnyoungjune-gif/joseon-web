/* eng1211.js (설계3 워커, 2026-12-11, 공병 혼성 시안 C · master 통과) — 고을 건물 「영선소」 + 건설 일꾼 · 공병대.
   숫자는 전부 [게임 설정] (설계: D:\조선입지전_새프로젝트\설계3\다리밧줄_1211\공병_혼성C_짧은설계.md 1절).
   - 영선소(yeongseonso): 건설창 「군사」 분류. 연구 「목조 건축」(eng_1_0) + 「도르래」(eng_1_1). 1,200냥 · 공사 20일.
   - 건설 일꾼: 영선소 창에서 목수·대장장이 같은 장인 백성을 훈련(14일, 1명당 쌀 10 + 20냥). 영선소 1곳당 10명.
     평시: 일꾼 1명당 영선소가 있는 고을의 건물 공사 기간 −2%(최대 −20%). 품삯 하루 3냥/명 — 그 고을에 공사가 있는 날만.
   - 전시: 전쟁 중이면 「공병대로 전환」(10명 1대, 14일, 대마다 쌀 15). 전환 중·공병대일 때는 건설 줄임·품삯 없음.
     공병대 전투: 공격 0.4 · 방어 0.5 · 체력 0.8 (창병 1.0 기준, 약함). 전쟁이 끝나면 「일꾼으로 복귀」(14일).
     야전 다리(3일)·목책(진지 방어 +10%)·공성 병기 조립 −30% 는 수치와 이름만(전투 지도엔 아직 없음, master 결정).
   - 공학자(직업 eng)가 그 고을에 있으면: 거중기·녹로를 돌릴 수 있고(3D 다리), 영선소 고을 공사 속도 +30%.
     없으면 기계가 필요한 돌다리·출렁다리는 못 놓는다(town3d/bridge1211.js 가 ENG1211.machineOk 를 봄). 공학자 직업 자체 효과는 안 바꿈.
   - 저장: G.p.eng1211 = {workers, state, since, train, conv, _d} (옛 저장엔 없음 → 0/peace 로 시작).
   글: 한국어·영어(문서 lang 이 ko 가 아니면 영어). 끄기: ?eng1211=0 */
(function(){
'use strict';
try{if(/[?&]eng1211=0/.test(location.search))return;}catch(e){}
if(typeof BUILD==='undefined'||typeof BUILD_COST==='undefined'||window.ENG1211)return;
const KO=((document.documentElement.lang||'ko').slice(0,2))==='ko';
const T=(ko,en)=>KO?ko:en;
const GS=`<small style="color:#8a6c3c;border:1px solid #c9a05a;border-radius:4px;padding:0 4px;margin-left:4px;white-space:nowrap">${T('게임 설정','game setting')}</small>`;
const ID='yeongseonso',REQ=['eng_1_0','eng_1_1'];
/* [게임 설정] 숫자 — 설계 1절 그대로 */
const N={cost:1200,days:20,cap:10,trainDays:14,trainRice:10,trainMoney:20,perW:0.02,maxCut:0.20,wage:3,convDays:14,convRice:15,unit:10,
  engSpeed:1.30,atk:0.4,def:0.45,hp:0.8,fieldBridgeDays:3,palisade:0.10,siegeCut:0.30};
const fm=v=>{try{return typeof fmt==='function'?fmt(v):String(v);}catch(e){return String(v);}};
const techs=()=>{try{return (G&&G.p&&G.p.techs)||[];}catch(e){return[];}};
const missing=()=>REQ.find(t=>!techs().includes(t))||REQ[REQ.length-1];
const techName=id=>{try{return(typeof TECH!=='undefined'&&TECH[id])?TECH[id].n:id;}catch(e){return id;}};

/* ---- 건물 정의 ---- */
if(!BUILD[ID]){
  BUILD[ID]={n:T('영선소','Yeongseon Works'),d:T('영선(營繕)은 건물을 짓고 고치는 일. 목수·석공·대장장이를 건설 일꾼으로 길러 공사를 빠르게 하고, 전쟁이 나면 공병대로 돌린다.','Yeongseon means building and repairing. Trains carpenters, masons and smiths as builders to speed up construction; in wartime they become an engineer corps.'),
    inn:'workshop',spr:'workshop',roof:'cho',w:1.6,h:22,wall:'#a8946c',rc:'#6e5634'};
  Object.defineProperty(BUILD[ID],'req',{enumerable:true,get:missing});
  BUILD_COST[ID]=N.cost;
  try{if(typeof BUILD_DAYS!=='undefined')BUILD_DAYS[ID]=N.days;}catch(e){}
  try{if(typeof BUILD_REQ!=='undefined')Object.defineProperty(BUILD_REQ,ID,{enumerable:true,configurable:true,get:missing});}catch(e){}
  try{if(typeof BSPAN!=='undefined')BSPAN[ID]=BSPAN.workshop||2.3;}catch(e){}
  try{if(typeof loadImg==='function')loadImg(ID,'img/workshop.webp');}catch(e){}
}

/* ---- 상태 ---- */
function st(){const p=G.p;let s=p.eng1211;if(!s||typeof s!=='object')s=p.eng1211={};
  if(!s._mig1){s._mig1=1;try{for(const c of Object.values(G.cities||{})){if(c&&c.bld&&c.bld.includes('gongjakso'))c.bld=c.bld.map(b=>b==='gongjakso'?ID:b);if(c&&c.cons)for(const e of c.cons)if(e.b==='gongjakso')e.b=ID;}}catch(e){}}   // 12/11 이름 바꿈(공작소 gongjakso → 영선소): 시험 저장 옮김
  if(!(s.workers>=0))s.workers=0;if(!s.state)s.state='peace';if(s.since==null)s.since=p.days||0;if(s.train===undefined)s.train=null;if(s.conv===undefined)s.conv=null;return s;}
const cityList=()=>{try{return Object.values(G.cities||{});}catch(e){return[];}};
const hasW=c=>!!(c&&(c.bld||[]).includes(ID));
const myWorks=()=>cityList().filter(c=>c&&c.owner==='player'&&hasW(c));
const cap=()=>myWorks().length*N.cap;
function atWar(){try{const w=G.wars;if(!w)return false;if(Array.isArray(w))return w.length>0;return Object.values(w).some(Boolean);}catch(e){return false;}}
/* 공학자: 주인공 직업이 공학자(prof eng)이고 지금 그 고을에 있음. 시험용 c.eng1211Eng=true/false 로 덮어쓸 수 있음 */
function engHere(c){if(!c)return false;if(c.eng1211Eng!=null)return !!c.eng1211Eng;try{return G.p.prof==='eng'&&G.p.city===c.id;}catch(e){return false;}}
/* 장인 후보 [게임 설정]: 고을 인구에서 목수·석공·대장장이를 어림 — 4명 + 인구 5,000명마다 1명(최대 30) + 공방·대장간이 있으면 6명 */
function cands(c){if(!c)return 0;const b=c.bld||[];let n=4+Math.min(26,Math.floor((c.pop||0)/5000));if(b.includes('workshop')||b.includes('smith'))n+=6;return Math.max(0,n-st().workers-((st().train&&st().train.n)||0));}
/* 공사 기간 배율 */
function cut(){const s=st();return s.state==='peace'&&!s.conv?Math.min(N.maxCut,N.perW*s.workers):0;}
function daysMul(c){if(!c||!hasW(c))return 1;let m=1-cut();if(engHere(c))m/=N.engSpeed;return m;}
const riceHave=()=>{try{return G.p.goods['쌀']||0;}catch(e){return 0;}};
function useRice(n){const g=G.p.goods||(G.p.goods={});g['쌀']=Math.max(0,(g['쌀']||0)-n);}

/* ---- 공사 기간 줄임: buildDays 감싸기 (착공 때 정해짐) ---- */
if(typeof buildDays==='function'){const _bd=buildDays;window.buildDays=function(b,c){let d=_bd.apply(this,arguments);try{const m=daysMul(c);if(m!==1)d=Math.max(3,Math.round(d*m));}catch(e){}return d;};}

/* ---- 하루 흐름: 훈련·전환 끝, 품삯 ---- */
function dayStep(day){const s=st(),p=G.p;
  if(s.train&&day>=s.train.done){s.workers=Math.min(Math.max(cap(),s.workers),s.workers+s.train.n);note(T(`건설 일꾼 ${s.train.n}명이 훈련을 마쳤다 (지금 ${s.workers}명)`,`${s.train.n} builders finished training (now ${s.workers})`));s.train=null;}
  if(s.conv&&day>=s.conv.done){s.state=s.conv.to;s.since=day;s.conv=null;note(s.state==='corps'?T(`공병대 ${Math.floor(s.workers/N.unit)}대가 꾸려졌다`,`Engineer corps formed: ${Math.floor(s.workers/N.unit)} unit(s)`):T('공병대가 건설 일꾼으로 돌아왔다','The engineer corps returned to building work'));}
  if(s.state==='peace'&&!s.conv&&s.workers>0&&myWorks().some(c=>(c.cons||[]).length)){const w=s.workers*N.wage;p.money-=w;s._wage=(s._wage||0)+w;}
  if(s.state==='peace'&&!s.conv&&s.workers>=N.unit&&atWar()&&!s._warNote){s._warNote=1;note(T('전쟁이다 — 영선소에서 건설 일꾼을 공병대로 돌릴 수 있다','War! You can turn your builders into an engineer corps at the Yeongseon Works'));}
  if(!atWar())s._warNote=0;}
function note(t){try{G.news&&G.news.push('!'+t);}catch(e){}try{typeof toast==='function'&&toast(t,3500);}catch(e){}}
function tick(){try{if(!G||!G.p)return;const s=st(),now=G.p.days||0;if(s._d==null){s._d=now;return;}let k=0;while(s._d<now&&k++<800){s._d++;dayStep(s._d);}if(s._d>now)s._d=now;}catch(e){console.error('[eng1211]',e);}}
if(typeof passDays==='function'){const _pd=passDays;window.passDays=async function(){const r=await _pd.apply(this,arguments);tick();return r;};}
if(typeof dailyTick==='function'){const _dt=dailyTick;window.dailyTick=function(){const r=_dt.apply(this,arguments);tick();return r;};}

/* ---- 공병대 전투: 전략 전투력에 더함 (창병 1.0 기준 공격 0.4) ---- */
if(typeof armyPower==='function'){const _ap=armyPower;window.armyPower=function(){let r=_ap.apply(this,arguments);try{const s=st();if(s.state==='corps'&&!s.conv&&s.workers>0){let m=1;try{m=typeof milMult==='function'?milMult():1;}catch(e){}r+=s.workers*N.atk*m;}}catch(e){}return r;};}

/* ---- 영선소 창 ---- */
function act(kind,n){const s=st(),p=G.p,c=G.cities[p.city];
  if(kind==='train'){if(s.train||s.state!=='peace'||s.conv)return;const room=cap()-s.workers;n=Math.max(0,Math.min(n,room,cands(c)));if(!n)return;const r=n*N.trainRice,m=n*N.trainMoney;if(riceHave()<r||p.money<m)return;
    useRice(r);p.money-=m;s.train={n,done:(p.days||0)+N.trainDays,city:c.id};note(T(`건설 일꾼 ${n}명 훈련 시작 (${N.trainDays}일)`,`Training ${n} builders (${N.trainDays} days)`));}
  else if(kind==='toCorps'){if(s.state!=='peace'||s.conv||!atWar())return;const u=Math.floor(s.workers/N.unit);if(!u)return;if(riceHave()<u*N.convRice)return;useRice(u*N.convRice);s.conv={to:'corps',done:(p.days||0)+N.convDays};s.state='converting';note(T(`공병대로 전환 시작 (${N.convDays}일, 쌀 ${u*N.convRice})`,`Converting to engineer corps (${N.convDays} days, rice ${u*N.convRice})`));}
  else if(kind==='toPeace'){if(s.state!=='corps'||s.conv)return;s.conv={to:'peace',done:(p.days||0)+N.convDays};s.state='returning';note(T(`일꾼으로 복귀 시작 (${N.convDays}일)`,`Returning to building work (${N.convDays} days)`));}
  try{refresh();}catch(e){}}
const SN={peace:T('평시 · 건설 일꾼','Peace · builders'),converting:T('공병대로 전환 중','Converting to corps'),corps:T('공병대','Engineer corps'),returning:T('일꾼으로 복귀 중','Returning to builders')};
function engWin(){tick();const s=st(),p=G.p,c=G.cities[p.city];const here=hasW(c)&&c.owner==='player';let n=Math.max(1,Math.min(N.cap,cap()-s.workers,cands(c)));
  const draw=()=>{const room=cap()-s.workers,cd=cands(c),war=atWar(),units=Math.floor(s.workers/N.unit);
    const canTrain=here&&!s.train&&s.state==='peace'&&!s.conv&&room>0&&cd>0;n=Math.max(1,Math.min(n,Math.max(1,room),Math.max(1,cd)));
    const r=n*N.trainRice,m=n*N.trainMoney;const why=!here?T('영선소가 있는 내 고을에서만','Only in your own town with Yeongseon Works'):s.train?T(`훈련 중 (${Math.max(0,s.train.done-p.days)}일 남음)`,`Training (${Math.max(0,s.train.done-p.days)} d left)`):s.state!=='peace'||s.conv?T('평시에만 훈련','Peace only'):room<=0?T('자리가 꽉 참','No room'):cd<=0?T('장인 후보가 없음','No candidates'):riceHave()<r?T('쌀이 모자람','Not enough rice'):p.money<m?T('돈이 모자람','Not enough money'):'';
    const pct=Math.round(cut()*100),eng=engHere(c);
    const html=`<p class="sub">${T('목수·석공·대장장이 백성을 건설 일꾼으로 기른다.','Train carpenter, mason and smith commoners as builders.')}${GS}</p>
    <style>.e11t td:first-child{white-space:nowrap;word-break:keep-all}</style><table class="tbl e11t" style="width:100%">
     <tr><td>${T('건설 일꾼','Builders')}</td><td><b id="e11-w">${s.workers}</b> / ${cap()} <small>(${T('영선소','works')} ${myWorks().length}${T('곳','')} × ${N.cap})</small></td></tr>
     <tr><td>${T('상태','State')}</td><td><b>${SN[s.state]||s.state}</b>${s.conv?` <small>(${Math.max(0,s.conv.done-p.days)}${T('일 남음',' d left')})</small>`:''}</td></tr>
     <tr><td>${T('모집 후보','Candidates')}</td><td>${T('목수·석공·대장장이','Carpenters, masons, smiths')} ${cd}${T('명','')} <small>(${c.name})</small> ${GS}</td></tr>
     <tr><td>${T('공사 기간','Build time')}</td><td><b id="e11-cut">−${pct}%</b> <small>(${T(`1명당 −${N.perW*100}%, 최대 −${N.maxCut*100}% · 평시만`,`−${N.perW*100}% each, max −${N.maxCut*100}% · peace only`)})</small>${eng&&here?` · <b style="color:#2c5e3b">${T('공학자 지휘 +30% 빠름','Engineer +30% faster')}</b>`:''} ${GS}</td></tr>
     <tr><td>${T('품삯','Wages')}</td><td>${T(`하루 ${N.wage}냥/명, 공사가 있는 날만`,`${N.wage} nyang/day each, only on construction days`)} ${GS}</td></tr>
     ${window.MACHINES1211?'':'<!--'}<tr><td>${T('공학자','Engineer')}</td><td>${eng?T('있음 — 거중기·녹로를 돌림','Present — runs the crane and hoist'):`<span style="color:#b3261e">${T('없음 — 돌다리·출렁다리는 못 놓음','None — no stone or rope bridges')}</span>`}</td></tr>${window.MACHINES1211?'':'-->'}
     <tr><td>${T('공병대','Engineer corps')}</td><td><small>${T(`10명 1대 · 전환 ${N.convDays}일 · 대마다 쌀 ${N.convRice} · 공격 ${N.atk} · 방어 ${N.def} · 체력 ${N.hp} (창병 1.0 기준)`,`10 per unit · ${N.convDays} d · rice ${N.convRice}/unit · atk ${N.atk} · def ${N.def} · hp ${N.hp} (spearman = 1.0)`)}<br>${T(`임무: 야전 다리 ${N.fieldBridgeDays}일 · 목책 진지 방어 +${N.palisade*100}% · 공성 병기 조립 −${N.siegeCut*100}% (전투 지도엔 아직 없음)`,`Tasks: field bridge ${N.fieldBridgeDays} d · palisade +${N.palisade*100}% defense · siege engine assembly −${N.siegeCut*100}% (not on the battle map yet)`)}</small> ${GS}</td></tr>
    </table>
    <div style="margin-top:8px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">${T('훈련할 인원','Train')} <button id="e11-dec">−</button><b id="e11-n">${n}</b><button id="e11-inc">+</button>
     <small>${T(`쌀 ${r} (가진 쌀 ${fm(riceHave())}) · ${fm(m)}냥 · ${N.trainDays}일`,`rice ${r} (have ${fm(riceHave())}) · ${fm(m)} nyang · ${N.trainDays} d`)}</small>${why?` <small id="e11-why" style="color:#b3261e">${why}</small>`:''}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px">
     <button id="e11-close">${T('닫기','Close')}</button>
     <div style="display:flex;gap:6px">${war&&s.state==='peace'&&!s.conv?`<button id="e11-corps"${units&&riceHave()>=units*N.convRice?'':' disabled'}>${T(`공병대로 전환 (${units}대)`,`Form corps (${units})`)}</button>`:''}${!war&&s.state==='corps'&&!s.conv?`<button id="e11-peace">${T('일꾼으로 복귀','Back to building')}</button>`:''}<button id="e11-train" style="background:#2c5e3b;color:#fff;font-weight:700"${canTrain&&!why?'':' disabled'}>${T('훈련','Train')}</button></div>
    </div>`;
    openWin(`⚒️ ${BUILD[ID].n}`,html,w=>{const q=s=>w.querySelector(s);
      q('#e11-close').onclick=()=>{try{closeWin();}catch(e){w.hidden=true;}};
      q('#e11-dec').onclick=()=>{n=Math.max(1,n-1);draw();};q('#e11-inc').onclick=()=>{n=Math.min(N.cap,n+1);draw();};
      q('#e11-train').onclick=()=>{act('train',n);draw();};
      const cb=q('#e11-corps');if(cb)cb.onclick=()=>{act('toCorps');draw();};const pb=q('#e11-peace');if(pb)pb.onclick=()=>{act('toPeace');draw();};});};
  draw();}

/* ---- 건설창: 영선소를 「군사」 분류로 옮김 (원래 분류표가 함수 안이라 화면에서 옮긴다) ---- */
function discCost(){const base=BUILD_COST[ID]||N.cost;const t=techs();let off=0;if(t.includes('eng_2_2'))off+=.05;if(t.includes('eng_4_2'))off+=.08;if(t.includes('eng_6_2'))off+=.10;if(t.includes('arch_8_2'))off+=.15;
  try{if(window.HeroMod1207)off+=Math.max(0,1-HeroMod1207.get('town').mul.buildCost);}catch(e){}return Math.max(100,Math.round(base*(1-Math.min(.4,off))));}
function curCat(win){const b=win.querySelector('button[data-cat][style*="7a5428"]');return b?b.dataset.cat:'all';}
function inject(win){try{
  const any=win.querySelector('button[data-do-build]');const h4b=[...win.querySelectorAll('h4')].find(h=>/🏗️/.test(h.textContent));if(!any&&!h4b)return;
  const host=any?any.closest('div[style*="min-width:260px"]'):h4b.parentElement;if(!host||host.querySelector('.e11sec'))return;
  const cat=curCat(win),c=G.cities[G.p.city],p=G.p;if(!c)return;
  if(cat!=='mil'&&cat!=='all'){ // 다른 분류(기본값 「생산·공장」)에서는 빼냄
    const b=host.querySelector(`button[data-do-build="${ID}"]`);if(b)b.closest('tr').remove();
    host.querySelectorAll('details tr').forEach(tr=>{if(tr.cells[0]&&tr.cells[0].textContent.trim()===BUILD[ID].n)tr.remove();});
    win.querySelectorAll('button[data-del],button[data-inv]').forEach(x=>{if(x.dataset.del===ID||x.dataset.inv===ID){const tr=x.closest('tr');tr&&tr.remove();}});return;}
  const tb=host.querySelector('table.tbl');const body=tb&&(tb.tBodies[0]||tb);const head=body&&body.querySelector('tr');
  if(cat==='mil'&&body&&!host.querySelector(`button[data-do-build="${ID}"]`)){
    const built=hasW(c),inCons=(c.cons||[]).some(x=>x.b===ID),miss=REQ.filter(t=>!techs().includes(t)),cost=discCost();let days=N.days;try{days=buildDays(ID,c);}catch(e){}
    const why=built?T('이미 있음','Already built'):inCons?T('공사 중','Under construction'):miss.length?miss.map(t=>`「${techName(t)}」`).join('·')+T(' 연구 필요',' research needed'):c.owner!=='player'?T('내 영지에서만','Own fief only'):p.money<cost?T('돈이 모자람','Not enough money'):'';
    const tr=document.createElement('tr');tr.className='e11row';
    tr.innerHTML=`<td><b>${BUILD[ID].n}</b>${why?`<br><small style="color:${built?'#2c5e3b':'#b3261e'};white-space:normal">${why}</small>`:''}</td><td><small>${fm(cost)}${T('냥','')}<br>${days}${T('일',' d')}</small></td><td><small>${T('공사 기간 −2%/일꾼 (최대 −20%) · 공병대','Build time −2%/builder (max −20%) · engineer corps')}</small>${GS}</td><td><button data-e11-build${why?' disabled':''}>${T('건설','Build')}</button></td>`;
    body.insertBefore(tr,head?head.nextSibling:body.firstChild);tr.style.background='rgba(201,160,90,.12)';
    const bb=tr.querySelector('button[data-e11-build]');bb.onclick=()=>{const cost=discCost();if(p.money<cost||hasW(c)||(c.cons||[]).some(x=>x.b===ID))return;p.money-=cost;
      let d=N.days;try{d=buildDays(ID,c);}catch(e){}
      if(typeof cheatOn==='function'&&cheatOn()){c.bld.push(ID);try{UI.layout=null;}catch(e){}toast&&toast(T(`${BUILD[ID].n} 즉시 완공!`,`${BUILD[ID].n} built instantly!`));}
      else if(typeof consList==='function'){consList(c).push({b:ID,done:G.p.days+d,fx:{},left:d,total:d});try{toast(T(`${BUILD[ID].n} 착공! (${d}일 소요)`,`${BUILD[ID].n}: construction started (${d} days)`));}catch(e){}}
      else c.bld.push(ID);
      try{refresh();}catch(e){}const cb=win.querySelector('button[data-cat="mil"]');if(cb)cb.click();};}
  // 영선소 창 열기 줄 (지었으면)
  if(hasW(c)){const sec=document.createElement('div');sec.className='e11sec';sec.style.cssText='display:flex;align-items:center;gap:8px;margin:6px 0 0;padding:5px 6px;border-top:1px dashed rgba(160,135,95,.5)';
    const s=st();sec.innerHTML=`<div style="flex:1 1 auto;min-width:0">⚒️ <b>${BUILD[ID].n}</b> <small>${T('건설 일꾼','Builders')} ${s.workers}/${cap()} · ${SN[s.state]||s.state}</small></div><button data-e11-open style="flex:0 0 auto">${T('열기','Open')}</button>`;
    host.appendChild(sec);sec.querySelector('button').onclick=()=>engWin();}
}catch(e){console.error('[eng1211]',e);}}
if(typeof openWin==='function'){const OW=openWin;window.openWin=function(title,html,bind){return OW.call(this,title,html,function(w){const r=bind?bind.apply(this,arguments):undefined;try{if(w&&w.querySelector&&(w.querySelector('button[data-do-build]')||[...w.querySelectorAll('h4')].some(h=>/🏗️/.test(h.textContent))))inject(w);}catch(e){}return r;});};}

/* ---- 부대 창: 공병대 줄 ---- */
if(typeof corpsWin==='function'){const _cw=corpsWin;window.corpsWin=function(){const r=_cw.apply(this,arguments);try{const s=st();if(s.workers>0){const w=document.getElementById('win');const t=w&&w.querySelector('table.tbl');if(t&&!t.querySelector('.e11corps')){const tr=document.createElement('tr');tr.className='e11corps';
  tr.innerHTML=`<td colspan="9"><b>⚒️ ${T('공병대','Engineer corps')}</b> ${s.state==='corps'?`${s.workers}${T('명','')} (${Math.floor(s.workers/N.unit)}${T('대',' unit(s)')})`:`${T('건설 일꾼','Builders')} ${s.workers}${T('명','')} · ${SN[s.state]||s.state}`} <small>· ${T('임무: 야전 다리·목책·공성 병기','Tasks: field bridge · palisade · siege engines')} · ${T(`공격 ${N.atk} 방어 ${N.def} 체력 ${N.hp}`,`atk ${N.atk} def ${N.def} hp ${N.hp}`)}</small>${GS} <button data-e11-open>${T('영선소','Works')}</button></td>`;
  (t.tBodies[0]||t).appendChild(tr);tr.querySelector('button').onclick=()=>engWin();}}}catch(e){}return r;};}

window.ENG1211={N,ID,st,engHere,machineOk:(c,m)=>!!(c&&(c.bld||[]).includes(m))&&engHere(c),daysMul,cut,cap,cands,atWar,open:engWin,tick,act};
})();
