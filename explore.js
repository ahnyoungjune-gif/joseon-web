/* 조선입지전 — 들판 이동 · 지역 탐사 · 연안/심해 개발 */
'use strict';
// 새 물건
Object.assign(GOODS,{금:600,석탄:30,유황:60,석유:120,진주:300});
Object.assign(RES_GLYPH,{금:'金',석탄:'炭',유황:'硫',석유:'油',진주:'珠'});
// 새 시설
Object.assign(IMPS,{
 goldmine:{n:'금광',res:'금',tech:'eng_1_1',cost:1800,days:70,out:10,d:'금맥을 따라 갱도를 판다'},
 coalmine:{n:'탄광',res:'석탄',tech:'eng_1_1',cost:900,days:50,out:100,d:'땅속 석탄을 캔다 (증기 시대에 값이 오른다)'},
 sulfur:{n:'유황 채굴장',res:'유황',tech:'eng_1_1',cost:800,days:45,out:50,d:'화약의 재료 유황을 긁어 모은다'},
 oilwell:{n:'유정',res:'석유',land:true,tech:'steam',cost:8000,days:90,out:50,d:'증기 굴착기로 땅속 기름을 뽑는다'},
 pearl:{n:'진주 양식장',sea:true,res:'진주',tech:null,cost:1500,days:60,out:12,d:'조개를 길러 진주를 얻는다'},
 oilrig:{n:'해상 유전',sea:true,deep:true,res:'석유',tech:'steamship',cost:20000,days:120,out:{석유:70},d:'깊은 바다에 철탑을 세워 기름을 뽑는다'},
 deepfish:{n:'원양 어장',sea:true,deep:true,tech:'steamship',cost:6000,days:45,out:{건어물:220},d:'증기 어선단이 먼바다 고기를 잡는다'}});
Object.assign(IMP_SPR,{goldmine:'t_mine',coalmine:'t_mine',sulfur:'t_mine',oilwell:'t_mine',pearl:'t_fishery',oilrig:'t_fishery',deepfish:'t_fishery'});
for(const k of['goldmine','coalmine','sulfur','oilwell'])IMP_RES[IMPS[k].res]=k;

/* ---------- 숨은 자원과 탐사 기록 ---------- */
function discs(){if(!G.disc)G.disc={};return G.disc;}
function survs(){if(!G.surv)G.surv={};return G.surv;}
function applyDisc(){if(!HEX||!G)return;if(!HEX.res0)HEX.res0=HEX.res.slice();if(HEX._dg===G&&HEX._dn===Object.keys(discs()).length)return;
  for(let i=0;i<HEX.res.length;i++)HEX.res[i]=HEX.res0[i];for(const[j,g]of Object.entries(discs()))HEX.res[+j]=g;HEX._dg=G;HEX._dn=Object.keys(discs()).length;}
function xhash(a,b,s){let h=Math.imul(a,0x27d4eb2d)^Math.imul(b,0x165667b1)^Math.imul(s,0x9e3779b1);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return(h>>>0)/4294967296;}
function hiddenRes(j){if(!HEX||HEX.city[j])return null;if(HEX.res0&&HEX.res0[j])return null;const c=j%HEX.cols,r=(j/HEX.cols)|0;const h=xhash(c,r,7),u=xhash(c,r,131);const t=HEX.ter[j];
  const pk=(p,L)=>{if(h>p)return null;let a=0;for(const[g,w]of L){a+=w;if(u<a)return g;}return L[L.length-1][0];};
  if(!HEX.land[j]){if(t===2)return pk(0.3,[['건어물',0.55],['소금',0.25],['진주',0.2]]);if(t===1)return pk(0.18,[['건어물',0.75],['진주',0.1],['석유',0.15]]);return pk(0.09,[['석유',1]]);}
  if(t===17)return pk(0.5,[['금',0.14],['석탄',0.28],['유황',0.14],['철',0.2],['구리',0.14],['은',0.1]]);
  if(t===16)return pk(0.38,[['석탄',0.3],['철',0.15],['금',0.08],['유황',0.08],['인삼',0.15],['약재',0.24]]);
  if(t===12)return pk(0.28,[['석유',0.3],['소금',0.3],['금',0.15],['석탄',0.25]]);
  if(t===13||t===14)return pk(0.25,[['모피',0.4],['석탄',0.25],['석유',0.2],['금',0.15]]);
  if(t===15)return pk(0.3,[['차',0.4],['약재',0.4],['금',0.2]]);
  if(HEX.forest[j])return pk(0.3,[['약재',0.35],['인삼',0.25],['모피',0.25],['꿀',0.15]]);
  return pk(0.2,[['약재',0.3],['인삼',0.15],['석탄',0.2],['담배',0.15],['도자기',0.2]]);}

/* ---------- 들판 이동 ---------- */
function canSea(j){const t=HEX.ter[j];return t===1||t===2||G.p.techs.includes('steamship');}
function hereCell(){const p=G.p;if(p.field&&p.field.j>=0)return p.field.j;const c=G.cities[p.city];return c?hexIdx(...cityHex(c)):-1;}
function fieldPath(s,t){if(s<0||t<0)return null;if(s===t)return{cells:[s],days:0,sea:0,land:0};const N=HEX.land.length;const steam=G.p.techs.includes('steamship');
  const cost=j=>{if(!HEX.land[j])return steam?0.35:0.7;let m=TER[HEX.ter[j]].mv;if(HEX.forest[j])m+=0.5;return m;};
  const ok=j=>j===t||j===s||HEX.land[j]||canSea(j);if(!ok(t))return null;
  const dist=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),closed=new Uint8Array(N);const[tx,ty]=hexXY(t);const hh=j=>{const[x,y]=hexXY(j);return Math.hypot(x-tx,y-ty)/HX.W*0.35;};
  const hk=[],hv=[];const push=(k,v)=>{hk.push(k);hv.push(v);let n=hk.length-1;while(n>0){const q=(n-1)>>1;if(hk[q]<=hk[n])break;[hk[q],hk[n]]=[hk[n],hk[q]];[hv[q],hv[n]]=[hv[n],hv[q]];n=q;}};
  const pop=()=>{const v=hv[0];const lk=hk.pop(),lv=hv.pop();if(hk.length){hk[0]=lk;hv[0]=lv;let n=0;for(;;){const l=2*n+1,r2=l+1;let m=n;if(l<hk.length&&hk[l]<hk[m])m=l;if(r2<hk.length&&hk[r2]<hk[m])m=r2;if(m===n)break;[hk[m],hk[n]]=[hk[n],hk[m]];[hv[m],hv[n]]=[hv[n],hv[m]];n=m;}}return v;};
  dist[s]=0;push(hh(s),s);let found=false,guard=0;
  while(hk.length&&guard++<120000){const i=pop();if(closed[i])continue;closed[i]=1;if(i===t){found=true;break;}const c=i%HEX.cols,r=(i/HEX.cols)|0;
    for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(c,r,k));if(jj<0||closed[jj]||!ok(jj))continue;const nd=dist[i]+cost(jj);if(nd<dist[jj]){dist[jj]=nd;prev[jj]=i;push(nd+hh(jj),jj);}}}
  if(!found)return null;const cells=[t];while(cells[0]!==s)cells.unshift(prev[cells[0]]);
  let land=0,sea=0;for(let i=1;i<cells.length;i++){const j=cells[i];if(HEX.land[j])land+=cost(j);else sea+=1;}
  const p=G.p;let ld=land*0.3;if(p.techs.includes('road'))ld*=0.85;if(typeof hasProf==='function'&&hasProf('peddler'))ld*=0.85;if(p.items&&p.items.includes('compass'))ld*=0.9;
  let sd=sea*0.2*(steam?0.5:1);let days=ld+sd;days=typeof travelDays==='function'&&ld>0?travelDays(Math.max(0.5,days)):Math.max(1,Math.round(days));
  return{cells,days:Math.max(1,days),sea,land:cells.length-1-sea};}
function fieldFare(r){return r&&r.sea&&!fleetN()?Math.round(15+r.sea*3):0;}
function nearestCity(j){const[x,y]=hexXY(j);let best=null;for(const c of Object.values(G.cities)){if(G.wars&&G.wars[c.owner])continue;const[cx,cy]=hexXY(hexIdx(...cityHex(c)));const d=Math.hypot(cx-x,cy-y);if(!best||d<best[1])best=[c,d];}return best?best[0]:null;}
async function animCells(cells,boat){if(UI.mode!=='map'||!HEX||cells.length<2)return;const dur=Math.min(2600,400+cells.length*60);const t0=performance.now();
  await new Promise(res=>{const st=()=>{const k=Math.min(1,(performance.now()-t0)/dur);const f=k*(cells.length-1);const a=Math.floor(f),b=Math.min(cells.length-1,a+1);const[ax,ay]=hexXY(cells[a]),[bx,by]=hexXY(cells[b]);const u=f-a;UI.mover=[ax+(bx-ax)*u,ay+(by-ay)*u];if(Math.abs(bx-ax)>0.01)UI.moverDir=bx>ax?1:-1;UI.moverSea=!HEX.land[cells[a]]&&!HEX.land[cells[b]];CAM.x+=(UI.mover[0]-CAM.x)*0.12;CAM.y+=(UI.mover[1]-CAM.y)*0.12;if(k<1)requestAnimationFrame(st);else{UI.mover=null;UI.moverSea=false;res();}};st();});}
async function fieldGo(j){const p=G.p;if(UI.busy)return;const r=fieldPath(hereCell(),j);if(!r)return;const fare=fieldFare(r);if(p.money<fare){toast(`배삯 ${fmt(fare)}냥이 모자란다`);return;}
  UI.busy=true;closeWin();p.money-=fare;sfx(r.sea>r.land?'amb_port':'steps');
  try{if(Math.random()<0.05+r.days*0.004){const pir=r.sea>r.land;await say(pir?'수평선에서 검은 돛이 다가온다! "배를 세워라!"':'길 없는 산길에서 산적 떼가 튀어나왔다! "가진 것 다 내놓아라!"',npcOf(pir?'해적 두목':'산적 두목'));UI.busy=false;await skirmish(pir?'해적':'산적',1);UI.busy=true;}
    await animCells(r.cells);
    const c=HEX.city[j]?Object.values(G.cities).find(x=>hexIdx(...cityHex(x))===j):null;
    if(c){p.field=null;p.city=c.id;}else{p.field={j};const nc=nearestCity(j);if(nc)p.city=nc.id;}
    UI.layout=null;UI.path=null;await passDays(r.days);
    await say(c?`${r.days}일 만에 ${c.name}에 닿았다.`:`${r.days}일 걸려 ${TER[HEX.ter[j]].n}${HEX.forest[j]?' 숲':''}에 닿았다.${fare?` (배삯 ${fmt(fare)}냥)`:''} 이곳을 탐사하면 숨은 특산물·광물을 찾을 수 있다.`);
    if(c){UI.mode='town';}}finally{UI.busy=false;refresh();}}
// 들판에서 가까운 고을로 걸어 들어간다
async function leaveField(){const p=G.p;if(!p.field)return;const c=G.cities[p.city];if(!c){p.field=null;return;}const r=fieldPath(p.field.j,hexIdx(...cityHex(c)));
  if(r&&r.cells.length>1){await animCells(r.cells);p.field=null;await passDays(r.days);}else p.field=null;}
{const _tr=travel;travel=async function(to){if(G.p.field){if(UI.busy)return;UI.busy=true;try{await leaveField();}finally{UI.busy=false;}if(to===G.p.city){setMode('town');return;}}return _tr(to);};}
if(typeof seaTravel==='function'){const _st=seaTravel;seaTravel=async function(to){if(G.p.field){if(UI.busy)return;UI.busy=true;try{await leaveField();}finally{UI.busy=false;}}return _st(to);};}
{const _sm=setMode;setMode=function(m){if(m==='town'&&G&&G.p&&G.p.field){if(UI.busy)return;const c=G.cities[G.p.city];UI.busy=true;closeWin();const r=fieldPath(G.p.field.j,hexIdx(...cityHex(c)));
    leaveField().then(()=>say(`${r?r.days:1}일 걸어 ${c.name}에 들어갔다.`)).finally(()=>{UI.busy=false;_sm('town');});return;}
  _sm(m);if(m==='map'&&G&&G.p&&G.p.field&&HEX){const[x,y]=hexXY(G.p.field.j);CAM.x=x;CAM.y=y;}};}
{const _cw=cityWin;cityWin=function(ct){_cw(ct);const p=G.p;if(!p.field)return;const sub=document.querySelector('#win .win-body .sub');const c=G.cities[p.city];const r=fieldPath(p.field.j,hexIdx(...cityHex(c)));
  if(sub)sub.insertAdjacentHTML('afterend',`<p class="note">지금 들판에 있다 · 먼저 ${c.name}까지 ${r?r.days:1}일 걸어간 뒤 길을 떠난다.</p>`);
  const acts=document.querySelector('#win .acts');if(!acts)return;const j=hexIdx(...cityHex(ct));const fr=fieldPath(p.field.j,j);if(fr&&ct.id!==p.city){const b=document.createElement('button');b.className='act';b.innerHTML=`<span>들판을 가로질러 곧장 가기</span><em>${fr.days}일</em><small>길 없이 땅을 밟아 간다${fieldFare(fr)?` · 배삯 ${fmt(fieldFare(fr))}냥`:''}</small>`;b.addEventListener('click',()=>fieldGo(j));acts.appendChild(b);}};}

/* ---------- 지역 탐사 ---------- */
function surveyChance(){const p=G.p;let ch=0.42+eff('int')/250;if(p.items&&p.items.includes('compass'))ch+=0.05;if(p.techs.includes('eng_1_1'))ch+=0.08;if(typeof hasProf==='function'&&hasProf('scholar','miner','geologist'))ch+=0.1;return Math.min(0.92,ch);}
function regionCells(j){const c=j%HEX.cols,r=(j/HEX.cols)|0;const out=[j];for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(c,r,k));if(jj>=0&&!HEX.city[jj])out.push(jj);}return out;}
async function survey(j){const p=G.p;if(UI.busy)return;if(p.sta<12){toast('기력이 모자란다 (12 필요)');return;}UI.busy=true;closeWin();sfx('steps');
  try{await spend(4,12);applyDisc();const ch=surveyChance();const found=[],miss=[];
    for(const jj of regionCells(j)){if(survs()[jj])continue;const g=hiddenRes(jj);const main=jj===j;
      if(!g){if(main||Math.random()<ch)survs()[jj]=1;continue;}
      if(Math.random()<(main?ch:ch*0.7)){discs()[jj]=g;survs()[jj]=1;found.push([jj,g]);}else miss.push(jj);}
    applyDisc();
    if(found.length){const fame=found.length*2;p.fame+=fame;grow('int',0.5);
      await say(`지역 탐사를 마쳤다! ${found.map(([jj,g])=>`${jj===j?'이 땅':'옆 땅'}에서 「${g}」`).join(', ')}${pp(found[found.length-1][1],'을')} 찾아냈다. (명성 +${fame}) 그 칸에 알맞은 시설을 지으면 캐낼 수 있다.`);}
    else await say(miss.length?'흙과 돌을 살폈지만 확실한 것은 찾지 못했다. 무언가 있을 듯한 기미가 있으니 다시 탐사해 볼 만하다.':'이 일대를 샅샅이 뒤졌지만 특별한 산물은 없었다.');}
  finally{UI.busy=false;refresh();tileWin(j);}}

/* ---------- 연안·심해 소유 ---------- */
function playerSeaCity(j){if(HEX.land[j])return null;const t=HEX.ter[j];if(t===0)return null;const c=j%HEX.cols,r=(j/HEX.cols)|0;const rad=t===2?2:1;
  for(let dr=-rad-1;dr<=rad+1;dr++)for(let dc=-rad-1;dc<=rad+1;dc++){const jj=hexIdx(c+dc,r+dr);if(jj<0||!HEX.land[jj])continue;const[x,y]=hexXY(j),[x2,y2]=hexXY(jj);if(Math.hypot(x-x2,y-y2)>HX.W*(rad+0.2))continue;const o=HEX.own[jj];const ct=o>=0?HEX_CITIES[o]:null;if(ct&&ct.owner==='player')return ct;}return null;}
{const _tc=tileCity;tileCity=function(j){const ct=_tc(j);if(HEX&&!HEX.land[j]&&(!ct||ct.owner!=='player')){const pc=playerSeaCity(j);if(pc)return pc;}return ct;};}
function deepOwner(j){const[x,y]=hexXY(j);let best=null;for(const c of owned()){if(!coastPort(c))continue;const[cx,cy]=hexXY(hexIdx(...cityHex(c)));const d=Math.hypot(cx-x,cy-y);if(!best||d<best[1])best=[c,d];}return best?best[0]:null;}
{const _ic=impChoices;impChoices=function(j){applyDisc();if(!HEX.land[j]){const ct=tileCity(j);const out=ct&&ct.owner==='player'?['seafarm','seafish']:[];if(ct&&ct.owner==='player'&&HEX.res[j]==='진주')out.push('pearl');return out;}
  return _ic(j).filter(k=>!(IMPS[k]&&IMPS[k].sea));};}
{const _im=impMonthly;impMonthly=function(){applyDisc();return _im();};}
{const _ip=impOut;impOut=function(im,j){if(j!=null&&HEX&&!HEX.land[j]&&IMPS[im.k]&&IMPS[im.k].res&&typeof IMPS[im.k].out==='number')return{[IMPS[im.k].res]:IMPS[im.k].out};return _ip(im,j);};}

/* ---------- 칸 창: 이동 · 탐사 · 바다 시설 ---------- */
{const _tw=tileWin;tileWin=function(j){applyDisc();_tw(j);const p=G.p;const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;
  const here=hereCell()===j;const sub=body.querySelector('.sub');const box=document.createElement('div');box.className='explore-box';let html='';
  const sv=survs()[j],dc=discs()[j];
  if(here){html+=`<h4>지금 여기에 있다</h4><p class="note">${p.field?`가장 가까운 고을은 ${G.cities[p.city].name}.`:''} 탐사 성공률 약 ${Math.round(surveyChance()*100)}% · 기력 ${Math.round(p.sta)}</p><div class="acts">
    <button class="act" id="ex-sv"${p.sta<12?' disabled':''}><span>지역 탐사 · 4일 · 기력 12</span><small>${sv?'이 칸은 탐사를 마쳤다. 둘레 땅을 더 살핀다':'이 칸과 둘레 여섯 칸의 흙·돌·물을 살펴 숨은 특산물이나 광물을 찾는다'}</small></button>
    ${p.field?`<button class="act" id="ex-in"><span>${jo(G.cities[p.city].name,'으로')} 들어가기</span></button>`:''}</div>`;}
  else{const r=fieldPath(hereCell(),j);const t=HEX.ter[j];
    if(r){const fare=fieldFare(r);html+=`<div class="acts"><button class="act" id="ex-go"${p.money<fare?' disabled':''}><span>여기로 간다</span><em>${r.days}일</em><small>${r.land?`땅 ${r.land}칸`:''}${r.land&&r.sea?' · ':''}${r.sea?`바다 ${r.sea}칸${fare?` (배삯 ${fmt(fare)}냥)`:fleetN()?' (내 함대)':''}`:''} · 가서 지역 탐사를 할 수 있다</small></button></div>`;}
    else html+=`<p class="note">${!HEX.land[j]&&t===0&&!p.techs.includes('steamship')?'깊은 바다는 「증기선」을 연구해야 나갈 수 있다.':'여기까지 갈 길이 없다.'}</p>`;}
  if(dc)html+=`<p class="note">탐사로 찾아낸 「${dc}」가 있는 땅이다.</p>`;else if(sv)html+='<p class="note">탐사를 마친 땅이다.</p>';else if(!HEX.city[j])html+='<p class="note">아직 탐사하지 않은 땅이다.</p>';
  // 심해·연안 특수 시설
  if(!HEX.land[j]&&!impAt(j)){const t=HEX.ter[j];const opts=[];if(t===0)opts.push('deepfish');if(HEX.res[j]==='석유')opts.push('oilrig');if(HEX.res[j]==='진주'&&tileCity(j)&&tileCity(j).owner==='player')opts.push('pearl');
    const own=t===0||HEX.res[j]==='석유'?deepOwner(j):tileCity(j);
    if(opts.length){html+=`<h4>${t===0?'심해 개발':'바다 자원 개발'}${own?` (${own.name} 소속)`:''}</h4>`;
      if(!own||own.owner!=='player')html+='<p class="note">내 영지에 바닷가 항구 고을이 있어야 지을 수 있다.</p>';
      else html+=`<div class="acts">${opts.map(k=>{const I=IMPS[k];const okT=impTechOk(I);const o=impOut({k},j);return`<button class="act" data-xb="${k}"${!okT||p.money<I.cost?' disabled':''}><span>${I.n} · ${fmt(I.cost)}냥 · ${I.days}일</span><small>${I.d} · 매달 ${Object.entries(o).map(([g,n])=>`${g} ${n}`).join(', ')}${!okT?` · <b style="color:#a33">연구 필요: ${TECH[I.tech]?TECH[I.tech].n:I.tech}</b>`:''}</small></button>`;}).join('')}</div>`;}}
  box.innerHTML=html;if(sub)sub.after(box);else body.prepend(box);
  const g=box.querySelector('#ex-go');g&&g.addEventListener('click',()=>fieldGo(j));
  const s=box.querySelector('#ex-sv');s&&s.addEventListener('click',()=>survey(j));
  const i=box.querySelector('#ex-in');i&&i.addEventListener('click',()=>setMode('town'));
  box.querySelectorAll('[data-xb]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.xb;const I=IMPS[k];const own=HEX.ter[j]===0||HEX.res[j]==='석유'?deepOwner(j):tileCity(j);if(!own||own.owner!=='player'||p.money<I.cost||!impTechOk(I))return;p.money-=I.cost;imps()[hexKey(j)]={k,cid:own.id,left:I.days,done:false};sfx('chop');toast(`${own.name} 소속으로 ${jo(I.n,'을')} 짓기 시작했다`);refresh();tileWin(j);}));};}
// 지도 안내 글
{const _rf=refresh;refresh=function(){_rf();try{if(UI.mode==='map'&&!UI.foundMode&&G&&G.p){const el=$('#viewlabel');if(el)el.textContent=G.p.field?'들판에 있다 · 칸을 눌러 이동·탐사하세요':'고을이나 땅을 눌러 이동·탐사하세요';}}catch(e){}};}
{const b=document.getElementById('mt-here');b&&b.addEventListener('click',()=>setTimeout(()=>{if(G&&G.p&&G.p.field&&HEX){const[x,y]=hexXY(G.p.field.j);CAM.x=x;CAM.y=y;}},0));}
