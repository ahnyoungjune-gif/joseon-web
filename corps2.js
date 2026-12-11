/* 조선입지전 — 부대 개편: 무장 경찰 순찰 · 순회 청소·의료·세금 · 외부 공연 · 정보부대 범위 · 전장의 안개 · 보급부대 없앰 */
'use strict';
// 보급부대는 없애고 군인 부대 안에서 해결한다 (예전 보급부대 인원은 군인 부대 보급병으로 옮긴다)
{const i=CORPS.findIndex(c=>c.k==='supply');if(i>=0)CORPS.splice(i,1);delete CORPS_K.supply;}
function migrateSupply(){const p=G&&G.p;if(!p||!p.corps)return;const sup=p.corps.filter(e=>e.k==='supply');if(!sup.length)return;const n=sup.reduce((a,e)=>a+e.men,0);p.armySup=(p.armySup||0)+n;p.armySupN=(p.armySupN||0)+Math.round(n/20);p.corps=p.corps.filter(e=>e.k!=='supply');G.news&&G.news.push(`보급부대 ${fmt(n)}명은 군인 부대의 보급병으로 합쳐졌다`);}
supplyMult=function(){return 1+0.3*Math.min(1,armySupF());};
Object.assign(CORPS_K.police,{d:'군인처럼 무장한다 (지금 가장 좋은 무기). 「영지 순찰」을 켜 두면 내 영지 전체를 돌며 다가오는 도적·호랑이·외적을 먼저 쳐서 없애고, 이기면 전리품을 얻는다. 매달 순찰 보고가 올라온다.'});
Object.assign(CORPS_K.clean,{d:'내 영지 고을들을 돌아다니며 청소한다. 고을마다 위생이 오르고 질병·메뚜기 피해를 막는다.'});
Object.assign(CORPS_K.show,{d:'마을 안에만 있지 않고 바깥 고을(내 영지가 아닌 곳·외국 포함)로 순회공연을 다닌다. 고을이 크고 번화할수록 수익이 크고 명성이 오른다.'});
Object.assign(CORPS_K.intel,{d:'만들 때 범위(우리나라 · 이웃 나라 · 온 세상)를 정한다. 그 범위를 돌며 숨은 정보·특산물·광물 위치와 외국 부대가 다가오는 것을 알려 준다. 내 나라가 아닌 곳은 정보부대가 없으면 안개에 가려 보이지 않는다.'});
Object.assign(CORPS_K.med,{d:'내 영지 고을들을 돌며 진료한다. 위생이 오르고 아이가 더 많이 태어나 고을 인구가 늘어난다. 군인 손실도 줄인다.'});
Object.assign(CORPS_K.tax,{d:'내 영지 고을들을 돌며 관리들의 불법·비리를 적발하고 밀무역을 단속해 벌금과 압수품으로 짬짬이 수입을 올린다.'});
const ROAM=new Set(['police','clean','med','tax','show','intel']);
// 순회 부대는 내 영지 어디에나 고르게 있는 셈
{const _ci=corpsIn;corpsIn=function(k,cid){if(cid&&(k==='police'||k==='clean'||k==='med'||k==='tax')){const c=G.cities[cid];const own=owned();if(c&&c.owner==='player'&&own.length)return corpsMen(k)/own.length;}return _ci(k,cid);};}
function bestArmWeapon(){let b=UNITS[0];for(const u of UNITS){if(u.horse||u.k==='cannon')continue;if(u.prod&&!(G.p.prods[u.prod]>0))continue;if(u.pow>b.pow)b=u;}return b;}
function policePow(){const w=bestArmWeapon();const g=G.p.armyGear||{};return w.pow*(typeof armyMult==='function'?armyMult():1)*(g.combat?1.15:1);}
{const _pm=policeMult;policeMult=function(c){return _pm(c)*policePow();};}
function pLog(){const p=G.p;if(!p.patrolLog)p.patrolLog=[];return p.patrolLog;}
// 경찰 영지 순찰: 내 영지로 다가오거나 영지 곁에 있는 도적·호랑이·외적을 먼저 친다
policeMonthly=function(){const p=G.p;if(p.patrol===false)return;let men=corpsMen('police');if(men<100)return;const own=owned();if(!own.length)return;
  const near=th=>{if(THREATS[th.k].locust)return false;const c=G.cities[th.to];if(c&&c.owner==='player')return true;const[lon,lat]=threatPos(th);return own.some(o=>Math.hypot(o.lon-lon,o.lat-lat)<0.9);};
  const list=threats().filter(near).sort((a,b)=>(a.str*(THREATS[a.k].pow||1))-(b.str*(THREATS[b.k].pow||1)));const lines=[];let loot=0,lost=0,wins=0;const goods={};
  for(const th of list){if(men<100)break;const T=THREATS[th.k];const need=th.str*(T.pow||1)*(th.k==='tiger'?3:1);const pw=men/100*30*policePow();const ch=pw/(pw+need*1.1);const where=(G.cities[th.to]||{}).name||'영지';if(ch<0.42&&!(G.cities[th.to]&&G.cities[th.to].owner==='player'&&ch>0.25)){lines.push(`… ${where} 근처 ${T.n}(${fmt(th.str)})는 너무 세서 지켜보기만 했다`);continue;}
    if(Math.random()<ch){threats().splice(threats().indexOf(th),1);const dead=Math.min(Math.round(men*0.1),Math.round(need/Math.max(1,policePow())*R(1,3)/10));men-=dead;lost+=dead;wins++;
      const money=th.k==='tiger'?R(300,800):Math.round(th.str*R(4,9)*(T.sea?1.3:1)*(['bandit','cbandit'].includes(th.k)?10:1));loot+=money;if(th.k==='tiger'){goods['모피']=(goods['모피']||0)+R(20,50);}else if(Math.random()<0.5){const g=pick(['쌀','면포','철','소금','비단']);goods[g]=(goods[g]||0)+R(10,40);}
      p.fame+=th.k==='tiger'?4:Math.min(20,2+Math.round(th.str/30));const c=G.cities[th.to];if(c&&c.owner==='player')c.safe=clamp(c.safe+2,0,100);
      lines.push(`✔ ${where} 근처 ${T.n}(${fmt(th.str)}) 퇴치 · 전사 ${fmt(dead)}명 · 전리품 ${fmt(money)}냥`);}
    else{const dead=Math.min(men,Math.round(men*R(4,9)/100));men-=dead;lost+=dead;th.str=Math.max(1,Math.round(th.str*0.7));lines.push(`✘ ${where} 근처 ${T.n}(${fmt(th.str)})에게 밀려났다 · 전사 ${fmt(dead)}명 (적 30% 꺾음)`);}}
  if(lost){let left=lost;for(const e of corpsList().filter(x=>x.k==='police')){const d=Math.min(e.men,left);e.men-=d;left-=d;}p.corps=corpsList().filter(e=>e.men>0);}
  if(loot)p.money+=loot;for(const[g,n]of Object.entries(goods)){const cid=(own[0]||{}).id;if(cid&&typeof wareOf==='function'){const w=wareOf(cid);w[g]=(w[g]||0)+n;}else p.goods[g]=(p.goods[g]||0)+n;}
  if(!list.length){for(const c of own)c.safe=clamp(c.safe+0.4*Math.min(3,men/100/own.length),0,100);lines.push(`영지 ${own.length}곳을 돌았다 · 다가오는 적 없음 (치안 +)`);}
  const rep={y:G.y,m:G.m,men,wins,lost,loot,goods,lines};pLog().unshift(rep);if(pLog().length>12)pLog().length=12;
  G.news.push(`!경찰 순찰 보고 — ${wins}건 승리 · 전사 ${fmt(lost)}명 · 전리품 ${fmt(loot)}냥${Object.keys(goods).length?' · '+Object.entries(goods).map(([g,n])=>g+' '+n).join(', '):''}`);};
function patrolWin(){const L=pLog();openWin('경찰 순찰 보고',`<p class="sub">경찰 ${fmt(corpsMen('police'))}명 · 무장 ${bestArmWeapon().n} · 싸움 힘 ×${policePow().toFixed(2)} · 순찰 ${G.p.patrol===false?'꺼짐':'켜짐'}</p>${L.length?L.map(r=>`<h4>${r.y}년 ${r.m}월 · 승리 ${r.wins} · 전사 ${fmt(r.lost)}명 · 전리품 ${fmt(r.loot)}냥</h4><ul style="margin:0 0 8px 18px;font-size:12.5px">${r.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`).join(''):'<p>아직 순찰 보고가 없다. 다음 달부터 올라온다.</p>'}`);}
// 순회 부대 (청소·의료·세금·공연·정보)
function roamMonthly(){const p=G.p;const own=owned();const lines=[];let inc=0,wage=0;
  for(const e of corpsList()){if(!ROAM.has(e.k))continue;const k=CORPS_K[e.k];if(k)wage+=Math.round(e.men/CORPS_UNIT*k.wage);}
  const u=k=>corpsMen(k)/CORPS_UNIT;
  if(u('clean')>0&&own.length){const per=u('clean')/own.length;for(const c of own){c.san=clamp(c.san+0.6*per,0,100);}const lc=threats().filter(th=>th.k==='locust'&&G.cities[th.to]&&G.cities[th.to].owner==='player');if(u('clean')>=3)for(const th of lc){threats().splice(threats().indexOf(th),1);lines.push(`청소부대가 ${G.cities[th.to].name}로 오던 메뚜기 떼를 막았다`);}lines.push(`청소부대가 영지 ${own.length}곳을 돌며 청소 (위생 +${(0.6*per).toFixed(1)})`);}
  if(u('med')>0&&own.length){const per=u('med')/own.length;let born=0;for(const c of own){c.san=clamp(c.san+0.35*per,0,100);const b=Math.round(c.pop*0.0025*Math.min(4,per));c.pop+=b;born+=b;c.medBirth=Math.min(0.5,0.08*per);}const hc=G.cities[p.city];if(hc&&hc.owner==='player')p.sta=Math.min(p.st.hp,p.sta+Math.round(3*per));lines.push(`의료부대 순회 진료 · 새로 태어난 아이 ${fmt(born)}명 (위생 +${(0.35*per).toFixed(1)})`);}
  if(u('tax')>0&&own.length){const per=u('tax')/own.length;let fine=0,sm=0;const caught=[];for(const c of own){if(Math.random()<Math.min(0.9,0.25*per+0.1)){const v=Math.round(R(40,160)*(c.size||1)*(1+per*0.3));fine+=v;caught.push(c.name);c.mind=clamp(c.mind+0.5,0,100);}if(c.port&&Math.random()<Math.min(0.8,0.2*per+0.1)||Math.random()<0.08*per){sm+=Math.round(R(60,260)*(c.port?1.6:1));}}inc+=fine+sm;
    lines.push(`세금징수부대: 비리 적발 ${caught.length}건 벌금 ${fmt(fine)}냥${sm?` · 밀무역 단속 압수 ${fmt(sm)}냥`:''}${caught.length?` (${caught.slice(0,3).join('·')}${caught.length>3?' 외':''})`:''}`);}
  if(u('show')>0&&p.tour!==false){const base=G.cities[(corpsList().find(e=>e.k==='show')||{}).city]||G.cities[p.city];const n=Math.max(1,Math.min(6,Math.ceil(u('show')/2)));
    const cand=Object.values(G.cities).filter(c=>!(G.wars&&G.wars[c.owner])&&Math.hypot(c.lon-base.lon,c.lat-base.lat)<6).sort(()=>Math.random()-0.5).slice(0,n);let got=0,fame=0;const names=[];
    for(const c of cand){const v=Math.round(u('show')/n*(25+c.pop/POPK/250+c.biz*0.6)*(1+eff('cha')/250)*(c.owner==='player'?0.8:1.15));got+=v;fame+=1;names.push(c.name);if(c.owner==='player')c.mind=clamp(c.mind+0.8,0,100);}
    inc+=got;p.fame+=fame;const last=cand[cand.length-1];if(last){for(const e of corpsList())if(e.k==='show')e.tourAt=last.id;}lines.push(`공연단 순회공연 ${names.join('·')} · 수익 ${fmt(got)}냥 · 명성 +${fame}`);}
  if(u('intel')>0)intelMonthly(lines);
  p.money+=inc;p.money=Math.max(0,p.money-wage);if(lines.length)G.news.push('부대 순회: '+lines.join(' · '));if(wage)G.news.push(`순회 부대 품삯 ${fmt(wage)}냥`);}
{const _cm=corpsMonthly;corpsMonthly=function(){migrateSupply();const p=G.p;const all=corpsList();p.corps=all.filter(e=>!ROAM.has(e.k));try{_cm();}finally{const keep=p.corps;p.corps=keep.concat(all.filter(e=>ROAM.has(e.k)));}try{roamMonthly();}catch(e){console.error(e);}};}

/* ---------- 정보부대 · 전장의 안개 ---------- */
const INTEL_SCOPE={home:'우리나라',near:'이웃 나라 (명·청·일본·여진·류큐)',world:'온 세상'};
function myNations(){const s=new Set(['player']);if(!G.king&&!(G.wars&&G.wars.joseon))s.add('joseon');return s;}
function intelSeen(){if(!G.intelSeen)G.intelSeen={};return G.intelSeen;}
function monthIdx(){return G.y*12+G.m;}
function cityVisible(c){if(!c)return false;if(myNations().has(c.owner))return true;const v=intelSeen()[c.id];return v!=null&&v>=monthIdx();}
function intelScopes(){return new Set(corpsList().filter(e=>e.k==='intel').map(e=>e.scope||'home'));}
function intelMonthly(lines){const p=G.p;const men=corpsMen('intel');const sc=intelScopes();const mine=myNations();const all=Object.values(G.cities);
  const pool=all.filter(c=>sc.has('world')?true:sc.has('near')?(mine.has(c.owner)||['china','japan','jurchen','ryukyu'].includes(c.owner)):mine.has(c.owner));
  const foreign=pool.filter(c=>!mine.has(c.owner));let rev=0;const nRev=Math.min(foreign.length,Math.round(men/100*4));const fs=foreign.sort(()=>Math.random()-0.5);
  for(let i=0;i<nRev;i++){intelSeen()[fs[i].id]=monthIdx()+3;rev++;}
  // 숨은 특산물·광물 위치
  let found=0;const fnd=[];if(typeof hiddenRes==='function'&&HEX){applyDisc();const tries=Math.round(men/100*6);for(let i=0;i<tries;i++){const c=pick(pool);if(!c)break;const[c0,r0]=cityHex(c);const j=hexIdx(c0+R(-4,4),r0+R(-4,4));if(j<0||(G.disc&&G.disc[j])||(G.surv&&G.surv[j]))continue;const g=hiddenRes(j);if(g&&Math.random()<0.55){discs()[j]=g;survs()[j]=1;found++;fnd.push(`${c.name} 근처 ${g}`);}}applyDisc();}
  // 다가오는 외적
  const warn=[];for(const th of threats()){const c=G.cities[th.to];if(!c||c.owner!=='player')continue;const T=THREATS[th.k];if(T.locust)continue;const[,,f]=threatPos(th);if(f>0.2){th.spotted=monthIdx()+1;warn.push(`${T.n} ${fmt(th.str)} → ${c.name}`);}}
  // 숨은 정보 (권력자 비리·밀정)
  let secret='';if(Math.random()<Math.min(0.6,men/100*0.12)){const c=pick(pool);if(c){const v=R(80,400);p.money+=v;secret=` · ${c.name}의 숨은 정보를 팔아 ${fmt(v)}냥`;}}
  lines.push(`정보부대(${[...sc].map(s=>INTEL_SCOPE[s].split(' ')[0]).join('·')}): 외국 고을 ${rev}곳 정탐${found?` · 특산·광물 ${found}곳 발견 (${fnd.slice(0,3).join(', ')})`:''}${warn.length?` · ⚠ 다가오는 적: ${warn.slice(0,4).join(', ')}`:''}${secret}`);
  if(warn.length)G.news.push(`!정보부대 경보: ${warn.slice(0,5).join(' · ')}`);FOG.sig='';}
// 정보부대를 처음 만들 때 범위를 정한다
async function pickIntelScope(e){const k=await ask('정보부대가 돌아다닐 범위를 정하자',[...Object.values(INTEL_SCOPE),'나중에 정한다']);const keys=Object.keys(INTEL_SCOPE);if(k<keys.length){e.scope=keys[k];toast(`정보부대 범위: ${INTEL_SCOPE[e.scope]}`);}else e.scope=e.scope||'home';FOG.sig='';}
// 부대 창: 임무 칸
{const _cw=corpsWin;corpsWin=function(){const before=corpsList().filter(e=>e.k==='intel').map(e=>e.city+':'+e.men).join();_cw();const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;const p=G.p;
  // 정보부대를 새로 모으면 범위를 묻는다
  w.querySelectorAll('[data-h="intel"]').forEach(b=>b.addEventListener('click',()=>{setTimeout(async()=>{const e=corpsList().find(x=>x.k==='intel'&&!x.scope);if(e&&!UI.busy){UI.busy=true;try{await pickIntelScope(e);}finally{UI.busy=false;}corpsWin();}},60);}));
  const box=document.createElement('div');const iv=corpsList().filter(e=>e.k==='intel');
  box.innerHTML=`<h4>부대 임무</h4><div class="acts">
   <button class="act" id="cp-pat"><span>경찰 영지 순찰: ${p.patrol===false?'꺼짐':'켜짐'}</span><small>경찰 ${fmt(corpsMen('police'))}명 · 무장 ${bestArmWeapon().n} · 싸움 힘 ×${policePow().toFixed(2)} · 눌러서 켜고 끈다</small></button>
   <button class="act" id="cp-rep"><span>순찰 보고 보기</span><small>지난 순찰의 승리·피해·전리품</small></button>
   <button class="act" id="cp-tour"><span>공연단 바깥 순회공연: ${p.tour===false?'꺼짐':'켜짐'}</span><small>공연단 ${fmt(corpsMen('show'))}명 · 내 영지가 아닌 고을·외국도 돈다</small></button>
  </div>${iv.length?`<table class="tbl">${iv.map((e,i)=>`<tr><td>정보부대 (${G.cities[e.city]?G.cities[e.city].name:'?'}) ${fmt(e.men)}명</td><td><select data-isc="${i}">${Object.entries(INTEL_SCOPE).map(([k,n])=>`<option value="${k}"${(e.scope||'home')===k?' selected':''}>${n}</option>`).join('')}</select></td></tr>`).join('')}</table>`:''}
  <p class="note">청소·의료·세금징수 부대는 모은 고을에 머물지 않고 내 영지 고을들을 고르게 돌아다닌다. 보급은 군인 부대 안에서 해결된다 (보급부대 없음).</p>`;body.appendChild(box);
  box.querySelector('#cp-pat').addEventListener('click',()=>{p.patrol=p.patrol===false;corpsWin();});box.querySelector('#cp-rep').addEventListener('click',()=>patrolWin());box.querySelector('#cp-tour').addEventListener('click',()=>{p.tour=p.tour===false;corpsWin();});
  box.querySelectorAll('[data-isc]').forEach(s=>s.addEventListener('change',()=>{iv[+s.dataset.isc].scope=s.value;FOG.sig='';setTimeout(()=>{try{corpsWin();}catch(_e){}},0);/*S4FIX*/toast(`정보부대 범위: ${INTEL_SCOPE[s.value]}`);}));};}

// 안개: 내 나라가 아니고 정보부대가 살피지 않은 곳은 흐리게 가린다
const FOG={sig:'',cv:null};
function fogSig(){return [monthIdx(),HEX&&HEX.sig,Object.keys(intelSeen()).length,G.king?1:0,G.wars&&G.wars.joseon?1:0,owned().length].join('|');}
function buildFog(){if(!HEX)return;const N=HEX.land.length,cols=HEX.cols,rows=HEX.rows;const vis=new Uint8Array(N);const q=[];const dist=new Int16Array(N).fill(-1);
  const cv=new Map();for(let j=0;j<N;j++){const o=HEX.own[j];if(o<0)continue;const c=HEX_CITIES[o];let v=cv.get(c);if(v==null){v=cityVisible(c);cv.set(c,v);}if(v){vis[j]=1;dist[j]=0;q.push(j);}}
  for(let h=0;h<q.length;h++){const i=q[h];if(dist[i]>=5)continue;const c=i%cols,r=(i/cols)|0;for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(c,r,k));if(jj<0||dist[jj]>=0)continue;if(HEX.own[jj]>=0&&!cv.get(HEX_CITIES[HEX.own[jj]]))continue;dist[jj]=dist[i]+1;vis[jj]=1;q.push(jj);}}
  const c2=document.createElement('canvas');c2.width=cols;c2.height=rows;const g=c2.getContext('2d');const im=g.createImageData(cols,rows);for(let j=0;j<N;j++){const a=vis[j]||!HEX.land[j]?0:150;im.data[j*4]=22;im.data[j*4+1]=24;im.data[j*4+2]=30;im.data[j*4+3]=a;}g.putImageData(im,0,0);FOG.cv=c2;FOG.vis=vis;}
function hexVisible(j){if(!FOG.vis)return true;return !!FOG.vis[j];}
function threatVisible(th){if(th.spotted&&th.spotted>=monthIdx())return true;const c=G.cities[th.to];if(c&&c.owner==='player')return true;if(!HEX||!FOG.vis)return true;const[lon,lat]=threatPos(th);const j=hexIdx(...hexAt(wx(lon),wy(lat)));return j<0||hexVisible(j);}
{const _dm=drawMap;drawMap=function(cv,G2,UIST){if(!G||!G.p||!G.threats)return _dm(cv,G2,UIST);if(HEX){const s=fogSig();if(FOG.sig!==s){FOG.sig=s;try{buildFog();}catch(e){console.error(e);}}}
  const all=G.threats;G.threats=all.filter(threatVisible);try{_dm(cv,G2,UIST);}finally{G.threats=all;}
  if(FOG.cv&&HEX&&G.settings&&G.settings.fog===false)return;if(!FOG.cv||!HEX)return;const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);g.imageSmoothingEnabled=true;
  g.drawImage(FOG.cv,0,0,HEX.cols,HEX.rows,-HX.W*0.25,-HX.V*0.5,HEX.cols*HX.W,HEX.rows*HX.V);g.restore();};}
// 안개 속 외국 고을은 자세한 수치를 모른다
{const _cw=cityWin;cityWin=function(ct){_cw(ct);if(cityVisible(ct))return;const w=$('#win');if(!w)return;const sub=w.querySelector('.win-body .sub');if(sub)sub.innerHTML=`${ct.prov} · ${nationName(ct.owner)} · 인구 ? · 병력 ? <b style="color:#a33">(안개 — 정보부대가 살피지 않은 곳)</b>`;const cg=w.querySelector('.cgrid');if(cg)cg.innerHTML='<div><span>내정 수치는 정보부대가 정탐해야 알 수 있다</span></div>';};}
setTimeout(()=>{try{if(G&&G.p)migrateSupply();}catch(e){}},100);
