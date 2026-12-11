/* 조선입지전 — 해군 해역 순찰 · 해병대 상륙 · 외국 교역(정보부대 추천) · 직속배·승선 · 배 이름 · 통신 기술과 정보부대 예산
   · 군함 기술(초계함·호위함·구축함·순양함·잠수함·항공모함·선단) · 미사일 기지 · 지도 타일 다듬기 · 투자 10단계 현대 건물 */
'use strict';
/* ================= 기술 ================= */
(function(){const add=t=>{if(TECH[t.id])return;const o={f:[t.lane],sp:true,cat:t.lane==='mil'||t.lane==='sea'?'mil':t.lane==='phys'?'soc':'prod',lv:0,...t};TECHS.push(o);TECH[o.id]=o;(CHAINS[o.lane]=CHAINS[o.lane]||[]).push(o.id);};
  add({id:'nv_convoy',n:'선단 운용',lane:'sea',t:4,req:['steamship'],d:'상선 여러 척을 군함이 지켜 함께 움직인다. 상단 직속배가 해적을 덜 만나고, 바닷길 짐 손실이 준다'});
  add({id:'nv_cruiser',n:'순양함',lane:'sea',t:5,req:['ironclad'],d:'먼바다를 오래 돌아다니며 싸우는 큰 강철 군함 (조선소에서 순양함을 짓는다)'});
  add({id:'nv_patrol',n:'초계함',lane:'sea',t:6,req:['sea_5_1'],d:'바닷가를 지키는 작고 빠른 군함. 맡은 해역 순찰에 강하다 (조선소에서 초계함)'});
  add({id:'nv_escort',n:'호위함',lane:'sea',t:6,req:['nv_patrol'],d:'상선과 큰 군함을 지키는 군함. 선단 호위와 잠수함 사냥을 맡는다 (조선소에서 호위함)'});
  add({id:'nv_destroyer',n:'구축함',lane:'sea',t:6,req:['sea_6_0'],d:'어뢰정을 쫓아내던 빠른 군함에서 자란 함대의 주력 (조선소에서 구축함)'});
  if(TECH.sea_6_1)TECH.sea_6_1.d+=' · 조선소에서 잠수함을 짓는다';if(TECH.sea_7_0)TECH.sea_7_0.d+=' · 조선소에서 항공모함을 짓는다';
  if(TECH.mil_8_0)TECH.mil_8_0.d+=' · 고을에 「미사일 기지」를 지을 수 있다 (가까이 오는 적을 미리 쓰러뜨린다)';
  add({id:'cm_wire',n:'유선 통신(전화)',lane:'phys',t:5,req:['telegraph'],d:'전깃줄로 목소리를 보낸다. 정보부대의 보고가 빨라지고 넓어진다 (정보력 ×1.3)'});
  add({id:'cm_radio',n:'무선 통신',lane:'phys',t:6,req:['cm_wire'],d:'전파로 멀리까지 소식을 주고받는다. 정보부대가 먼 바다·외국 소식도 잡는다 (정보력 ×1.6) · 함대 순찰이 더 정확해진다'});
  for(const f of['sea','phys'])if(CHAINS[f])CHAINS[f].sort((a,b)=>TECH[a].t-TECH[b].t||(TECH[a].sp?1:0)-(TECH[b].sp?1:0)||(TECH[a].j||0)-(TECH[b].j||0));if(typeof TT!=='undefined')TT.cache={};
  if(typeof TECH_ICON!=='undefined'){const M={nv_convoy:'steamship',nv_cruiser:'ironclad',nv_patrol:'sea_5_1',nv_escort:'sea_5_1',nv_destroyer:'sea_6_0',cm_wire:'telegraph',cm_radio:'phys_6_0'};for(const[k,v]of Object.entries(M))if(TECH_ICON[k]==null&&TECH_ICON[v]!=null)TECH_ICON[k]=TECH_ICON[v];}})();
// 새 군함
(function(){const put=s=>{if(SHIP[s.k])Object.assign(SHIP[s.k],s);else{SHIPS.push(s);SHIP[s.k]=s;}loadImg('ship_'+s.k,'img/ship_iron.webp');};
  put({k:'cruiser',n:'순양함',tech:'nv_cruiser',cap:600,pow:30,cost:60000,d:'먼바다를 오래 다니는 큰 강철 군함 · 병사 600명'});
  put({k:'patrol',n:'초계함',tech:'nv_patrol',cap:80,pow:14,cost:20000,d:'바닷가를 지키는 작고 빠른 군함 · 해역 순찰 1.5배 · 병사 80명'});
  put({k:'escort',n:'호위함',tech:'nv_escort',cap:150,pow:22,cost:40000,d:'상선과 함대를 지키는 군함 · 잠수함 사냥 · 병사 150명'});
  put({k:'destroyer',n:'구축함',tech:'nv_destroyer',cap:300,pow:40,cost:80000,d:'어뢰와 빠른 포를 단 함대의 주력 · 병사 300명'});
  const order=['hyeop','panok','turtle','junk','carrack','galleon','frigate','steam','iron','troop','cruiser','patrol','escort','destroyer','submarine','carrier'];SHIPS.sort((a,b)=>order.indexOf(a.k)-order.indexOf(b.k));})();
if(typeof shipSprite==='function'){const _ss=shipSprite;shipSprite=function(k){return['cruiser','patrol','escort','destroyer'].includes(k)?'v_iron':_ss(k);};}

/* ================= 이름 붙은 배 · 승선(상단 직속배) ================= */
function ships(){const p=G.p;if(!p.ships)p.ships=[];const F=fleet();const cnt={};{const _live=new Set((p.caravans||[]).map(v=>v&&v.uid).filter(Boolean));for(const s of p.ships)if(s.role==='trade'&&!_live.has(s.cv)){s.role='navy';s.cv=null;F[s.k]=(F[s.k]||0)+1;}}/*S4FIX*/for(const s of p.ships)if(s.role==='navy')cnt[s.k]=(cnt[s.k]||0)+1;
  for(const k of new Set([...Object.keys(F),...Object.keys(cnt)])){const n=F[k]||0;let have=cnt[k]||0;while(have<n){p.ships.push({id:'s'+(G.seq=(G.seq||1)+1),k,name:`${SHIP[k]?SHIP[k].n:k} ${have+1}호`,role:'navy'});have++;}while(have>n){const i=p.ships.map(s=>s.role==='navy'&&s.k===k).lastIndexOf(true);if(i<0)break;p.ships.splice(i,1);have--;}}return p.ships;}
function cvUid(v){if(!v.uid)v.uid='c'+(G.seq=(G.seq||1)+1);return v.uid;}
function cvShip(v){return ships().find(s=>s.role==='trade'&&s.cv===cvUid(v));}
function nameShipWin(k,n,done,cur){/*C-026 1207: cur(문자열)가 오면 이름 바꾸기 창 — 새로 짓는다는 문구를 쓰지 않는다*/const s=SHIP[k];const base=`${s.n}`;const ren=typeof cur==='string';openWin(ren?'배 이름 바꾸기':'배 이름 짓기',ren?`<p class="sub">지금 이름 <b>${cur||s.n}</b> — 새 이름을 정해 주자. (배는 그대로, 이름만 바뀐다)</p><input id="shn" maxlength="12" placeholder="예: 한산, 거북, 충무" value="" style="width:100%;padding:6px;font-size:16px"><div class="acts"><button class="act" id="shok"><span>이 이름으로 바꾸기</span></button><button class="act" id="shauto"><span>그대로 둔다</span></button></div>`:`<p class="sub">새로 지을 <b>${s.n} ${n}척</b>의 이름을 지어 주자.${n>1?' 여러 척이면 이름 뒤에 1호, 2호…가 붙는다.':''}</p><input id="shn" maxlength="12" placeholder="예: 한산, 거북, 충무" value="" style="width:100%;padding:6px;font-size:16px"><div class="acts"><button class="act" id="shok"><span>이 이름으로 짓기</span></button><button class="act" id="shauto"><span>이름은 나중에 (${base} n호)</span></button></div>`,w=>{
   const go=nm=>{done(nm&&nm.trim()?nm.trim():null);};w.querySelector('#shok').addEventListener('click',()=>go(w.querySelector('#shn').value));w.querySelector('#shauto').addEventListener('click',()=>go(null));const inp=w.querySelector('#shn');inp.focus();inp.addEventListener('keydown',e=>{if(e.key==='Enter')go(inp.value);});});}
// 조선소: 「+척」을 누르면 이름부터 짓고, 「승선」 단추를 더한다
{const _sw=shipWin;shipWin=function(c){_sw(c);try{const w=$('#win');if(!w)return;const p=G.p;
   w.querySelectorAll('[data-sh]').forEach(b=>{const nb=b.cloneNode(true);b.replaceWith(nb);nb.addEventListener('click',()=>{const s=SHIP[nb.dataset.sh];const n=+nb.dataset.n;const disc=Math.min(0.3,invLv(c.id,'shipyard')*0.03);const cost=Math.round(s.cost*(1-disc))*n;if(p.money<cost)return;
     nameShipWin(s.k,n,nm=>{if(p.money<cost)return;p.money-=cost;const F=fleet();F[s.k]=(F[s.k]||0)+n;const L=p.ships||(p.ships=[]);for(let i=0;i<n;i++)L.push({id:'s'+(G.seq=(G.seq||1)+1),k:s.k,name:nm?(n>1?`${nm} ${i+1}호`:nm):`${s.n} ${(F[s.k]-n)+i+1}호`,role:'navy',built:`${G.y}.${G.m}`});
       sfx('chop');toast(`${n>1?`${s.n} ${n}척`:`「${L[L.length-1].name}」`}을 진수했다!`);refresh();shipWin(c);});});});
   const body=w.querySelector('.win-body')||w;const box=document.createElement('div');const S=ships();
   box.innerHTML=`<h4>내 배 이름표 (${S.length}척)</h4><table class="tbl">${S.map(s=>`<tr><td><b>${esc(s.name)}</b> <small>${SHIP[s.k]?SHIP[s.k].n:s.k}</small></td><td>${s.role==='trade'?`<span class="tag hi">상단 직속배</span>`:'<span class="tag">함대</span>'}</td><td><button class="mini-btn" data-rn="${s.id}">이름 바꾸기</button></td></tr>`).join('')||'<tr><td>아직 배가 없다</td></tr>'}</table>
     <div class="acts"><button class="act" id="sh-board"><span>승선 · 상단 직속배 정하기</span><small>바다 건너 외국 고을로 가는 상단은 직속배가 있어야 떠난다</small></button></div>`;body.appendChild(box);
   box.querySelector('#sh-board').addEventListener('click',()=>shipBoardWin(c));
   box.querySelectorAll('[data-rn]').forEach(b=>b.addEventListener('click',()=>{const s=S.find(x=>x.id===b.dataset.rn);if(!s)return;nameShipWin(s.k,1,nm=>{if(nm)s.name=nm;shipWin(c);},s.name||'');}));}catch(e){console.error(e);}};}
function shipBoardWin(c){const p=G.p;const S=ships();const cvs=(p.caravans||[]).filter(v=>v.sea);const free=S.filter(s=>s.role==='navy'&&(SHIP[s.k]||{}).cap>0);
  openWin('승선 · 상단 직속배',`<p class="sub">바닷길을 쓰는 상단에 배 한 척을 직속배로 붙인다. 직속배는 함대에서 빠져 그 상단만 태운다. 외국 고을로 바다를 건너는 상단은 직속배가 없으면 출발하지 못한다.${p.techs.includes('nv_convoy')?' 「선단 운용」으로 해적을 덜 만난다.':''}</p>
   ${cvs.length?`<table class="tbl">${cvs.map((v,i)=>{const sh=cvShip(v);const a=G.cities[v.from],b=G.cities[v.to];return`<tr><td><b>${a?a.name:'?'} → ${b?b.name:'?'}</b>${isForeign(b||{})?' <small>(외국)</small>':''}</td><td>${sh?`「${esc(sh.name)}」 <button class="mini-btn" data-off="${i}">내리기</button>`:'<small style="color:#b3261e">직속배 없음</small>'}</td><td>${sh?'':`<select data-on="${i}"><option value="">— 배 고르기 —</option>${free.map(s=>`<option value="${s.id}">${esc(s.name)} (${SHIP[s.k].n})</option>`).join('')}</select>`}</td></tr>`;}).join('')}</table>`:'<p>바닷길을 쓰는 상단이 없다.</p>'}
   <div class="acts"><button class="act" id="bd-back"><span>조선소로</span></button></div>`,w=>{
   w.querySelector('#bd-back').addEventListener('click',()=>shipWin(c));
   w.querySelectorAll('[data-on]').forEach(sel=>sel.addEventListener('change',()=>{const v=cvs[+sel.dataset.on];const s=S.find(x=>x.id===sel.value);if(!v||!s)return;const F=fleet();if(!(F[s.k]>0))return;F[s.k]--;if(!F[s.k])delete F[s.k];s.role='trade';s.cv=cvUid(v);sfx('door');toast(`「${s.name}」이(가) 상단 직속배가 되었다`.replace('이(가)',/[가-힣]$/.test(s.name)&&((s.name.charCodeAt(s.name.length-1)-0xAC00)%28)?'이':'가'));shipBoardWin(c);}));
   w.querySelectorAll('[data-off]').forEach(b=>b.addEventListener('click',()=>{const v=cvs[+b.dataset.off];const s=cvShip(v);if(!s)return;s.role='navy';s.cv=null;const F=fleet();F[s.k]=(F[s.k]||0)+1;shipBoardWin(c);}));});}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='port'||id==='shipyard')A.push({l:'승선 · 상단 직속배 정하기',fn:()=>shipBoardWin(c)});return A;};}

/* ================= 외국 교역: 해병대가 바닷가를 친 뒤 정보부대가 추천해야 열린다 ================= */
const MR_REGIONS={kyushu:{n:'규슈',c:['nagasaki','hakata','kagoshima','kumamoto','funai'],lon:130.3,lat:32.9},honshu:{n:'혼슈 서부',c:['shimonoseki','hiroshima','matsue','okayama','himeji'],lon:132.4,lat:34.3},
  tsushima:{n:'쓰시마',c:['tsushima'],lon:129.3,lat:34.4},shandong:{n:'산둥',c:['dengzhou','laizhou','jinan'],lon:120.6,lat:37.2},liaodong:{n:'랴오둥',c:['lushun','jinzhou','liaoyang'],lon:121.6,lat:39.6},
  jiangnan:{n:'강남(양쯔강 어귀)',c:['ningbo','hangzhou','suzhou','yangzhoufu'],lon:121.2,lat:30.6},fujian:{n:'푸젠·광둥',c:['fuzhou','quanzhou','guangdong'],lon:118.5,lat:25.5},
  primorye:{n:'연해주',c:['haesamwi'],lon:131.9,lat:43.1},ryukyu:{n:'류큐·대만',c:['shuri','tainan'],lon:125,lat:25}};
function ftOpen(x){const p=G.p;const f=p.ftrade||{};if(f[x.id])return true;for(const[k,r]of Object.entries(MR_REGIONS))if(f[k]&&r.c.includes(x.id))return true;return false;}
function regionOf(id){for(const[k,r]of Object.entries(MR_REGIONS))if(r.c.includes(id))return k;return null;}
canTradeTo=function(x){if(!isForeign(x))return true;if(G.p.ftradeOld&&owned().length)return true;return ftOpen(x);};
// 예전 저장: 이미 외국으로 다니던 상단의 길은 열어 둔다
function ftMigrate(){const p=G.p;if(!p||p.ftv)return;p.ftv=1;p.ftrade=p.ftrade||{};for(const v of p.caravans||[]){const b=G.cities[v.to];if(b&&isForeign(b))p.ftrade[b.id]=1;}}
{const _mk=makeCaravan;makeCaravan=function(c,x,draw){if(x&&isForeign(x)&&!canTradeTo(x))return toast(`${x.name}은(는) 아직 교역 길이 없다. 해병대가 그 지방 바닷가를 치고, 정보부대가 교역을 추천해야 열린다`.replace('은(는)',jo(x.name,'은').slice(x.name.length)));return _mk(c,x,draw);};}
function ftRecommend(rk){const p=G.p;const R0=MR_REGIONS[rk];if(!R0)return;p.ftrade=p.ftrade||{};if(p.ftrade[rk])return;if(intelLv()<=0){p.ftPend=p.ftPend||{};p.ftPend[rk]=1;G.news.push(`!${R0.n} 바닷길이 뚫렸다. 정보부대가 있으면 그 지방과의 교역을 알아봐 준다`);return;}
  p.ftrade[rk]=1;const cs=R0.c.map(id=>G.cities[id]).filter(Boolean);const home=G.cities[p.city];const tips=cs.slice(0,3).map(x=>{try{const bg=bestGood(home,x);return`${x.name}: ${bg[0]}`;}catch(e){return x.name;}}).join(' · ');
  G.news.push(`!정보부대 보고: ${R0.n} 지방(${cs.map(x=>x.name).join('·')})과 교역할 만합니다. 추천 — ${tips}. 이제 상단을 보낼 수 있다 (바다 건너는 상단은 조선소 「승선」에서 직속배를 정하자)`);}
// 바다 건너 외국으로 가는 상단은 직속배가 있어야 떠난다
{const _cm=convoyMonthly;convoyMonthly=function(){try{ftMigrate();const p=G.p;for(const v of p.caravans||[]){const b=G.cities[v.to];if(!v.prep&&v.sea&&b&&isForeign(b)&&!cvShip(v)){v.prep=true;v.noShip=1;v.last='직속배가 없어 항구에서 기다린다 (조선소 「승선」에서 배를 정하자)';}
    else if(v.noShip&&cvShip(v)){v.noShip=0;v.prep=false;}}
   if(p.ftPend&&intelLv()>0)for(const rk of Object.keys(p.ftPend)){delete p.ftPend[rk];ftRecommend(rk);}}catch(e){console.error(e);}return _cm.apply(this,arguments);};}
// 선단 운용: 직속배가 있는 상단은 해적을 덜 만난다
{const _sk=skirmish;skirmish=async function(kind,scale){if(kind==='해적'&&G.p.techs.includes('nv_convoy'))scale=(scale||1)*0.6;return _sk(kind,scale);};}

/* ================= 정보부대: 매달 예산 · 통신 기술 ================= */
function intelBudget(){return G.p.intelBudget||0;}
{const _il=intelLv;intelLv=function(){const b=_il();if(!b||!G||!G.p)return b;const p=G.p;let m=0.6+Math.min(1.2,intelBudget()/2500);if(p.techs.includes('cm_wire'))m*=1.3;if(p.techs.includes('cm_radio'))m*=1.6/1.3*1.3;return b*m;};}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{const p=G.p;if(!p)return;const b=intelBudget();if(b>0&&corpsMen('intel')>0){const pay=Math.min(b,p.money);p.money-=pay;G.news.push(`정보부대 활동비 ${fmt(pay)}냥`);if(pay<b)G.news.push('!돈이 모자라 정보부대 활동비를 다 대지 못했다');}}catch(e){}};}
{const _cw=corpsWin;corpsWin=function(){_cw();try{const w=$('#win');const body=w&&(w.querySelector('.win-body')||w);if(!body||body.querySelector('#ib-box'))return;const p=G.p;const b=intelBudget();const box=document.createElement('div');box.id='ib-box';
   const comm=[p.techs.includes('cm_wire')?'유선 통신':'',p.techs.includes('cm_radio')?'무선 통신':''].filter(Boolean).join('·')||'통신 기술 없음';
   box.innerHTML=`<h4>정보부대 매달 예산</h4><p class="sub">예산이 많을수록 정보력이 커진다 (위협 병력·운송 추천·외국 교역 추천·함대 순찰). 지금 ${fmt(b)}냥/달 · 정보력 ×${(0.6+Math.min(1.2,b/2500)).toFixed(2)} · ${comm}</p><div class="tb-row">${[0,500,1000,2500,5000].map(v=>`<button class="mini-btn${v===b?' on':''}" data-ib="${v}">${v?fmt(v)+'냥':'없음'}</button>`).join('')}</div>`;body.appendChild(box);
   box.querySelectorAll('[data-ib]').forEach(x=>x.addEventListener('click',()=>{p.intelBudget=+x.dataset.ib;toast(`정보부대 예산을 매달 ${fmt(p.intelBudget)}냥으로 정했다`);corpsWin();}));}catch(e){console.error(e);}};}

/* ================= 해군: 맡은 해역에서 순찰·훈련 · 해적과 외국 해군을 약탈하거나 친다 ================= */
const SEA_ZONES={west:{n:'서해',lon:125.2,lat:36.6,r:1.5},yellow:{n:'황해 북부·발해만',lon:123.3,lat:38.8,r:1.8},south:{n:'남해',lon:127.8,lat:34.2,r:1.2},strait:{n:'대한해협',lon:129.3,lat:34.6,r:1.0},
  east:{n:'동해',lon:130.4,lat:37.6,r:1.8},jeju:{n:'제주 바다',lon:126.5,lat:32.9,r:1.0},ecs:{n:'동중국해',lon:124.2,lat:31.3,r:2.2},japan:{n:'일본 근해(세토)',lon:132.5,lat:33.8,r:1.6}};
function navy(){const p=G.p;if(!p.navy)p.navy={zone:null,xp:0,policy:'ask'};return p.navy;}
function navyZone(){const z=navy().zone;return z?SEA_ZONES[z]:null;}
function navyWin(){const p=G.p;const N=navy();const pat=(fleet().patrol||0);
  openWin('해군 · 맡은 해역',`<p class="sub">함대 ${fleetN()}척 · 함포 ${fmt(fleetPow())} · 훈련 ${N.xp} (전투력 ×${(1+N.xp/300).toFixed(2)})${pat?` · 초계함 ${pat}척(순찰 ×1.5)`:''}</p>
   <p>함대가 맡을 해역을 정하면 그 바다를 늘 돌며 순찰하고 훈련한다. 그 해역에 해적이나 외국 해군이 나타나면 함대가 맞선다.</p>
   <table class="tbl">${Object.entries(SEA_ZONES).map(([k,z])=>`<tr${N.zone===k?' style="background:#f4e3b0"':''}><td><b>${z.n}</b></td><td>${N.zone===k?'◀ 지금 맡은 해역':''}</td><td><button class="mini-btn" data-z="${k}"${!fleetN()?' disabled':''}>${N.zone===k?'맡는 중':'여기를 맡긴다'}</button></td></tr>`).join('')}</table>
   <h4>나타난 배를 만나면</h4><div class="tb-row">${[['ask','그때마다 묻는다'],['plunder','늘 약탈한다'],['war','늘 쳐부순다']].map(([k,n])=>`<button class="mini-btn${N.policy===k?' on':''}" data-pol="${k}">${n}</button>`).join('')}</div>
   ${N.zone?'<div class="acts"><button class="act" id="nv-off"><span>순찰을 멈추고 모항으로</span></button></div>':''}${!fleetN()?'<p class="note">먼저 조선소에서 배를 지어 함대를 꾸리자.</p>':''}`,w=>{
   w.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>{N.zone=b.dataset.z;seaSpot.cache={};toast(`함대가 ${SEA_ZONES[N.zone].n} 순찰을 맡았다`);navyWin();}));
   w.querySelectorAll('[data-pol]').forEach(b=>b.addEventListener('click',()=>{N.policy=b.dataset.pol;navyWin();}));const off=w.querySelector('#nv-off');off&&off.addEventListener('click',()=>{N.zone=null;navyWin();});});}
// 함대 그림: 맡은 해역이 있으면 그 바다를 돈다
{const _hp=homePort;homePort=function(){const z=navyZone();if(z&&fleetN())return{id:'zone_'+navy().zone,lon:z.lon,lat:z.lat,name:z.n};return _hp();};}
// 매달 훈련
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{const N=G.p&&G.p.navy;if(N&&N.zone&&fleetN())N.xp=Math.min(300,N.xp+2+((fleet().patrol||0)?1:0));}catch(e){}};}
// 해역 안의 배를 날마다 살핀다 (해적·왜구·외국 해군)
const NAVY_Q=[];
function navyDaily(){if(!G||!G.p)return;const z=navyZone();if(!z||!fleetN())return;const pat=1+((fleet().patrol||0)?0.5:0)+(G.p.techs.includes('cm_radio')?0.3:0);
  for(const th of threats()){const T=THREATS[th.k];if(!T||!T.sea||th.navySeen)continue;let pos;try{pos=threatPos(th);}catch(e){continue;}if(Math.hypot(pos[0]-z.lon,pos[1]-z.lat)>z.r*pat)continue;th.navySeen=1;NAVY_Q.push(th);}}
{const _dt=dailyTick;dailyTick=function(){_dt();try{navyDaily();}catch(e){console.error(e);}};}
async function navyEngage(th){const T=THREATS[th.k];const z=navyZone();if(!T||!z||!threats().includes(th))return;const nat=TH_NAT[th.k];const pirate=!nat||th.k==='wako'||th.k==='cpirate';const N=navy();
  let k=N.policy==='plunder'?0:N.policy==='war'?1:await ask(`⚓ ${jo(z.n,'을')} 돌던 함대가 ${jo(intelLv()>=1?`${T.n} ${fmt(th.str)}명`:T.n,'을')} 찾아냈다!`+(pirate?'':` (${nationName(nat)}의 해군이다)`),[pirate?'붙잡아 약탈한다':'배를 세워 약탈한다 (관계 악화)',pirate?'쳐부순다':'전쟁을 벌여 쳐부순다','지켜본다']);
  if(k===2)return;if(!pirate&&k===1){G.wars[nat]=true;G.news.push(`!${nationName(nat)}과(와) 바다에서 전쟁이 벌어졌다`.replace('과(와)',jo(nationName(nat),'과').slice(nationName(nat).length)));}
  const xpM=1+N.xp/300;const r=await hrBattle({title:`${z.n} 해전`,kind:T.n,naval:true,sea:true,bg:'coast',ours:ourSquads(),theirs:enemySquads({...T,key:th.k,pow:(T.pow||1)/xpM},th.str)});applyOurLosses(r.ours.filter(s=>!s.ship));
  N.xp=Math.min(300,N.xp+5);const i=threats().indexOf(th);
  if(r.win){if(i>=0)threats().splice(i,1);if(k===0){const loot=Math.round(th.str*R(6,12));G.p.money+=loot;if(!pirate){addRel(nat,-20);G.p.notor+=5;}await say(`${T.n}을(를) 붙잡아 ${fmt(loot)}냥어치를 빼앗았다!`.replace('을(를)',jo(T.n,'을').slice(T.n.length)));}else{G.p.fame+=Math.min(80,10+Math.round(th.str/40));await say(`${z.n}에서 ${jo(T.n,'을')} 쳐부쉈다! 바다가 조용해졌다.`);}}
  else await say(`${z.n} 해전에서 밀렸다... 함대가 물러섰다.`);}
{const _pd=passDays;passDays=async function(n){const r=await _pd.apply(this,arguments);if(NAVY_Q.length&&!UI._nvBusy&&G&&G.p){UI._nvBusy=true;try{while(NAVY_Q.length){const th=NAVY_Q.shift();try{await navyEngage(th);}catch(e){console.error(e);}}}finally{UI._nvBusy=false;}}return r;};}

/* ================= 해병대: 맡은 지방 바닷가를 약탈하거나 점령한다 ================= */
function marineWin(){const p=G.p;const a=army();const M=p.marine||(p.marine={region:null});const mar=a.marine||0;
  const R0=M.region?MR_REGIONS[M.region]:null;const cs=R0?R0.c.map(id=>G.cities[id]).filter(Boolean):[];
  openWin('해병대 · 맡은 지방',`<p class="sub">해병대 ${fmt(mar)}명 · 함대 ${fleetN()}척 (병사 ${fmt(fleetCap())}명 수송). 맡을 외국 바닷가 지방을 정하면, 그 지방 고을을 약탈하거나 점령할 수 있다. 바닷길이 뚫리면 정보부대가 그 지방과의 교역을 추천한다.</p>
   <div class="tb-row" style="flex-wrap:wrap;gap:4px">${Object.entries(MR_REGIONS).map(([k,r])=>`<button class="mini-btn${M.region===k?' on':''}" data-mr="${k}">${r.n}</button>`).join('')}</div>
   ${R0?`<h4>${R0.n} 바닷가 고을</h4><table class="tbl">${cs.map(c=>`<tr><td><b>${c.name}</b> <small>${nationName(c.owner)}</small></td><td>수비 ${fmt(c.soldiers||0)}명</td><td>${c.owner==='player'?'<span class="tag lo">내 땅</span>':`<button class="mini-btn" data-raid="${c.id}"${mar<50||!fleetN()?' disabled':''}>약탈</button> <button class="mini-btn" data-occ="${c.id}"${mar<200||!fleetN()?' disabled':''}>점령</button>`}</td></tr>`).join('')}</table>
     <p class="note">약탈: 수비군 일부와 싸워 이기면 재물을 빼앗는다 (해병대 50명 이상). 점령: 수비군 전체와 싸워 이기면 고을을 차지한다 (200명 이상, 그 나라와 전쟁). ${(p.ftrade||{})[M.region]?'이 지방과는 교역 길이 열려 있다.':''}</p>`:'<p>먼저 맡을 지방을 고르자.</p>'}
   ${mar<50?'<p class="note">해병대는 「해병대 창설」 기술의 상륙 장비로 공방 「병사 무장」에서 무장시킨다.</p>':''}`,w=>{
   w.querySelectorAll('[data-mr]').forEach(b=>b.addEventListener('click',()=>{M.region=b.dataset.mr;marineWin();}));
   w.querySelectorAll('[data-raid]').forEach(b=>b.addEventListener('click',()=>marineOp(G.cities[b.dataset.raid],false)));
   w.querySelectorAll('[data-occ]').forEach(b=>b.addEventListener('click',()=>marineOp(G.cities[b.dataset.occ],true)));});}
async function marineOp(c,occupy){const p=G.p;if(!c||UI.busy)return;const a=army();if((a.marine||0)<50)return toast('해병대가 모자란다');closeWin();UI.busy=true;try{
  const nat=c.owner;const def=Math.max(30,Math.round((c.soldiers||300)*(occupy?1:0.35)));const ours=ourSquads().filter(s=>s.key==='marine'||s.key==='core');
  const r=await hrBattle({title:`${c.name} ${occupy?'상륙 점령전':'상륙 약탈'}`,kind:`${nationName(nat)} 수비군`,bg:'coast',ours,theirs:enemySquads({n:'수비군',mix:{bow:.4,spear:.35,shield:.25},pow:1.15,key:'garrison'},def)});
  const back=r.ours;for(const s of ourSquads())if(!back.some(x=>x.key===s.key))back.push(s);applyOurLosses(back);p.battles=(p.battles||0)+1;
  if(!r.win){await say(`${c.name} 바닷가에서 밀려났다. 해병대가 배로 물러섰다.`);return;}
  if(occupy){c.owner='player';c.soldiers=Math.round((a.marine||0)*0.5);if(nat&&NATIONS[nat])G.wars[nat]=true;if(HEX)hexOwners(true);p.fame+=60;await say(`${c.name}에 깃발을 꽂았다! 이제 내 영지다. (${nationName(nat)}과(와) 전쟁)`.replace('과(와)',jo(nationName(nat),'과').slice(nationName(nat).length)));}
  else{const loot=Math.round(((c.biz||30)*R(30,60)+(c.size||2)*800));p.money+=loot;if(nat&&NATIONS[nat])addRel(nat,-15);p.notor+=6;c.mind=clamp((c.mind||50)-10,0,100);await say(`${c.name} 바닷가를 휩쓸어 ${fmt(loot)}냥어치를 싣고 돌아왔다. (악명 +6)`);}
  const rk=regionOf(c.id);if(rk)ftRecommend(rk);}finally{UI.busy=false;refresh();}}
// 부대 창에 「해군 해역」·「해병대」 단추
{const _cw=corpsWin;corpsWin=function(){_cw();try{const w=$('#win');const body=w&&(w.querySelector('.win-body')||w);if(!body||body.querySelector('#nv-box'))return;const box=document.createElement('div');box.id='nv-box';
   box.innerHTML=`<h4>바다</h4><div class="acts"><button class="act" id="nv-zone"><span>해군 · 맡은 해역 정하기</span><small>${navyZone()?`지금 ${navyZone().n} 순찰 중 · 훈련 ${navy().xp}`:'아직 맡은 해역이 없다'}</small></button><button class="act" id="nv-mar"><span>해병대 · 맡은 지방과 상륙 작전</span><small>${(G.p.marine&&G.p.marine.region)?MR_REGIONS[G.p.marine.region].n:'아직 맡은 지방이 없다'} · 해병대 ${fmt(army().marine||0)}명</small></button></div>`;
   body.prepend(box);box.querySelector('#nv-zone').addEventListener('click',navyWin);box.querySelector('#nv-mar').addEventListener('click',marineWin);}catch(e){console.error(e);}};}
// 배를 다 지으면 해역부터 정하라고 알려 준다
{const _sw=shipWin;shipWin=function(c){_sw(c);try{if(fleetN()&&!navy().zone&&!UI._nvHint){UI._nvHint=1;toast('「부대」 › 해군 · 맡은 해역에서 함대가 지킬 바다를 정하자',6000);}}catch(e){}};}
// 지도: 맡은 해역 테두리
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(!G||!G.p||UI.mode==='world')return r;const z=navyZone();if(!z||!fleetN())return r;const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const zz=CAM.z*dpr;const k=1/CAM.z;
   g.save();g.setTransform(zz,0,0,zz,W/2-CAM.x*zz,H/2-CAM.y*zz);const x=wx(z.lon),y=wy(z.lat),rx=z.r*MAP.PPD,ry=z.r*MAP.PPD*MAP.YS;g.strokeStyle='rgba(160,210,255,.55)';g.lineWidth=1.4*k;g.setLineDash([6*k,5*k]);g.lineDashOffset=-performance.now()/90;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.stroke();g.setLineDash([]);
   if(CAM.z>1.2){g.font=`700 ${10*k}px "Gowun Batang",serif`;g.textAlign='center';g.fillStyle='rgba(200,230,255,.9)';g.fillText(`⚓ ${z.n} 순찰 해역`,x,y-ry-4*k);}g.restore();}catch(e){}return r;};}

/* ================= 미사일 기지 ================= */
Object.assign(BUILD,{missile:{n:'미사일 기지',roof:'flat',w:2.2,h:12,wall:'#8a8f86',rc:'#55605a',req:'mil_8_0'}});if(typeof BUILD_COST!=='undefined')BUILD_COST.missile=60000;if(typeof BUILD_FX!=='undefined')BUILD_FX.missile={safe:10,wall:30};loadImg('missile','img/arsenal.webp');
if(typeof MODERN_B!=='undefined')MODERN_B.push('missile');
// 매달: 미사일 기지 둘레로 다가오는 적을 미리 쏜다
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{if(!G||!G.p)return;const bases=owned().filter(c=>(c.bld||[]).includes('missile'));if(!bases.length)return;let hits=0;
   for(const th of threats().slice()){if(th.stay||th.cj)continue;const T=THREATS[th.k];if(!T||T.locust||th.k==='tiger')continue;let pos;try{pos=threatPos(th);}catch(e){continue;}for(const c of bases){if(Math.hypot(pos[0]-c.lon,pos[1]-c.lat)<2.2){th.str=Math.round(th.str*0.45);hits++;if(th.str<20)threats().splice(threats().indexOf(th),1);break;}}}
   if(hits)G.news.push(`미사일 기지가 다가오던 적 ${hits}무리를 미리 쏘아 크게 꺾었다`);}catch(e){console.error(e);}};}
// 미사일 기지 · 비행장은 지도에 코드로 그린 모양으로
spxSheet('missile',1,(g)=>{g.fillStyle='#6f7a6a';g.strokeStyle='#2c332a';g.lineWidth=1.4;g.beginPath();g.moveTo(-26,10);g.lineTo(0,-2);g.lineTo(26,10);g.lineTo(0,22);g.closePath();g.fill();g.stroke();
  for(const[x,a]of[[-9,-0.5],[3,-0.35],[14,-0.2]]){g.save();g.translate(x,8);g.rotate(a);g.fillStyle='#e8e8e0';g.fillRect(-2.2,-22,4.4,22);g.fillStyle='#b3261e';g.beginPath();g.moveTo(-2.2,-22);g.lineTo(0,-28);g.lineTo(2.2,-22);g.fill();g.restore();}
  g.fillStyle='#3a4238';g.fillRect(-20,10,8,5);});
spxSheet('airfield',1,(g)=>{g.fillStyle='#7b8478';g.beginPath();g.moveTo(-30,4);g.lineTo(0,-10);g.lineTo(30,4);g.lineTo(0,18);g.closePath();g.fill();g.strokeStyle='#e8e8e0';g.lineWidth=2;g.setLineDash([4,3]);g.beginPath();g.moveTo(-22,4);g.lineTo(22,4);g.stroke();g.setLineDash([]);
  g.fillStyle='#9aa0a6';g.fillRect(8,-14,14,10);g.fillStyle='#5a6068';g.fillRect(8,-16,14,3);g.fillStyle='#d33';g.fillRect(-26,-12,1.5,14);g.fillStyle='#ff5';g.fillRect(-24.5,-12,6,4);});
let _dfm0=null;if(typeof drawFacilities==='function'){const _df=drawFacilities;_dfm0=_df;drawFacilities=function(g,k,vx0,vx1,vy0,vy1){const saved={};for(const b of['missile','airfield']){saved[b]=IMG[b];IMG[b]=null;}
  try{_df(g,k,vx0,vx1,vy0,vy1);}finally{for(const b in saved)IMG[b]=saved[b];}
  if(CAM.z<1.6)return;for(const c of Object.values(G.cities)){if(!(c.bld||[]).some(b=>b==='missile'||b==='airfield'))continue;for(const{b,j}of facTiles(c)){if(b!=='missile'&&b!=='airfield')continue;const[x,y]=hexXY(j);spxDraw(g,b,0,x,y-HX.W*0.1,HX.W*1.3,0);}}};}

/* ================= 지도 타일 다듬기: 입체감 · 바닷가 물결 · 땅결 ================= */
{const _ht=hexDrawTerritory;hexDrawTerritory=function(g,c0,r0,c1,r1,lw,cache){try{tilePolish(g,c0,r0,c1,r1,cache);}catch(e){console.error(e);}return _ht.apply(this,arguments);};}
function tilePolish(g,c0,r0,c1,r1,cache){if(!HEX)return;const R=HX.R;const season=G?seasonIdx(G.m):0;const detail=!cache&&HX.R*CAM.z*(window.devicePixelRatio||1)>=9;const t=performance.now()/1000;
  const land=j=>j>=0&&HEX.land[j];const span=(c1-c0)*(r1-r0);if(!cache&&span>60000)return;
  for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const i=r*HEX.cols+c;const ter=HEX.ter[i];const[x,y]=hexCenter(c,r);
    if(land(i)){// 입체감: 위·왼쪽은 밝게, 아래·오른쪽은 어둡게
      g.lineWidth=R*0.16;g.strokeStyle='rgba(255,250,225,.16)';g.beginPath();const p3=hexCorner(x,y,R*0.9,3),p4=hexCorner(x,y,R*0.9,4),p5=hexCorner(x,y,R*0.9,5);g.moveTo(...p3);g.lineTo(...p4);g.lineTo(...p5);g.stroke();
      g.strokeStyle='rgba(30,22,10,.14)';g.beginPath();const p0=hexCorner(x,y,R*0.9,0),p1=hexCorner(x,y,R*0.9,1),p2=hexCorner(x,y,R*0.9,2);g.moveTo(...p0);g.lineTo(...p1);g.lineTo(...p2);g.stroke();
      // 바닷가: 물과 닿은 변에 흰 물거품
      for(let k=0;k<6;k++){const[nc,nr]=hexNb(c,r,k);const j=hexIdx(nc,nr);if(j<0||land(j))continue;const a=hexCorner(x,y,R*1.02,(k+5)%6),b=hexCorner(x,y,R*1.02,k);g.strokeStyle=`rgba(240,248,255,${detail?0.45+0.15*Math.sin(t*1.5+c+r):0.4})`;g.lineWidth=R*(detail?0.22:0.3);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
        g.strokeStyle='rgba(190,220,235,.25)';g.lineWidth=R*0.5;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];g.beginPath();g.moveTo(...a);g.quadraticCurveTo(m[0]+(m[0]-x)*0.35,m[1]+(m[1]-y)*0.35,...b);g.stroke();}
      if(detail){const h=hash2(c*3+1,r*5+2);g.lineWidth=R*0.07;
        if(ter===11){g.strokeStyle='rgba(110,90,40,.28)';for(let q=-1;q<=1;q++){g.beginPath();g.moveTo(x-R*0.5,y+q*R*0.3+h);g.lineTo(x+R*0.5,y+q*R*0.3-R*0.1+h);g.stroke();}}
        else if(ter===10){g.strokeStyle='rgba(40,80,20,.35)';for(let q=0;q<3;q++){const px=x+(hash2(c+q,r)-0.5)*R*1.1,py=y+(hash2(c,r+q)-0.5)*R*0.9;g.beginPath();g.moveTo(px-R*0.08,py);g.lineTo(px,py-R*0.18);g.lineTo(px+R*0.08,py);g.stroke();}}
        else if(ter===16){g.strokeStyle='rgba(80,70,40,.3)';g.beginPath();g.arc(x,y+R*0.25,R*0.45,Math.PI*1.15,Math.PI*1.85);g.stroke();g.beginPath();g.arc(x+R*0.2,y+R*0.5,R*0.3,Math.PI*1.15,Math.PI*1.85);g.stroke();}
        else if(ter===17){const snow=season===3||HEX.ter[i]===17&&xyToLonLat(x,y)[1]>40;g.fillStyle=snow?'rgba(250,252,255,.85)':'rgba(230,226,215,.45)';g.beginPath();g.moveTo(x-R*0.42,y-R*0.62);g.lineTo(x,y-R*1.05);g.lineTo(x+R*0.42,y-R*0.62);g.lineTo(x+R*0.15,y-R*0.72);g.lineTo(x,y-R*0.62);g.lineTo(x-R*0.15,y-R*0.72);g.closePath();g.fill();}
        else if(ter===12){g.strokeStyle='rgba(150,110,60,.3)';for(let q=0;q<2;q++){g.beginPath();g.arc(x-R*0.2+q*R*0.4,y+q*R*0.2,R*0.35,Math.PI*1.2,Math.PI*1.8);g.stroke();}}}}
    else if(detail&&ter>=1){// 바다: 물결 무늬가 천천히 움직인다 (뭍 가까운 얕은 물은 밝게)
      let near=false;for(let k=0;k<6;k++){const[nc,nr]=hexNb(c,r,k);if(land(hexIdx(nc,nr))){near=true;break;}}if(near){g.fillStyle='rgba(120,190,210,.16)';hexPath(g,x,y,R);g.fill();}
      const h=hash2(c*7,r*11);if(h<0.35){const ph=Math.sin(t*0.9+h*20);g.strokeStyle=`rgba(220,238,250,${0.18+0.12*ph})`;g.lineWidth=R*0.08;g.beginPath();g.arc(x-R*0.2+ph*R*0.1,y,R*0.28,Math.PI*1.1,Math.PI*1.9);g.arc(x+R*0.3+ph*R*0.1,y,R*0.28,Math.PI*1.1,Math.PI*1.9);g.stroke();}}}}

/* ================= 현대 건물: 1910년 뒤 투자 10단계 건물은 근대·현대 건물로 바뀐다 ================= */
const MODERN_NAME={gwana:['군청','시청'],market:['상설 시장','백화점'],tavern:['여관','호텔'],smith:['철공소','제철소'],cloth:['양복점','의류 상가'],pharmacy:['약국','종합 병원'],dojo:['체육관','체육 센터'],academy:['전문학교','대학교'],
  gamble:['구락부','카지노'],workshop:['공작소','공장'],port:['부두 창고','항만 터미널'],mansion:['양옥','아파트'],home:['문화 주택','주택'],hospital:['병원','대학 병원'],school:['보통학교','고등학교'],factory:['방직 공장','첨단 공장'],station:['역사(驛舍)','복합 역사']};
function modernStage(city,id){if(!G||G.y<1910)return 0;if(invLv(city.id,id)<10)return 0;return G.y>=1945?2:1;}
function isoBox(g,cx,gy,sw,sd,H,col){const L=[cx-sw,gy-sd],Rr=[cx+sw,gy-sd],B=[cx,gy-sd*2],F=[cx,gy];
  g.fillStyle=col[0];g.beginPath();g.moveTo(...F);g.lineTo(...L);g.lineTo(L[0],L[1]-H);g.lineTo(F[0],F[1]-H);g.closePath();g.fill();
  g.fillStyle=col[1];g.beginPath();g.moveTo(...F);g.lineTo(...Rr);g.lineTo(Rr[0],Rr[1]-H);g.lineTo(F[0],F[1]-H);g.closePath();g.fill();
  g.fillStyle=col[2];g.beginPath();g.moveTo(F[0],F[1]-H);g.lineTo(L[0],L[1]-H);g.lineTo(B[0],B[1]-H);g.lineTo(Rr[0],Rr[1]-H);g.closePath();g.fill();
  g.strokeStyle='rgba(20,20,25,.45)';g.lineWidth=1;g.beginPath();g.moveTo(...L);g.lineTo(...F);g.lineTo(...Rr);g.lineTo(Rr[0],Rr[1]-H);g.lineTo(B[0],B[1]-H);g.lineTo(L[0],L[1]-H);g.closePath();g.moveTo(F[0],F[1]);g.lineTo(F[0],F[1]-H);g.stroke();return{L,Rr,B,F};}
function isoWindows(g,P,sw,sd,H,floors,cols,win,lit){const night=typeof sunAt==='function'&&sunAt(nowHour()).alt<0.05;
  for(const side of[0,1]){const A=side?P.F:P.L,Bp=side?P.Rr:P.F;for(let f=0;f<floors;f++)for(let q=0;q<cols;q++){const u0=(q+0.22)/cols,u1=(q+0.78)/cols,v0=(f+0.3)/floors,v1=(f+0.78)/floors;
     const pt=(u,v)=>[A[0]+(Bp[0]-A[0])*u,A[1]+(Bp[1]-A[1])*u-H*v];const on=night&&hash2(f*7+q,side*13+floors)<lit;g.fillStyle=on?'rgba(255,214,120,.95)':win;g.beginPath();g.moveTo(...pt(u0,v0));g.lineTo(...pt(u1,v0));g.lineTo(...pt(u1,v1));g.lineTo(...pt(u0,v1));g.closePath();g.fill();}}}
function drawModernB(g,id,stage,x,y,hw,hh,span){const gy=y+span*hh*0.92;const s=span*0.62;const sw=hw*s,sd=hh*s;let H,col,floors,cols,win='rgba(120,160,190,.85)',roof=null,lit=0.55;
  const tall={gwana:[3,6],market:[3,7],tavern:[3,9],academy:[3,5],hospital:[3,7],school:[3,4],mansion:[2,12],station:[2,3],factory:[2,3],port:[2,3],dojo:[2,3]};const fl=(tall[id]||[2,4])[stage-1];
  if(stage===1){col=['#a8644a','#8d4f38','#6b6f72'];win='rgba(60,70,80,.9)';roof='brick';lit=0.4;}
  else{const pal=[['#c9ced3','#a9b0b8','#e3e6e9'],['#9fb7c9','#7f9db3','#cfdde8'],['#d8cbb4','#b9ab94','#ece3d3'],['#b9c4b0','#9aa892','#dfe5d8']];col=pal[(id.length+id.charCodeAt(0))%pal.length];}
  floors=fl;cols=stage===1?3:4;H=hh*(1.2+floors*0.9);
  // 그림자
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(x,gy);g.lineTo(x+sw*1.6,gy-sd*0.6);g.lineTo(x+sw*0.6+sw,gy-sd*1.6);g.lineTo(x-sw*0.4,gy-sd);g.closePath();g.fill();
  const P=isoBox(g,x,gy,sw,sd,H,col);isoWindows(g,P,sw,sd,H,floors,cols,win,lit);
  if(stage===1){g.fillStyle='#5a3a2c';g.fillRect(x-sw*0.25,gy-H-hh*0.5,sw*0.5,hh*0.5);g.fillStyle='#e8dcc0';g.fillRect(x-sw*0.9,gy-sd*0.9-H*0.06,sw*0.9*0.98,H*0.04);}
  else{if(floors>=6){g.fillStyle='#70767c';g.fillRect(x-sw*0.2,gy-sd*2-H-hh*0.6,sw*0.4,hh*0.6);g.strokeStyle='#888';g.beginPath();g.moveTo(x,gy-sd*2-H-hh*0.6);g.lineTo(x,gy-sd*2-H-hh*1.6);g.stroke();g.fillStyle=Math.floor(performance.now()/600)%2?'#f33':'#811';g.beginPath();g.arc(x,gy-sd*2-H-hh*1.6,1.6,0,7);g.fill();}
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(x,gy-H);g.lineTo(x+sw*0.15,gy-sd*0.15-H);g.lineTo(x+sw*0.15,gy-sd*0.15);g.lineTo(x,gy);g.closePath();g.fill();}
  return{x0:x-sw,x1:x+sw,y0:gy-sd*2-H,y1:gy};}
/* ================= AI 그림 아틀라스: 근대·현대 건물 40채 + 지형 무늬 16장 (img/modern.webp) ================= */
const MOD_META={"mA_gwana":[0,0,268,300],"mA_market":[270,0,300,269],"mA_tavern":[572,0,290,300],"mA_smith":[864,0,297,300],"mA_cloth":[1163,0,272,300],"mA_pharmacy":[1437,0,288,300],"mA_dojo":[1727,0,300,284],"mA_academy":[0,302,271,300],"mA_gamble":[273,302,300,266],"mA_workshop":[575,302,300,282],"mA_port":[877,302,300,265],"mA_mansion":[1179,302,297,300],"mA_home":[1478,302,300,252],"mA_hospital":[0,604,282,300],"mA_school":[284,604,300,275],"mA_factory":[586,604,286,300],"mA_station":[874,604,300,278],"mA_police":[1176,604,295,300],"mA_theater":[1473,604,300,296],"mA_bank":[1775,604,269,300],"mB_gwana":[0,906,300,259],"mB_market":[302,906,289,300],"mB_tavern":[593,906,229,300],"mB_smith":[824,906,300,283],"mB_cloth":[1126,906,300,274],"mB_pharmacy":[1428,906,300,279],"mB_dojo":[1730,906,300,221],"mB_academy":[0,1208,300,266],"mB_gamble":[302,1208,298,300],"mB_workshop":[602,1208,300,236],"mB_port":[904,1208,300,256],"mB_mansion":[1206,1208,256,300],"mB_home":[1464,1208,300,248],"mB_hospital":[0,1510,300,297],"mB_school":[302,1510,300,235],"mB_factory":[604,1510,300,250],"mB_station":[906,1510,300,241],"mB_police":[1208,1510,300,250],"mB_airfield":[1510,1510,300,242],"mB_missile":[0,1809,300,234],"t0":[0,2045,320,320],"t1":[320,2045,320,320],"t2":[640,2045,320,320],"t3":[960,2045,320,320],"t4":[1280,2045,320,320],"t5":[1600,2045,320,320],"t6":[0,2365,320,320],"t7":[320,2365,320,320],"t8":[640,2365,320,320],"t9":[960,2365,320,320],"t10":[1280,2365,320,320],"t11":[1600,2365,320,320],"t12":[0,2685,320,320],"t13":[320,2685,320,320],"t14":[640,2685,320,320],"t15":[960,2685,320,320]};
const MODX={ready:false,tex:[],pat:[],f:0,done:-1,ti:null,tsig:''};
Object.assign(MODERN_NAME,{police:['경찰서','경찰서'],theater:['극장','공연장'],airfield:['비행장','공군 기지'],missile:['미사일 기지','미사일 기지']});
(function(){const im=new Image();im.decoding='async';im.onload=()=>{try{for(const k in MOD_META){const[x,y,w,h]=MOD_META[k];const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);
  if(k[0]==='t')MODX.tex[+k.slice(1)]=cv;else{cv.naturalWidth=w;cv.naturalHeight=h;cv.complete=true;IMG[k]=cv;}}MODX.ready=true;}catch(e){console.error(e);}};im.src='img/modern.webp';})();
function modKey(id,st){if(!MODX.ready||!st)return null;const a=(st===2?'mB_':'mA_')+id;if(ok(a))return a;const b='mA_'+id;return ok(b)?b:null;}
{const _sb=sprB;sprB=function(g,o,x,y,hw,hh,UIST,city,t){if(!o||!o.id||!BUILD[o.id])return _sb.apply(this,arguments);let st=modernStage(city,o.id);
  if(!st&&(o.id==='airfield'||o.id==='missile')&&MODX.ready)st=2;if(!st)return _sb.apply(this,arguments);
  const span=BSPAN[(BUILD[o.id]&&BUILD[o.id].spr)||o.id]||2.5;const key=modKey(o.id,st);let box;
  if(key){box=sprAt(g,key,x,y,hw,hh,span);const hov=UIST.hover===o.id;if(hov){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=0.18;g.drawImage(IMG[key],box.x0,box.y0,box.x1-box.x0,box.y1-box.y0);g.restore();}
    if((o.id==='smith'||o.id==='workshop'||o.id==='factory')&&!UIST.reduce&&Math.random()<0.25)FX.push({k:'smoke',x:box.x0+(box.x1-box.x0)*0.7,y:box.y0+(box.y1-box.y0)*0.1,vx:0.15+Math.random()*0.2,vy:-0.5-Math.random()*0.3,life:1,r:4+Math.random()*4});}
  else box=drawModernB(g,o.id,st,x,y,hw,hh,span);
  const nm=(MODERN_NAME[o.id]||[])[st-1]||BUILD[o.id].n;const lab=nm===BUILD[o.id].n?nm:`${nm} (${BUILD[o.id].n})`;
  UIST.hits.push({id:o.id,n:lab,lx:x,ly:box.y0+6,x0:box.x0+(box.x1-box.x0)*0.1,x1:box.x1-(box.x1-box.x0)*0.1,y0:box.y0,y1:box.y1});};}
// 지도 위 시설 칸도 시대에 맞는 그림으로 (1910년 뒤 근대, 1945년 뒤 현대)
const MOD_FAC=['station','factory','hospital','school','police','theater','airfield','missile'];
{const _dfm=drawFacilities;drawFacilities=function(g,k,vx0,vx1,vy0,vy1){if(!MODX.ready||!G)return _dfm.apply(this,arguments);const st=G.y>=1945?2:G.y>=1910?1:0;const saved={};
  for(const b of MOD_FAC){const kk=(b==='airfield'||b==='missile')?modKey(b,2):modKey(b,st);if(kk){saved[b]=IMG[b];IMG[b]=IMG[kk];}}
  try{_dfm0(g,k,vx0,vx1,vy0,vy1);}finally{for(const b in saved)IMG[b]=saved[b];}};}
/* 지형 무늬: 칸마다 계절·위도·숲에 맞는 AI 수채 무늬를 깐다 */
const TEX_A=[0.5,0.4,0.55,0.45,0.5,0.5,0.6,0.6,0.5,0.6,0.6,0.62,0.32,0.26,0.22,0.5];
function texIdxs(season){const sig=HEX.sig+':'+season;if(MODX.ti&&MODX.tsig===sig)return MODX.ti;const N=HEX.ter.length;const out=new Int8Array(N);
  for(let i=0;i<N;i++){const t=HEX.ter[i];const c=i%HEX.cols,r=(i/HEX.cols)|0;const[x,y]=hexCenter(c,r);const[lon,lat]=xyToLonLat(x,y);let k=-1;const win=season===3&&lat>40;
    if(!HEX.land[i]){if(t===0)k=14;else if(t===1)k=13;else{k=12;if(lon>124.3&&lon<127.2&&lat>34.2&&lat<38.3&&hash2(c*5,r*3)<0.7){for(let q=0;q<6;q++){const j=hexIdx(...hexNb(c,r,q));if(j>=0&&HEX.land[j]){k=15;break;}}}}}
    else if(t===17)k=win||lat>43?10:9;else if(t===16)k=win?10:8;else if(t===14)k=6;else if(t===13)k=season===3?6:5;else if(t===12)k=4;else if(t===15)k=7;
    else if(HEX.forest[i])k=win?6:11;else if(win)k=6;else if(t===11)k=season===2?3:season===3?1:2;else if(t===10)k=season===2?1:0;else k=0;
    out[i]=k;}
  MODX.ti=out;MODX.tsig=sig;return out;}
function texPat(g,k){const cv=MODX.tex[k];if(!cv)return null;let p=MODX.pat[k];if(!p||p._g!==g){p=g.createPattern(cv,'repeat');p._g=g;const sc=HX.W*3.2/cv.width;if(p.setTransform)p.setTransform(new DOMMatrix().scaleSelf(sc,sc));MODX.pat[k]=p;}return p;}
function texPass(g,cache){if(!MODX.ready||!HEX||!G)return;const season=seasonIdx(G.m);const ti=texIdxs(season);let c0=0,r0=0,c1=HEX.cols,r1=HEX.rows;
  if(!cache){const cv=g.canvas,dpr=cv._dpr||1,z=CAM.z*dpr,W=cv.width,H=cv.height;const vx0=CAM.x-W/2/z,vx1=CAM.x+W/2/z,vy0=CAM.y-H/2/z,vy1=CAM.y+H/2/z;
    c0=Math.max(0,Math.floor(vx0/HX.W)-1);c1=Math.min(HEX.cols,Math.ceil(vx1/HX.W)+2);r0=Math.max(0,Math.floor(vy0/HX.V)-1);r1=Math.min(HEX.rows,Math.ceil(vy1/HX.V)+2);}
  const P=[];const R=HX.R+(cache?0.25:0.06);const cs=[],sn=[];for(let q=0;q<6;q++){const a=Math.PI/180*(60*q-30);cs.push(R*Math.cos(a));sn.push(R*Math.sin(a));}
  for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const i=r*HEX.cols+c;const k=ti[i];if(k<0)continue;if(cache&&k>=13)continue;const[x,y]=hexCenter(c,r);const p=P[k]||(P[k]=new Path2D());p.moveTo(x+cs[0],y+sn[0]);for(let q=1;q<6;q++)p.lineTo(x+cs[q],y+sn[q]);p.closePath();}
  g.save();for(let k=0;k<P.length;k++){if(!P[k])continue;const pat=texPat(g,k);if(!pat)continue;g.globalAlpha=TEX_A[k]*(cache?0.85:1);g.fillStyle=pat;g.fill(P[k]);}g.restore();}
{const _hd=hexDecor;hexDecor=function(g){if(MODX.done!==MODX.f){MODX.done=MODX.f;try{texPass(g,false);}catch(e){console.error(e);}}return _hd.apply(this,arguments);};}
{const _tp=tilePolish;tilePolish=function(g,c0,r0,c1,r1,cache){try{if(!cache&&MODX.done!==MODX.f){MODX.done=MODX.f;texPass(g,false);}}catch(e){console.error(e);}return _tp.apply(this,arguments);};}
{const _dmx=drawMap;drawMap=function(){MODX.f++;return _dmx.apply(this,arguments);};}

/* ---------- 도시 주둔: 내 군대를 고을에 남겨 두면 나를 따라다니지 않고 그 고을을 지킨다 ---------- */
function stations(){const p=G.p;if(!p.stations)p.stations={};return p.stations;}
function stKeys(){return['raw',...UNITS.map(u=>u.k)];}
function stTotal(s){if(!s)return 0;return stKeys().reduce((n,k)=>n+(s[k]||0),0);}
function stAll(){return Object.values(stations()).reduce((n,s)=>n+stTotal(s),0);}
function stPower(s){if(!s)return 0;let v=(s.raw||0)*0.5;for(const u of UNITS)v+=(s[u.k]||0)*u.pow;return v;}
// 지금 따르는 군대를 통째로 떼어 고을에 둔다 (편성·훈련도·사기·지급품을 그대로 지닌다)
function stationArmy(c){const p=G.p;if(typeof armyStat==='function')armyStat();const a=army();if(!armyTotal())return 0;const n=armyTotal();const S=stations();
  if(S[c.id])stMerge(S[c.id],a);else{S[c.id]=a;}p.army=null;army();const na=army();na.tr={};na._nk={};na.train=a.train;na.morale=a.morale;S[c.id].since=`${G.y}.${G.m}`;delete S[c.id].recall;return n;}
// 한 군대(src)를 다른 군대(dst)에 합친다
function stMerge(dst,src){for(const k of stKeys()){const n0=dst[k]||0,n1=src[k]||0;if(!n1)continue;if(dst.tr||src.tr){dst.tr=dst.tr||{};const t0=(dst.tr[k]!=null?dst.tr[k]:dst.train||30),t1=(src.tr&&src.tr[k]!=null?src.tr[k]:src.train||30);dst.tr[k]=Math.round((t0*n0+t1*n1)/(n0+n1));}dst[k]=n0+n1;if(dst._nk)dst._nk[k]=dst[k];}
  const T0=stTotal(dst)-stTotal(src),T1=stTotal(src);if(T0+T1>0){for(const f of['train','morale','arm'])if(src[f]!=null)dst[f]=Math.round(((dst[f]!=null?dst[f]:src[f])*T0+src[f]*T1)/(T0+T1));}
  if(src.kit){dst.kit=dst.kit||{};for(const[k,v]of Object.entries(src.kit))if(typeof v==='number')dst.kit[k]=(dst.kit[k]||0)+v;}}
// 주둔군을 다시 데려온다
function stJoin(cid){const S=stations();const s=S[cid];if(!s)return 0;const n=stTotal(s);delete S[cid];const a=army();if(!armyTotal()){G.p.army=s;delete s.since;delete s.recall;army();}else stMerge(a,s);if(typeof armyStat==='function')armyStat();return n;}
// 수비 병력에 주둔군을 더한다
{const _gd=garDefMen;garDefMen=function(c){const b=_gd(c);if(!c||c.owner!=='player')return b;const s=stations()[c.id];return b+(s?Math.round(stTotal(s)*Math.max(1,stPower(s)/Math.max(1,stTotal(s))/0.9)):0);};}
// 주둔군 품삯 · 고을을 잃으면 흩어진다 · 불러온 주둔군 도착
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{const p=G.p;if(!p)return;const S=stations();for(const[cid,s]of Object.entries(S)){const c=G.cities[cid];const n=stTotal(s);if(!n){delete S[cid];continue;}
   if(!c||c.owner!=='player'){const back=owned().filter(x=>!S[x.id]||x.id!==cid).sort((a,b)=>Math.hypot(a.lon-(c?c.lon:0),a.lat-(c?c.lat:0))-Math.hypot(b.lon-(c?c.lon:0),b.lat-(c?c.lat:0)))[0];
     for(const k of stKeys())s[k]=Math.floor((s[k]||0)*0.4);delete S[cid];if(back){if(S[back.id])stMerge(S[back.id],s);else S[back.id]=s;G.news.push(`!${c?c.name:'고을'}을(를) 잃어 주둔군이 무너졌다. 살아남은 ${fmt(stTotal(s))}명이 ${back.name}(으)로 물러났다`.replace('을(를)',c?jo(c.name,'을').slice(c.name.length):'을').replace('(으)로',jo(back.name,'으로').slice(back.name.length)));}
     else{G.news.push(`!${c?c.name:'고을'} 주둔군이 무너졌다. 살아남은 ${fmt(stTotal(s))}명이 나에게 돌아왔다`);S.__tmp=s;stJoin('__tmp');}continue;}
   const wage=n*ARMY_WAGE;if(p.money>=wage){p.money-=wage;G.news.push(`${c.name} 주둔군 ${fmt(n)}명 품삯 ${fmt(wage)}냥`);}else{p.money=0;let left=0;for(const k of stKeys()){const d=Math.floor((s[k]||0)*0.15);s[k]-=d;left+=d;}G.news.push(`!품삯을 다 주지 못해 ${c.name} 주둔군 ${fmt(left)}명이 떠났다`);}}}catch(e){console.error(e);}};}
{const _dt=dailyTick;dailyTick=function(){_dt();try{const p=G.p;if(!p||!p.stations)return;for(const[cid,s]of Object.entries(p.stations)){if(s.recall&&p.days>=s.recall){const c=G.cities[cid];const n=stJoin(cid);G.news.push(`!${c?c.name:''} 주둔군 ${fmt(n)}명이 나에게 합류했다`);toast(`${c?c.name:''} 주둔군 ${fmt(n)}명이 도착해 합류했다`);}}}catch(e){console.error(e);}};}
// 주둔 창
function stationWin(){const p=G.p;const c=G.cities[p.city];const mine=c&&c.owner==='player';const S=stations();const here=S[c.id];const n=armyTotal();
  const rows=Object.entries(S).map(([cid,s])=>{const x=G.cities[cid];const d=x&&x.id!==c.id?(findPath(c.id,cid)||{}).days:0;
    return`<tr><td><b>${x?x.name:cid}</b>${x&&x.owner!=='player'?' <small style="color:#b3261e">(잃음)</small>':''}<br><small>${s.since?s.since+'부터':''}</small></td><td>${fmt(stTotal(s))}명<br><small>${['raw',...UNITS.map(u=>u.k)].filter(k=>s[k]).map(k=>`${k==='raw'?'맨손':(UNITS.find(u=>u.k===k)||{}).n} ${fmt(s[k])}`).join(' · ')}</small></td>
     <td class="tb">${x&&x.id===c.id?`<button data-sj="${cid}">합류시키기</button>`:s.recall?`<small>오는 중 · ${Math.max(0,s.recall-p.days)}일 남음</small>`:`<button data-sr="${cid}">불러오기 (약 ${Math.max(1,typeof armyMarch==='function'?armyMarch(d||1):d||1)}일)</button>`}</td></tr>`;}).join('');
  openWin('군대 주둔',`<p class="sub">내 군대를 고을에 주둔시키면 나를 따라다니지 않고 그 고을을 지킨다. 그 고을이 공격받으면 수비군과 함께 싸운다. 편성·훈련도·사기·지급품은 그대로 지니고, 품삯은 매달 그대로 든다. 나는 홀로(가신과 함께) 다닌다.</p>
   <p>지금 나를 따르는 군대: <b>${fmt(n)}명</b>${mine?` · 여기는 내 고을 <b>${c.name}</b>`:` · 여기는 내 고을이 아니라 주둔시킬 수 없다`}</p>
   <div class="acts">${mine&&n?`<button class="act" id="st-all"><span>전군을 ${c.name}에 주둔</span><small>${fmt(n)}명이 남아 ${c.name}을 지킨다</small></button><button class="act" id="st-half"><span>절반만 ${c.name}에 주둔</span><small>${fmt(Math.floor(n/2))}명쯤 남기고 나머지는 데려간다</small></button>`:''}</div>
   <h4>주둔 중인 군대 (${fmt(stAll())}명)</h4>${rows?`<table class="tbl">${rows}</table>`:'<p>주둔 중인 군대가 없다.</p>'}
   <p class="note">불러오기: 주둔군이 길을 떠나 며칠 뒤 내가 있는 곳에서 합류한다. 고을을 잃으면 주둔군은 크게 꺾여 가까운 내 고을로 물러난다.</p>`,w=>{
   const a1=w.querySelector('#st-all');a1&&a1.addEventListener('click',()=>{const m=stationArmy(c);sfx('march');toast(`내 군대 ${fmt(m)}명을 ${c.name}에 주둔시켰다`);stationWin();refresh();});
   const a2=w.querySelector('#st-half');a2&&a2.addEventListener('click',()=>{const a=army();armyStat&&armyStat();const keep={};for(const k of stKeys())keep[k]=Math.ceil((a[k]||0)/2);const tmp=JSON.parse(JSON.stringify(a));for(const k of stKeys()){tmp[k]=(a[k]||0)-keep[k];a[k]=keep[k];if(a._nk)a._nk[k]=a[k];}tmp._nk={};delete tmp.kit;
     const S2=stations();if(S2[c.id])stMerge(S2[c.id],tmp);else{tmp.since=`${G.y}.${G.m}`;S2[c.id]=tmp;}sfx('march');toast(`내 군대 ${fmt(stTotal(tmp))}명을 ${c.name}에 주둔시켰다`);stationWin();refresh();});
   w.querySelectorAll('[data-sj]').forEach(b=>b.addEventListener('click',()=>{const m=stJoin(b.dataset.sj);sfx('march');toast(`주둔군 ${fmt(m)}명이 다시 나를 따른다`);stationWin();refresh();}));
   w.querySelectorAll('[data-sr]').forEach(b=>b.addEventListener('click',()=>{const s=S[b.dataset.sr];const d=(findPath(c.id,b.dataset.sr)||{}).days||1;s.recall=p.days+Math.max(1,typeof armyMarch==='function'?armyMarch(d):d);toast(`${G.cities[b.dataset.sr].name} 주둔군을 불렀다`);stationWin();}));});}
// 사병 창 · 부대 창에 주둔 단추
{const _aw2=armyWin;armyWin=function(){_aw2();try{const w=$('#win');const acts=w&&w.querySelector('.acts');if(!acts||w.querySelector('#ar-st'))return;const b=document.createElement('button');b.className='act';b.id='ar-st';b.innerHTML=`<span>군대 주둔 · 합류</span><small>${stAll()?`주둔 중 ${fmt(stAll())}명`:'고을에 남겨 지키게 한다'}</small>`;b.addEventListener('click',stationWin);acts.prepend(b);}catch(e){console.error(e);}};}
// 지도: 주둔군 깃발
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(!G||!G.p||!G.p.stations||UI.mode==='world')return r;const S=G.p.stations;if(!Object.keys(S).length)return r;const g=cv.getContext('2d');const dpr=cv._dpr||1,z=CAM.z*dpr,k=1/CAM.z;
   g.save();g.setTransform(z,0,0,z,cv.width/2-CAM.x*z,cv.height/2-CAM.y*z);for(const[cid,s]of Object.entries(S)){const c=G.cities[cid];if(!c)continue;const[x,y]=cityXY(c);const fx=x+7*k,fy=y-16*k;
     g.strokeStyle='#3a2a1a';g.lineWidth=1.4*k;g.beginPath();g.moveTo(fx,fy+12*k);g.lineTo(fx,fy-6*k);g.stroke();g.fillStyle='#2f5fa8';g.beginPath();g.moveTo(fx,fy-6*k);g.lineTo(fx+11*k,fy-3*k);g.lineTo(fx,fy+1*k);g.closePath();g.fill();
     if(CAM.z>1.4){const t=`주둔 ${fmt(stTotal(s))}`;g.font=`700 ${8*k}px "Gowun Batang",serif`;g.textAlign='left';const tw=g.measureText(t).width;g.fillStyle='rgba(20,30,60,.82)';g.fillRect(fx+12*k,fy-9*k,tw+5*k,10*k);g.fillStyle='#e8eefc';g.fillText(t,fx+14.5*k,fy-1.5*k);}}g.restore();}catch(e){}return r;};}
// 부대 창 「군인」 줄에도 주둔 버튼을 둔다
{const _cw3=corpsWin;corpsWin=function(){_cw3();try{const w=$('#win');const b=w&&w.querySelector('[data-go2="kit"]');if(!b||w.querySelector('[data-go2="st"]'))return;const n=stAll();
  b.closest('.tb-row').insertAdjacentHTML('afterend',`<div class="tb-row"><button data-go2="st" style="background:#24507a;color:#fff;white-space:nowrap">도시 주둔${n?` (${fmt(n)})`:''} →</button></div>`);
  w.querySelector('[data-go2="st"]').addEventListener('click',()=>{closeWin();stationWin();});}catch(e){}};}

/* ---------- 해병대 편성 (부대 › 군인) · 우리 바다(서해·동해·남해) 방어 ---------- */
const MAR_GEAR_BUY=40;
function marTech(){return G.p.techs.includes('marines');}
function marSrc(){const a=army();return[['raw','맨손 장정'],...UNITS.filter(u=>u.k!=='marine'&&!u.air&&!u.per&&!(typeof VEH!=='undefined'&&VEH[u.prod])).map(u=>[u.k,u.n])].filter(([k])=>(a[k]||0)>0);}
function marQuote(n){const p=G.p;const have=p.prods['상륙 장비']||0;const use=Math.min(have,n);const buy=n-use;return{use,buy,cost:n*UNIT.marine.cost+buy*MAR_GEAR_BUY};}
function marMax(k){const a=army();let lo=0,hi=a[k]||0;while(lo<hi){const m=Math.ceil((lo+hi)/2);if(marQuote(m).cost<=G.p.money)lo=m;else hi=m-1;}return lo;}
function marineMake(k,n){const p=G.p;const a=army();n=Math.min(n,marMax(k));if(n<1)return 0;const q=marQuote(n);
  if(a.tr&&a.tr[k]!=null){const old=a.marine||0;a.tr.marine=Math.round(((a.tr.marine||a.tr[k])*old+(a.tr[k])*n)/(old+n));}
  a[k]-=n;a.marine=(a.marine||0)+n;p.money-=q.cost;if(q.use){p.prods['상륙 장비']-=q.use;if(!p.prods['상륙 장비'])delete p.prods['상륙 장비'];}armyStat&&armyStat();return n;}
function marineMakeWin(){const p=G.p;const a=army();
  if(!marTech()){openWin('해병대 편성',`<p>아직 해병대를 만들 수 없다. 기술 「해병대 창설」을 먼저 연구하자 (바다 갈래).</p>`);return;}
  const src=marSrc();const have=p.prods['상륙 장비']||0;
  openWin('해병대 편성',`<p class="sub">따르는 군대에서 병사를 골라 해병대로 바꾼다. 1명당 ${UNIT.marine.cost}냥 + 상륙 장비 1개 (가진 것 ${fmt(have)}개 · 모자라면 병기창에서 1개 ${MAR_GEAR_BUY}냥에 사들인다). 소지금 ${fmt(p.money)}냥 · 지금 해병대 <b>${fmt(a.marine||0)}</b>명</p>
   ${src.length?`<table class="tbl">${src.map(([k,n])=>{const m=marMax(k);return`<tr><td><b>${n}</b></td><td>${fmt(a[k])}명</td><td class="tb"><div class="tb-row">${[100,500].map(x=>`<button data-mk="${k}" data-n="${x}"${m<x?' disabled':''}>${x}명</button>`).join('')}<button data-mk="${k}" data-n="${m}"${m<1?' disabled':''}>전부 (${fmt(m)})</button></div></td></tr>`;}).join('')}</table>`:'<p>바꿀 병사가 없다. 먼저 「부대」에서 군인을 모으자.</p>'}
   <p class="note">해병대는 배에서 상륙해 싸우고 바닷가 전투에서 1.5배 강하다. 「해병대 · 맡은 지방」에서 외국 바닷가를 치거나, 우리 바다(서해·동해·남해)를 지키게 할 수 있다.</p>
   <div class="acts"><button class="act" id="mk-go"><span>해병대 · 맡은 지방 →</span></button></div>`,w=>{
   w.querySelectorAll('[data-mk]').forEach(b=>b.addEventListener('click',()=>{const n=marineMake(b.dataset.mk,+b.dataset.n);if(n){sfx&&sfx('anvil');toast(`해병대 ${fmt(n)}명을 편성했다`);}marineMakeWin();refresh();}));
   w.querySelector('#mk-go').addEventListener('click',marineWin);});}
// 우리 바다
const HOME_SEAS={west:{n:'서해',d:'평안·황해·경기·충청·전라 서쪽 바닷가',f:c=>c.lon<126.9&&c.lat>34.75},south:{n:'남해',d:'전라·경상 남쪽 바닷가와 제주',f:c=>c.lat<=35.4&&!(c.lon<126.9&&c.lat>34.75)},east:{n:'동해',d:'경상·강원·함경 동쪽 바닷가',f:c=>c.lon>=127.4&&c.lat>35.4}};
function homeSeaCities(k){const S=HOME_SEAS[k];return S?Object.values(G.cities).filter(c=>c.port&&inKorea(c)&&S.f(c)):[];}
function homeSeaOf(c){const M=G.p&&G.p.marine;if(!M||!M.home||!c||!c.port||!inKorea(c))return null;return HOME_SEAS[M.home].f(c)?M.home:null;}
function marPow(){const a=army();return (a.marine||0)*UNIT.marine.pow*1.5*(1+((a.tr&&a.tr.marine)||0)/200)*(1+(fleetN()?0.2:0));}
// 해병대 창 다시 그리기: 지방 단추는 왼쪽 정렬, 우리 바다 방어 줄 추가, 편성 단추
{const _mw=marineWin;marineWin=function(){_mw();try{const w=$('#win');if(!w)return;const p=G.p;const M=p.marine;
  w.querySelectorAll('[data-mr]').forEach(b=>{const r=b.closest('.tb-row');if(r)r.style.justifyContent='flex-start';});
  const row=w.querySelector('[data-mr]')&&w.querySelector('[data-mr]').closest('.tb-row');
  const hs=M.home?HOME_SEAS[M.home]:null;const hc=hs?homeSeaCities(M.home):[];
  const box=document.createElement('div');box.innerHTML=`<h4 style="margin-top:10px">우리 바다 지키기 (방어)</h4>
   <div class="tb-row" style="flex-wrap:wrap;gap:4px;justify-content:flex-start">${Object.entries(HOME_SEAS).map(([k,s])=>`<button class="mini-btn${M.home===k?' on':''}" data-hs="${k}">${s.n}</button>`).join('')}${M.home?'<button class="mini-btn" data-hs="">지키기 그만</button>':''}</div>
   ${hs?`<p><b>${hs.n}</b> (${hs.d}) 을 지킨다 · 바닷가 고을 ${hc.length}곳${hc.length?': '+hc.slice(0,12).map(c=>c.name).join('·')+(hc.length>12?' 외':''):''}</p>`:'<p class="note">우리 바다를 하나 골라 두면, 그 바다로 쳐들어오는 왜구·수적·외국 함대를 해병대가 바닷가에서 먼저 막고, 그곳 내 고을 수비에도 힘을 보탠다.</p>'}`;
  (w.querySelector('.win-body')||w).append(box);
  box.querySelectorAll('[data-hs]').forEach(b=>b.addEventListener('click',()=>{M.home=b.dataset.hs||null;marineWin();}));
  w.querySelectorAll('.note').forEach(n=>{if(/병사 무장」에서 무장시킨다/.test(n.textContent))n.remove();});
  const acts=document.createElement('div');acts.className='acts';acts.innerHTML=`<button class="act" id="mr-make"><span>해병대 편성</span><small>${marTech()?'따르는 군인을 해병대로 바꾼다':'「해병대 창설」 연구 필요'} · 지금 ${fmt(army().marine||0)}명</small></button>`;
  (w.querySelector('.win-body')||w).append(acts);acts.querySelector('#mr-make').addEventListener('click',marineMakeWin);}catch(e){console.error(e);}};}
// 수비: 우리 바다의 내 바닷가 고을
{const _gd2=garDefMen;garDefMen=function(c){const r=_gd2.apply(this,arguments);try{if(c&&c.owner==='player'&&homeSeaOf(c)&&(army().marine||0)>0)return r+Math.round((army().marine||0)*1.5);}catch(e){}return r;};}
// 바다로 오는 적: 해병대가 먼저 막는다
{const _th2=threatHit;threatHit=function(th){try{const T=THREATS[th.k];const c=G.cities[th.to];const a=army();
  if(T&&T.sea&&c&&homeSeaOf(c)&&(a.marine||0)>=50){const atk=th.str*(T.pow||1)*UNIT.marine.pow;const ours=marPow();const S=HOME_SEAS[G.p.marine.home];
    if(ours>=atk){const loss=Math.min(a.marine-1,Math.round(th.str*0.08));a.marine-=loss;G.p.fame+=Math.min(30,5+Math.round(th.str/30));armyStat&&armyStat();
      G.news.push(`${S.n} 해병대가 ${c.name} 바닷가에서 ${jo(T.n,'을')} 막아냈다${loss?` (해병대 ${fmt(loss)}명 잃음)`:''}`);return;}
    const cut=ours/atk;const loss=Math.min(a.marine-1,Math.round(a.marine*0.3));a.marine-=loss;armyStat&&armyStat();th.str=Math.max(1,Math.round(th.str*(1-cut*0.8)));
    G.news.push(`!${S.n} 해병대가 ${c.name} 바닷가에서 ${jo(T.n,'과')} 싸웠지만 다 막지 못했다 (해병대 ${fmt(loss)}명 잃음, 적 ${fmt(th.str)}명 상륙)`);}}catch(e){console.error(e);}
  return _th2.apply(this,arguments);};}
// 부대 › 군인 줄: 해병대 편성
{const _cw4=corpsWin;corpsWin=function(){_cw4();try{const w=$('#win');const b=w&&w.querySelector('[data-go2="st"]');if(!b||w.querySelector('[data-go2="mar"]'))return;
  b.closest('.tb-row').insertAdjacentHTML('afterend',`<div class="tb-row"><button data-go2="mar" style="background:#1d5c5a;color:#fff;white-space:nowrap">해병대 편성${army().marine?` (${fmt(army().marine)})`:''} →</button></div>`);
  w.querySelector('[data-go2="mar"]').addEventListener('click',()=>{closeWin();marineMakeWin();});}catch(e){}};}

/* ---------- 치트: 전세계 지도 모두 열기 ---------- */
function revealOn(){return !!(G&&G.settings&&G.settings.reveal);}
{const _cv=cityVisible;cityVisible=function(c){if(revealOn())return !!c;return _cv(c);};}
{const _fs=fogSig;fogSig=function(){return _fs()+'|'+(revealOn()?'R':'');};}
{const _bf=buildFog;buildFog=function(){_bf();if(revealOn()&&FOG.vis){FOG.vis.fill(1);if(FOG.cv)FOG.cv.getContext('2d').clearRect(0,0,FOG.cv.width,FOG.cv.height);}};}
{const _wv=wVisible;wVisible=function(c){return revealOn()||_wv(c);};}
{const _sw=settingsWin;settingsWin=function(){_sw();const box=document.getElementById('st-cheatbox');if(!box||box.querySelector('#st-reveal'))return;const d=document.createElement('label');d.style.cssText='display:flex;gap:6px;align-items:center;margin-top:6px';
  d.innerHTML=`<input type="checkbox" id="st-reveal"${revealOn()?' checked':''}> 전세계 지도 모두 열기 (안개를 걷고 모든 고을·나라의 수치를 본다)`;box.appendChild(d);
  d.querySelector('#st-reveal').addEventListener('change',e=>{if(!G)return;if(!G.settings)G.settings={};G.settings.reveal=e.target.checked;FOG.sig='';toast(e.target.checked?'전세계 지도를 모두 열었다':'지도 안개를 되돌렸다');refresh();});};}

/* ---------- 세계 고을 늘리기: 동남아시아 · 아프리카 ---------- */
Object.assign(WN,{
 cha:{n:()=>'참파',c:'#b8705a'},khm:{n:()=>'크메르 (캄보디아)',c:'#9a7a30'},lan:{n:()=>'란쌍',c:'#6aa070'},lna:{n:()=>'란나',c:'#7a9a50'},ach:{n:()=>'아체 술탄국',c:'#2a7060'},
 brn:{n:()=>'브루나이 술탄국',c:'#d0b030'},ter:{n:()=>'테르나테 술탄국',c:'#a05050'},gow:{n:()=>'고와 왕국 (마카사르)',c:'#5a6aa0'},
 mag:{n:y=>y<1516?'마그레브 왕국':'마그레브',c:'#b0904a'},mor:{n:()=>'모로코',c:'#a02a2a'},hau:{n:()=>'하우사 왕국',c:'#9a6a3a'},ben:{n:()=>'베냉 왕국',c:'#7a3a2a'},
 kon:{n:()=>'콩고 왕국',c:'#5a8a4a'},mut:{n:()=>'무타파 왕국',c:'#8a7a2a'},mer:{n:()=>'메리나 왕국',c:'#6a5a9a'},adl:{n:()=>'아달 술탄국',c:'#4a7a7a'}});
const WC_ADD=[
 // 동남아시아
 {id:'hoian',n:'호이안',lon:108.33,lat:15.88,pop:20,port:1,rg:'sea',o:[[0,'cha'],[1471,'dvt'],[1883,'fra']],g:['비단','설탕'],dm:['도자기','은']},
 {id:'vijaya',n:'비자야 (참파)',lon:109.1,lat:13.9,pop:40,port:1,rg:'sea',o:[[0,'cha'],[1471,'dvt'],[1883,'fra']],g:['향신료','상아'],dm:['비단','도자기']},
 {id:'saigon',n:'자딘 (사이공)',lon:106.7,lat:10.78,pop:15,port:1,rg:'sea',o:[[0,'khm'],[1698,'dvt'],[1862,'fra']],g:['쌀','설탕'],dm:['비단','철']},
 {id:'phnompenh',n:'프놈펜',lon:104.92,lat:11.56,pop:50,rg:'sea',o:[[0,'khm'],[1863,'fra']],g:['쌀','상아'],dm:['도자기','소금']},
 {id:'vientiane',n:'비엔티안',lon:102.6,lat:17.97,pop:30,rg:'sea',o:[[0,'lan'],[1779,'sia'],[1893,'fra']],g:['목재','상아'],dm:['소금','면포']},
 {id:'chiangmai',n:'치앙마이',lon:98.98,lat:18.6,pop:30,rg:'sea',o:[[0,'lna'],[1558,'bur'],[1775,'sia']],g:['목재','상아'],dm:['소금','비단']},
 {id:'ava',n:'아바 (만달레이)',lon:95.98,lat:21.9,pop:60,rg:'sea',o:[[0,'bur'],[1885,'eng']],g:['보석','목재'],dm:['면포','소금']},
 {id:'pegu',n:'페구',lon:96.48,lat:17.33,pop:50,port:1,rg:'sea',o:[[0,'bur'],[1852,'eng']],g:['보석','쌀'],dm:['도자기','면포']},
 {id:'aceh',n:'아체',lon:95.32,lat:5.55,pop:30,port:1,rg:'sea',o:[[0,'ach'],[1904,'ned']],g:['향신료','금'],dm:['면포','도자기']},
 {id:'palembang',n:'팔렘방',lon:104.76,lat:-2.99,pop:30,port:1,rg:'sea',o:[[0,'jav'],[1823,'ned']],g:['향신료','목재'],dm:['도자기','비단']},
 {id:'surabaya',n:'수라바야',lon:112.75,lat:-7.25,pop:40,port:1,rg:'sea',o:[[0,'jav'],[1743,'ned']],g:['설탕','쌀'],dm:['도자기','은']},
 {id:'brunei',n:'브루나이',lon:114.94,lat:4.94,pop:20,port:1,rg:'sea',o:[[0,'brn'],[1888,'eng']],g:['향신료','목재'],dm:['도자기','비단']},
 {id:'cebu',n:'세부',lon:123.89,lat:10.32,pop:10,port:1,rg:'sea',o:[[0,'kar'],[1565,'spa'],[1898,'usa']],g:['설탕','목재'],dm:['비단','쌀']},
 {id:'makassar',n:'마카사르',lon:119.43,lat:-5.14,pop:30,port:1,rg:'sea',o:[[0,'gow'],[1669,'ned']],g:['향신료','쌀'],dm:['도자기','면포']},
 {id:'ternate',n:'테르나테 (향료 제도)',lon:127.38,lat:0.79,pop:10,port:1,rg:'sea',o:[[0,'ter'],[1683,'ned']],g:['향신료','보석'],dm:['쌀','면포','은']},
 // 아프리카
 {id:'alexandria',n:'알렉산드리아',lon:29.92,lat:31.2,pop:60,port:1,rg:'africa',o:[[0,'mam'],[1517,'ott'],[1882,'eng']],g:['면포','설탕'],dm:['향신료','비단']},
 {id:'tripoli',n:'트리폴리',lon:13.18,lat:32.9,pop:20,port:1,rg:'africa',o:[[0,'mag'],[1551,'ott'],[1912,'pap']],g:['소금','말'],dm:['면포','향신료']},
 {id:'tunis',n:'튀니스',lon:10.18,lat:36.8,pop:60,port:1,rg:'africa',o:[[0,'mag'],[1574,'ott'],[1881,'fra']],g:['포도주','면포'],dm:['향신료','비단']},
 {id:'algiers',n:'알제',lon:3.06,lat:36.75,pop:40,port:1,rg:'africa',o:[[0,'mag'],[1516,'ott'],[1830,'fra']],g:['말','포도주'],dm:['비단','철']},
 {id:'fez',n:'페스',lon:-5.0,lat:34.03,pop:120,rg:'africa',o:[[0,'mor'],[1912,'fra']],g:['모직','보석'],dm:['비단','차','향신료']},
 {id:'dakar',n:'고레 (다카르)',lon:-17.44,lat:14.69,pop:5,port:1,rg:'africa',o:[[0,'afr'],[1677,'fra']],g:['상아','금'],dm:['면포','철','말']},
 {id:'djenne',n:'젠네',lon:-4.55,lat:13.9,pop:30,rg:'africa',o:[[0,'mal'],[1893,'fra']],g:['금','쌀'],dm:['소금','면포']},
 {id:'gao',n:'가오',lon:-0.04,lat:16.27,pop:70,rg:'africa',o:[[0,'mal'],[1900,'fra']],g:['금','소금'],dm:['말','면포']},
 {id:'kano',n:'카노',lon:8.52,lat:12.0,pop:40,rg:'africa',o:[[0,'hau'],[1903,'eng']],g:['면포','상아'],dm:['소금','말']},
 {id:'elmina',n:'엘미나 (황금 해안)',lon:-1.35,lat:5.08,pop:10,port:1,rg:'africa',o:[[0,'afr'],[1482,'por'],[1637,'ned'],[1872,'eng']],g:['금','상아'],dm:['면포','철']},
 {id:'benin',n:'베냉',lon:5.63,lat:6.34,pop:60,rg:'africa',o:[[0,'ben'],[1897,'eng']],g:['상아','향신료'],dm:['구리','면포']},
 {id:'mbanza',n:'음반자콩고',lon:14.25,lat:-6.27,pop:40,rg:'africa',o:[[0,'kon'],[1914,'por']],g:['상아','구리'],dm:['면포','소금']},
 {id:'zimbabwe',n:'무타파 (짐바브웨)',lon:31.0,lat:-17.8,pop:20,rg:'africa',o:[[0,'mut'],[1890,'eng']],g:['금','상아'],dm:['면포','도자기']},
 {id:'sofala',n:'소팔라',lon:34.86,lat:-20.15,pop:10,port:1,rg:'africa',o:[[0,'swa'],[1505,'por']],g:['금','상아'],dm:['면포','도자기']},
 {id:'mozambique',n:'모잠비크 섬',lon:40.73,lat:-15.03,pop:10,port:1,rg:'africa',o:[[0,'swa'],[1507,'por']],g:['상아','금'],dm:['면포','쌀']},
 {id:'kilwa',n:'킬와',lon:39.52,lat:-8.95,pop:15,port:1,rg:'africa',o:[[0,'swa'],[1505,'por'],[1512,'swa'],[1886,'pru']],g:['금','상아'],dm:['도자기','비단']},
 {id:'mombasa',n:'몸바사',lon:39.67,lat:-4.05,pop:20,port:1,rg:'africa',o:[[0,'swa'],[1593,'por'],[1698,'swa'],[1895,'eng']],g:['상아','향신료'],dm:['면포','도자기']},
 {id:'mogadishu',n:'모가디슈',lon:45.34,lat:2.05,pop:20,port:1,rg:'africa',o:[[0,'swa'],[1889,'pap']],g:['향신료','상아'],dm:['면포','쌀']},
 {id:'harar',n:'하라르',lon:42.12,lat:9.31,pop:20,rg:'africa',o:[[0,'adl'],[1887,'eth']],g:['커피','말'],dm:['면포','소금']},
 {id:'tana',n:'안타나나리보',lon:47.52,lat:-18.91,pop:15,rg:'africa',o:[[0,'mer'],[1896,'fra']],g:['쌀','소'],dm:['면포','철']}];
for(const c of WC_ADD){c.g=c.g.filter(g=>GOODS[g]);c.dm=c.dm.filter(g=>GOODS[g]);if(!WC[c.id]){WCITIES.push(c);WC[c.id]=c;}}

/* ---------- 땅 편입: 내 고을 가까운 주인 없는 땅을 돈을 내고 그 고을 땅으로 삼는다 ---------- */
function hexDistJ(a,b){const ac=a%HEX.cols,ar=(a/HEX.cols)|0,bc=b%HEX.cols,br=(b/HEX.cols)|0;const ax=ac-(ar-(ar&1))/2,bx=bc-(br-(br&1))/2;const dx=ax-bx,dz=ar-br,dy=-dx-dz;return Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz));}
function claims(){const p=G.p;if(!p.claims)p.claims={};return p.claims;}
const CLAIM_MAX=8;
function claimCost(d){return 200*d+60*d*d;}
function claimCity(j){let best=null,bd=99;for(const c of owned()){const[cc,cr]=cityHex(c);const i=hexIdx(cc,cr);if(i<0)continue;const d=hexDistJ(i,j);if(d<bd){bd=d;best=c;}}return best&&bd<=CLAIM_MAX?{c:best,d:bd}:null;}
{const _ho=hexOwners;hexOwners=function(force){if(!G||!G.cities||!HEX)return _ho(force);const cl=(G.p&&G.p.claims)||{};const ks=Object.keys(cl);const cs=Object.values(G.cities);
  const sig=cs.map(c=>c.owner+':'+c.size+':'+(c.terr||0)).join(',')+'|c'+ks.length;if(!force&&HEX.sig===sig&&HEX_CITIES.length===cs.length)return false;
  const r=_ho(true);if(ks.length){for(const k of ks){const j=+k;const ci=HEX_CITIES.findIndex(c=>c.id===cl[k]);if(ci<0||j<0||j>=HEX.own.length||HEX.city[j])continue;const o=HEX.own[j];if(o===ci)continue;if(o>=0&&HEX.cells&&HEX.cells[o]){const a=HEX.cells[o];const x=a.indexOf(j);if(x>=0)a.splice(x,1);}HEX.own[j]=ci;if(HEX.cells&&HEX.cells[ci])HEX.cells[ci].push(j);}}
  HEX.sig=sig;return r;};}
async function claimLand(j){const p=G.p;const m=claimCity(j);if(!m||tileCity(j))return;const cost=claimCost(m.d);if(p.money<cost)return toast(`${fmt(cost)}냥이 필요하다`);
  p.money-=cost;claims()[j]=m.c.id;hexOwners(true);HEXCACHE=null;if(typeof FOG!=='undefined')FOG.sig='';sfx&&sfx('coins');toast(`${m.c.name} 땅이 한 칸 넓어졌다 (-${fmt(cost)}냥)`);G.news.push(`${m.c.name} 영역에 땅 한 칸을 편입했다 (${fmt(cost)}냥)`);tileWin(j);refresh();}
{const _tw=tileWin;tileWin=function(j){_tw(j);try{if(!HEX.land[j]||HEX.city[j]||tileCity(j))return;const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;const m=claimCity(j);const p=G.p;
  const d=document.createElement('div');
  if(m){const cost=claimCost(m.d);d.innerHTML=`<div class="acts"><button class="act" id="ti-claim"${p.money<cost?' disabled':''}><span>${m.c.name} 땅으로 편입 · ${fmt(cost)}냥</span><small>내 고을 ${m.c.name}에서 ${m.d}칸 떨어진 주인 없는 땅이다. 편입하면 이 칸에 염전·광산 같은 시설을 지을 수 있다 (멀수록 비싸다)</small></button></div>`;}
  else d.innerHTML=`<p class="note">내 고을에서 ${CLAIM_MAX}칸 안에 있는 주인 없는 땅은 돈을 내고 그 고을 땅으로 편입할 수 있다.</p>`;
  body.appendChild(d);const b=d.querySelector('#ti-claim');b&&b.addEventListener('click',()=>claimLand(j));}catch(e){console.error(e);}};}

/* ---------- 땅에서만 움직이는 적 (몽고족·여진족·도적·호랑이…): 바다를 가로지르지 않고 육지 칸을 따라 온다 ---------- */
function landOnlyThreat(th){const T=THREATS[th.k];return T&&!T.sea&&!T.locust&&th.k!=='locust';}
function threatLandPath(th){if(!HEX)buildHex();const c=G.cities[th.to];if(!c)return 0;const[tc,tr]=cityHex(c);const t=hexIdx(tc,tr);let s=hexIdx(...hexAt(wx(th.lon0),wy(th.lat0)));if(s<0||t<0)return 0;
  const N=HEX.land.length;const prev=new Int32Array(N).fill(-2);
  if(!HEX.land[s]){const q=[s];prev[s]=-1;let found=-1;for(let h=0;h<q.length&&h<20000;h++){const i=q[h];if(HEX.land[i]){found=i;break;}for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(i%HEX.cols,(i/HEX.cols)|0,k));if(jj>=0&&prev[jj]===-2){prev[jj]=i;q.push(jj);}}}if(found<0)return 0;s=found;prev.fill(-2);}
  const q=[s];prev[s]=-1;let ok=false;for(let h=0;h<q.length;h++){const i=q[h];if(i===t){ok=true;break;}const cc=i%HEX.cols,rr=(i/HEX.cols)|0;for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(cc,rr,k));if(jj<0||prev[jj]!==-2)continue;if(!HEX.land[jj]&&jj!==t)continue;prev[jj]=i;q.push(jj);}}
  let end=t;if(!ok){let bd=99;for(const i of q){const d=hexDistJ(i,t);if(d<bd){bd=d;end=i;}}if(bd>3)return 0;}const cells=[];for(let i=end;i>=0;i=prev[i])cells.push(i);cells.reverse();
  const pts=[];for(let n=0;n<cells.length;n+=3){const[x,y]=hexXY(cells[n]);pts.push(xyToLonLat(x,y).map(v=>Math.round(v*1000)/1000));}pts.push([c.lon,c.lat]);return pts;}
{const _tp2=threatPos;threatPos=function(th){const r=_tp2(th);try{if(!landOnlyThreat(th))return r;if(th.path===undefined)th.path=threatLandPath(th);const P=th.path;if(!P||P.length<2)return r;
  if(th.hold&&G.p.days<=th.hold)return[P[0][0],P[0][1],0];const T=THREATS[th.k];let tot=0;const seg=[];for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);seg.push(d);tot+=d;}
  let go=Math.max(0,(G.p.days-th.t0)*T.speed);if(go>=tot)return[P[P.length-1][0],P[P.length-1][1],1];const f=go/tot;for(let i=0;i<seg.length;i++){if(go<=seg[i]){const k=seg[i]?go/seg[i]:0;return[P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k,f];}go-=seg[i];}
  return[P[P.length-1][0],P[P.length-1][1],1];}catch(e){return r;}};}
{const _sp=spawnThreat;spawnThreat=function(k){const L=threats();const n0=L.length;const r=_sp.apply(this,arguments);try{if(L.length>n0){const th=L[L.length-1];if(landOnlyThreat(th)){th.path=threatLandPath(th);if(!th.path)L.pop();}}}catch(e){}return r;};}

/* ================= 착호갑사: 호랑이 잡는 전문 사냥꾼 · 내 영지 부근부터 전국을 돌며 사냥 ================= */
CORPS.push({k:'hunt',n:'착호갑사',hire:600,wage:140,d:'호랑이 잡는 전문 사냥꾼. 내 영지 부근부터 시작해 전국 고을을 한 달에 한 곳씩 돌며 호랑이(굴 포함)를 잡고, 멧돼지·고라니·토끼·꿩을 사냥해 고기와 모피를 얻는다. 호랑이를 잡으면 포상금과 명성이 오른다.'},
 {k:'explore',n:'탐험부대',hire:900,wage:180,d:'세계지도의 가려진 지역(동남아시아·인도·중동·유럽·아프리카·아메리카 등)으로 파견한다. 탐험을 마치면 그 지역 지도가 열려 원양 교역·원정을 할 수 있다.'});
for(const c of CORPS)CORPS_K[c.k]=c;
function huntS(){const p=G.p;if(!p.hunt)p.hunt={mode:'tour',i:0,tour:null,log:[]};return p.hunt;}
function huntCorps(){return corpsList().filter(e=>e.k==='hunt');}
function huntTour(){const H=huntS();const all=Object.values(G.cities).filter(c=>inKorea(c)&&(c.nation==='joseon'||c.owner==='player'));const mine=owned().filter(c=>inKorea(c)||true);
  const start=(huntCorps()[0]&&G.cities[huntCorps()[0].city])||mine[0]||G.cities[G.p.city];const pool=H.mode==='mine'?mine.slice():all;if(!pool.includes(start))pool.unshift(start);
  // 내 영지 먼저, 그다음 가까운 고을부터 차례로 (가장 가까운 이웃 순서)
  const left=new Set(pool.map(c=>c.id));const out=[];let cur=start;const mineIds=new Set(mine.map(c=>c.id));
  while(left.size){left.delete(cur.id);out.push(cur.id);let best=null,bd=1e9;const preferMine=[...left].some(id=>mineIds.has(id));for(const id of left){if(preferMine&&!mineIds.has(id))continue;const c=G.cities[id];const d=Math.hypot(c.lon-cur.lon,c.lat-cur.lat);if(d<bd){bd=d;best=c;}}if(!best)break;cur=best;}
  H.tour=out;H.i=0;return out;}
function huntMonthly(){const p=G.p;const hs=huntCorps();if(!hs.length)return;const H=huntS();const men=hs.reduce((a,e)=>a+e.men,0);const u=men/CORPS_UNIT;
  if(!H.tour||!H.tour.length)huntTour();if(H.i>=H.tour.length)H.i=0;let c=G.cities[H.tour[H.i]];if(!c){huntTour();c=G.cities[H.tour[0]];}if(!c)return;
  for(const e of hs)e.city=c.id;
  // 호랑이: 그 고을 둘레 1.6도 안
  const T=threats();let tigers=0,lost=0,bounty=0;for(const th of T.slice()){if(th.k!=='tiger')continue;let pos;try{pos=threatPos(th);}catch(e){continue;}if(Math.hypot(pos[0]-c.lon,pos[1]-c.lat)>1.6)continue;
    const win=Math.random()<Math.min(0.97,0.55+u*0.12-th.str*0.03);if(win){T.splice(T.indexOf(th),1);tigers++;bounty+=300+th.str*40;if(Math.random()<0.3)lost+=R(1,3);}else lost+=R(2,6);}
  // 들짐승
  const k=0.7+Math.random()*0.6;const boar=Math.round(u*R(1,3)*k),deer=Math.round(u*R(2,5)*k),rabbit=Math.round(u*R(6,14)*k),phe=Math.round(u*R(4,10)*k);
  const meat=boar*40+deer*25+rabbit*2+phe*1,fur=tigers*3+deer+Math.round(rabbit/4)+Math.round(boar/2);
  const home=owned().slice().sort((a,b)=>Math.hypot(a.lon-c.lon,a.lat-c.lat)-Math.hypot(b.lon-c.lon,b.lat-c.lat))[0];
  if(home){const w=wareOf(home.id);w['고기']=(w['고기']||0)+meat;w['모피']=(w['모피']||0)+fur;}else{p.goods['고기']=(p.goods['고기']||0)+meat;p.goods['모피']=(p.goods['모피']||0)+fur;}
  if(lost){let L=lost;for(const e of hs){const x=Math.min(L,Math.max(0,e.men-1));e.men-=x;L-=x;}}
  p.money+=bounty;if(tigers){p.fame+=tigers*4;c.mind=clamp((c.mind||50)+tigers*3,0,100);c.safe=clamp((c.safe||50)+tigers*2,0,100);}
  const msg=`착호갑사 (${c.name} 부근): ${tigers?`호랑이 ${tigers}마리 · 포상금 ${fmt(bounty)}냥 · `:''}멧돼지 ${boar} · 고라니 ${deer} · 토끼 ${rabbit} · 꿩 ${phe} → 고기 ${fmt(meat)} · 모피 ${fmt(fur)}${home?` (${home.name} 창고)`:' (짐)'}${lost?` · 사냥꾼 ${lost}명 다침`:''}`;
  G.news.push((tigers?'!':'')+msg);H.log.unshift({y:G.y,m:G.m,c:c.name,tigers,boar,deer,rabbit,phe,meat,fur,bounty});H.log=H.log.slice(0,12);
  H.i++;if(H.i>=H.tour.length){H.i=0;if(H.mode==='tour')huntTour();}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{if(G&&G.p)huntMonthly();}catch(e){console.error(e);}};}
function huntWin(){const p=G.p;const H=huntS();const men=corpsMen('hunt');if(!H.tour)huntTour();const cur=huntCorps()[0]&&G.cities[huntCorps()[0].city];const next=H.tour.slice(H.i,H.i+6).map(id=>(G.cities[id]||{}).name).filter(Boolean);
  const tg=threats().filter(t=>t.k==='tiger'&&(()=>{try{const q=threatPos(t);return Math.hypot(q[0]-(cur?cur.lon:0),q[1]-(cur?cur.lat:0))<1.6;}catch(e){return false;}})()).length;
  openWin('착호갑사 · 사냥 순회',`<p class="sub">착호갑사 ${fmt(men)}명${cur?` · 지금 <b>${cur.name}</b> 부근 (호랑이 ${tg}마리 보임)`:''}. 한 달에 한 고을씩 돌며 사냥한다. 잡은 고기·모피는 가장 가까운 내 고을 창고에 쌓인다.</p>
   <div class="tb-row" style="justify-content:flex-start;gap:4px"><button class="mini-btn${H.mode==='tour'?' on':''}" data-hm="tour">전국 순회 (내 영지부터)</button><button class="mini-btn${H.mode==='mine'?' on':''}" data-hm="mine">내 영지만 돌기</button><button class="mini-btn" data-hm="restart">지금 고을에서 다시 시작</button></div>
   <p>다음 사냥 고을: ${next.join(' → ')||'-'}${H.tour.length>6?` … (모두 ${H.tour.length}곳)`:''}</p>
   ${H.log.length?`<h4>지난 사냥</h4><table class="tbl">${H.log.map(l=>`<tr><td>${l.y}.${l.m} ${l.c}</td><td>${l.tigers?`<b>호랑이 ${l.tigers}</b> · `:''}멧돼지 ${l.boar} · 고라니 ${l.deer} · 토끼 ${l.rabbit} · 꿩 ${l.phe}</td><td>고기 ${fmt(l.meat)} · 모피 ${fmt(l.fur)}${l.bounty?` · ${fmt(l.bounty)}냥`:''}</td></tr>`).join('')}</table>`:'<p class="note">아직 사냥 기록이 없다. 다음 달 초부터 사냥을 시작한다.</p>'}
   ${men?'':'<p class="note">「부대」에서 착호갑사를 모집하자.</p>'}`,w=>{
   w.querySelectorAll('[data-hm]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.hm;if(v==='restart'){for(const e of huntCorps())e.city=p.city;}else H.mode=v;huntTour();huntWin();}));});}
// 지도: 착호갑사 위치
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(!G||!G.p||UI.mode==='world'||UI.mode==='town'||!G.p.corps)return r;const hs=huntCorps();if(!hs.length)return r;const c=G.cities[hs[0].city];if(!c)return r;
  const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;const[x,y]=cityXY(c);const sx=W/2+(x-CAM.x)*z,sy=H/2+(y-CAM.y)*z;if(sx<-40||sy<-40||sx>W+40||sy>H+40)return r;
  g.save();g.setTransform(1,0,0,1,0,0);const s=dpr;g.fillStyle='rgba(40,26,10,.85)';g.strokeStyle='#e8a33a';g.lineWidth=1.5*s;g.beginPath();g.arc(sx-16*s,sy-16*s,9*s,0,7);g.fill();g.stroke();g.fillStyle='#ffd27a';g.font=`700 ${11*s}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('獵',sx-16*s,sy-15.5*s);g.restore();}catch(e){}return r;};}

/* ================= 탐험부대: 세계지도의 가려진 지역을 연다 ================= */
const WX_RG=['sea','india','central','mideast','russia','europe','africa','america'];
function wexp(){if(!G.wexp)G.wexp={};return G.wexp;}
function rgExplored(rg){if(revealOn())return true;const E=wexp();if(E[rg])return true;return WCITIES.some(c=>c.rg===rg&&(wOwner(c)==='player'||wcState(c.id).trips||wcState(c.id).vis));}
function rgCenter(rg){const L=WCITIES.filter(c=>c.rg===rg&&c.id!=='sydney'&&c.id!=='honolulu');const k=L.length||1;return[L.reduce((a,c)=>a+c.lon,0)/k,L.reduce((a,c)=>a+c.lat,0)/k];}
function rgSea(rg){return rg==='america';}
function expDays(rg){const h=G.cities[G.p.city];const[lon,lat]=rgCenter(rg);const d=wDist(h,{lon,lat});return Math.round((15+d*0.6)*(shipLevel()===2?0.6:1));}
function expCorps(){return corpsList().filter(e=>e.k==='explore');}
function expWin(){const p=G.p;const E=wexp();const men=corpsMen('explore');const busy=expCorps().find(e=>e.away);const idle=expCorps().filter(e=>!e.away).reduce((a,e)=>a+e.men,0);
  const row=rg=>{const done=rgExplored(rg);const going=expCorps().find(e=>e.away&&e.away.rg===rg);const days=expDays(rg);const cost=1500+Math.round(days*20);const need=rgSea(rg)&&shipLevel()===0;
    const chance=Math.round(Math.min(0.95,0.5+idle/CORPS_UNIT*0.1)*100);
    return`<tr><td><b>${WRG[rg]}</b><small>${WCITIES.filter(c=>c.rg===rg).length}개 고을${rgSea(rg)?' · 바다 건너':''}</small></td><td>${done?'<span class="tag lo">탐험 완료</span>':going?`파견 중 · 약 ${Math.max(0,going.away.until-p.days)}일 남음`:'가려져 있음'}</td>
     <td>${done||going?'':`<small>편도 약 ${days}일 · 준비 ${fmt(cost)}냥 · 성공 ${chance}%</small>`}</td><td class="tb">${done||going?'':`<button data-ex="${rg}"${idle<100||p.money<cost||need?' disabled':''}>${need?'원양 범선 필요':'파견'}</button>`}</td></tr>`;};
  openWin('탐험부대 · 파견',`<p class="sub">탐험부대 ${fmt(men)}명 (대기 ${fmt(idle)}명${busy?' · 파견 중 있음':''}). 가려진 지역으로 보내면 길을 열고 돌아온다. 탐험을 마친 지역은 세계지도에 드러나고, 그곳 고을과 원양 교역·원정을 할 수 있다. 동아시아는 처음부터 열려 있다.</p>
   <table class="tbl">${WX_RG.map(row).join('')}</table>
   <p class="note">대기 중인 탐험부대 전원이 함께 떠난다. 100명이 많을수록 성공률이 오른다 (100명 60% → 500명 95%). 실패하면 일부를 잃고 돌아오며, 다시 보낼 수 있다. 아메리카는 바다를 건너야 해서 「카락」 등 원양 범선이나 증기선이 필요하다.</p>`,w=>{
   w.querySelectorAll('[data-ex]').forEach(b=>b.addEventListener('click',()=>{const rg=b.dataset.ex;const days=expDays(rg);const cost=1500+Math.round(days*20);if(p.money<cost)return;const L=expCorps().filter(e=>!e.away);if(!L.length)return;
     p.money-=cost;const men2=L.reduce((a,e)=>a+e.men,0);p.corps=corpsList().filter(e=>!(e.k==='explore'&&!e.away));p.corps.push({k:'explore',men:men2,city:p.city,away:{rg,until:p.days+days*2,start:p.days,home:p.city}});
     sfx&&sfx('march');toast(`탐험부대 ${fmt(men2)}명이 ${WRG[rg]}로 떠났다 (왕복 약 ${days*2}일)`);G.news.push(`탐험부대 ${fmt(men2)}명이 ${WRG[rg]} 탐험을 떠났다`);expWin();refresh();}));});}
{const _dt=dailyTick;dailyTick=function(){_dt();try{if(!G||!G.p||!G.p.corps)return;for(const e of expCorps()){if(!e.away||G.p.days<e.away.until)continue;const rg=e.away.rg;const u=e.men/CORPS_UNIT;const ok=Math.random()<Math.min(0.95,0.5+u*0.1);
    if(ok){wexp()[rg]=true;const lost=Math.round(e.men*R(2,8)/100);e.men-=lost;G.p.fame+=40;G.news.push(`!탐험부대가 ${WRG[rg]} 탐험을 마치고 돌아왔다! 세계지도에 ${WRG[rg]}가 열렸다${lost?` (대원 ${lost}명 잃음)`:''}`);toast(`🧭 ${WRG[rg]} 지도가 열렸다!`,6000);}
    else{const lost=Math.round(e.men*R(20,40)/100);e.men-=lost;G.news.push(`!탐험부대가 ${WRG[rg]}에서 길을 잃고 되돌아왔다 (대원 ${lost}명 잃음). 다시 보낼 수 있다`);}
    e.city=e.away.home||G.p.city;delete e.away;if(e.men<=0)G.p.corps.splice(G.p.corps.indexOf(e),1);}}catch(err){console.error(err);}};}
// 부대 창: 착호갑사·탐험부대 줄에 단추
{const _cw5=corpsWin;corpsWin=function(){_cw5();try{const w=$('#win');if(!w)return;for(const[k,lab,fn]of[['hunt','사냥 순회 →',huntWin],['explore','파견 →',expWin]]){const b=w.querySelector(`[data-h="${k}"]`);const tr=b&&b.closest('tr');if(!tr||tr.querySelector(`[data-go3="${k}"]`))continue;
  tr.children[3].insertAdjacentHTML('beforeend',`<div class="tb-row"><button data-go3="${k}" style="background:${k==='hunt'?'#7a4a14':'#2d5a3a'};color:#fff;white-space:nowrap">${lab}</button></div>`);tr.querySelector(`[data-go3="${k}"]`).addEventListener('click',()=>{closeWin();fn();});}}catch(e){console.error(e);}};}
// 탐험부대가 떠나 있는 동안은 「여기로」·해산 단추를 잠근다
{const _cw6=corpsWin;corpsWin=function(){_cw6();try{if(!corpsList().some(e=>e.away))return;const w=$('#win');w&&w.querySelectorAll('[data-m="explore"],[data-x="explore"]').forEach(b=>{b.disabled=true;b.title='탐험부대가 파견 중이다';});}catch(e){}};}
// 세계지도: 탐험하지 않은 지역은 안개로 가리고 고을을 숨긴다
let WFOG=null;
function wfRegionGrid(){if(WFOG&&WFOG.rg)return WFOG.rg;const cols=360,rows=160;const rg=new Int8Array(cols*rows).fill(-1);const L=WCITIES.map(c=>[c.lon,c.lat,WX_RG.indexOf(c.rg)]);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const lon=-180+c+0.5,lat=80-r*(WM.V/WM.PP)-0.5;if(lon>=EA.lon0&&lon<=EA.lon1&&lat>=EA.lat0&&lat<=EA.lat1)continue;let best=-1,bd=1e9;const k=Math.cos(lat*Math.PI/180);
    for(const[a,b,i]of L){let dl=Math.abs(lon-a);if(dl>180)dl=360-dl;const d=(dl*k)**2+(lat-b)**2;if(d<bd){bd=d;best=i;}}rg[r*cols+c]=best;}
  WFOG={rg,sig:'',cv:null};return rg;}
function wfFogCanvas(){const rg=wfRegionGrid();const sig=WX_RG.map(r=>rgExplored(r)?1:0).join('');if(WFOG.cv&&WFOG.sig===sig)return WFOG.cv;const cols=360,rows=160;const cv=document.createElement('canvas');cv.width=cols;cv.height=rows;const g=cv.getContext('2d');const im=g.createImageData(cols,rows);
  for(let i=0;i<cols*rows;i++){const x=rg[i];const hide=x>=0&&!rgExplored(WX_RG[x]);im.data[i*4]=18;im.data[i*4+1]=20;im.data[i*4+2]=28;im.data[i*4+3]=hide?225:0;}g.putImageData(im,0,0);WFOG.cv=cv;WFOG.sig=sig;return cv;}
{const _we=wExists;wExists=function(c){if(UI._wfDraw&&!rgExplored(c.rg))return false;return _we(c);};}
{const _wdo=drawWorldOver;drawWorldOver=function(g,k){try{const cv=wfFogCanvas();g.save();g.imageSmoothingEnabled=true;g.drawImage(cv,0,0,360,160,0,0,360*WM.PP,160*WM.V);g.restore();
    for(const rg of WX_RG){if(rgExplored(rg))continue;const[lon,lat]=rgCenter(rg);const x=wx2(lon),y=wy2(lat);const going=expCorps().find(e=>e.away&&e.away.rg===rg);const t=going?`${WRG[rg]} (탐험대 가는 중, ${Math.max(0,going.away.until-G.p.days)}일 남음)`:`${WRG[rg]} (미탐험)`;
      g.font=`700 ${13*k}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='middle';const tw=g.measureText(t).width;g.fillStyle='rgba(20,12,6,.8)';g.fillRect(x-tw/2-6*k,y-10*k,tw+12*k,20*k);g.fillStyle=going?'#ffe7a8':'#c8c0b0';g.fillText(t,x,y);}}catch(e){console.error(e);}
  UI._wfDraw=true;try{return _wdo(g,k);}finally{UI._wfDraw=false;}};}

// 부대 창 안에서 모집·해산 등으로 다시 그려져도 주둔·해병대·착호갑사·탐험 단추가 사라지지 않게 한다
{const _cw7=corpsWin;corpsWin=function(){UI._inCW=(UI._inCW||0)+1;try{return _cw7.apply(this,arguments);}finally{UI._inCW--;}};}
{const _ow=openWin;openWin=function(t){const r=_ow.apply(this,arguments);if(t==='부대'&&!UI._inCW&&!UI._cwRe){UI._cwRe=1;Promise.resolve().then(()=>{UI._cwRe=0;const w=$('#win');const tt=w&&w.querySelector('.win-title');if(tt&&/^부대/.test(tt.textContent)){const sc=w.querySelector('.win-body');const y=sc?sc.scrollTop:0;corpsWin();const sc2=$('#win .win-body');if(sc2)sc2.scrollTop=y;}});}return r;};}

/* ---------- 테크트리: 기술을 마우스로 누를 때만 그 기술 소개 영상 (내 컴퓨터 실행판의 video/tech/<id>.mp4 가 있을 때) ---------- */
// 기술 영상을 보는 동안 배경음악을 1%로 줄인다
let TV_DUCK=null;
function tvDuckOn(){try{if(TV_DUCK)return;TV_DUCK=0.01;AUD.duckList.push(TV_DUCK);if(AUD.cur)AUD.fade(AUD.cur,AUD.level(),300);}catch(e){}}
function tvDuckOff(){try{if(!TV_DUCK)return;const i=AUD.duckList.indexOf(TV_DUCK);if(i>=0)AUD.duckList.splice(i,1);TV_DUCK=null;if(AUD.cur)AUD.fade(AUD.cur,AUD.level(),900);}catch(e){}}
function techVidClose(){tvDuckOff();const o=document.getElementById('techvid');if(o){const v=o.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load();}o.remove();}}
// 인터넷 게임 페이지용: 기술 영상을 페이지 자산에 올려 둔 주소 (내 컴퓨터 실행판은 video/tech/<id>.mp4 를 쓴다)
const TECHVID_URL={adm_1_0:'/_blob/5eb925d243df34726515dc0047f56800',adm_2_0:'/_blob/64c51f195b4db14d305784b35050793f',agri_1_2:'/_blob/ca24c0ad7a6fccaf66cc9733ab0e752d',animal_1_2:'/_blob/e50c010364d70c4507665a29b4015d30',animal_3_0:'/_blob/bd705613469a06b49ec3e5d54237a4ea',bio_1_1:'/_blob/ac62d4d96c92d84d3b2e4c597dd0820c',bio_2_0:'/_blob/f33369392f1e4749aa7c147f04eb62e9',biz_1_1:'/_blob/2e7fb18ce3c7fdf918be1e1296251701',biz_2_1:'/_blob/9be72fd815bead9a3f2c2e76581f58ad',chem_1_1:'/_blob/535d3d94db4d1b30959eac4550b98cd1',chem_1_2:'/_blob/cdb5bb6d43de760cd517aa18e94746b9',craft_2_2:'/_blob/bc030edad866e381e2493784331a8900',craft_3_2:'/_blob/9bd15385876071a179f1809e546fe6ab',cul_1_0:'/_blob/18cfcf13338c5e5f772bfddbd235759d',cul_1_1:'/_blob/244eefd9b379c31b7176579095f3817e',edu_1_0:'/_blob/2752615792ff3009d67d1060b9d30f5a',edu_2_0:'/_blob/98ee0db721700ad00afdd3e008c70121',eng_1_2:'/_blob/3ca924e2a46dcbf659d5374b35f7ddcb',eng_2_2:'/_blob/8849c9f264057f8bebb3e166c340f652',food_1_2:'/_blob/b17d2e41c840595e720c2202167d2493',food_2_0:'/_blob/4890b0b5afd699edbd44c98b28776d38',med_1_0:'/_blob/2104b93f85ffd68c726af130cc985132',mil_2_1:'/_blob/732b2f9f09663d74788256152007f860',mil_4_1:'/_blob/c1f985f942299460f6e754dc64da8169',phys_1_0:'/_blob/66bb1e17317be2d07310309cd4333112',phys_1_2:'/_blob/fe64a830dc7a2ead4f2e33b23e29b6ac',phys_2_0:'/_blob/34378997380c27906a6bffa7b49e79e8',sea_1_0:'/_blob/ed6233fd997549b89c02d9855bfdf97f',sea_2_0:'/_blob/b3d076fd3b999abc27db5e6d92116c96',smallpox:'/_blob/fcf7e4e88088151f2b07f73d7d6b9e3e',waterwheel:'/_blob/963827f1d4e2ce7a73a83054b1119b3e'};
/*tvhttp1127*/const TV_HAVE_V=new Set(["adm_1_0","adm_2_0","agri_1_2","animal_1_2","animal_3_0","bio_1_1","bio_2_0","biz_1_1","biz_2_1","chem_1_1","chem_1_2","craft_2_2","craft_3_2","cul_1_0","cul_1_1","do_ch_charm","do_ch_yeoui","do_cs_blizzard","do_cs_bolt","do_cs_nova","do_cs_orb","do_cu_weaken","do_fs_ball","do_fs_bolt","do_fs_meteor","do_fs_wall","do_ls_chain","do_ls_charged","do_ls_storm","do_ls_tele","do_su_golem","do_su_raven","do_su_wolf","do_ws_quake","do_ws_rain","do_ws_tornado","do_ws_wind","edu_1_0","edu_2_0","eng_1_2","eng_2_2","food_1_2","food_2_0","heli","med_1_0","mil_2_1","mil_4_1","n_4ins","n_anticorr","n_banmin","n_bioborg","n_borgarmy","n_caste","n_cctv","n_cctvall","n_crimenet","n_cult","n_econ","n_equal","n_fire","n_foodmass","n_forensic","n_fraud","n_grid","n_guardian","n_hammurabi","n_income","n_ingred","n_island","n_job_guard","n_lie","n_lunch","n_medins","n_micro","n_mind_guard","n_multi","n_philking","n_price","n_quake","n_rehab","n_sat","n_sch_guard","n_scope","n_stock","n_tcard","n_transit","n_weather","netgun","phys_1_0","phys_1_2","phys_2_0","sea_1_0","sea_2_0","smallengine","smallpox","waterwheel","zoo"]),TV_HAVE_C=new Set(["abacus","adm_1_0","adm_1_1","adm_1_2","adm_2_0","adm_2_1","adm_2_2","adm_3_0","adm_3_1","adm_3_2","adm_4_0","adm_4_1","adm_4_2","adm_5_0","adm_5_1","adm_5_2","adm_6_0","adm_6_1","adm_6_2","adm_7_0","adm_7_1","adm_7_2","adm_7_3","adm_8_0","adm_8_1","adm_8_2","adm_8_3","agri_1_0","agri_1_1","agri_1_2","agri_2_0","agri_2_1","agri_2_2","agri_3_0","agri_3_1","agri_3_2","agri_4_0","agri_4_1","agri_4_2","agri_5_0","agri_5_1","agri_5_2","agri_6_0","agri_6_1","agri_6_2","agri_7_0","agri_7_1","agri_7_2","agri_8_0","agri_8_1","agri_8_2","agri_ice","agri_steam","airforce","animal_1_0","animal_1_1","animal_1_2","animal_1_3","animal_2_0","animal_2_1","animal_2_2","animal_3_0","animal_3_1","animal_3_2","animal_4_0","animal_4_1","animal_4_2","animal_5_0","animal_5_1","animal_5_2","animal_6_0","animal_6_1","animal_6_2","animal_7_0","animal_7_1","animal_7_2","animal_8_0","animal_8_1","animal_8_2","arch_1_0","arch_1_1","arch_1_2","arch_2_0","arch_2_1","arch_2_2","arch_3_0","arch_3_1","arch_3_2","arch_4_0","arch_4_1","arch_4_2","arch_5_0","arch_5_1","arch_5_2","arch_6_0","arch_6_1","arch_6_2","arch_6_3","arch_7_0","arch_7_1","arch_7_2","arch_7_3","arch_8_0","arch_8_1","arch_8_2","ballis1","ballis2","ballis3","ballis4","ballis5","bicycle","bio_1_0","bio_1_1","bio_1_2","bio_2_0","bio_2_1","bio_2_2","bio_3_0","bio_3_1","bio_3_2","bio_4_0","bio_4_1","bio_4_2","bio_5_0","bio_5_1","bio_5_2","bio_6_0","bio_6_1","bio_6_2","bio_7_0","bio_7_1","bio_7_2","bio_8_0","bio_8_1","bio_8_2","biz_1_0","biz_1_1","biz_1_2","biz_2_0","biz_2_1","biz_2_2","biz_3_0","biz_3_1","biz_3_2","biz_4_0","biz_4_1","biz_4_2","biz_5_0","biz_5_1","biz_5_2","biz_6_0","biz_6_1","biz_6_2","biz_7_0","biz_7_1","biz_7_2","biz_7_3","biz_8_0","biz_8_1","biz_8_2","biz_8_3","breed","breed_bee","breed_hen","breed_horse","breed_pig","breed_silk","car","cart","chem_1_0","chem_1_1","chem_1_2","chem_2_0","chem_2_1","chem_2_2","chem_3_0","chem_3_1","chem_3_2","chem_4_0","chem_4_1","chem_4_2","chem_5_0","chem_5_1","chem_5_2","chem_6_0","chem_6_1","chem_6_2","chem_7_0","chem_7_1","chem_7_2","chem_8_0","chem_8_1","chem_8_2","clock","cm_radio","cm_wire","colorwear","compost","conv","cotton","craft_1_0","craft_1_1","craft_1_2","craft_2_0","craft_2_1","craft_2_2","craft_3_0","craft_3_1","craft_3_2","craft_4_0","craft_4_1","craft_4_2","craft_5_0","craft_5_1","craft_5_2","craft_6_0","craft_6_1","craft_6_2","craft_7_0","craft_7_1","craft_7_2","craft_8_0","craft_8_1","craft_8_2","crossbow","cul_1_0","cul_1_1","cul_1_2","cul_2_0","cul_2_1","cul_2_2","cul_3_0","cul_3_1","cul_3_2","cul_4_0","cul_4_1","cul_4_2","cul_5_0","cul_5_1","cul_5_2","cul_6_0","cul_6_1","cul_6_2","cul_6_3","cul_7_0","cul_7_1","cul_7_2","cul_7_3","cul_8_0","cul_8_1","cul_8_2","cul_8_3","cul_imp","cul_inf","cul_kpr","cul_nores","distill","drone","ebike","ecar","edu_1_0","edu_1_1","edu_1_2","edu_2_0","edu_2_1","edu_2_2","edu_3_0","edu_3_1","edu_3_2","edu_4_0","edu_4_1","edu_4_2","edu_5_0","edu_5_1","edu_5_2","edu_6_0","edu_6_1","edu_6_2","edu_7_0","edu_7_1","edu_7_2","edu_8_0","edu_8_1","edu_8_2","edu_8_3","electric","eng_1_0","eng_1_1","eng_1_2","eng_2_0","eng_2_1","eng_2_2","eng_3_0","eng_3_1","eng_3_2","eng_4_0","eng_4_1","eng_4_2","eng_5_0","eng_5_1","eng_5_2","eng_6_0","eng_6_1","eng_6_2","eng_7_0","eng_7_1","eng_7_2","eng_7_3","eng_8_0","eng_8_1","eng_8_2","eng_aitr","etruck","fertilizer","firstaid","food_1_0","food_1_1","food_1_2","food_2_0","food_2_1","food_2_2","food_3_0","food_3_1","food_3_2","food_4_0","food_4_1","food_4_2","food_5_0","food_5_1","food_5_2","food_6_0","food_6_1","food_6_2","food_7_0","food_7_1","food_7_2","food_8_0","food_8_1","food_8_2","furnace","ginsengfarm","glass","greenhouse","gunpowder","herbfarm","industry","ironclad","jewel","marines","match","med_1_0","med_1_1","med_1_2","med_2_0","med_2_1","med_2_2","med_3_0","med_3_1","med_3_2","med_4_0","med_4_1","med_4_2","med_5_0","med_5_1","med_5_2","med_6_0","med_6_1","med_6_2","med_7_0","med_7_1","med_7_2","med_8_0","med_8_1","med_8_2","mg","mil_1_0","mil_1_1","mil_1_2","mil_2_0","mil_2_1","mil_2_2","mil_3_0","mil_3_1","mil_3_2","mil_4_0","mil_4_1","mil_4_2","mil_5_0","mil_5_1","mil_5_2","mil_6_0","mil_6_1","mil_6_2","mil_7_0","mil_7_1","mil_7_2","mil_8_0","mil_8_1","mil_8_2","mil_bike","mil_car","mil_future","mil_gunfu","mil_hbow","mil_horse","mil_javelin","mil_modern","mil_moto","mil_mounted","mil_paper","mil_ram","mil_robot","mil_rubber","mil_shield","mil_ski","mil_sling","mil_tankart","mil_tower","mil_trench","mil_warcry","mil_xfire","motorbike","nv_convoy","nv_cruiser","nv_destroyer","nv_escort","nv_patrol","nylon","orchard","penicillin","phys_1_0","phys_1_1","phys_1_2","phys_2_0","phys_2_1","phys_2_2","phys_3_0","phys_3_1","phys_3_2","phys_4_0","phys_4_1","phys_4_2","phys_5_0","phys_5_1","phys_5_2","phys_6_0","phys_6_1","phys_6_2","phys_7_0","phys_7_1","phys_7_2","phys_8_0","phys_8_1","phys_8_2","potato","printing","railroad","rd_asphalt","rd_dirt","rd_gravel","rd_signal","rifle","rl_elec","road","salt","saltmake","sea_1_0","sea_1_1","sea_1_2","sea_2_0","sea_2_1","sea_2_2","sea_3_0","sea_3_1","sea_3_2","sea_4_0","sea_4_1","sea_4_2","sea_5_0","sea_5_1","sea_5_2","sea_6_0","sea_6_1","sea_6_2","sea_7_0","sea_7_1","sea_7_2","sea_8_0","sea_8_1","sea_8_2","seasoning","septic","ski","smallpox","snack","soap","soc_multi","soc_nation","spg","steam","steamcart","steamship","sugar","teafarm","telegraph","tobacco","truck","vaccine","waterwheel","well"]);function tvSrcs(id){const a=[],f=location.protocol==='file:';if(TV_HAVE_V.has(id))a.push(`video/tech/${id}.mp4`);if(TV_HAVE_C.has(id))a.push(`기술영상/codex_jobs/tech/${id}.mp4`);const b=typeof TECHVID_URL!=='undefined'&&TECHVID_URL[id];if(b&&!f){if(/claude|anthropic/i.test(location.hostname))a.unshift(b);else a.push(b);}if(!a.length&&f)a.push(`video/tech/${id}.mp4`,`기술영상/codex_jobs/tech/${id}.mp4`);return a;}
function techVidShow(id){const t=TECH[id];if(!t)return;techVidClose();const local=location.protocol==='file:';const srcs=tvSrcs(id);if(!srcs.length)return;
  const o=document.createElement('div');o.id='techvid';
  o.style.cssText='position:fixed;right:24px;bottom:24px;width:min(560px,46vw);z-index:9000;background:#1d140c;border:2px solid #b0773a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden;visibility:hidden';
  o.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-family:'Gowun Batang',serif;font-size:15px"><b>${t.n}</b><button id="techvid-x" style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div><video style="display:block;width:100%;background:#000" playsinline controls></video>`;
  document.body.appendChild(o);const v=o.querySelector('video');
  o.querySelector('#techvid-x').addEventListener('click',e=>{e.stopPropagation();techVidClose();});
  v.addEventListener('loadeddata',()=>{o.style.visibility='visible';v.play().catch(()=>{});},{once:true});
  /*vo10*/try{v.volume=SND.vol.vo;}catch(e){}v.addEventListener('play',tvDuckOn);v.addEventListener('ended',tvDuckOff);
  let tried=0;v.addEventListener('error',()=>{if(++tried<srcs.length){v.src=srcs[tried];return;}if(document.getElementById('techvid')===o)o.remove();});
  v.src=srcs[0];}
document.addEventListener('click',e=>{const n=e.target.closest&&e.target.closest('.tt-node');if(!n||!n.dataset.t)return;const id=n.dataset.t;setTimeout(()=>techVidShow(id),0);},true);
{const _cl=closeWin;closeWin=function(){techVidClose();return _cl.apply(this,arguments);};}

/* ================= 도술: 평소에는 익힐 수 없다 · 명산에 올라 선인(仙人)을 만나야(0.3%) 배운다 · 한 기술 석 달 ================= */
const SG_MTS=[
 {id:'baekdu',n:'백두산',lon:128.08,lat:41.99,cat:'ice',sg:'백두산 설선(雪仙)',d:'눈 덮인 천지(天池)의 영봉. 얼음과 눈의 술법을 아는 선인이 산다는 말이 있다.'},
 {id:'taebaek',n:'태백산',lon:128.92,lat:37.10,cat:'thunder',sg:'태백산 뇌선(雷仙)',d:'하늘에 제사 지내던 천제단의 산. 벼락을 부리는 선인이 산다고 한다.'},
 {id:'gyeryong',n:'계룡산',lon:127.21,lat:36.34,cat:'summon',sg:'계룡산 도사',d:'예로부터 도사와 술사가 모여든 신령한 산. 짐승을 부르고 부적을 쓰는 술법이 전한다.'},
 {id:'halla',n:'한라산',lon:126.53,lat:33.36,cat:'fire',sg:'한라산 화선(火仙)',d:'불을 뿜던 백록담의 산. 불의 술법을 아는 선인이 산다고 한다.'},
 {id:'munmu',n:'문무대왕릉',lon:129.49,lat:35.74,cat:'weather',sg:'동해 용왕의 사자',d:'바다에 잠든 문무대왕의 바위섬(대왕암). 바람과 비, 땅을 다스리는 술법이 전한다.'}];
const SG_CHANCE=0.003,SG_DAYS=7,SG_STA=25,SG_LEARN=90;
function sgCheat(){return !!(G&&G.settings&&G.settings.dosul100);}
function sgBase(m){let b=null,bd=1e9;for(const c of Object.values(G.cities)){if(!inKorea(c))continue;const d=Math.hypot(c.lon-m.lon,(c.lat-m.lat)*1.2);if(d<bd){bd=d;b=c;}}return b;}
function sgXY(m){if(!HEX)return[wx(m.lon),wy(m.lat)];return hexCenter(...hexAt(wx(m.lon),wy(m.lat)));}
function sgNext(cat){const S=skills();return SKILLS.filter(s=>s.cat===cat).sort((a,b)=>a.tier-b.tier).find(s=>!S[s.id]);}
function sgLog(){const p=G.p;if(!p.sg)p.sg={tries:0,met:0};return p.sg;}
async function sgLearn(s,teacher){const p=G.p;const S=skills();const cheat=sgCheat();
  await say(`${teacher}의 곁에 머물며 석 달 동안 「${s.n}」${jo(s.n,'을').slice(s.n.length)} 익힌다…`,{n:teacher});await spend(cheat?1:SG_LEARN,30);
  const m=cheat?100:skGain(s);S[s.id]={m,lv:1,y:G.y,mo:G.m};grow('int',1);grow('str',0.5);p.fame+=10;
  await say(`도술 「${s.n}」${jo(s.n,'을').slice(s.n.length)} 깨우쳤다! 성취도 ${m}%. ${s.d}`);G.news.push(`!${teacher}에게서 도술 「${s.n}」${jo(s.n,'을').slice(s.n.length)} 배웠다 (성취도 ${m}%)`);}
async function sgSeek(m){const p=G.p;if(UI.busy)return;const base=sgBase(m);if(base&&p.city!==base.id){toast(m.lake?`먼저 ${base.name}에 가야 ${m.n} 호숫가로 떠날 수 있다`:`먼저 ${base.name}에 가야 ${m.n}에 오를 수 있다`);return;}
  if(p.sta<SG_STA){toast(`기력이 모자란다 (${SG_STA} 필요)`);return;}
  UI.busy=true;closeWin();try{const L=sgLog();L.tries++;sfx&&sfx('steps');await spend(SG_DAYS,SG_STA);
    const hit=sgCheat()||(p.sgHint&&!(p.sgHint=0))||Math.random()<SG_CHANCE*(typeof sgMul==='function'?sgMul():1);
    if(!hit){const lines=m.lake?[`이레 동안 ${m.n} 호숫가를 걸었지만 발자국은 물가에서 끊겼다.`,`갈대 사이로 피리 소리가 들렸다. 배를 대고 기다렸지만 환인은 모습을 보이지 않았다.`]:[`${m.n} 깊은 골짜기를 이레 동안 헤맸지만 사람 그림자 하나 보지 못했다.`,`${m.n} 봉우리에 올라 구름 속을 살폈으나, 바람 소리뿐이었다.`,`바위틈 암자에서 하룻밤을 묵었지만 선인은 나타나지 않았다. 늙은 나무꾼이 "백 번 오르면 한 번 볼까 말까지요" 하고 웃는다.`,`안개 속에서 누군가 피리를 부는 듯했지만, 쫓아가 보니 아무도 없었다.`];
      await say(pick(lines)+` (선인 찾기 ${L.tries}번째)`);return;}
    L.met++;const s=sgNext(m.cat);const cn=SK_CATS.find(c=>c.id===m.cat).n;
    if(!s){const S=skills();const own=SKILLS.filter(x=>x.cat===m.cat&&S[x.id]);const t=own.sort((a,b)=>S[a.id].m-S[b.id].m)[0];await say(`"${cn}은 이미 다 알고 있구나. 조금 더 다듬어 주마." ${m.sg}이 웃으며 손을 얹는다.`,{n:m.sg});if(t){const o=S[t.id];o.m=Math.min(100,o.m+20);o.lv=(o.lv||1)+1;await say(`「${t.n}」 성취도가 ${o.m}%가 되었다.`);}return;}
    await say(m.lake?`물안개가 걷히자 호숫가에 ${m.sg}이 서 있다. “이곳까지 나를 찾아온 정성을 보았다. ${cn}의 한 가지를 가르쳐 주마.”`:`구름이 갈라지며 백발의 노인이 바위 위에 앉아 있다. "산을 ${L.tries}번이나 오른 정성을 보았다. ${cn}의 한 가지를 가르쳐 주마." — ${m.sg}`,{n:m.sg});
    await sgLearn(s,m.sg);}finally{UI.busy=false;refresh();}}
function sgWin(m){const p=G.p;const base=sgBase(m);const here=base&&p.city===base.id;const s=sgNext(m.cat);const cn=SK_CATS.find(c=>c.id===m.cat).n;const L=sgLog();
  openWin(`${m.n} · 선인 찾기`,`<p class="sub">${m.d}</p>
   <p>${m.lake?'이 호숫가의 선인은':'이 산의 선인은'} <b>${cn}</b>을 가르친다. ${s?`다음에 배울 수 있는 도술: <b>${s.n}</b> — ${s.d}`:'이 갈래 도술은 모두 익혔다 (만나면 성취도를 올려 준다).'}</p>
   <p class="note">${m.lake?'호숫가를 한 번 살피는 데':'한 번 오를 때'} ${SG_DAYS}일 · 기력 ${SG_STA}. 선인을 만날 확률은 ${sgCheat()?'<b>100% (치트)</b>':G.p.sgHint?'<b>반드시 만난다 (점괘)</b>':G.p.prof==='taoist'?'<b>낮다</b> (도사라서 남보다 훨씬 잘 만난다)':'<b>매우 낮다</b>'} — 백 번을 ${m.lake?'찾아도':'올라도'} 못 만날 수 있다. 만나면 석 달 동안 곁에서 배운다. 지금까지 ${L.tries}번 ${m.lake?'찾아가':'올라'} ${L.met}번 만났다.</p>
   <div class="acts">${here?`<button class="act" id="sg-go"${p.sta<SG_STA?' disabled':''}><span>${m.lake?'호숫가를 거닐며 환인을 찾는다':'산에 올라 선인을 찾는다'}</span><small>${SG_DAYS}일 · 기력 ${SG_STA} (지금 ${Math.round(p.sta)})</small></button>`:`<button class="act" id="sg-travel"><span>${base?base.name:'가까운 고을'}로 간다</span><small>${jo(String(m.n==null?'':m.n),'은')} ${base?base.name:''}에서 ${m.lake?'찾아간다':'오른다'}</small></button>`}</div>`,w=>{
   const g=w.querySelector('#sg-go');g&&g.addEventListener('click',()=>sgSeek(m));
   const t=w.querySelector('#sg-travel');t&&t.addEventListener('click',async()=>{if(!base)return;await travel(base.id);if(G.p.city===base.id)sgWin(m);});});}
// 지도: 명산 표시 · 누르면 선인 찾기
{const _ta=threatAt;threatAt=function(x,y){const th=_ta(x,y);if(th)return th;try{if(UI.mode==='map'&&HEX)for(const m of SG_MTS){const[mx,my]=sgXY(m);if(Math.hypot(mx-x,my-y-8/CAM.z)<26/CAM.z)return{sgMt:m.id};}}catch(e){}return null;};}
{const _tw2=threatWin;threatWin=function(th){if(th&&th.sgMt){sfx&&sfx('click');return sgWin(SG_MTS.find(m=>m.id===th.sgMt));}return _tw2.apply(this,arguments);};}
// 1127: named mountain markers only; terrain, coordinates, hits and fog stay upstream.
function sgDrawMountainMark(g,sx,sy,s,m){
  g.save();g.translate(sx,sy);g.scale(s,s);
  g.lineJoin='round';g.lineCap='round';
  // A small ink-edged, three-peak emblem reads separately from the painted terrain.
  g.fillStyle='rgba(35,37,28,.22)';g.beginPath();g.ellipse(0,3,14,3,0,0,Math.PI*2);g.fill();
  g.beginPath();g.moveTo(-13,2);g.lineTo(-8,-9);g.lineTo(-4,-5);g.lineTo(1,-18);g.lineTo(6,-8);g.lineTo(9,-11);g.lineTo(14,2);g.quadraticCurveTo(1,6,-13,2);g.closePath();
  g.fillStyle='#7c8767';g.strokeStyle='#f0e1b7';g.lineWidth=3;g.stroke();g.fill();g.strokeStyle='#3f4938';g.lineWidth=1.1;g.stroke();
  g.fillStyle='#aeb48b';g.beginPath();g.moveTo(-11,1);g.lineTo(-8,-9);g.lineTo(-6,-3);g.lineTo(-3,2);g.closePath();g.fill();
  g.fillStyle='#c4c5a0';g.beginPath();g.moveTo(-4,0);g.lineTo(1,-18);g.lineTo(2,-10);g.lineTo(0,-6);g.lineTo(3,1);g.closePath();g.fill();
  g.fillStyle='#53604a';g.beginPath();g.moveTo(1,-17);g.lineTo(6,-8);g.lineTo(9,-11);g.lineTo(7,-2);g.lineTo(12,2);g.lineTo(3,2);g.lineTo(0,-6);g.lineTo(2,-10);g.closePath();g.fill();
  g.strokeStyle='#414b38';g.lineWidth=.8;g.beginPath();g.moveTo(-8,-8);g.lineTo(-7,-2);g.moveTo(9,-10);g.lineTo(10,-3);g.stroke();
  g.strokeStyle='#d1ba85';g.lineWidth=1;g.beginPath();g.moveTo(-10,3);g.quadraticCurveTo(0,5,11,3);g.stroke();
  sgDrawPlaceLabel(g,m);g.restore();
}
function sgDrawPlaceLabel(g,m){
  g.font='700 12px "Gowun Batang",serif';g.textAlign='center';g.textBaseline='top';
  const t=m.n+' · 仙',tw=g.measureText(t).width;
  g.fillStyle='rgba(38,40,29,.92)';g.fillRect(-tw/2-5,7,tw+10,17);
  g.strokeStyle='rgba(210,188,135,.75)';g.lineWidth=.65;g.strokeRect(-tw/2-5,7,tw+10,17);
  g.fillStyle='#f7edce';g.fillText(t,0,9);
}
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(!G||!G.p||UI.mode!=='map'||!HEX)return r;const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;
  g.save();g.setTransform(1,0,0,1,0,0);for(const m of SG_MTS){const[x,y]=sgXY(m);const sx=W/2+(x-CAM.x)*z,sy=H/2+(y-CAM.y)*z;if(sx<-60||sy<-60||sx>W+60||sy>H+60)continue;const s=dpr*Math.max(0.8,Math.min(1.4,CAM.z/2));
    if(m.id!=='munmu'&&!m.lake){sgDrawMountainMark(g,sx,sy,s,m);continue;}
    drawMapWater(g,sx,sy,s,m);
    g.save();g.translate(sx,sy);g.scale(s,s);sgDrawPlaceLabel(g,m);g.restore();}
  g.restore();}catch(e){}return r;};}
// 도술 수련 창: 흐리게 · 배우기 단추 대신 안내 (익힌 도술만 석 달 수련으로 성취도를 올린다)
{const _sw2=skillWin;skillWin=function(kind){_sw2(kind);try{if(kind!=='do')return;const w=$('#win');if(!w)return;const S=skills();
  w.querySelectorAll('.sk-card').forEach(card=>{const b=card.querySelector('[data-tr]');const id=b&&b.dataset.tr;const known=id?!!S[id]:card.classList.contains('done');if(!known){card.style.opacity='.42';card.style.filter='grayscale(.7)';if(b)b.remove();
    const mt=(()=>{const nm=card.querySelector('b')&&card.querySelector('b').textContent.replace(/^\d+\.\s*/,'');const s=SKILLS.find(x=>x.n===nm);return s?SG_MTS.find(m=>m.cat===s.cat):null;})();if(mt&&!card.querySelector('.sg-note'))card.querySelector('div').insertAdjacentHTML('beforeend',`<small class="sg-note" style="color:#6a3a8a">${mt.n} ${(typeof sgTeacher==='function'&&sgTeacher(SKILLS.find(x=>x.n===(card.querySelector('b')||{}).textContent.replace(/^\d+\.\s*/,''))))||'선인'}에게서만 배울 수 있다</small>`);}
    else if(b){b.textContent=b.textContent.replace(/한 달|30일/g,'석 달');}});
  const sub=w.querySelector('.tt-top .sub');if(sub)sub.textContent='도술은 평소에 익힐 수 없다 — 지역지도의 명산(백두산 불리자도·태백산 토루·계룡산 도사·한라산 소서루·문무대왕릉 풍백·우사·운사)과 바이칼호(환인)에서 스승을 만나야(확률 매우 낮음) 배운다 · 한 기술 석 달 · 익힌 도술은 석 달 수련으로 성취도를 올린다';}catch(e){console.error(e);}};}
{const _skt=skTrain;skTrain=async function(id){const s=SK[id];if(!s||s.kind!=='do')return _skt.apply(this,arguments);const p=G.p;const S=skills();
  if(!S[id]){toast('도술은 명산의 선인에게서만 배울 수 있다');return;}if(UI.busy)return;if(p.sta<30&&!cheatOn()){toast('기력이 모자란다 (30 필요)');return;}
  UI.busy=true;closeWin();try{await spend(cheatOn()?1:SG_LEARN,30);const old=S[id].m;const add=Math.max(3,Math.round((100-old)*0.32*(0.55+eff('str')/110)));S[id].m=Math.min(100,old+add);S[id].lv=(S[id].lv||1)+1;await say(`석 달 동안 「${s.n}」 수련을 거듭했다. 성취도 ${old}% → ${S[id].m}%`);p.fame+=1;}finally{UI.busy=false;refresh();skillWin('do');}};}
// 기술 트리의 도술 탭은 흐리게
{const _rw3=researchWin;researchWin=function(){_rw3();try{const top=document.querySelector('#win .tt-top');if(!top)return;const b=[...top.querySelectorAll('.tt-cat')].find(x=>/^도술/.test(x.textContent.trim()));if(b){b.style.opacity='.5';b.title='도술은 명산에 올라 선인을 만나야 배울 수 있다';}}catch(e){}};}
// 동학 지도자(접주 이상)가 되면 도술의 첫 기술(화염탄)을 익힌 채로
function dhDosul(){try{if(!G||!G.p||!G.p.dh||dh().r<2)return;const S=skills();const s=SKILLS.find(x=>x.kind==='do'&&x.tier===1);if(!s||S[s.id])return;S[s.id]={m:skGain(s),lv:1,y:G.y,mo:G.m};G.news.push(`!동학 ${DH_RANKS[dh().r]}로서 주문 수련 끝에 도술 「${s.n}」${jo(s.n,'을').slice(s.n.length)} 익혔다`);}catch(e){}}
{const _du=dhUp;dhUp=function(){const r=_du.apply(this,arguments);dhDosul();return r;};}
{const _ms=monthlyStock;monthlyStock=function(){_ms();dhDosul();};}
// 치트: 선인 100% · 도술 모두 익히기
{const _sw=settingsWin;settingsWin=function(){_sw();const box=document.getElementById('st-cheatbox');if(!box||box.querySelector('#st-dosul'))return;const d=document.createElement('div');d.style.marginTop='6px';
  d.innerHTML=`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="st-dosul"${sgCheat()?' checked':''}> 도술: 명산 선인을 100% 만나고, 배우면 성취도 100%·하루 만에</label><div class="acts" style="margin-top:4px"><button class="act" id="st-dosul-all"><span>도술 모두 익히기</span><small>성취도 100%</small></button></div>`;box.appendChild(d);
  d.querySelector('#st-dosul').addEventListener('change',e=>{if(!G)return;if(!G.settings)G.settings={};G.settings.dosul100=e.target.checked;toast(e.target.checked?'도술 치트 켬':'도술 치트 끔');});
  d.querySelector('#st-dosul-all').addEventListener('click',()=>{if(!G||!G.p)return;const S=skills();for(const s of SKILLS)if(s.kind==='do')S[s.id]={m:100,lv:Math.max(5,(S[s.id]||{}).lv||1),y:G.y,mo:G.m};toast(`도술 ${SKILLS.filter(s=>s.kind==='do').length}개를 모두 익혔다 (성취도 100%)`);refresh();});};}

/* ===== 전투음악 3곡 무작위 (bgm_battle3 = Joseon Battle) ===== */
const BATTLE_BGMS=['snd/bgm_battle.mp3','snd/bgm_battle2.mp3',!/claude|anthropic/i.test(location.hostname)?'snd/bgm_battle3.mp3':'/_blob/8e94d4554358d6ecf05326ed7cb5b3b2'];
{const _b=AUD.bgm;AUD.bgm=function(key,force){if(key==='battle'&&!(this.group==='battle'&&this.cur&&!this.cur.paused)){SND.bgm.battle=BATTLE_BGMS[Math.floor(Math.random()*BATTLE_BGMS.length)];}return _b.apply(this,arguments);};}

/* ===== 게임 음성 (타입캐스트) — 건물 인사 · 인물 목소리 · 산신령 · 빈민가 ===== */
const VOX_ASSET='/_blob/ca4b2dae7da6ede336653fb426464e44';
const VOX={data:null,loading:null,el:null};
const VOX_POOL=['jongdae','dohyun','daejin','jinwoo','younggil'];
const VOX_PERS=['jongdae','dohyun','daejin','jinwoo','younggil','piljae','hakcheol'];
const VOX_FEM=['suni','jeongsuk','mijin'];
const VOX_BLD=['gwana','market','smith','cloth','pharmacy','dojo','academy','gamble','workshop','port','hunt','mansion','hospital','school','factory','station','myshop','snack','conv','theater','intel','police','clean','store','camp','shipyard','myfarm','ranch','bakery','cafe','greenhouse','prison','airfield','missile'];
function voxLoad(){if(VOX.data)return Promise.resolve(VOX.data);if(VOX.loading)return VOX.loading;
  VOX.loading=new Promise(res=>{try{const s=document.createElement('script');s.src=!/claude|anthropic/i.test(location.hostname)?'snd/vox.js':VOX_ASSET;s.onload=()=>{VOX.data=window.VOX_DATA||{};res(VOX.data);};s.onerror=()=>{VOX.data={};res(VOX.data);};document.head.appendChild(s);}catch(e){VOX.data={};res(VOX.data);}});return VOX.loading;}
function voxPlay(key,delay){if(!key||!AUD.on||!AUD.unlocked)return;voxLoad().then(d=>{const src=d[key];if(!src)return;setTimeout(()=>{try{if(VOX.el&&!VOX.el.paused)VOX.el.pause();const a=AUD.play(src,SND.vol.vo);if(!a)return;VOX.el=a;AUD.duck(a,200,SND.duckVo);}catch(e){}},delay||0);});}
function voxLang(c){const n=c&&(c.nation||'joseon');if(n==='japan'||n==='ryukyu')return'ja';if(n==='china'||n==='jurchen')return'zh';return'ko';}
function voxSh(s){return typeof shash==='function'?shash(String(s)):String(s).split('').reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7);}
// 건물에 들어갈 때 인사: 주막은 여성, 다른 건물은 도시·건물마다 다른 남성, 일본·중국 고을은 그 나라 말
function greetKey(id,c){if(!c||id==='home')return null;const lang=voxLang(c);
  if(lang!=='ko'){if(id==='tavern')return lang==='ja'?'ja_ft1_ja_yui':'zh_ft1_zh_meiling';const vs=lang==='ja'?['ja_kenta','ja_ryota']:['zh_junhao','zh_weiguo'];return`${lang}_fg${1+voxSh(id+c.id+'g')%2}_${vs[voxSh(c.id+':'+id)%2]}`;}
  if(id==='tavern')return`g_tavern${R(0,2)}_${VOX_FEM[voxSh(c.id+':tavern')%3]}`;
  if(id==='slum')return`slum_${pick(['younggil','mijin','junwoo'])}`;
  let b=id;if(/^myshop/.test(b))b='myshop';else if(/works$/.test(b)||b==='arsenal')b='factory';
  if(!VOX_BLD.includes(b))return null;return`g_${b}_${VOX_POOL[voxSh(c.id+':'+b)%VOX_POOL.length]}`;}
// 인물 목소리: 역사 인물은 고정 목소리+고유 대사, 자주 보는 사람(가신·인연·3번 이상)은 고정, 나머지는 만날 때마다 무작위
const VOX_HIST=['장영실','정인지','신숙주','박팽년','김종서','허준','이순신','류성룡','권율','김시민','허균','정약용','박제가','박지원','김홍도','채제공','전봉준','김개남','손화중','최시형','김홍집','이완용'];
function personKey(r,c){if(!r)return null;c=c||G.cities[r.city]||G.cities[G.p.city];if(r.hist&&VOX_HIST.includes(r.n))return'h_'+r.n;
  const lang=voxLang(c);const met=typeof pmet==='function'?pmet()[r.id]:null;
  const fixed=r.hist||(G.ret||[]).some(x=>x.id===r.id)||(G.met||[]).some(x=>x.id===r.id)||(met&&met.times>=3);
  const h=fixed?voxSh(String(r.seed||r.id||r.n)):R(0,99999);
  if(lang==='ja')return r.sex==='f'?'ja_fp2_ja_yui':`ja_fp1_${['ja_kenta','ja_ryota'][h%2]}`;
  if(lang==='zh')return r.sex==='f'?'zh_fp2_zh_meiling':`zh_fp1_${['zh_junhao','zh_weiguo'][h%2]}`;
  if(r.sex==='f')return`pf${1+(h>>3)%2}_${VOX_FEM[h%3]}`;
  const yb=r.gov||/양반|대감|훈장|유생|의원|이방|형방|객주|도령|수령|목사|부사|현감|군수|관찰사|판관|학사|대신|선비|문신/.test(r.job||'');
  return`${yb?'py':'pm'}${1+(h>>4)%2}_${VOX_PERS[h%VOX_PERS.length]}`;}
{const _vo=voice;voice=function(k){if(k==='jumo'&&Date.now()<(VOX.skipJumo||0))return;return _vo.apply(this,arguments);};}
{const _ob=openBuilding;openBuilding=function(id,quiet){const busy=UI.busy;if(!quiet&&!busy){const c=G.cities[G.p.city];const k=greetKey(id,c);if(k){VOX.skipJumo=Date.now()+3000;voxPlay(k,1000);}}return _ob.apply(this,arguments);};}
Object.assign(BLD_AMB,{slum:'sigh',prison:'door',airfield:'amb_station',missile:'amb_factory'});
{const _mr=meetResident;meetResident=function(r){if(!UI.busy&&G.p.sta>=0)voxPlay(personKey(r),350);return _mr.apply(this,arguments);};}
{const _tk=talk;talk=function(c){if(!UI.busy){const sex=Math.random()<0.6?'m':'f';voxPlay(personKey({id:'street'+R(1,1e9),sex,job:'',seed:R(1,1e9)},c),450);}return _tk.apply(this,arguments);};}
// 시작할 때 미리 불러 둔다 (첫 인사가 늦지 않게)
setTimeout(()=>{try{voxLoad();}catch(e){}},4000);

/* ----- 산신령: 한 고을 사냥터에서 한 달(30일)에 여섯 번 넘게 사냥하면 나타나 꾸짖고 이레 동안 기절시킨다 ----- */
const SANSIN_MAX=6;
async function sansin(c){const who={n:`${c.name} 산신령`,seed:7770+voxSh(c.id)%100,sex:'m',age:92};
  sfx('gong');voxPlay('sin_1',300);await say(`산이 우르르 울리더니 안개 속에서 흰 수염을 늘어뜨린 노인이 나타났다. "네 이놈! 이 산의 짐승들을 씨를 말리려 드느냐!"`,who);
  voxPlay('sin_2',150);await say('"욕심이 끝이 없구나. 산이 울고 있다!"',who);
  voxPlay('sin_3',150);await say('"산의 노여움을 받아라!" 산신령이 지팡이를 내리치자 눈앞이 캄캄해졌다…',who);
  sfx('hurt');G.p.sta=0;await passDays(7);G.p.sta=Math.max(G.p.sta,Math.round((G.p.st.hp||60)*0.3));
  await say(`정신을 차려 보니 이레가 지나 있었다. 산 아래 마을 사람들이 나를 보살펴 주었다고 한다. (7일 기절 · ${c.name} 사냥터에서는 한동안 사냥을 줄이자)`);}
{const _h=hunt;hunt=async function(){const c=G.cities[G.p.city];const d0=G.p.days;const r=await _h.apply(this,arguments);
  try{if(c&&G.p.days!==d0){const L=G.huntLog||(G.huntLog={});const a=(L[c.id]=(L[c.id]||[]).filter(d=>G.p.days-d<30));a.push(G.p.days);
    if(a.length>SANSIN_MAX-1){L[c.id]=[];await sansin(c);}else if(a.length===SANSIN_MAX-1)G.news.push(`${c.name} 뒷산이 웅웅 운다. 사냥을 너무 많이 한 것 같다…`);}}catch(e){}return r;};}

/* ----- 빈민가: 구호 · 인재 발견 · 빈민 아이 양육 · 집 지어 주기 (민심 크게 ↑ · 양반 호감 ↓) ----- */
function ybDislike(c,n){try{for(const y of ybOf(c))y.favor=Math.max(0,y.favor-n);if(G.favor)for(const f of Object.keys(G.favor))G.favor[f]=Math.max(0,G.favor[f]-Math.ceil(n/3));}catch(e){}}
function slumCheer(){voxPlay('cheer_crowd',200);}
function slumOrphans(){if(!G.orphans)G.orphans=[];return G.orphans;}
async function slumRelief(c,k){const p=G.p;
  if(k==='relief'){const cost=300*Math.max(1,c.size);if(p.money<cost)return say(`죽을 쑤어 나눠 줄 돈이 모자란다. (${fmt(cost)}냥 필요)`);if(!(await useDay(5)))return;p.money-=cost;c.mind=clamp(c.mind+8,0,100);p.fame+=3;ybDislike(c,4);slumCheer();
    await say(`빈민가에 가마솥을 걸고 죽을 쑤어 나눠 주었다. 굶주린 사람들이 몰려와 머리를 조아린다. "감사합니다, 나리!" (${fmt(cost)}냥 · 민심 +8 · 명성 +3 · 양반 호감 -4)`);await spend(1,5);}
  else if(k==='find'){if(!(await useDay(8)))return;const ch=0.3+eff('cha')/250+(c.mind||50)/500;if(Math.random()<ch){const n=makeNpc(c);const ks=['str','cra','spe','biz','int','tac'];const a=pick(ks);let b=pick(ks);if(b===a)b=pick(ks);n.st[a]=R(70,95);n.st[b]=Math.max(n.st[b]||0,R(55,85));n.pride=R(0,20);n.job='빈민가 출신';G.met.push(n);c.mind=clamp(c.mind+1,0,100);voxPlay(personKey(n,c),300);
      await say(`허름한 초가에서 남다른 눈빛의 ${jo(n.n,'을')} 찾아냈다. "저 같은 놈도 쓸모가 있겠습니까?" (${SN[a]} ${n.st[a]} · ${SN[b]} ${n.st[b]} · 인재 등용에서 만날 수 있다)`,{n:n.n,seed:n.seed,sex:n.sex,age:n.age});}
    else await say('하루 종일 골목을 돌았지만 눈에 띄는 사람은 없었다.');await spend(1,8);}
  else if(k==='raise'){const cost=1000;if(p.money<cost)return say('아이들을 거둘 돈이 모자란다. (1,000냥 필요)');p.money-=cost;const n=makeNpc(c);n.age=R(8,12);n.job='거둔 아이';slumOrphans().push({n:n.n,sex:n.sex,seed:n.seed,city:c.id,due:G.p.days+720});c.mind=clamp(c.mind+6,0,100);p.fame+=2;ybDislike(c,3);slumCheer();
    await say(`부모 잃은 아이 ${jo(n.n,'을')} 거두어 먹이고 글을 가르치기로 했다. 두 해가 지나면 내 사람이 되어 곁을 지킬 것이다. (1,000냥 · 민심 +6 · 양반 호감 -3)`);}
  else if(k==='house'){const cost=2000;const wood=typeof stockTake==='function'?stockTake(c.id,'목재',50):0;const need=cost+(50-wood)*20;if(p.money<need){return say(`집을 지을 돈이 모자란다. (${fmt(need)}냥 필요 · 목재가 있으면 덜 든다)`);}
    if(!(await useDay(10)))return;p.money-=need;c.mind=clamp(c.mind+12,0,100);c.pop=Math.round(c.pop*1.02);p.fame+=5;c.slumHouses=(c.slumHouses||0)+1;ybDislike(c,6);slumCheer();
    await say(`빈민가에 번듯한 초가 열 채를 지어 주었다. 지붕 아래 모인 사람들이 눈물을 흘리며 외친다. "나리, 이 은혜 잊지 않겠습니다!" (${fmt(need)}냥${wood?` · 목재 ${wood}`:''} · 민심 +12 · 인구 +2% · 양반 호감 -6)`);await spend(3,10);}
}
{const _ba=bActions;bActions=function(id,c){let A=_ba(id,c);if(id==='slum'){A=A.filter(a=>!/^인재 천거/.test(String(a.l)));const cost=300*Math.max(1,c.size);
  A.unshift({l:`구호 — 죽 쑤어 나눠 주기`,note:`${fmt(cost)}냥 · 민심 +8`,fn:()=>slumRelief(c,'relief'),day:1,note:'양반들이 못마땅해한다 (호감 -4)'},
    {l:'인재 발견 — 골목을 돌며 숨은 인재 찾기',fn:()=>slumRelief(c,'find'),day:1},
    {l:'빈민 아이 양육 (1,000냥 · 2년 뒤 가신)',fn:()=>slumRelief(c,'raise'),note:'민심 +6 · 양반 호감 -3'},
    {l:`집 지어 주기 (2,000냥 + 목재 50 · 민심 +12)`,fn:()=>slumRelief(c,'house'),day:1,note:'양반들이 크게 못마땅해한다 (호감 -6)'});}return A;};}
// 거둔 아이가 자라면 충성스러운 가신이 된다
{const _ms=monthlyStock;monthlyStock=function(){_ms.apply(this,arguments);try{const L=slumOrphans();for(let i=L.length-1;i>=0;i--){const o=L[i];if(G.p.days<o.due)continue;L.splice(i,1);
  const ks=['str','int','tac','cha','biz','cra','spe'];const st={};for(const k of ks)st[k]=R(35,60);st[pick(ks)]=R(70,92);st.hp=R(55,85);
  G.ret.push({id:'O'+o.seed,n:o.n,job:'거둔 아이 (가신)',st,loy:R(92,100),sal:20,seed:o.seed,sex:o.sex,age:R(16,20)});G.news.push(`!${G.cities[o.city]?G.cities[o.city].name:''} 빈민가에서 거둔 ${jo(o.n,'이')} 장성해 가신이 되었다 (충성 높음)`);}}catch(e){}};}


/* ===== 마을 행인: 비 오면 지우산 · 밤이면 집으로 · 눌러서 말 걸기(10분) ===== */
function townRainy(){try{return/rain|storm|jang|typhoon/.test(wxNow().k);}catch(e){return false;}}
function tHour(){try{return typeof nowHour==='function'?nowHour():gH();}catch(e){return 12;}}
// 행인마다 귀가·외출 시각이 다르다: 저녁 7~10시에 하나둘 집에 들고, 새벽 5시~아침 7시 반에 나온다. 큰비·태풍·폭설엔 절반은 집에 있다
function walkerAlpha(w){if(w.c==null)w.c=Math.random();const c=w.c,h=tHour();const home=19+c*3,out=5+((c*7.31)%1)*2.5;let a=1;
  if(h>=home||h<out-0.34)a=0;else if(h>=home-0.34)a=(home-h)/0.34;else if(h<out)a=1-(out-h)/0.34;
  if(((c*29.3)%1)<0.22)a=1; // 밤에도 돌아다니는 사람 (밤길 행인)
  try{if(/storm|typhoon|blizzard/.test(wxNow().k)&&((c*13.7)%1)<0.5)a=0;}catch(e){}return Math.max(0,Math.min(1,a));}
function drawUmbrella(g,x,top,R,c){const cols=['#b8433a','#c99a4c','#3d5f86','#7a4a8a','#c96f3a','#4f7a52'];g.fillStyle=cols[Math.floor(((c*17.3)%1)*cols.length)];
  g.strokeStyle='#4a2e1a';g.lineWidth=Math.max(1,R*0.08);g.beginPath();g.moveTo(x,top);g.lineTo(x,top+R*1.5);g.stroke();
  g.beginPath();g.moveTo(x-R,top+R*0.32);g.quadraticCurveTo(x,top-R*0.62,x+R,top+R*0.32);g.closePath();g.fill();
  g.strokeStyle='rgba(255,240,210,.5)';g.lineWidth=Math.max(0.6,R*0.04);for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(x,top-R*0.14);g.lineTo(x+i*R/2.2,top+R*0.3);g.stroke();}}
{const _sp=sprPerson;sprPerson=function(g,w,x,y,hh,t,still){const a=walkerAlpha(w);if(a<=0.01)return;const im=IMG[w.k];if(!ok(w.k))return;
  const pa=g.globalAlpha;if(a<1)g.globalAlpha=pa*a;try{_sp.apply(this,arguments);const ph=hh*2.5,pw=ph*im.naturalWidth/im.naturalHeight;const bob=still?0:Math.abs(Math.sin(t/170+w.ph))*hh*0.12;
    if(townRainy())drawUmbrella(g,x,y-ph*1.04-bob,pw*0.78,w.c);
    if(UI.phits&&a>0.5)UI.phits.push({w,x0:x-pw*0.5,x1:x+pw*0.5,y0:y-ph*1.05,y1:y+hh*0.2});
    if(UI.pHover===w||w.talk){const fs=Math.max(12,Math.min(16,hh*0.7));g.font=`700 ${fs}px "Gowun Batang",serif`;const lab=w.talk?'…':'말 걸기';const tw=g.measureText(lab).width;const ly=y-ph*1.12-(townRainy()?pw*0.5:0);
      g.fillStyle='rgba(36,22,15,.86)';g.strokeStyle='#c9a24a';g.lineWidth=1;g.beginPath();g.rect(x-tw/2-6,ly-fs-4,tw+12,fs+7);g.fill();g.stroke();g.fillStyle='#f3e7c9';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(lab,x,ly-2);}}
  finally{g.globalAlpha=pa;}};}
{const _dt=drawTown;drawTown=function(cv,G,UIST,t){UI.phits=[];return _dt.apply(this,arguments);};}
function phitAt(cv,e){if(UI.mode!=='town'||!UI.phits||!UI.phits.length)return null;const r=cv.getBoundingClientRect();const d=cv._dpr||1;const x=(e.clientX-r.left)*d,y=(e.clientY-r.top)*d;
  let best=null;for(const h of UI.phits)if(x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1){if(!best||h.y1>best.y1)best=h;}return best;}
window.addEventListener('pointermove',e=>{const cv=document.getElementById('view');if(!cv||e.target!==cv)return;const h=phitAt(cv,e);UI.pHover=h?h.w:null;if(h){cv.style.cursor='pointer';e.stopPropagation();}},true);
window.addEventListener('pointerup',e=>{const cv=document.getElementById('view');if(!cv||e.target!==cv||UI.busy||!$('#msg').hidden)return;const h=phitAt(cv,e);if(!h)return;e.stopPropagation();talkWalker(h.w);},true);
const WK_JOB={p_yangban:['양반','m'],p_porter:['짐꾼','m'],p_woman:['아낙','f'],p_police:['포졸','m'],p_merchant:['장꾼','m'],p_monk:['스님','m'],p_gisaeng:['기생','f'],p_child:['아이','m']};
function walkerPerson(w,c){if(w.pp&&w.pp.city===c.id)return w.pp;const[job,sex0]=WK_JOB[w.k]||['행인','m'];const seed=R(1,1e9);const rnd=srng(seed);
  const sex=job==='아이'?(rnd()<0.5?'m':'f'):sex0;const age=job==='아이'?R(7,12):job==='스님'?R(30,70):R(18,68);
  let n;try{n=job==='스님'?pick(['혜','법','도','원','무'])+pick(['명','공','진','각','암'])+' 스님':sname(rnd,c,job==='양반'?'yb':'low');}catch(e){n='행인';}
  w.pp={n,job,sex,age,seed,city:c.id};return w.pp;}
const WK_WHY={
 양반:['서원에 가서 글 읽는 벗들을 만나려 하오.','관아에 볼일이 있어 가는 길이오.','바람이나 쐬러 나왔소. 요즘 세상이 어수선하구려.','혼사 자리를 알아보러 가는 길이오. 허허.'],
 짐꾼:['장에 짐 부리러 가는 길이우. 무거워 죽겠소.','주인 나리 심부름 가는 중이오.','나루에 짐 받으러 가오. 품삯이나 넉넉히 주면 좋으련만.'],
 아낙:['장에 콩나물 사러 가요.','냇가에 빨래하러 가는 길이에요.','약방에 아이 약 지으러 가요. 밤새 열이 펄펄 끓어서…','이웃집 잔치에 일 거들러 가요.'],
 포졸:['순찰 도는 중이오. 수상한 자는 못 보았소?','관아 심부름이오. 바쁘니 길 비키시오.','도둑이 들었다는 집에 가 보는 길이오.'],
 장꾼:['장날이라 물건 떼러 가오.','옆 고을에 소금 팔러 가는 길이오.','객주에 외상값 받으러 가오. 이번엔 꼭 받아야지.'],
 스님:['탁발 나왔소. 나무아미타불.','절에 시주할 분을 찾고 있소.','저잣거리 사람들 마음 공부를 하러 내려왔소.'],
 기생:['놀이마당에 손님 맞으러 가요.','비단 구경하러 포목점에 가는 길이에요.','어느 대감댁 잔치에 불려 가요.'],
 아이:['엄마 심부름이에요!','엿장수 따라가요! 아저씨도 갈래요?','서당 땡땡이쳤어요… 쉿!']};
const WK_BRUSH=['"뉘시유?"','"저리 가시오. 바쁘오."','(빤히 쳐다보더니 아무 말 없이 지나간다)','(못 들은 척 고개를 돌린다)','"에구머니, 놀라라! 무슨 일이오?" (그러고는 총총 가 버린다)','"낯선 사람하고는 말 섞지 말랬소."','(위아래로 훑어보더니 혀를 끌끌 찬다)','(말없이 고개만 꾸벅하고 간다)','"내 코가 석 자요. 남 사정 들어줄 틈이 없소."','(귀찮다는 듯 손을 휘휘 젓는다)'];
const WK_SPEC={포졸:['"잠깐, 호패 좀 봅시다." (호패를 보여 주자 고개를 끄덕이고 간다)'],스님:['"나무아미타불… 시주 좀 하시겠소?" (합장하고 지나간다)'],아이:['"아저씨 엿 사 줘요!" (졸졸 따라오다 사라진다)'],기생:['(부채로 입을 가리고 살짝 웃더니 지나간다)'],양반:['"어흠! 어디 감히 길을 막는가." (헛기침을 하며 지나간다)']};
function addMinutes(m){UI.hMin=(UI.hMin||0)+m/60;while(UI.hMin>=1){UI.hMin-=1;if(gH()<23)G.h=gH()+1;else{UI.hMin=0.99;break;}}}
async function talkWalker(w){const c=G.cities[G.p.city];if(!c||UI.busy)return;UI.busy=true;const sp0=w.sp;w.sp=(sp0>0?1:-1)*1e-6;w.talk=true;
  try{const pp=walkerPerson(w,c);const who={n:`${pp.n} (${pp.job})`,seed:pp.seed,sex:pp.sex,age:pp.age};addMinutes(10);sfx('click');
    const fame=G.p.fame||0;let r=Math.random();const brushP=fame>=300?0.18:fame>=100?0.26:0.34;let text;
    if(r<brushP)text=pick(WK_BRUSH);
    else if(r<brushP+0.08&&WK_SPEC[pp.job])text=pick(WK_SPEC[pp.job]);
    else if(r<brushP+0.45){const L=(WK_WHY[pp.job]||WK_WHY.장꾼).slice();if(townRainy())L.push('비가 와서 얼른 집에 가는 길이오.','장마에 지붕이 새서 기와장이를 찾으러 가오.');text=`"${pick(L)}"`;}
    else{let t2='';try{t2=rumor(c,{n:pp.n,job:pp.job})[0];}catch(e){t2='요즘 별일 없소.';}text=t2;}
    if(fame>=300&&!/^\(/.test(text)&&Math.random()<0.4)text=`"아이고, 소문 자자한 ${G.p.name} 나리 아니시오!" ${text}`;
    const nh=tHour();const mm=Math.round((nh%1)*60);await say(`${text} (10분이 지났다 · 지금 ${clockStr(Math.floor(nh))}${mm?` ${mm}분`:''})`,who);
    try{grow('cha',0.05);}catch(e){}}
  finally{w.sp=sp0;w.talk=false;UI.busy=false;refresh();}}

/* ----- 빈민가가 마을 그림에 보이게 (예전 마을 배치 순서에 빠져 있었다) · 이어 하던 저장에도 빈민가를 세운다 ----- */
{const _tl=townLayout;townLayout=function(city){const L=_tl.apply(this,arguments);try{const N=TOWN.N;const want=['slum','prison'].filter(b=>city.bld.includes(b)&&!L.objs.some(o=>o.type==='b'&&o.id===b));
  for(const b of want){const B=L.objs.filter(o=>o.type==='b');const cc=L.mid+0.5;const cand=[];for(let x=1.6;x<=N-1.6;x+=0.5)for(let y=1.6;y<=N-1.6;y+=0.5){if(x<3.4&&y<3.4)continue;if(city.port&&x>N-3)continue;
      if(L.road&&(L.road.has(Math.floor(x)+','+Math.floor(y))))continue;if(B.every(o=>Math.hypot(o.gx-x,o.gy-y)>=2.8))cand.push([x,y]);}
    if(!cand.length)continue;cand.sort((a,b2)=>Math.hypot(b2[0]-cc,b2[1]-cc)-Math.hypot(a[0]-cc,a[1]-cc));const[sx,sy]=b==='slum'?cand[0]:cand[Math.floor(cand.length/2)];
    L.objs=L.objs.filter(o=>!((o.type==='h'||o.type==='t')&&Math.hypot(o.gx-sx,o.gy-sy)<1.7));L.objs.push({type:'b',id:b,gx:sx,gy:sy});}}catch(e){}return L;};}
{let _done=null;const _rf=refresh;refresh=function(){_rf.apply(this,arguments);try{if(G&&G.cities&&_done!==G){_done=G;const n0=Object.values(G.cities).filter(c=>c.bld&&c.bld.includes('slum')).length;ensureSlums();const n1=Object.values(G.cities).filter(c=>c.bld&&c.bld.includes('slum')).length;if(n1!==n0){UI.layout=null;}}}catch(e){}};}
{const _rf2=refresh;refresh=function(){_rf2.apply(this,arguments);try{if(UI.mode==='town'){const v=$('#viewlabel');if(v&&/건물을 눌러 들어가세요/.test(v.textContent))v.textContent=v.textContent.replace('건물을 눌러 들어가세요','건물을 눌러 들어가거나, 지나가는 사람을 눌러 말을 걸어 보세요');}}catch(e){}};}

/* ===== 해군·해병대 단추를 「군인」 줄 아래로 · 해군은 군인 부대(100명) 하나 이상 있어야 해역을 맡길 수 있다 ===== */
function landTroops(){try{const a=army();return Math.max(0,armyTotal()-(a.marine||0));}catch(e){return 0;}}
function navyOk(){return landTroops()>=100;}
{const _cw9=corpsWin;corpsWin=function(){_cw9.apply(this,arguments);try{const w=$('#win');if(!w)return;const old=w.querySelector('#nv-box');if(old)old.remove();if(w.querySelector('[data-go2="navy"]'))return;
  const anchor=w.querySelector('[data-go2="mar"]')||w.querySelector('[data-go2="st"]')||w.querySelector('[data-go2="kit"]');if(!anchor)return;
  const z=navyZone();const M=G.p.marine;
  anchor.closest('.tb-row').insertAdjacentHTML('afterend',`<div class="tb-row"><button data-go2="navy" style="background:#1f3f6e;color:#fff;white-space:nowrap" title="${navyOk()?'':'군인 부대가 1부대(100명) 이상 있어야 해군을 편성할 수 있다'}">해군${z?` (${z.n})`:''} →</button></div><div class="tb-row"><button data-go2="marop" style="background:#1d5c5a;color:#fff;white-space:nowrap">해병대 작전${M&&M.region?` (${MR_REGIONS[M.region].n})`:''} →</button></div>`);
  w.querySelector('[data-go2="navy"]').addEventListener('click',()=>{closeWin();navyWin();});w.querySelector('[data-go2="marop"]').addEventListener('click',()=>{closeWin();marineWin();});}catch(e){console.error(e);}};}
{const _nw=navyWin;navyWin=function(){_nw.apply(this,arguments);try{if(navyOk())return;const w=$('#win');if(!w)return;w.querySelectorAll('[data-z]').forEach(b=>{if(!b.textContent.includes('맡는 중'))b.disabled=true;});
  const box=w.querySelector('.win-body')||w;const n=document.createElement('p');n.className='note';n.style.cssText='color:#a0302a;font-weight:700';n.textContent=`해군을 편성하려면 먼저 군인 부대가 1부대(100명) 이상 있어야 한다. (지금 군인 ${fmt(landTroops())}명 · 「부대」 › 군인에서 모으자)`;box.insertBefore(n,box.children[1]||null);}catch(e){}};}

/* ===== 밤(9시~새벽 6시): 주막·놀이판·사냥터(와 자택·24시간 편의점) 말고는 문이 닫힌다 · 관아·양반가는 밤에만 털 수 있다 · 밤길 행인 ===== */
function isNightT(){const h=tHour();return h>=21||h<6;}
const NIGHT_OPEN=['tavern','gamble','hunt','home','conv'];
const NIGHT_ROB=['gwana','mansion'];
{const _ob2=openBuilding;openBuilding=function(id,quiet){try{if(!quiet&&!UI.busy&&G&&G.p&&isNightT()&&!NIGHT_OPEN.includes(id)){const c=G.cities[G.p.city];const nm=(BUILD[id]&&BUILD[id].n)||'건물';
    if(NIGHT_ROB.includes(id)&&!(id==='gwana'&&c&&c.owner==='player')){sfx('steps');toast(`밤이라 ${nm} 문이 닫혀 있다… 담을 넘을 수는 있겠다`,3500);return _ob2.call(this,id,true);}
    if(!(id==='gwana'&&c&&c.owner==='player')){sfx('door');toast(`${nm} 문이 굳게 닫혀 있다. (밤 9시 ~ 새벽 6시) 날이 밝으면 다시 오자.`,3500);return;}}}catch(e){}
  return _ob2.apply(this,arguments);};}
{const _ba9=bActions;bActions=function(id,c){let A=_ba9(id,c);try{if(!NIGHT_ROB.includes(id))return A;const rob=a=>/털기/.test(String(a.l));
  if(id==='gwana'&&c&&c.owner==='player')return A.filter(a=>!rob(a));
  if(isNightT())A=A.filter(rob).map(a=>Object.assign({},a,{note:'밤에만 · 들키면 큰일'}));else A=A.filter(a=>!rob(a));}catch(e){}return A;};}
// 밤길 행인: 말을 건다 · 그냥 보내 준다 · 약탈한다
const WK_NIGHT=['"이 밤에 웬일이시오? 통금 시간이오, 얼른 들어가시오."','"누, 누구요! (등불을 치켜들고 경계한다)"','"밤이슬 맞으며 어딜 그리 가시오? 나도 집에 가는 길이오."','(대꾸도 없이 걸음을 재촉한다)','"쉿… 순라군에게 들키면 곤장이오."'];
const WK_LOOT={양반:[60,320],장꾼:[30,200],기생:[20,160],짐꾼:[5,40],아낙:[5,50],포졸:[10,80],스님:[0,20],아이:[0,8]};
{const _tw=talkWalker;talkWalker=async function(w){if(!isNightT())return _tw.apply(this,arguments);const c=G.cities[G.p.city];if(!c||UI.busy)return;
  UI.busy=true;const sp0=w.sp;w.sp=(sp0>0?1:-1)*1e-6;w.talk=true;let k;const pp=walkerPerson(w,c);const who={n:`${pp.n} (${pp.job})`,seed:pp.seed,sex:pp.sex,age:pp.age};
  try{k=await ask(`캄캄한 밤길에서 ${pp.job} 한 사람과 마주쳤다.`,['말을 건다','그냥 보내 준다','약탈한다'],who);}finally{w.sp=sp0;w.talk=false;UI.busy=false;}
  if(k===0){if(Math.random()<0.4){UI.busy=true;w.sp=(sp0>0?1:-1)*1e-6;try{addMinutes(10);await say(`${pick(WK_NIGHT)} (10분이 지났다)`,who);}finally{w.sp=sp0;UI.busy=false;refresh();}}else return _tw.call(this,w);}
  else if(k===1){addMinutes(2);toast(`${pp.job}이(가) 고개를 꾸벅하고 어둠 속으로 사라졌다`.replace('이(가)',jo(pp.job,'이').slice(pp.job.length)));refresh();}
  else if(k===2){UI.busy=true;try{addMinutes(10);const p=G.p;const hard=pp.job==='포졸'?95:pp.job==='양반'?72:pp.job==='아이'?20:58;const me=eff('str')*0.6+eff('tac')*0.2+R(0,60)+(hasProf&&hasProf('thug')?12:0);
      p.notor=(p.notor||0)+(pp.job==='아이'||pp.job==='스님'?6:3);c.safe=clamp((c.safe||50)-1,0,100);c.mind=clamp((c.mind||50)-1,0,100);
      if(me>hard){const[a,b]=WK_LOOT[pp.job]||[10,80];const got=R(a,b);p.money+=got;sfx('coins');const i=(UI.walkers||[]).indexOf(w);if(i>=0)UI.walkers.splice(i,1);
        await say(`어둠을 틈타 ${jo(pp.job,'을')} 덮쳤다. ${got?`${fmt(got)}냥을 빼앗았다.`:'가진 게 아무것도 없었다…'} (악명 +${pp.job==='아이'||pp.job==='스님'?6:3})${pp.job==='아이'?' 아이를 턴 일로 고을 사람들의 눈초리가 싸늘하다.':''}`,who);}
      else{sfx('hurt');const caught=Math.random()<0.45;if(caught){p.notor+=2;UI.busy=false;await caughtByPolice(c,'"도둑이야!" 소리에 순라군이 달려왔다.',1);}
        else{p.sta=Math.max(0,p.sta-20);await say(`${pp.job}이(가) 소리를 지르며 거세게 저항했다. 얻어맞고 겨우 도망쳤다. (체력 -20)`.replace('이(가)',jo(pp.job,'이').slice(pp.job.length)),who);}}}
    finally{UI.busy=false;refresh();}}};}

/* ===== 병영: 고을마다 수비군이 머무는 곳 · 밤에 남의 병영을 급습하면 적은 군사로도 이기기 쉽다 · 내 병영은 밤에 순찰해 기강을 잡는다 ===== */
BUILD.barracks={n:'병영',spr:'camp',inn:'camp',d:'고을 수비군이 먹고 자는 병영'};BSPAN.barracks=2.4;BLD_AMB.barracks='march';
function ensureBarracks(){let n=0;for(const c of Object.values(G.cities))if(c.bld&&c.size>=2&&!c.bld.includes('barracks')){c.bld.push('barracks');n++;}return n;}
{const _ms=monthlyStock;monthlyStock=function(){_ms.apply(this,arguments);try{ensureBarracks();}catch(e){}};}
{let _d2=null;const _rf3=refresh;refresh=function(){_rf3.apply(this,arguments);try{if(G&&G.cities&&_d2!==G){_d2=G;if(ensureBarracks())UI.layout=null;}}catch(e){}};}
// 마을 그림에 병영 자리
{const _tl2=townLayout;townLayout=function(city){const L=_tl2.apply(this,arguments);try{if(!city.bld.includes('barracks')||L.objs.some(o=>o.type==='b'&&o.id==='barracks'))return L;const N=TOWN.N;const B=L.objs.filter(o=>o.type==='b');const cc=L.mid+0.5;const cand=[];
  for(let x=1.6;x<=N-1.6;x+=0.5)for(let y=1.6;y<=N-1.6;y+=0.5){if(x<3.4&&y<3.4)continue;if(city.port&&x>N-3)continue;if(L.road&&L.road.has(Math.floor(x)+','+Math.floor(y)))continue;if(B.every(o=>Math.hypot(o.gx-x,o.gy-y)>=2.8))cand.push([x,y]);}
  if(!cand.length)return L;cand.sort((a,b)=>Math.abs(Math.hypot(a[0]-cc,a[1]-cc)-4.5)-Math.abs(Math.hypot(b[0]-cc,b[1]-cc)-4.5));const[sx,sy]=cand[0];
  L.objs=L.objs.filter(o=>!((o.type==='h'||o.type==='t')&&Math.hypot(o.gx-sx,o.gy-sy)<1.7));L.objs.push({type:'b',id:'barracks',gx:sx,gy:sy});}catch(e){}return L;};}
// 밤에도 병영에는 들어갈 수 있다 (급습·순찰)
NIGHT_OPEN.push('barracks');
{const _gk=greetKey;greetKey=function(id,c){if(id==='barracks')return c&&c.owner==='player'&&voxLang(c)==='ko'?`g_camp_${VOX_POOL[voxSh(c.id+':camp')%VOX_POOL.length]}`:null;return _gk.apply(this,arguments);};}
async function barracksLook(c){addMinutes(30);const tr=typeof garTr==='function'?garTr(c):50;await say(`${c.name} 병영을 둘러보았다. 수비군 약 ${fmt(Math.round((c.soldiers||0)/50)*50)}명 · 훈련도 ${tr}${c.owner==='player'?'':' · 밤에는 보초 몇 명 말고는 다 잠든다고 한다'}. (30분)`);}
// 밤 급습: 잠든 수비군은 절반도 못 일어나고, 이웃 고을 원군도 밤길엔 못 온다
async function nightRaid(c){const p=G.p;if(c.owner==='player')return;const ca=typeof canAttack==='function'?canAttack(c):{ok:1};if(!ca.ok){await say(ca.warn);return;}
  if(armyTotal()<20){await say('급습할 군사가 없다. 「부대」에서 군인을 모으자.');return;}
  const k=await ask(`달빛 아래 ${c.name} 병영이 고요하다. 보초 몇 명 말고는 다 잠들어 있다. 내 군인 ${fmt(armyTotal())}명으로 급습할까? (잠든 수비군은 열에 셋도 못 일어나고, 성벽도 소용없고, 밤이라 이웃 고을 원군도 못 온다)${ca.warn?` · ${ca.warn}`:''}`,['급습한다','그만둔다']);if(k)return;
  UI.nightRaid=c;try{await seize(c);}finally{UI.nightRaid=false;}}
{const _es=enemySquads;enemySquads=function(T,str){if(UI.nightRaid){const wm=1+((UI.nightRaid.wall)||0)/80;str=Math.max(10,Math.round(str*0.3));T=Object.assign({},T,{pow:(T.pow||1)*0.6/wm});}return _es.call(this,T,str);};}
{const _rp=reinfPlan;reinfPlan=function(dst){if(UI.nightRaid)return[];return _rp.apply(this,arguments);};}
{const _os=ourSquads;ourSquads=function(){const L=_os.apply(this,arguments);if(UI.nightRaid)for(const s of L)s.pow=(s.pow||1)*1.3;return L;};}
{const _sz9=seize;seize=async function(dst){if(!UI.nightRaid)return _sz9.apply(this,arguments);const _ask=ask;ask=function(t,o,w){if(Array.isArray(o)&&o[0]==='진군한다')return Promise.resolve(0);return _ask.apply(this,arguments);};
  try{return await _sz9.apply(this,arguments);}finally{ask=_ask;}};}
// 내 병영 밤 순찰: 기강을 잡고 훈련도를 올린다 (하룻밤에 한 번)
const PATROL_EV=[['보초가 창을 끌어안고 꾸벅꾸벅 졸고 있다. 호되게 꾸짖었다.',3],['병사 몇이 막사 구석에서 몰래 놀이판을 벌이고 있었다. 판을 엎고 곤장을 쳤다.',4],['술 냄새를 풍기는 병사를 붙잡아 밤새 군장을 메고 서 있게 했다.',3],['모두 제자리를 잘 지키고 있었다. 수고했다고 다독여 주었다.',2],['담 밖으로 몰래 빠져나가려던 병사를 붙잡아 혼쭐을 냈다.',4],['무기고 자물쇠가 풀려 있었다. 당번을 불러 단단히 혼을 냈다.',3]];
async function nightPatrol(c){const p=G.p;const key=G.y*400+G.m*31+G.d;if(c.patrolDay===key){await say('오늘 밤은 이미 순찰을 돌았다. 병사들이 바짝 긴장해 있다.');return;}if(p.sta<10){await say('너무 지쳐서 순찰을 돌 수 없다.');return;}
  c.patrolDay=key;p.sta=Math.max(0,p.sta-8);addMinutes(60);const[t,g]=pick(PATROL_EV);const gg=g+(eff('tac')>=60?1:0);if(c.gtr==null&&typeof garTr==='function')garTr(c);c.gtr=Math.min(100,(c.gtr||30)+gg);
  let ar='';try{const a=army();armyStat();if(a.tr&&armyTotal()>0){for(const k of TRAIN_KEYS())if((a[k]||0)>0)a.tr[k]=Math.min(100,trOf(k)+1);ar=' · 내 군인 훈련도 +1';}a.morale=clamp((a.morale||60)+(g>=4?-1:1),0,100);}catch(e){}
  sfx('march');await say(`${c.name} 병영 야간 순찰. ${t} (수비군 훈련도 +${gg} → ${Math.round(c.gtr)}${ar} · 1시간 · 체력 -8)`);grow('tac',0.2);}
{const _ba10=bActions;bActions=function(id,c){if(id!=='barracks')return _ba10.apply(this,arguments);const A=[];const mine=c.owner==='player';const night=isNightT();
  A.push({l:mine?'병영 둘러보기 (수비군·훈련도)':'병영 엿보기 (수비 병력·훈련도)',fn:()=>barracksLook(c)});
  if(night&&mine)A.push({l:'야간 순찰 — 병사들 기강 잡기',fn:()=>nightPatrol(c),note:'수비군 훈련도 ↑ · 하룻밤 한 번'});
  if(night&&!mine)A.push({l:'야간 급습 — 잠든 병영을 친다',fn:()=>nightRaid(c),danger:1,note:'적은 군사로도 이기기 쉽다 · 원군 없음'});
  if(!night)A.push({l:mine?'야간 순찰':'급습',note:'밤 9시가 지나면 할 수 있다',fn:()=>{},dis:1});
  if(mine&&c.bld.includes('camp')===false&&typeof drill==='function')A.push({l:'수비군 상태는 「부대」 › 도시 주둔에서도 볼 수 있다',fn:()=>{},dis:1});
  return A;};}

/* ===================== 범죄 · 수배 · 현상금 · 깡패 조직 (깡패 루트) ===================== */
function crime(){const p=G.p;if(!p.crime)p.crime={wanted:null,hate:0,hateCity:null,said90:false};return p.crime;}
function dayNo(){return G.p.days||0;}
// 관아 뇌물: 아전·포졸이 눈감아 준다 (악명이 높을수록 더 많이 먹여야 한다)
function bribeNeed(c){return 1000*Math.max(1,c.size||1)+Math.round((G.p.notor||0)*20)+(crime().wanted?1500:0);}
function bribeShield(c){return !!c&&(c.owner==='player'||(c.bribe||0)>=bribeNeed(c));}
async function jailDays(n,why){const p=G.p;sfx('door');UI.busy=true;try{await say(`${why||''}${why?' ':''}옥에 갇혔다. 차가운 마룻바닥에서 ${n}일을 보냈다…`);await passDays(n);p.sta=Math.max(p.sta,Math.round((p.st.hp||60)*0.4));await say(`${n}일 만에 옥문이 열렸다. 다시는 걸리지 말자.`);}finally{UI.busy=false;refresh();}}
// 포졸에게 걸렸다: 끌려간다 · 뇌물 · 공격(이기면 오히려 돈을 뺏는다)
async function caughtByPolice(c,why,days){const p=G.p;days=days||1;
  if(bribeShield(c)){toast('포졸들이 나를 알아보고는 슬그머니 고개를 돌린다 (관아에 뇌물을 먹여 둔 덕)',4000);return'free';}
  const amt=Math.round((30+20*(c.size||2))*(1+(p.notor||0)/100));
  UI.busy=true;let k;try{sfx('gong');k=await ask(`${why} 포졸들에게 붙잡혔다! "이놈, 꼼짝 마라!"`,[`순순히 끌려간다 (감옥 ${days}일)`,`슬쩍 뇌물을 찔러 준다 (${fmt(amt)}냥)`,'포졸들을 쳐 버린다'],{n:'포졸',seed:4242,sex:'m',age:35});}finally{UI.busy=false;}
  if(k===0){await jailDays(days);return'jail';}
  if(k===1){if(p.money<amt){await say('돈이 모자라 뇌물도 못 줬다. 그대로 끌려갔다.');await jailDays(days+1);return'jail';}p.money-=amt;
    if(Math.random()<0.75+eff('cha')/400){sfx('coins');await say(`포졸이 엽전 꾸러미를 소매에 쓱 넣더니 "오늘은 못 본 걸로 하지." 하고 가 버렸다. (${fmt(amt)}냥)`);return'free';}
    await say(`"이놈이 감히 뇌물을!" 돈만 빼앗기고 더 크게 혼났다. (${fmt(amt)}냥 잃음)`);await jailDays(days+1);return'jail';}
  const cops=2+Math.min(6,Math.floor((c.size||2)*1.2));UI.busy=true;let win;try{win=await fight(30+cops*12+(crime().wanted?20:0),'포졸');}finally{UI.busy=false;}
  if(win){const got=R(15,60)*cops;p.money+=got;p.notor=(p.notor||0)+6;sfx('coins');setWanted(c,'포졸 폭행',300+cops*50,true);await say(`포졸 ${cops}명을 때려눕히고 오히려 엽전 ${fmt(got)}냥을 털었다! 이제 이 고을에서는 쫓기는 몸이다. (악명 +6)`);refresh();return'won';}
  await jailDays(days+3,'포졸들에게 흠씬 두들겨 맞고');return'jail';}
/* ----- 수배: 처음엔 그 고을에서만, 석 달 뒤엔 용모파기가 전국에 나붙는다 ----- */
function setWanted(c,reason,bounty,quiet){const W=crime();if(W.wanted){W.wanted.bounty+=bounty||0;W.wanted.reason=reason||W.wanted.reason;return;}W.wanted={city:c.id,day0:dayNo(),reason:reason||'죄인',bounty:bounty||500};W.said90=false;if(!quiet)G.news.push(`!${c.name}에 내 이름이 적힌 방이 나붙었다 (${reason} · 현상금 ${fmt(W.wanted.bounty)}냥)`);}
function wantedIn(c){const w=crime().wanted;if(!w||!c)return false;return w.city===c.id||dayNo()-w.day0>=90;}
async function wantedChase(c){const p=G.p;const w=crime().wanted;if(!w)return;const cops=4+(c.size||2)*5;
  UI.busy=true;let k;try{sfx('gong');k=await ask(`"저놈이다! 방에 붙은 그 ${w.reason} 죄인이다!" 누군가 나를 알아보고 소리쳤다. 포졸 ${cops}명이 몽둥이를 들고 쫓아온다! (현상금 ${fmt(w.bounty)}냥)`,['맞서 싸운다','뒷골목으로 달아난다','순순히 잡힌다 (감옥 15일 · 수배 풀림)']);}finally{UI.busy=false;}
  if(k===2){crime().wanted=null;await jailDays(15,'포승줄에 묶여 끌려가');return;}
  if(k===1){if((eff('spe')+eff('str'))/2+R(0,55)>62){addMinutes(30);await say('담을 넘고 골목을 꺾어 가까스로 따돌렸다. 헉헉…');return;}await say('막다른 골목이다! 싸울 수밖에 없다.');}
  const ours=ourSquads().filter(s=>s.key==='core'||s.key==='guards');const gm=gangMenIn(c.id);if(gm)ours.push(gangSquad(gm));
  UI.busy=true;let r;try{r=await hrBattle({title:`${c.name} 뒷골목 난투`,kind:'포졸',bg:'siege',ours,theirs:enemySquads({n:'포졸',mix:{spear:0.6,shield:0.4},pow:0.75,key:'garrison',owner:c.owner},cops)});}finally{UI.busy=false;}
  applyGangLoss(c.id,r.ours);
  if(r.win){const got=R(10,40)*cops;p.money+=got;p.notor=(p.notor||0)+5;w.bounty+=200;await say(`포졸들을 흩어 버렸다. 떨어진 엽전 ${fmt(got)}냥을 챙겼다. 현상금이 ${fmt(w.bounty)}냥으로 올랐다. (악명 +5)`);}
  else{crime().wanted=null;await jailDays(15,'결국 붙잡혀');}refresh();}
/* ----- 양반의 원한: 양반 호감을 깎는 일을 계속하면 모함을 당한다 ----- */
{const _yd=ybDislike;ybDislike=function(c,n){_yd.apply(this,arguments);try{const W=crime();W.hate=(W.hate||0)+n;W.hateCity=c.id;}catch(e){}};}
async function frameUp(){const p=G.p;const W=crime();const c=G.cities[W.hateCity]||G.cities[p.city];const cost=2000*Math.max(1,c.size||2);
  UI.busy=true;let k;try{sfx('gong');k=await ask(`${c.name} 양반들이 작당해 나를 "백성을 꾀어 난을 꾸민다"고 모함했다! 관아에서 나를 잡아들이라는 영이 떨어졌다.`,['순순히 잡혀간다 (감옥 10일 · 벌금)','도망친다 (도망자 신세)',`양반들에게 뇌물로 무마한다 (${fmt(cost)}냥)`]);}finally{UI.busy=false;}
  if(k===2&&p.money>=cost){p.money-=cost;W.hate=Math.round(W.hate/3);for(const y of ybOf(c))y.favor=Math.min(100,y.favor+10);await say(`양반들 사랑방마다 돈 보따리를 돌렸다. 모함은 슬그머니 없던 일이 되었다. (${fmt(cost)}냥)`);return;}
  if(k===2)await say('돈이 모자라 무마하지 못했다…');
  if(k===1){W.hate=0;setWanted(c,'역모 모함',800+(c.size||2)*300);await say(`밤을 틈타 ${c.name}을 빠져나왔다. 이제 나는 도망자다. 이 고을 사람들이 나를 알아보면 포졸이 쫓아온다. 석 달이 지나면 용모파기가 전국에 나붙는다.`);return;}
  W.hate=0;const fine=Math.round(p.money*0.2);p.money-=fine;await jailDays(10,`억울한 누명을 쓰고 벌금 ${fmt(fine)}냥을 물고`);}
/* ----- 현상수배 (관아): 악당을 잡아 현상금을 받는다 · 현상금 사냥꾼을 업으로 삼을 수 있다 ----- */
const BOUNTY_CRIME=[['산적 두목',80,140],['살인범',70,120],['도둑',40,80],['사기꾼',30,60],['역적 잔당',90,150],['해적',80,130],['놀이판 칼잡이',60,110],['탐관오리의 하수인',50,90]];
function bounties(){if(!G.bounties)G.bounties=[];const L=G.bounties;const want=G.p.bh?9:6;const cs=Object.values(G.cities).filter(c=>c.nation==='joseon'||c.owner==='player');
  while(L.length<want&&cs.length){const[cr,lo,hi]=pick(BOUNTY_CRIME);const c=Math.random()<0.35?G.cities[G.p.city]:pick(cs);const pow=R(lo,hi);let n;try{n=sname(srng(R(1,1e9)),c,'low');}catch(e){n='무명';}
    L.push({id:'b'+R(1,1e9),n,crime:cr,city:c.id,pow,bounty:Math.round(pow*R(8,16)/10)*10});}return L;}
async function catchBounty(b){const p=G.p;const c=G.cities[p.city];if(!(await useDay(15)))return;UI.busy=true;try{
  await say(`${c.name} 뒷골목을 뒤져 ${b.crime} ${jo(b.n,'을')} 찾아냈다!`);const win=await fight(b.pow,b.crime);const L=bounties();
  if(win){const pay=Math.round(b.bounty*(p.bh?1.5:1));p.money+=pay;p.fame=(p.fame||0)+Math.round(b.pow/20);L.splice(L.indexOf(b),1);sfx('coins');await say(`${jo(b.n,'을')} 묶어 관아에 넘겼다. 현상금 ${fmt(pay)}냥을 받았다!${p.bh?' (현상금 사냥꾼이라 웃돈을 얹어 줬다)':''}`);}
  else{if(Math.random()<0.5){const nc=pick(Object.values(G.cities).filter(x=>x.nation==='joseon'));b.city=nc.id;await say(`${b.n}이(가) 칼을 휘두르며 빠져나가 ${nc.name} 쪽으로 달아났다.`.replace('이(가)',jo(b.n,'이').slice(b.n.length)));}else await say('놓쳤다. 놈은 아직 이 고을 어딘가에 숨어 있다.');}
  await spend(1,15);}finally{UI.busy=false;refresh();}}
function bountyWin(){const p=G.p;const c=G.cities[p.city];const L=bounties();const W=crime().wanted;
  openWin('관아 · 현상수배',`<p class="sub">${p.bh?'<b>현상금 사냥꾼</b> — 현상금 1.5배 · 수배 방이 더 많이 보인다. ':''}이 고을에 숨은 놈만 잡으러 갈 수 있다 (하루 · 체력 15).</p>
   ${W?`<p class="note" style="color:#a0302a"><b>★ ${esc(p.name)}</b> — ${esc(W.reason)} · 현상금 ${fmt(W.bounty)}냥 ${wantedIn(c)?'(이 고을 방에도 붙어 있다!)':'(아직 이 고을엔 안 알려졌다)'}</p>`:''}
   <table class="tbl">${L.map((b,i)=>{const here=b.city===c.id;const bc=G.cities[b.city];return`<tr><td><b>${esc(b.n)}</b><small>${b.crime} · 위험 ${b.pow>=110?'매우 높음':b.pow>=80?'높음':b.pow>=55?'보통':'낮음'}</small></td><td>${fmt(Math.round(b.bounty*(p.bh?1.5:1)))}냥</td><td>${here?`<button class="mini-btn" data-cb="${i}">잡으러 간다</button>`:`<small>${bc?bc.name:'?'}에 숨어 있다</small>`}</td></tr>`;}).join('')}</table>
   <div class="acts"><button class="act" id="bh-job"><span>${p.bh?'현상금 사냥꾼 일을 그만둔다':'현상금 사냥꾼을 업으로 삼는다'}</span><small>${p.bh?'':'현상금 1.5배 · 수배 방 9장 · 대신 악당들이 원한을 품고 덤빈다'}</small></button></div>`,w=>{
   w.querySelectorAll('[data-cb]').forEach(b=>b.addEventListener('click',()=>{const t=L[+b.dataset.cb];closeWin();catchBounty(t);}));
   w.querySelector('#bh-job').addEventListener('click',()=>{p.bh=!p.bh;toast(p.bh?'이제 나는 현상금 사냥꾼이다':'현상금 사냥 일을 접었다');bountyWin();});});}
// 현상금 사냥꾼이 나를 노린다 (수배 중이거나 악명이 높으면) · 현상금 사냥꾼이면 원한 품은 악당이 덤빈다
async function hunterAttack(){const p=G.p;const c=G.cities[p.city];const W=crime().wanted;let n;try{n=sname(srng(R(1,1e9)),c,'low');}catch(e){n='낯선 자';}
  const avenger=!W&&p.bh&&(p.notor||0)<60;const pow=R(60,130)+(W?Math.min(40,W.bounty/100):0);
  await say(avenger?`복면을 쓴 ${jo(n,'이')} 앞을 막아섰다. "네가 내 형님을 관아에 넘긴 그 사냥꾼이렷다!"`:`${W?`"${fmt(W.bounty)}냥짜리 목이 여기 있었구먼."`:'"악명 자자한 놈, 네 목에 걸린 돈이 탐나서 왔다."'} 현상금 사냥꾼 ${jo(n,'이')} 칼을 뽑았다!`,{n,seed:R(1,1e9),sex:'m',age:R(25,45)});
  const win=await fight(pow,'현상금 사냥꾼');
  if(win){const got=R(50,300);p.money+=got;p.fame=(p.fame||0)+3;await say(`${jo(n,'을')} 쓰러뜨리고 그가 가진 ${fmt(got)}냥을 챙겼다.`);}
  else if(W){crime().wanted=null;await jailDays(15,`${n}에게 붙잡혀 관아로 끌려가`);}
  else{const lost=Math.round(p.money*0.25);p.money-=lost;await say(`흠씬 얻어맞고 가진 돈 ${fmt(lost)}냥을 빼앗겼다…`);}}
/* ----- 깡패 조직 (놀이판에서 결성 · 「부대」에 들어간다) ----- */
CORPS.push({k:'gang',n:'깡패 조직',hire:300,wage:90,d:'놀이판에서 결성한다. 머무는 고을 점포에서 자릿세를 뜯고, 다른 조직과 구역 싸움을 벌이고, 건물을 통째로 빼앗는다. 악명이 오른다. (더 모으기는 놀이판에서)'});CORPS_K.gang=CORPS[CORPS.length-1];
const GANG_B=['market','tavern','smith','cloth','pharmacy','workshop','gamble','port','snack','conv','theater','store','bakery','cafe'];
const GANG_NAMES=['칠성파','범호파','흑룡파','청룡파','백사파','독수리파','삼거리파','나루터파','장터파','쌍칼파'];
function gangMenIn(cid){return corpsIn('gang',cid);}
function setGangMen(cid,n){const L=corpsList().filter(x=>x.k==='gang'&&x.city===cid);const tot=L.reduce((a,x)=>a+x.men,0);if(!tot)return;let left=Math.max(0,Math.round(n));for(const x of L){const v=Math.round(x.men/tot*n);x.men=v;}
  G.p.corps=corpsList().filter(x=>!(x.k==='gang'&&x.men<=0));}
function gangPow(){return 0.5*(1+Math.max(0,G.y-1400)/300);}
function gangSquad(men){return{key:'gang',n:(G.p.gang&&G.p.gang.n)||'우리 조직',cls:'spear',men,pow:gangPow()*1.05,img:'u_raw'};}
function applyGangLoss(cid,ours){try{const s=ours.find(x=>x.key==='gang');if(s)setGangMen(cid,s.men);const rest=ours.filter(x=>x.key!=='gang');if(rest.length)applyOurLosses(rest);}catch(e){}}
function rival(c){if(c.gangNpc===undefined){if((c.size||1)>=2&&Math.random()<0.8){const here=GANG_B.filter(b=>c.bld.includes(b));c.gangNpc={n:pick(GANG_NAMES.filter(n=>!(G.p.gang&&G.p.gang.n===n))),men:(c.size||2)*120+R(0,200),turf:here.filter(()=>Math.random()<0.6),revenge:null};}else c.gangNpc=null;}return c.gangNpc;}
function myTurf(cid){const g=G.p.gang;if(!g)return[];if(!g.turf[cid])g.turf[cid]=[];return g.turf[cid];}
function myOwn(cid){const g=G.p.gang;if(!g)return[];if(!g.own[cid])g.own[cid]=[];return g.own[cid];}
async function gangFight(c,them,title,local){const r0=rival(c);const ours=[];const gm=gangMenIn(c.id);if(gm)ours.push(gangSquad(gm));if(local)for(const s of ourSquads())if(s.key==='core'||s.key==='guards')ours.push(s);
  if(!ours.length)return{win:false,ours:[],theirs:[]};const opt={title,kind:r0?r0.n:'건달',bg:'siege',ours,theirs:enemySquads({n:r0?r0.n:'건달',mix:{spear:0.6,shield:0.4},pow:0.5,key:'bandit'},Math.max(5,them))};
  const r=local?await hrBattle(opt):autoBattle(opt);applyGangLoss(c.id,r.ours);try{refresh();}catch(e){}/* 1207 C-018: 패싸움 직후 메뉴의 조직원 수 즉시 갱신 */return r;}
function theirLeft(r){return Math.round((r.theirs||[]).reduce((a,s)=>a+s.men,0));}
async function gangForm(c){const p=G.p;if(p.money<500)return say('조직을 꾸릴 돈이 모자란다. (500냥)');if(recruitCap&&recruitCap(c)<100)return say('이 고을에서는 이번 달에 더 모을 사람이 없다.');
  const k=await ask('놀이판 건달들이 모여들었다. "형님, 조직 이름을 정해 주십쇼!"',[...GANG_NAMES.filter(n=>!Object.values(G.cities).some(x=>x.gangNpc&&x.gangNpc.n===n)).slice(0,3),'그만둔다']);if(k===3)return;
  const nm=GANG_NAMES.filter(n=>!Object.values(G.cities).some(x=>x.gangNpc&&x.gangNpc.n===n))[k];p.money-=500;p.gang={n:nm,turf:{},own:{}};corpsList().push({k:'gang',men:100,city:c.id});p.notor=(p.notor||0)+5;sfx('crowd');
  await say(`「${nm}」을(를) 결성했다! 건달 100명이 형님으로 모신다. 「부대」에 깡패 조직으로 올라갔다. 이제 점포마다 자릿세를 뜯을 수 있다. (악명 +5)`.replace('을(를)',jo(nm,'을').slice(nm.length)));refresh();}
async function gangRecruit(c){const p=G.p;if(p.money<300)return say('돈이 모자란다. (300냥)');p.money-=300;corpsList().push({k:'gang',men:100,city:c.id});p.notor=(p.notor||0)+1;toast(`${c.name} 건달 100명이 ${p.gang.n}에 들어왔다 (${fmt(gangMenIn(c.id))}명)`);refresh();}
async function extortGangBusiness(c,b){const p=G.p;const g=p.gang;const nm=BUILD[b].n;const r0=rival(c);const gm=gangMenIn(c.id);if(gm<100)return say(gm>0?`이 고을의 우리 조직원은 ${fmt(gm)}명이다. 자릿세를 뜯으려면 100명 이상이 필요하다. 「부대」에서 조직을 더 모으자.`:'이 고을에 우리 조직원이 없다. 「부대」에서 깡패 조직을 이 고을로 옮기자.');/* 1207 C-018 0명·100명 미만 구분 */
  addMinutes(30);
  if(r0&&r0.men>0&&r0.turf.includes(b)){const k=await ask(`${nm} 주인이 버틴다: "여긴 ${jo(String(r0.n==null?'':r0.n),'이')} 봐주는 집이오! 뒷감당 할 수 있겠소?"`,[`밀어붙인다 (${jo(String(r0.n==null?'':r0.n),'과')} 싸움)`,'물러선다']);if(k)return;
    const them=Math.round(r0.men*R(35,60)/100);const res=await gangFight(c,them,`${nm} 앞 패싸움`,true);const lost=them-theirLeft(res);r0.men=Math.max(0,r0.men-lost);
    if(!res.win){p.notor=(p.notor||0)+2;await say(`${r0.n}에게 밀려났다. 조직원 ${fmt(gangMenIn(c.id))}명 남음.`);return;}
    r0.turf=r0.turf.filter(x=>x!==b);r0.revenge=dayNo()+R(3,8);}
  else if(Math.random()<0.45){await say(`${nm} 주인이 머슴들을 불러 몽둥이를 들었다! "자릿세는 무슨 자릿세!"`);const res=await gangFight(c,R(10,30),`${nm} 앞 실랑이`,true);if(!res.win){await say('머슴들에게 쫓겨났다. 체면이 말이 아니다.');return;}}
  myTurf(c.id).push(b);p.notor=(p.notor||0)+3;c.mind=clamp((c.mind||50)-1,0,100);c.safe=clamp((c.safe||50)-1,0,100);sfx('coins');
  await say(`${nm} 주인이 벌벌 떨며 고개를 숙였다. "다달이 꼬박꼬박 바치겠습니다요…" 이제 ${g.n}의 구역이다. (매달 자릿세 · 악명 +3)`);refresh();}
async function seizeShop(c,b){const p=G.p;const nm=BUILD[b].n;if(gangMenIn(c.id)<200)return say('건물을 통째로 빼앗으려면 이 고을에 조직원이 200명은 있어야 한다.');addMinutes(60);
  myOwn(c.id).push(b);p.notor=(p.notor||0)+8;c.mind=clamp((c.mind||50)-2,0,100);const r0=rival(c);if(r0&&r0.men>0)r0.revenge=Math.min(r0.revenge||1e9,dayNo()+R(1,4));sfx('coins');
  await say(`${nm} 주인에게 문서에 손도장을 찍게 했다. ${nm}은(는) 이제 ${p.gang.n} 차지다. (자릿세 3배 · 악명 +8)${r0&&r0.men>0?` ${jo(String(r0.n==null?'':r0.n),'이')} 이를 갈며 쳐들어올 것이다.`:''}`.replace('은(는)',jo(nm,'은').slice(nm.length)));refresh();}
// 매달 자릿세 · 뇌물 약효가 조금씩 빠진다
function gangMonthly(){const p=G.p;if(p.gang){let tot=0,n=0;for(const[cid,L]of Object.entries(p.gang.turf)){const c=G.cities[cid];if(!c||!L.length)continue;const own=myOwn(cid);for(const b of L){tot+=25*(c.size||2)*(own.includes(b)?3:1);n++;}}
  if(tot){p.money+=tot;p.notor=(p.notor||0)+Math.min(3,Math.ceil(n/4));G.news.push(`${p.gang.n} 자릿세 ${fmt(tot)}냥이 걷혔다 (${n}곳)`);}}
  for(const c of Object.values(G.cities))if(c.bribe)c.bribe=Math.round(c.bribe*0.95);
  const W=crime();if(W.wanted&&!W.said90&&dayNo()-W.wanted.day0>=90){W.said90=true;G.news.push(`!내 용모파기가 전국 고을에 나붙었다 (현상금 ${fmt(W.wanted.bounty)}냥)`);}
  if(W.hate>=30&&Math.random()<Math.min(0.6,W.hate/150))CRIME_Q.push('frame');
  if((W.wanted||(p.notor||0)>=70||p.bh)&&Math.random()<0.28)CRIME_Q.push('hunter');
  if(G.bounties&&Math.random()<0.3)G.bounties.shift();bounties();}
{const _ms=monthlyStock;monthlyStock=function(){_ms.apply(this,arguments);try{gangMonthly();}catch(e){console.error(e);}};}
// 조직의 복수: 원래 고을의 조직이 우리 구역을 치러 온다
const CRIME_Q=[];
function gangDaily(){const p=G.p;if(!p.gang)return;for(const c of Object.values(G.cities)){const r0=c.gangNpc;if(!r0||!r0.revenge||dayNo()<r0.revenge||r0.men<=0)continue;r0.revenge=null;if(myTurf(c.id).length)CRIME_Q.push({k:'revenge',c:c.id});}}
{const _dt=dailyTick;dailyTick=function(){_dt.apply(this,arguments);try{gangDaily();}catch(e){}};}
async function gangRevenge(c){const p=G.p;const r0=rival(c);if(!r0)return;const local=p.city===c.id;const them=Math.round(r0.men*R(60,90)/100);
  if(gangMenIn(c.id)<1){const lost=myTurf(c.id).splice(0);p.gang.own[c.id]=[];r0.turf.push(...lost);G.news.push(`!${c.name}: ${jo(String(r0.n==null?'':r0.n),'이')} 쳐들어와 지킬 사람 없는 우리 구역 ${lost.length}곳을 빼앗아 갔다`);return;}
  if(local)await say(`${r0.n} ${fmt(them)}명이 쇠몽둥이를 들고 우리 구역으로 쳐들어왔다!`);
  const res=await gangFight(c,them,`${c.name} 구역 싸움`,local);const lost=them-theirLeft(res);r0.men=Math.max(0,r0.men-lost);p.notor=(p.notor||0)+3;
  if(res.win){if(r0.men<40){const all=r0.turf.splice(0);for(const b of all)if(!myTurf(c.id).includes(b))myTurf(c.id).push(b);G.news.push(`!${c.name}: ${jo(String(r0.n==null?'':r0.n),'이')} 무너졌다! 그들의 구역 ${all.length}곳까지 모두 ${p.gang.n} 차지다`);c.gangNpc=null;}
    else G.news.push(`${c.name}: ${r0.n}의 습격을 막아냈다 (남은 조직원 ${fmt(gangMenIn(c.id))}명)`);}
  else{const T=myTurf(c.id);const lost=T.splice(0,Math.ceil(T.length/2));p.gang.own[c.id]=myOwn(c.id).filter(b=>T.includes(b));r0.turf.push(...lost);G.news.push(`!${c.name}: ${r0.n}에게 밀려 구역 ${lost.length}곳을 빼앗겼다`);}
  if(local)await flushNews();}
{const _pd=passDays;passDays=async function(n){const r=await _pd.apply(this,arguments);if(CRIME_Q.length&&!UI._crBusy&&G&&G.p){UI._crBusy=true;const ob=UI.busy;UI.busy=true;try{while(CRIME_Q.length){const e=CRIME_Q.shift();try{
    if(e==='frame')await frameUp();else if(e==='hunter')await hunterAttack();else if(e&&e.k==='revenge')await gangRevenge(G.cities[e.c]);}catch(err){console.error(err);}}}finally{UI._crBusy=false;UI.busy=ob;refresh();}}return r;};}
// 「부대」 창 깡패 조직 줄에 조직 현황 단추
function gangWin(){const p=G.p;const g=p.gang;if(!g)return toast('아직 조직이 없다. 놀이판에서 결성하자.');
  const rows=Object.values(G.cities).map(c=>({c,men:gangMenIn(c.id),t:myTurf(c.id),o:myOwn(c.id),r:c.gangNpc})).filter(x=>x.men||x.t.length);
  openWin(`깡패 조직 · ${g.n}`,`<p class="sub">조직원 ${fmt(corpsMen('gang'))}명 · 악명 ${Math.round(p.notor||0)} · 자릿세는 매달 들어온다 (건물을 통째로 빼앗은 곳은 3배)</p>
   <table class="tbl"><tr><th>고을</th><th>조직원</th><th>구역</th><th>상대 조직</th><th>관아 뇌물</th></tr>${rows.map(x=>`<tr><td><b>${x.c.name}</b>${x.c.owner==='player'?' <i class="tag lo">장악</i>':''}</td><td>${fmt(x.men)}명</td><td><small>${x.t.map(b=>(BUILD[b]?BUILD[b].n:b)+(x.o.includes(b)?'★':'')).join(', ')||'-'}</small></td><td><small>${x.r?`${x.r.n} ${fmt(x.r.men)}명`:'없음'}</small></td><td><small>${bribeShield(x.c)?'포졸이 눈감아 줌':fmt(x.c.bribe||0)+'냥'}</small></td></tr>`).join('')||'<tr><td colspan=5>아직 구역이 없다. 점포에 들어가 「자릿세 뜯기」를 하자.</td></tr>'}</table>
   <p class="note">도시 장악: 한 고을에서 구역을 점포의 6할 넘게 차지하고, 조직원이 300명 넘게 있고, 관아에 뇌물을 넉넉히(고을 크기 × 3,000냥) 먹이면, 관아에서 「도시 장악」을 할 수 있다.</p>`);}
{const _cwg=corpsWin;corpsWin=function(){_cwg.apply(this,arguments);try{const w=$('#win');if(!w||w.querySelector('[data-go2="gang"]'))return;const row=[...w.querySelectorAll('table.corps tr')].find(r=>r.textContent.includes('깡패 조직'));if(!row)return;
  row.querySelectorAll('[data-h="gang"]').forEach(b=>{const c=G.cities[G.p.city];if(!G.p.gang||!c.bld.includes('gamble')){b.disabled=true;b.title='깡패는 놀이판에서 모은다';}});
  const td=row.children[row.children.length-1];td.insertAdjacentHTML('beforeend',`<div class="tb-row"><button data-go2="gang" style="background:#4a2020;color:#fff;white-space:nowrap">조직 현황 →</button></div>`);w.querySelector('[data-go2="gang"]').addEventListener('click',()=>{closeWin();gangWin();});}catch(e){}};}
/* ----- 관아: 뇌물 · 수배 지우기 · 현상수배 · 도시 장악 ----- */
async function gwanaBribe(c){const p=G.p;const need=bribeNeed(c);const k=await ask(`아전에게 슬쩍 다가갔다. 지금까지 먹인 뇌물 ${fmt(c.bribe||0)}냥 (포졸이 눈감아 주려면 ${fmt(need)}냥쯤 · 악명이 높을수록 더 든다)`,['500냥','2,000냥','10,000냥','그만둔다'],{n:'아전',seed:777,sex:'m',age:50});if(k===3)return;
  const amt=[500,2000,10000][k];if(p.money<amt)return say('돈이 모자란다.');p.money-=amt;c.bribe=(c.bribe||0)+amt;sfx('coins');addMinutes(30);
  await say(`아전이 엽전 꾸러미를 받아 들고 히죽 웃는다. "나리 일이라면야…" (먹인 뇌물 ${fmt(c.bribe)}냥${bribeShield(c)?' · <b>이제 이 고을 포졸들은 나를 못 본 척한다</b>':''})`);}
async function clearWanted(c){const p=G.p;const W=crime().wanted;if(!W)return;const cost=3000+W.bounty*2;if(p.money<cost)return say(`수배 기록을 지우려면 ${fmt(cost)}냥이 든다.`);if(!bribeShield(c))return say('아전이 손사래를 친다. "평소에 인사도 없던 분이 이런 부탁을…" (먼저 관아에 뇌물을 넉넉히 먹여 두자)');
  p.money-=cost;crime().wanted=null;await say(`형방 아전이 장부에서 내 이름을 쓱 지웠다. 전국에 붙은 방도 곧 내려질 것이다. (${fmt(cost)}냥)`);}
function takeoverOk(c){const p=G.p;if(!p.gang||c.owner==='player')return false;const here=GANG_B.filter(b=>c.bld.includes(b));const t=myTurf(c.id).filter(b=>here.includes(b));return here.length>0&&t.length>=Math.max(2,Math.ceil(here.length*0.6))&&gangMenIn(c.id)>=300&&(c.bribe||0)>=3000*Math.max(1,c.size||1);}
async function takeover(c){const p=G.p;if(!takeoverOk(c))return;const k=await ask(`${c.name}의 장터와 점포는 모두 ${p.gang.n} 손아귀에 있고, 아전들은 내 돈을 먹었다. 수령을 허수아비로 세우고 고을을 장악할까? (악명 +20 · 민심 -10)`,['장악한다','아직 아니다']);if(k)return;
  c.owner='player';c.mind=clamp((c.mind||50)-10,0,100);p.notor=(p.notor||0)+20;p.fame=(p.fame||0)+10;const r0=c.gangNpc;if(r0){r0.men=0;c.gangNpc=null;}UI.layout=null;try{if(typeof HEX!=='undefined'&&HEX)hexOwners(true);}catch(e){}
  sfx('victory');await say(`${c.name} 수령은 이제 내 말 한마디에 움직이는 허수아비다. 겉으로는 조정의 고을이지만 실제 주인은 ${p.gang.n}이다. 고을이 내 영지가 되었다!`);refresh();}
{const _ba11=bActions;bActions=function(id,c){let A=_ba11.apply(this,arguments);try{const p=G.p;const night=isNightT();
  if(id==='gwana'&&!night&&c.owner!=='player'){A.push({l:'현상수배',note:'현상금 사냥',fn:()=>bountyWin()},{l:`관아 뇌물`,note:`아전에게${bribeShield(c)?' — 포졸이 눈감아 주는 중':''}`,fn:()=>gwanaBribe(c)});
    if(crime().wanted)A.push({l:'수배 기록 지우기',fn:()=>clearWanted(c),note:'뇌물 — 관아에 뇌물을 넉넉히 먹여 둔 고을에서만'});
    if(takeoverOk(c))A.push({l:'도시 장악 — 수령을 허수아비로 세운다',fn:()=>takeover(c),danger:1});}
  if(id==='gwana'&&!night&&c.owner==='player')A.push({l:'현상수배',note:'현상금 사냥',fn:()=>bountyWin()});
  if(id==='gamble'){if(!p.gang)A.unshift({l:'깡패 조직 결성',fn:()=>gangForm(c),note:'건달 100명 · 500냥 — 「부대」에 깡패 조직으로 올라간다 · 악명 +5'});else A.unshift({l:'건달 더 모으기',fn:()=>gangRecruit(c),note:`100명 · 300냥 — 지금 ${fmt(gangMenIn(c.id))}명`},{l:`${p.gang.n} 조직 현황`,fn:()=>gangWin()});}
  if(p.gang&&GANG_B.includes(id)&&!(id==='gamble'&&false)){const T=myTurf(c.id);if(!T.includes(id))A.push({l:`자릿세 뜯기`,note:`${p.gang.n} ${fmt(gangMenIn(c.id))}명`,fn:()=>extortGangBusiness(c,id),danger:1,note:(()=>{const r0=rival(c);return r0&&r0.turf.includes(id)?`${jo(String(r0.n==null?'':r0.n),'이')} 봐주는 집 — 싸움이 날 수 있다`:'악명 +3';})()});
    else if(!myOwn(c.id).includes(id))A.push({l:'건물 소유권 빼앗기',note:'조직원 200명 이상',fn:()=>seizeShop(c,id),danger:1,note:'자릿세 3배 · 원래 조직이 쳐들어온다'});}
  }catch(e){console.error(e);}return A;};}
/* ----- 마을에서 위험: 수배범을 알아본다 · 악명 높은 자 · 통금 순라군 ----- */
function townRisk(c){if(!c||c.owner==='player'&&!crime().wanted)return null;if(bribeShield(c))return null;const p=G.p;
  if(wantedIn(c)&&Math.random()<0.15)return()=>wantedChase(c);
  if((p.notor||0)>=80&&Math.random()<0.06)return()=>caughtByPolice(c,'"악명 높은 자를 잡아들이라"는 사또의 명에',2);
  if(isNightT()&&Math.random()<((p.notor||0)>=50?0.12:0.07))return()=>caughtByPolice(c,'통금 시각에 돌아다니다가 순라군에게 걸렸다.',1);return null;}
{const _ob3=openBuilding;openBuilding=function(id,quiet){try{if(!quiet&&!UI.busy&&G&&G.p&&id!=='home'){const ev=townRisk(G.cities[G.p.city]);if(ev){ev();return;}}}catch(e){}return _ob3.apply(this,arguments);};}
{const _tw2=talkWalker;talkWalker=async function(w){try{if(!UI.busy&&G&&G.p){const ev=townRisk(G.cities[G.p.city]);if(ev)return ev();}}catch(e){}return _tw2.apply(this,arguments);};}


/* ===== 회차 · 직업 개방 · 승리 조건 · 직업별 이벤트 · 조련사(동물 부대) ===== */
PROFS.push({id:'trainer',n:'조련사',g:'무인',fixed:{hp:85,cha:70},fields:['animal'],d:'짐승을 길들인다. 사냥터에서 늑대·멧돼지·곰·호랑이를 사로잡고, 시장에서 사냥개·고양이·매를 사들여 동물 부대를 꾸린다.'});
{const t=PROFS.find(p=>p.id==='taoist');if(t)t.d='약초를 캐고 점을 쳐 소문을 꿰뚫는다. 명산에서 선인을 만날 확률이 30배.';}
const META_KEY='joseon-meta';
function metaGet(){try{const m=JSON.parse(localStorage.getItem(META_KEY)||'null');if(m&&typeof m==='object'){const r=Object.assign({wins:[],runs:0,all:false},m);if(!r.v2){r.v2=1;r.runs=0;r.all=false;r.lastDays=0;try{localStorage.setItem(META_KEY,JSON.stringify(r));}catch(e){}}return r;}}catch(e){}return{wins:[],runs:0,all:false,v2:1};}
/* 사용자 요청(11/18): 회차 = 앞 판을 30일 넘게 한 뒤 새로 시작할 때 하나 는다 (다시 시작만 하면 안 센다). 예전에 센 회차는 한 번 0으로 */
const RUN_DAYS=30;
function metaSet(m){try{localStorage.setItem(META_KEY,JSON.stringify(m));}catch(e){}}
const UNLOCK_ORDER=['서민','노동','상인','바다','뒷골목','무인','특수'];
const PROF_SPECIAL=['trainer','taoist'];
function profGroupKey(p){return PROF_SPECIAL.includes(p.id)?'특수':p.g;}
/* 사용자 요청(11/18): 직업은 회차로 연다 — 1회차 서민·노동·상인·바다·예인 · 2회차 과학자·전문직 · 3회차 무인 · 4회차 뒷골목 · 5회차 조련사·도사 */
const RUN_UNLOCK={'서민':1,'노동':1,'상인':1,'바다':1,'예인':1,'과학자':2,'전문직':2,'무인':3,'뒷골목':4,'특수':5};
function unlockedGroups(m){m=m||metaGet();if(m.all)return null;const r=(m.runs||0)+1;return new Set(Object.keys(RUN_UNLOCK).filter(g=>RUN_UNLOCK[g]<=r));}
function profUnlocked(id){const p=profById(id);if(!p)return false;const s=unlockedGroups();return !s||s.has(profGroupKey(p));}
function profUnlockAt(p){return RUN_UNLOCK[profGroupKey(p)]||1;}
function groupLabel(k){return k==='특수'?'조련사·도사':k;}

/* ---------- 캐릭터 생성: 기본 이름 「낯선이」, 도착지는 늘 무작위, 잠긴 직업 ---------- */
{const _ic=initCC;initCC=function(){_ic.apply(this,arguments);CC.name='낯선이';CC.start='random';if(!profUnlocked(CC.prof)){CC.prof='chem';rollStats();}};}
{const _rz=randomizeCC;randomizeCC=function(){const nm=CC.name;_rz.apply(this,arguments);CC.name=nm||'낯선이';CC.start='random';if(!profUnlocked(CC.prof)){CC.prof=pick(PROFS.filter(p=>profUnlocked(p.id))).id;rollStats();}};}
{const _rc=renderCreate;renderCreate=function(){if(!profUnlocked(CC.prof)){CC.prof='chem';CC.techsCustom=false;rollStats();}CC.start='random';_rc.apply(this,arguments);try{const el=$('#create');
  const st=el.querySelector('#cc-start');if(st){const lab=st.closest('label');lab.innerHTML='도착 지점<span class="fixv" style="display:block;margin-top:4px">무작위 — 조선 고을 가운데 한 곳에 떨어진다</span>';}
  const nm=el.querySelector('#cc-name');if(nm){nm.placeholder='낯선이';nm.title='원하는 이름으로 바꿀 수 있다';}
  el.querySelectorAll('.pbtn[data-prof]').forEach(b=>{const p=profById(b.dataset.prof);if(profUnlocked(p.id))return;const n=profUnlockAt(p);b.disabled=true;b.classList.add('locked');b.style.opacity='.42';b.style.cursor='not-allowed';b.title=`${n}회차에 열린다`;b.innerHTML=`${p.n}<small style="display:block;font-size:10px">${n}회차</small>`;});
  const m=metaGet();const U=unlockedGroups(m);const box=el.querySelector('.cr-prof h3');if(box){const d=document.createElement('p');d.className='note';d.id='cc-meta';
    const nextG=U?Object.keys(RUN_UNLOCK).sort((a,b)=>RUN_UNLOCK[a]-RUN_UNLOCK[b]).find(g=>!U.has(g)):null;
    d.innerHTML=`<b>${m.runs+1}회차</b> · 지금까지 승리 ${m.wins.length}회${m.all?' · <b>치트: 모든 직업·모든 기술·능력치 자유·현대 물건 제한 없음</b>':nextG?` · 다음에 열릴 직업: <b>${groupLabel(nextG)}</b> · ${RUN_UNLOCK[nextG]}회차`:' · 모든 직업이 열렸다'}<br><small>회차마다 직업이 열린다: 1회차 서민·노동·상인·바다·예인 · 2회차 과학자·전문직 · 3회차 무인 · 4회차 뒷골목 · 5회차 조련사·도사. 치트(물결표 왼쪽 키)는 처음부터 모든 직업·모든 기술·능력치 자유·현대 물건 제한 없음.</small><br><button class="btn sm" id="cc-allprof">${m.all?'테스트 모드 끄기':'테스트 모드'}</button><br><small>모든 직업·모든 기술·능력치 자유·물건 제한 없음·돈 1천만 냥</small>`;
    box.after(d);const ab=d.querySelector('#cc-allprof');ab&&ab.addEventListener('click',()=>{const mm=metaGet();mm.all=!mm.all;metaSet(mm);renderCreate();});}
 }catch(e){console.error(e);}};}
window.addEventListener('keydown',e=>{if(e.key!=='`'&&e.code!=='Backquote')return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const cr=$('#create');if(cr&&!cr.hidden&&cr.offsetParent!==null)setTimeout(()=>renderCreate(),0);});
{const _sg=startGame;startGame=function(){CC.start=(CC.era==='allstar'&&CC.prof==='king')?'hanyang':'random';/* 1201: 조선국왕전 왕은 한양 궁궐에서 */if(!profUnlocked(CC.prof))CC.prof='chem';const r=_sg.apply(this,arguments);try{const m=metaGet();if(m.all){for(const t of TECHS)if(!G.p.techs.includes(t.id))G.p.techs.push(t.id);G.p.money=10000000;}if((m.lastDays||0)>=RUN_DAYS)m.runs=(m.runs||0)+1;m.lastDays=0;metaSet(m);G.p.run=m.runs;expMark();}catch(e){}return r;};}
{const _md=monthly;monthly=function(){const r=_md.apply(this,arguments);try{const m=metaGet();m.lastDays=G.p.days||0;metaSet(m);}catch(e){}return r;};}

/* ---------- 탐험 기록 ---------- */
function expS(){const p=G.p;if(!p.exp)p.exp={c:{},b:{}};return p.exp;}
function expMark(){if(!G||!G.p)return;const E=expS();if(G.p.city)E.c[G.p.city]=1;}
const EXP_B0=['gwana','market','tavern','smith','cloth','pharmacy','dojo','academy','gamble','workshop','port','hunt','mansion','slum','prison','barracks'];
function expBTypes(){const have=new Set();for(const c of Object.values(G.cities))for(const b of c.bld||[])have.add(b);return EXP_B0.filter(b=>have.has(b));}
function expCities(){return CITY_DEF.map(d=>d[0]).filter(id=>G.cities[id]);}
{const _ob=openBuilding;openBuilding=function(id,quiet){try{if(G&&G.p){const closed=typeof isNightT==='function'&&isNightT()&&typeof NIGHT_OPEN!=='undefined'&&!NIGHT_OPEN.includes(id)&&!NIGHT_ROB.includes(id);if(!closed)expS().b[id]=1;expMark();}}catch(e){}return _ob.apply(this,arguments);};}

/* ---------- 승리 조건 ---------- */
const WIN_T={conquest:'정복 승리',science:'과학 승리',culture:'문화 승리',dark:'암흑가 승리',explore:'탐험 승리'};
const SCI_F=0.9,CUL_FAME=2000,CUL_MIND=70,DARK_N=5;
function vicProg(){const p=G.p;const kc=Object.values(G.cities).filter(c=>typeof inKorea==='function'?inKorea(c):c.nation==='joseon');
  const mind=kc.length?Math.round(kc.reduce((a,c)=>a+(c.mind||0),0)/kc.length):0;const took=Object.values(G.cities).filter(c=>c.gangTook&&c.owner==='player').length;
  const E=expS();const cs=expCities();const cv=cs.filter(id=>E.c[id]).length;const wv=WCITIES.filter(w=>wcState(w.id).vis).length;const bt=expBTypes();const bv=bt.filter(b=>E.b[b]).length;const sciN=Math.ceil(TECHS.length*SCI_F);
  return{conquest:{ok:!!(G.flags.endHegDone||G.hegemony),txt:`동아시아의 모든 고을을 차지한다 (지금 ${Object.values(G.cities).filter(c=>c.owner==='player').length} / ${Object.keys(G.cities).length}곳)`},
    science:{ok:p.techs.length>=sciN,txt:`기술 ${p.techs.length} / ${sciN}종 (전체의 ${Math.round(SCI_F*100)}%)`},
    culture:{ok:(p.fame||0)>=CUL_FAME&&mind>=CUL_MIND,txt:`명성 ${fmt(p.fame||0)} / ${fmt(CUL_FAME)} · 한반도 고을 평균 민심 ${mind} / ${CUL_MIND}`},
    dark:{ok:took>=DARK_N,txt:`깡패 조직으로 장악한 고을 ${took} / ${DARK_N}곳`},
    explore:{ok:cv>=cs.length&&wv>=WCITIES.length&&bv>=bt.length,txt:`동아시아 고을 방문 ${cv} / ${cs.length} · 세계 도시 방문 ${wv} / ${WCITIES.length} · 건물 종류 들어가 보기 ${bv} / ${bt.length}`}};}
function recordWin(type){const m=metaGet();const before=unlockedGroups(m);m.wins.push({t:type,y:G.y,n:G.p.name,prof:G.p.prof,at:Date.now()});metaSet(m);const after=unlockedGroups(m);
  if(!before||!after)return'';const add=[...after].filter(g=>!before.has(g));return add.length?` 다음 회차부터 새 직업이 열린다: 「${add.map(groupLabel).join(', ')}」.`:'';}
{const _en=ending;ending=function(title,text,cont){try{const type=title==='동아시아의 패자'||title==='세계 제국'?'conquest':Object.keys(WIN_T).find(k=>WIN_T[k]===title);
  if(type&&G&&G.flags&&!G.flags['won_'+type]){G.flags['won_'+type]=1;if(type==='conquest')G.flags.endHegDone=1;text=(text||'')+recordWin(type);}}catch(e){console.error(e);}return _en.call(this,title,text,cont);};}
{const _ce=checkEnd;checkEnd=async function(){const r=await _ce.apply(this,arguments);try{if(!G||!G.p||UI._vicBusy)return r;const P=vicProg();
  const T={science:`${G.p.name}의 손에서 깨어난 지식이 조선을 몇 백 년 앞으로 끌어올렸다. 증기와 전기의 시대가 이 땅에서 먼저 열렸다.`,
   culture:`팔도 어디를 가도 ${G.p.name}의 이름을 노래한다. 칼이 아니라 마음으로 나라를 바꾼 사람으로 역사에 남았다.`,
   dark:`관아의 수령들은 허수아비, 장터의 주인은 ${G.p.gang?G.p.gang.n:'조직'}. 밤의 조선은 ${G.p.name}의 것이다.`,
   explore:`동아시아의 모든 고을과 세계의 모든 도시를 밟고, 집집마다 문을 두드렸다. ${G.p.name}만큼 넓은 세상을 본 조선 사람은 없다.`};
  for(const k of ['science','culture','dark','explore']){if(P[k].ok&&!G.flags['won_'+k]){UI._vicBusy=true;try{await ending(WIN_T[k],T[k],true);}finally{UI._vicBusy=false;}break;}}}catch(e){console.error(e);}return r;};}
{const _to=takeover;takeover=async function(c){const r=await _to.apply(this,arguments);try{if(c&&c.owner==='player'&&G.p.gang)c.gangTook=1;}catch(e){}return r;};}
function vicHTML(){const P=vicProg();const m=metaGet();const U=unlockedGroups(m);
  return`<h4>승리 조건</h4><table class="tbl">${Object.keys(WIN_T).map(k=>`<tr><td><b>${WIN_T[k]}</b>${G.flags['won_'+k]?' <span class="tag lo">달성</span>':P[k].ok?' <span class="tag">곧 달성</span>':''}</td><td><small>${P[k].txt}</small></td></tr>`).join('')}</table>
   <p class="note">${G.p.run||m.runs}회차 · 지금까지 승리 ${m.wins.length}회 · 열린 직업군: ${U?[...U].map(groupLabel).join(', '):'전부 (치트)'}${m.wins.length?`<br>기록: ${m.wins.slice(-6).map(w=>`${WIN_T[w.t]||w.t}(${w.n}, ${w.y}년)`).join(' · ')}`:''}</p>`;}
{const _sw=settingsWin;settingsWin=function(){_sw.apply(this,arguments);try{if(!G||!G.p)return;const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body||body.querySelector('#st-vic'))return;
  const d=document.createElement('div');d.id='st-vic';d.innerHTML=vicHTML();   /* 12/09 사용자 지시: 옵션의 이름 바꾸기 칸·단추 없앰(캐릭터 만들기의 처음 이름 정하기는 그대로) */
  const cb=body.querySelector('#st-cheatbox');body.insertBefore(d,cb||null);
  if(cb&&!cb.querySelector('#st-allprof')){const m=metaGet();const x=document.createElement('label');x.style.cssText='display:flex;gap:6px;align-items:center;margin-top:6px';x.innerHTML=`<input type="checkbox" id="st-allprof"${m.all?' checked':''}> 모든 직업 개방 (새 게임 직업 선택에서 잠금 없음)`;cb.appendChild(x);
    x.querySelector('input').addEventListener('change',e=>{const mm=metaGet();mm.all=e.target.checked;metaSet(mm);toast(e.target.checked?'모든 직업을 열었다':'직업 잠금을 되돌렸다');});}
 }catch(e){console.error(e);}};}

/* ---------- 도사: 선인 만날 확률 30배 (점괘가 맞으면 다음 한 번은 반드시) ---------- */
function sgMul(){return G&&G.p&&G.p.prof==='taoist'?30:1;}

/* ---------- 조련사: 동물 부대 ---------- */
const BEASTS={
 dog:{n:'사냥개',src:'market',buy:40,feed:3,pow:0.9,cls:'cav',cap:500,d:'빠르고 사납다. 사냥 수입이 오른다.'},
 cat:{n:'고양이',src:'market',buy:10,feed:1,pow:0.15,cls:'bow',cap:300,d:'군량 쥐를 잡고, 머무는 고을 위생을 올린다.'},
 hawk:{n:'매',src:'market',buy:120,feed:4,pow:0.6,cls:'bow',cap:100,d:'하늘에서 덮친다. 사냥 수입이 오르고 산적을 미리 본다.'},
 wolf:{n:'늑대',src:'hunt',feed:5,pow:1.4,cls:'cav',cap:200,diff:32,pack:[2,6],d:'무리 지어 싸운다.'},
 boar:{n:'멧돼지',src:'hunt',feed:6,pow:1.7,cls:'spear',cap:200,diff:38,pack:[2,5],d:'돌격하면 창병도 쓰러진다.'},
 bear:{n:'곰',src:'hunt',feed:30,pow:4.5,cls:'shield',cap:30,diff:62,pack:[1,1],d:'한 마리가 장정 다섯 몫을 한다.'},
 tiger:{n:'호랑이',src:'hunt',feed:40,pow:7,cls:'shield',cap:20,diff:82,pack:[1,1],d:'산군(山君). 적이 보기만 해도 흩어진다.'}};
function beasts(){const p=G.p;if(!p.beasts)p.beasts={};for(const k in BEASTS)if(p.beasts[k]==null)p.beasts[k]=0;return p.beasts;}
function beastTotal(){const B=beasts();return Object.values(B).reduce((a,b)=>a+b,0);}
function beastFeed(){const B=beasts();return Object.keys(BEASTS).reduce((a,k)=>a+B[k]*BEASTS[k].feed,0);}
function isTrainer(){return G&&G.p&&G.p.prof==='trainer';}
function beastMul(){return isTrainer()?1+Math.min(0.5,eff('cha')/200):0.7;}
{const _os=ourSquads;ourSquads=function(){const sq=_os.apply(this,arguments);try{const B=beasts();for(const k in BEASTS)if(B[k]>0)sq.push({key:'b_'+k,n:`${BEASTS[k].n} 무리`,cls:BEASTS[k].cls,men:B[k],pow:BEASTS[k].pow*beastMul(),img:'e_tiger'});}catch(e){}return sq;};}
{const _al=applyOurLosses;applyOurLosses=function(ours){_al.apply(this,arguments);try{const B=beasts();for(const s of ours||[])if(s.key&&s.key.startsWith('b_')){const k=s.key.slice(2);if(k in B)B[k]=Math.max(0,Math.round(s.men));}}catch(e){}};}
async function beastBuy(c){const p=G.p;if(!isTrainer()){toast('조련사만 짐승을 다룰 수 있다');return;}if(UI.busy&&UI.act==null)return;UI.busy=true;closeWin();try{const B=beasts();
  const L=Object.entries(BEASTS).filter(([k,b])=>b.src==='market');const k=await ask('장터 한쪽 짐승전. 무엇을 사들일까?',[...L.map(([k,b])=>({l:`${b.n} 10마리 — ${fmt(b.buy*10)}냥`,note:`지금 ${B[k]}마리 · 한 마리 월 사료 ${b.feed}냥 · ${b.d}`,dis:p.money<b.buy*10||B[k]+10>b.cap})),'그만둔다'],{n:'짐승 장수',seed:777,sex:'m',age:50});
  if(k>=L.length)return;const[id,b]=L[k];p.money-=b.buy*10;B[id]+=10;sfx('coin');await say(`${b.n} 10마리를 데려왔다. 금세 내 손짓을 알아듣는다. (${b.n} ${B[id]}마리)`);}finally{UI.busy=false;refresh();}}
async function beastCatch(c){const p=G.p;if(!isTrainer()){toast('조련사만 짐승을 길들일 수 있다');return;}if(UI.busy&&UI.act==null)return;const B=beasts();
  const L=Object.entries(BEASTS).filter(([k,b])=>b.src==='hunt');UI.busy=true;closeWin();let k;try{k=await ask('사냥터 깊숙이 들어가 짐승을 사로잡아 길들인다. (하루 · 체력 25) 무엇을 노릴까?',[...L.map(([k,b])=>({l:`${b.n} 사로잡기`,note:`지금 ${B[k]}마리 · 위험 ${b.diff>=60?'매우 큼':b.diff>=35?'큼':'보통'} · 월 사료 ${b.feed}냥`,dis:B[k]>=b.cap})),'그만둔다']);}finally{UI.busy=false;}
  if(k>=L.length)return;if(!(await useDay(25)))return;if(!UI._pact)await spend(1,25);/*C-025 1207: useDay 는 검사뿐 — pAct 밖이면 하루·체력25 를 여기서 한 번만 차감(pAct 안이면 pAct 가 차감, 이중 차감 금지)*/UI.busy=true;try{const[id,b]=L[k];const found=Math.random()<(id==='tiger'?0.45:id==='bear'?0.6:0.85);
   if(!found){await say(`하루 종일 ${b.n} 흔적을 쫓았지만 놓치고 말았다.`);return;}
   const tame=Math.random()<Math.min(0.92,0.35+eff('cha')/160+eff('str')/250-(b.diff-30)/160);
   if(tame){const n=R(b.pack[0],b.pack[1]);B[id]=Math.min(b.cap,B[id]+n);sfx(id==='tiger'?'tiger':'boar');grow('cha',0.6);await say(`${b.n}${n>1?` ${n}마리`:''}의 눈을 오래 마주 보았다. 이윽고 고개를 숙인다. 길들였다! (${b.n} ${B[id]}마리)`);if(id==='tiger')p.fame+=15;}
   else{await say(`${b.n}${jo(b.n,'이').slice(b.n.length)} 사납게 덤벼든다!`);const ok=await fight(b.diff,id==='tiger'?'범':b.n);await say(ok?'겨우 쫓아 버렸지만 길들이지는 못했다.':`${b.n}에게 크게 다쳤다...`);}
  }finally{UI.busy=false;refresh();}}
function beastWin(){const p=G.p;const B=beasts();const draw=()=>{openWin('동물 부대',`<p class="sub">${isTrainer()?'조련사가 길들인 짐승들. 싸움이 나면 내 군대와 함께 뛰어든다.':'조련사가 아니면 짐승이 말을 잘 듣지 않는다 (전투력 70%).'} 총 ${fmt(beastTotal())}마리 · 월 사료 ${fmt(beastFeed())}냥</p>
   <table class="tbl">${Object.entries(BEASTS).map(([k,b])=>`<tr><td><b>${b.n}</b><small>${b.d}</small></td><td>${fmt(B[k])} / ${b.cap}마리<small>전투력 ${b.pow} · 사료 ${b.feed}냥</small></td><td><small>${b.src==='market'?'시장에서 사들인다':'사냥터에서 사로잡는다'}</small></td><td><button data-rel="${k}"${B[k]?'':' disabled'}>${b.cap<=30?'1마리':'10마리'} 풀어 준다</button></td></tr>`).join('')}</table>
   <p class="note">사냥개·매가 있으면 사냥 수입이 오르고, 고양이가 20마리 넘으면 머무는 고을의 위생이 달마다 오른다. 사료값을 못 내면 짐승들이 달아난다.</p>`,w=>{w.querySelectorAll('[data-rel]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.rel;B[k]=Math.max(0,B[k]-(BEASTS[k].cap<=30?1:10));toast(`${jo(String(BEASTS[k].n==null?'':BEASTS[k].n),'을')} 산으로 돌려보냈다`);draw();}));});};draw();}
{const _cwb=corpsWin;corpsWin=function(){_cwb.apply(this,arguments);try{if(!isTrainer()&&!beastTotal())return;const w=$('#win');const t=w&&w.querySelector('table.corps');if(!t||t.querySelector('[data-go2="beast"]'))return;
  const tr=document.createElement('tr');tr.innerHTML=`<td><b>동물 부대</b><small>조련사가 길들인 짐승들. 싸움에 함께 나선다.</small></td><td>${fmt(beastTotal())}마리<small>나를 따라다님</small></td><td><small>월 사료 ${fmt(beastFeed())}냥</small></td><td class="tb"><div class="tb-row"><button data-go2="beast">관리 →</button></div></td>`;t.appendChild(tr);
  tr.querySelector('[data-go2="beast"]').addEventListener('click',()=>beastWin());}catch(e){console.error(e);}};}
{const _bab=bActions;bActions=function(id,c){let A=_bab.apply(this,arguments);try{if(isTrainer()&&!(typeof isNightT==='function'&&isNightT())){
  if(id==='hunt')A.unshift({l:'짐승 사로잡아 길들이기',note:'조련사',fn:()=>beastCatch(c),note:'늑대·멧돼지·곰·호랑이'});
  if(id==='market')A.push({l:'짐승전 — 사냥개·고양이·매 사들이기',fn:()=>beastBuy(c)});
  if(id==='hunt'||id==='market')A.push({l:'동물 부대 살펴보기',fn:()=>beastWin()});}}catch(e){console.error(e);}return A;};}
{const _ht=hunt;hunt=async function(){const m0=G.p.money;const r=await _ht.apply(this,arguments);try{const B=beasts();const gain=G.p.money-m0;if(gain>0&&(B.dog>=10||B.hawk>=1)){const add=Math.round(gain*((B.dog>=10?0.3:0)+(B.hawk>=1?0.2:0))*(isTrainer()?1:0.5));if(add>0){G.p.money+=add;toast(`사냥개·매가 몰아 준 덕에 ${fmt(add)}냥 더 벌었다`);}}}catch(e){}return r;};}
function beastMonthly(){const p=G.p;const B=beasts();if(!beastTotal())return;const f=beastFeed();
  if(p.money>=f){p.money-=f;G.news.push(`· 동물 부대 사료값 ${fmt(f)}냥`);}else{for(const k in B)B[k]=Math.floor(B[k]*0.7);G.news.push('!사료값을 대지 못해 짐승들이 굶주리다 셋에 하나꼴로 달아났다.');}
  if(B.cat>=20){const c=G.cities[p.city];if(c){c.san=clamp((c.san||0)+1,0,100);}}}

/* ---------- 직업별 이벤트 ---------- */
function pevTech(fields){const p=G.p;const L=TECHS.filter(t=>!p.techs.includes(t.id)&&!(p.known||[]).includes(t.id)&&(!fields||t.f.some(f=>fields.includes(f)))).sort((a,b)=>a.t-b.t);if(!L.length)return null;const t=pick(L.slice(0,5));(p.known=p.known||[]).push(t.id);return t;}
function pevStat(k,n){const p=G.p;p.st[k]=clamp(p.st[k]+n,1,100);}
function pevCity(){return G.cities[G.p.city];}
const NPC=(n,sex,age)=>({n,seed:[...n].reduce((a,ch)=>a*31+ch.charCodeAt(0),7)%1e9,sex:sex||'m',age:age||45});
async function pevVoyage(big){const p=G.p;const L=WCITIES.filter(w=>!wcState(w.id).vis);const w=pick(L.length?L:WCITIES);const days=R(45,100);
  await say(`돛을 올렸다. 바다는 끝이 없었다. 계절이 바뀌는 동안 배는 ${WRG[w.rg]}의 ${w.n}에 닿았다.`);await passDays(days);
  const s=wcState(w.id);s.vis=true;s.trips=(s.trips||0)+1;wexp()[w.rg]=1;const pay=R(150,400)*(big?3:1);p.money+=pay;grow('int',1);grow('spe',0.6);p.fame+=big?12:5;
  await say(`${w.n}의 거리에는 ${(w.g||[]).slice(0,2).join('·')||'낯선 물건'}이 넘쳐 났다. 낯선 말, 낯선 옷… 다시 조선 땅을 밟았을 때 품삯 ${fmt(pay)}냥과 넓어진 눈이 남았다. (${days}일 · 세계 도시 ${w.n} 방문)`);}
const PEV=[
 /* 과학자 */
 {id:'sci_dream',g:['과학자'],run:async()=>{const p=G.p;const t=pevTech(profById(p.prof).fields);if(!t){pevStat('int',2);await say('밤새 현대의 교과서를 떠올리며 끄적였다. 지력 +2');return;}await say(`꿈속에서 대학 강의실이 또렷이 보였다. 칠판 가득 적힌 「${t.n}」의 원리… 잠에서 깨자마자 붓을 들어 받아 적었다. (기억해 낸 기술: ${t.n})`);}},
 {id:'sci_debate',g:['과학자','전문직'],run:async()=>{const p=G.p;const k=await ask('서원 유생 하나가 소리친다. "땅이 둥글고 해 둘레를 돈다니, 성현을 모독하는 망발이로다!" 사람들이 몰려든다.',['실험으로 보여 준다 (지력)','웃으며 물러선다'],NPC('서원 유생'));
   if(k===1){grow('cha',0.5);await say('괜한 다툼은 피했다. "허허, 그런가 보오." 매력 소폭 상승');return;}const ok=Math.random()<0.3+eff('int')/150;if(ok){p.fame+=15;pevStat('int',1);await say('그림자 길이와 우물 속 햇빛으로 증명해 보이자 유생들이 입을 다물었다. 소문이 퍼진다. 명성 +15');}else{p.fame=Math.max(0,p.fame-5);await say('설명이 어려웠는지 사람들이 고개를 젓는다. "요상한 소리만 하는구먼." 명성 -5');}}},
 {id:'chem_ore',prof:['chem'],run:async()=>{const p=G.p;const m=R(120,350);p.money+=m;await say(`산기슭에서 누런 돌가루 냄새가 났다. 유황이다! 약재상과 화약 장인에게 넘기니 ${fmt(m)}냥이 들어왔다.`);}},
 {id:'phys_storm',prof:['phys'],run:async()=>{const p=G.p;const k=await ask('마른하늘에 벼락이 쳐 정자나무가 갈라졌다. 마을 사람들이 "용왕님 노하셨다"며 굿판을 벌이려 한다.',['피뢰침 원리를 설명하고 쇠막대를 세워 준다','굿판 구경이나 한다']);
   if(k===0){p.fame+=10;const c=pevCity();c.mind=clamp((c.mind||50)+4,0,100);pevStat('int',1);await say('지붕 위에 쇠막대를 세우고 땅에 줄을 묻었다. 다음 벼락은 막대로 떨어졌고, 마을이 술렁였다. 명성 +10 · 민심 +4');}else await say('징 소리, 장구 소리. 굿판 떡이나 얻어먹었다.');}},
 {id:'eng_bridge',prof:['eng'],run:async()=>{const p=G.p;const c=pevCity();const k=await ask(`${c.name} 앞 개울 다리가 장마에 무너졌다. 고을 아전이 쩔쩔맨다.`,['아치 다리를 설계해 준다 (사흘)','지나친다'],NPC('고을 아전'));
   if(k)return;await spend(3,20);c.road=clamp((c.road||20)+6,0,100);const m=R(150,300);p.money+=m;p.fame+=12;await say(`돌을 쐐기 모양으로 깎아 쌓은 무지개다리가 섰다. 품삯 ${fmt(m)}냥 · 도로 +6 · 명성 +12`);}},
 {id:'craft_jewel',prof:['craft'],run:async()=>{const p=G.p;const m=R(200,500);p.money+=m;await say(`대갓집 마님이 대대로 내려온 금비녀가 부러졌다며 찾아왔다. 이음매도 보이지 않게 고쳐 주니 ${fmt(m)}냥을 쥐여 주며 "솜씨가 귀신같소" 한다.`);const f=pick(familiesNow());if(f)G.favor[f[0]]=(G.favor[f[0]]||0)+3;}},
 {id:'bio_food',prof:['bio','physio'],run:async()=>{const c=pevCity();c.san=clamp((c.san||20)+6,0,100);G.p.fame+=8;await say(`잔칫집 음식을 먹은 사람들이 줄줄이 배탈이 났다. 끓인 물과 손 씻기, 상한 음식 골라내기를 가르치자 더는 앓는 사람이 없었다. ${c.name} 위생 +6 · 명성 +8`);}},
 {id:'animal_cow',prof:['animal','trainer'],run:async()=>{const p=G.p;const c=pevCity();const m=R(60,160);p.money+=m;c.mind=clamp((c.mind||50)+3,0,100);await say(`이웃 농가의 소가 배가 부풀어 쓰러졌다. 고창증이다. 위에 가스를 빼 주자 소가 벌떡 일어선다. 농부가 ${fmt(m)}냥과 쌀 한 말을 내놓는다. 민심 +3`);}},
 {id:'agri_drought',prof:['agri'],run:async()=>{const c=pevCity();const k=await ask(`${c.name}에 가뭄이 들어 모가 타들어 간다. 농부들이 하늘만 쳐다본다.`,['물 대는 법과 가뭄에 강한 작물을 가르친다','어쩔 수 없다']);if(k)return;c.agri=clamp((c.agri||30)+4,0,100);c.mind=clamp((c.mind||50)+6,0,100);G.p.fame+=10;await say('두레박 대신 용두레를 짜고 조·수수를 심게 했다. 그해 고을은 굶지 않았다. 농업 +4 · 민심 +6 · 명성 +10');}},
 /* 전문직 */
 {id:'doc_plague',prof:['doctor','physio'],run:async()=>{const p=G.p;const c=pevCity();const k=await ask(`${c.name} 변두리에 열병이 돈다. 사람들이 문을 걸어 잠그고 환자를 내다 버린다.`,['직접 들어가 치료한다 (닷새 · 체력 30)','소문만 듣고 피한다'],NPC('울먹이는 아낙','f',35));
   if(k){await say('발길을 돌렸다. 뒤에서 울음소리가 오래 들렸다.');return;}await spend(5,30);c.san=clamp((c.san||20)+8,0,100);c.mind=clamp((c.mind||50)+10,0,100);p.fame+=25;grow('int',0.8);await say('격리 움막을 세우고 끓인 물과 미음을 먹였다. 스무 명 가운데 열여섯이 살아났다. 사람들이 "활인(活人) 의원"이라 부른다. 명성 +25 · 민심 +10');}},
 {id:'doc_yangban',prof:['doctor'],run:async()=>{const p=G.p;const m=R(250,600);p.money+=m;await say(`판서 댁 노마님이 위독하다며 가마가 왔다. 진맥하고 처방하니 사흘 만에 미음을 드신다. 사례 ${fmt(m)}냥.`);const f=pick(familiesNow());if(f)G.favor[f[0]]=(G.favor[f[0]]||0)+5;}},
 {id:'mem_book',prof:['memory'],run:async()=>{const t=pevTech(null);pevStat('int',1);await say(`책방 구석에서 펼쳐 본 낡은 의궤 한 권. 한 번 훑었을 뿐인데 한 글자도 빠짐없이 머리에 박혔다.${t?` 덕분에 「${t.n}」의 실마리가 떠올랐다.`:''} 지력 +1`);}},
 {id:'mem_cards',prof:['memory','gambler'],run:async()=>{const p=G.p;const k=await ask('놀이판에서 투전 패가 몇 번 돌자 모든 패가 머릿속에 들어온다. 준비금이 꽤 크다.',['판을 쓸어 담는다','그냥 구경만 한다']);if(k)return;const m=R(200,700);if(Math.random()<0.8){p.money+=m;p.notor=(p.notor||0)+3;await say(`패가 다 보인다. 준비금 ${fmt(m)}냥을 쓸어 담았다. 말판꾼들의 눈빛이 험악하다. 악명 +3`);}else{await say('너무 이기자 사내들이 칼을 뽑았다!');const ok=await fight(45,'말판꾼');if(ok){p.money+=m;await say(`쫓아 버리고 ${fmt(m)}냥을 챙겼다.`);}}}},
 /* 서민 */
 {id:'none_master',prof:['none'],run:async()=>{const p=G.p;const ks=['str','int','cha','spe','biz','cra'];const k=pick(ks);pevStat(k,3);await say(`장터 늙은 장인이 아무것도 모르는 나를 보고 혀를 차더니 "배울 생각은 있나?" 하고 붙잡아 앉혔다. 백지 같은 머리에 쏙쏙 들어온다. ${SN[k]} +3`,NPC('늙은 장인','m',68));}},
 {id:'part_rush',prof:['parttime'],run:async()=>{const p=G.p;const k=await ask('주막 주모가 발을 동동 구른다. "장날이라 손님이 미어터지는데 일손이 없소! 사흘만 도와주시오!"',['소매를 걷어붙인다 (사흘)','사양한다'],NPC('주막 주모','f',48));if(k)return;await spend(3,20);const m=R(70,140);p.money+=m;grow('spe',0.6);await say(`서빙, 설거지, 계산까지 혼자 다 해냈다. "이런 일꾼은 처음 보오!" 품삯 ${fmt(m)}냥`);}},
 {id:'wife_market',prof:['housewife'],run:async()=>{const p=G.p;const m=R(40,120);p.money+=m;grow('biz',0.6);await say(`장터에서 생선 장수와 반 시진을 흥정했다. 덤에 덤을 얹어 받고 보니 한 달 반찬값 ${fmt(m)}냥을 아꼈다.`);}},
 {id:'wife_gossip',prof:['housewife','hostess'],run:async()=>{const f=pick(familiesNow());const k=f?f[0]:null;if(k)G.favor[k]=(G.favor[k]||0)+4;pevStat('spe',1);await say(`빨래터 아낙들 수다에 끼었다. 어느 댁 며느리가 어쩌고, 누구네 혼사가 저쩌고… ${k?`${k} 집안 사정을 알게 되어 그 댁 마님과 말을 텄다. 호감 +4 ·`:''} 화술 +1`);}},
 {id:'host_secret',prof:['hostess'],run:async()=>{const p=G.p;const k=await ask('술에 취한 양반 손님이 털어놓는다. 관아 곡식을 빼돌려 팔고 있다는 것이다.',['넌지시 입막음 값을 받아 낸다','관아에 알린다','모른 척 술을 따른다'],NPC('취한 양반'));
   if(k===0){const m=R(300,700);p.money+=m;p.notor=(p.notor||0)+8;await say(`"이, 이걸 받고 입 다무시게." ${fmt(m)}냥이 든 전대가 건너왔다. 악명 +8`);if(typeof ybDislike==='function')ybDislike(pevCity(),1);}
   else if(k===1){p.fame+=15;const c=pevCity();c.mind=clamp((c.mind||50)+5,0,100);await say('비리가 드러나 곡식이 백성에게 돌아갔다. 명성 +15 · 민심 +5');if(typeof ybDislike==='function')ybDislike(c,2);}else{grow('spe',1);await say('잔을 채우며 고개만 끄덕였다. 사람 속을 하나 더 알게 되었다.');}}},
 /* 뒷골목 */
 {id:'thug_brawl',prof:['thug'],run:async()=>{const p=G.p;const k=await ask('장터 건달 셋이 어깨를 툭 친다. "어이, 처음 보는 낯짝인데 인사는 하고 다녀야지?"',['주먹으로 인사한다','고개 숙이고 지나간다'],NPC('장터 건달'));if(k)return;const ok=await fight(30+R(0,15),'건달');if(ok){const m=R(30,90);p.money+=m;p.notor=(p.notor||0)+3;await say(`셋 다 바닥에 눕혔다. "형님!" 소리와 함께 ${fmt(m)}냥이 바쳐졌다. 악명 +3`);}}},
 {id:'thug_old',prof:['thug','conman'],run:async()=>{const p=G.p;if(p.gang){const add=50;const e=corpsList().find(x=>x.k==='gang'&&x.city===p.city);if(e){e.men+=add;await say(`소문을 들은 떠돌이 건달 ${add}명이 "형님 밑에서 일하고 싶소" 하고 찾아왔다. 조직원 +${add}`);return;}}p.notor=(p.notor||0)+2;grow('str',0.5);await say('뒷골목 왈짜패가 나를 알아보고 술을 산다. 이 바닥에서 이름이 조금 났다. 악명 +2');}},
 {id:'con_medicine',prof:['conman'],run:async()=>{const p=G.p;const k=await ask('장터에서 "만병통치 신선환"을 팔면 한몫 단단히 잡을 것 같다. 콩가루에 꿀만 바르면 된다.',['약장수 판을 벌인다','관둔다']);if(k)return;const m=R(200,550);p.money+=m;p.notor=(p.notor||0)+6;await say(`북을 치고 너스레를 떠니 사람들이 줄을 선다. ${fmt(m)}냥을 긁어모았다. 악명 +6`);
   if(Math.random()<0.3&&typeof caughtByPolice==='function'){await say('그런데 산 사람 하나가 배탈이 났다며 포졸을 데리고 왔다!');await caughtByPolice(pevCity(),'가짜 약을 판 죄로',2);}}},
 {id:'con_double',prof:['conman'],run:async()=>{pevStat('spe',2);await say('주막에서 웬 선비가 "금광 지분"을 사라며 다가왔다. 수법이 나와 똑같다. 웃으며 되레 그의 술값을 물렸다. 화술 +2',NPC('수상한 선비'));}},
 /* 무인 */
 {id:'mu_challenge',prof:['martial','sword','boxer','fighter','tiger'],run:async()=>{const p=G.p;const k=await ask('떠돌이 무사 하나가 앞을 막는다. "솜씨가 있다 들었소. 한 수 겨룹시다. 지는 쪽이 이 고을을 떠나는 거요."',['칼(주먹)을 뽑는다','정중히 사양한다'],NPC('떠돌이 무사','m',36));if(k){p.fame=Math.max(0,p.fame-3);await say('"흥, 겁쟁이로군." 명성 -3');return;}const ok=await fight(55+R(0,25),'무사');if(ok){p.fame+=18;pevStat('str',1);await say('마지막 일격에 무사가 무릎을 꿇었다. "졌소… 이 은혜는 잊지 않겠소." 명성 +18 · 무력 +1');}}},
 {id:'sword_robin',prof:['sword','martial'],run:async()=>{const p=G.p;const k=await ask('의적 패의 두목이 찾아왔다. "탐관오리 창고를 털어 백성에게 나누려 하오. 칼 한 자루만 보태 주시오."',['함께한다','거절한다'],NPC('의적 두목','m',40));if(k)return;const ok=await fight(50,'관군');if(ok){const c=pevCity();c.mind=clamp((c.mind||50)+8,0,100);p.notor=(p.notor||0)+6;p.fame+=10;const m=R(150,400);p.money+=m;await say(`창고 문이 열리고 쌀가마가 골목마다 놓였다. 몫으로 ${fmt(m)}냥을 받았다. 민심 +8 · 명성 +10 · 악명 +6`);if(typeof setWanted==='function'&&Math.random()<0.25)setWanted(c,'관아 창고를 턴 의적');}}},
 {id:'tiger_hunt',prof:['tiger','trainer'],run:async()=>{const p=G.p;const c=pevCity();const k=await ask(`${c.name} 뒷산에 범이 내려와 소를 물어 갔다. 고을에서 현상금 300냥을 내걸었다.`,['범을 잡으러 간다','다른 사냥꾼에게 맡긴다'],NPC('좌수'));if(k)return;const ok=await fight(70+R(0,20),'범');if(ok){p.money+=300;p.fame+=20;await say('산등성이에서 범과 마주쳤다. 한참을 노려보다 단번에 끝냈다. 현상금 300냥 · 명성 +20');if(isTrainer()&&Math.random()<0.5){beasts().tiger++;await say('범 굴에 새끼 한 마리가 웅크리고 있었다. 데려와 길렀다. (호랑이 +1)');}}}},
 {id:'tao_omen',prof:['taoist'],run:async()=>{const p=G.p;p.sgHint=1;await say('새벽에 시초(蓍草)를 뽑아 괘를 짚었다. 「산뇌이(山雷頤)」… 깊은 산에서 귀인을 만난다는 괘다. (다음 선인 찾기는 반드시 선인을 만난다)');}},
 {id:'tao_ghost',prof:['taoist'],run:async()=>{const p=G.p;const k=await ask('흉가에 귀신이 나온다며 마을 사람들이 벌벌 떤다. 주인이 퇴마를 부탁한다.',['부적을 쓰고 들어간다','거절한다'],NPC('흉가 주인'));if(k)return;const m=R(100,300);p.money+=m;p.fame+=10;const c=pevCity();c.mind=clamp((c.mind||50)+3,0,100);await say(`밤새 경을 읽고 보니 귀신 소리의 정체는 바람 드는 벽 틈과 쥐 떼였다. 틈을 막고 고양이를 풀었다. 사례 ${fmt(m)}냥 · 명성 +10`);}},
 {id:'train_hawk',prof:['trainer'],run:async()=>{const B=beasts();B.hawk=Math.min(BEASTS.hawk.cap,B.hawk+1);await say('날개 다친 매 한 마리가 논두렁에 떨어져 있었다. 부목을 대고 고기를 먹이자 손목 위에 앉는다. (매 +1)');}},
 {id:'train_dogs',prof:['trainer'],run:async()=>{const B=beasts();const n=R(5,15);B.dog=Math.min(BEASTS.dog.cap,B.dog+n);await say(`장터를 떠돌던 들개 떼가 이빨을 드러냈다. 휘파람 한 번, 손짓 두 번. 우두머리가 꼬리를 내리자 무리가 모두 따라왔다. (사냥개 +${n})`);}},
 /* 노동 */
 {id:'wood_ginseng',prof:['wood'],run:async()=>{const p=G.p;const m=R(300,900);p.money+=m;await say(`나무를 하다 바위 그늘에서 빨간 열매를 봤다. 조심조심 흙을 헤치니… 산삼이다! 약재상이 ${fmt(m)}냥을 쳐 줬다.`);}},
 {id:'wood_fire',prof:['wood','porter'],run:async()=>{const c=pevCity();const k=await ask('마을 뒷산에 불이 났다! 바람이 마을 쪽으로 분다.',['불길 앞을 베어 방화선을 만든다 (체력 30)','짐을 싸서 피한다']);if(k){c.mind=clamp((c.mind||50)-3,0,100);await say('불은 초가 몇 채를 태우고서야 꺼졌다.');return;}G.p.sta=Math.max(0,G.p.sta-30);c.mind=clamp((c.mind||50)+8,0,100);G.p.fame+=12;await say('도끼로 나무를 쳐내 불길을 끊었다. 마을이 무사하다. 민심 +8 · 명성 +12');}},
 {id:'porter_big',prof:['porter','parttime'],run:async()=>{const p=G.p;const k=await ask('객주가 귀한 도자기 짐을 이웃 고을까지 날라 달라 한다. 깨지면 물어내야 한다.',['지게를 진다 (나흘)','사양한다'],NPC('객주'));if(k)return;await spend(4,25);if(Math.random()<0.85+eff('str')/700){const m=R(150,300);p.money+=m;pevStat('str',1);await say(`한 점도 깨뜨리지 않고 날랐다. 품삯 ${fmt(m)}냥 · 무력 +1`);}else{p.money=Math.max(0,p.money-100);await say('돌부리에 걸려 접시 두 개가 깨졌다. 물어 준 돈 100냥…');}}},
 {id:'porter_smuggle',prof:['porter','peddler'],run:async()=>{const p=G.p;const k=await ask('나르던 짐 속에서 금지된 홍삼 밀수품이 나왔다. 짐 주인이 "입 다물면 반 나눠 주지" 한다.',['관아에 신고한다','입을 다문다'],NPC('짐 주인'));if(k===0){p.fame+=12;p.money+=100;await say('밀수꾼이 잡혀 갔다. 관아에서 포상금 100냥. 명성 +12');}else{const m=R(200,500);p.money+=m;p.notor=(p.notor||0)+5;await say(`${fmt(m)}냥을 받았다. 악명 +5`);}}},
 /* 상인 */
 {id:'ped_guild',prof:['peddler'],run:async()=>{const p=G.p;p.fame+=10;const m=R(100,300);p.money+=m;grow('biz',1);await say(`보부상단 접장 회의에 불려 갔다. 팔도 시세를 나누고 서로 길동무를 서 주기로 약조했다. 귀띔받은 시세로 ${fmt(m)}냥을 벌었다. 명성 +10`,NPC('보부상 접장','m',55));}},
 {id:'ped_bandit',prof:['peddler','shop','barowner'],run:async()=>{const p=G.p;await say('장 보러 가는 길, 고갯마루에서 산적이 칼을 들이댄다!',NPC('산적 두목'));const ok=await fight(35+R(0,25),'산적');if(ok){const m=R(50,200);p.money+=m;await say(`산적을 쫓아내고 놈들이 흘린 ${fmt(m)}냥을 주웠다.`);}else{const lost=Math.round(p.money*0.12);p.money-=lost;await say(`${fmt(lost)}냥을 빼앗겼다…`);}}},
 {id:'bar_recipe',prof:['barowner'],run:async()=>{const p=G.p;const m=R(200,450);p.money+=m;await say(`현대에서 본 증류 방식으로 소주를 내려 보았다. 맑고 독한 술이 소문나 술꾼들이 몰려든다. ${fmt(m)}냥 벌이`);}},
 {id:'shop_fake',prof:['shop'],run:async()=>{const p=G.p;const k=await ask('들여온 비단이 알고 보니 물 들인 가짜다. 손님은 눈치채지 못했다.',['솔직히 알리고 값을 깎아 준다','그냥 판다']);if(k===0){p.fame+=10;grow('cha',0.8);await say('"정직한 가게"라는 소문이 났다. 명성 +10');}else{p.money+=R(150,300);p.notor=(p.notor||0)+4;await say('제값을 받았다. 대신 마음 한구석이 무겁다. 악명 +4');}}},
 {id:'gam_tazza',prof:['gambler'],run:async()=>{const p=G.p;const bet=Math.min(p.money,500);const k=await ask(`팔도에 이름난 타짜가 내 판에 앉았다. "주인장, 준비금 ${fmt(bet)}냥으로 한 판 어떻소?"`,['붙는다','손님 대접만 한다'],NPC('떠돌이 타짜','m',50));if(k||!bet)return;if(Math.random()<0.55+eff('int')/400){p.money+=bet;p.fame+=8;await say(`밑장 빼기를 잡아냈다! 준비금 ${fmt(bet)}냥을 따고 타짜를 망신 줬다. 명성 +8`);}else{p.money-=bet;await say(`한 수 위였다. ${fmt(bet)}냥을 잃었다.`);}}},
 {id:'lend_debt',prof:['lender_retired1210'],run:async()=>{const p=G.p;const c=pevCity();const k=await ask('빚을 진 농부가 무릎을 꿇었다. "흉년이라 이자를 갚을 길이 없습니다요. 논마지기라도 가져가십시오…"',['빚을 탕감해 준다','논을 담보로 잡는다','반만 받는다'],NPC('빚진 농부','m',52));
   if(k===0){c.mind=clamp((c.mind||50)+10,0,100);p.fame+=15;await say('차용증을 불살랐다. 소문이 퍼져 사람들이 나를 "쩐주 나리"가 아니라 "은인"이라 부른다. 민심 +10 · 명성 +15');}else if(k===1){const m=R(400,900);p.money+=m;p.notor=(p.notor||0)+6;c.mind=clamp((c.mind||50)-5,0,100);await say(`논을 넘겨받아 팔았다. ${fmt(m)}냥 · 악명 +6 · 민심 -5`);}else{p.money+=R(100,250);await say('반만 받고 나머지는 내년으로 미뤘다.');}}},
 /* 바다 */
 {id:'sea_voyage',prof:['sailor','captain'],run:async()=>{const k=await ask('나루에 낯선 깃발의 상선이 들어왔다. 선장이 손짓한다. "바다 사내 같구먼. 먼 바다까지 함께 가지 않겠나? 넉넉히 쳐 주지."',['배에 오른다 (두세 달)','고개를 젓는다'],NPC('외국 선장','m',47));if(k)return;await pevVoyage(hasProf('captain'));}},
 {id:'sea_drift',prof:['sailor','captain'],run:async()=>{const p=G.p;const L=Object.values(G.cities).filter(c=>c.port&&c.id!==p.city&&['japan','ryukyu','china'].includes(c.nation));if(!L.length)return;const to=pick(L);
   await say('고기잡이배를 얻어 탔다가 폭풍을 만났다. 돛이 찢어지고 배는 사흘 밤낮을 떠밀려 갔다…');await passDays(R(8,15));p.city=to.id;UI.layout=null;UI.mode='town';expMark();grow('hp',1);
   await say(`눈을 떠 보니 낯선 바닷가다. 사람들의 말이 다르다. 여기는 ${nationName(to.nation)}의 ${to.name}! 살아남았다. (${to.name}에 표류)`);}},
 {id:'sea_whale',prof:['sailor'],run:async()=>{const p=G.p;const m=R(200,600);p.money+=m;grow('str',1);await say(`고래잡이배 일손으로 나갔다. 작살이 꽂히고 바다가 붉게 물들었다. 기름과 고기를 나눠 ${fmt(m)}냥을 받았다.`);}},
 {id:'cap_pirate',prof:['captain'],run:async()=>{const p=G.p;const k=await ask('수군 만호가 부탁한다. "왜구 배 두 척이 섬을 노략질하오. 배를 부릴 줄 아는 사람이 없소."',['배를 이끌고 나간다','사양한다'],NPC('수군 만호','m',44));if(k)return;const ok=await fight(60+R(0,20),'왜구');if(ok){p.money+=500;p.fame+=22;await say('바람을 등지고 들이받아 왜구 배를 침몰시켰다. 포상 500냥 · 명성 +22');}}},
 {id:'cap_wreck',prof:['captain','sailor'],run:async()=>{const p=G.p;const k=await ask('제주 앞바다에 서양 배가 난파했다. 머리가 붉은 사내들이 살려 달라 손을 흔든다.',['구해 준다','관아에 넘긴다'],NPC('표류한 서양 선원','m',30));if(k===0){const t=pevTech(['sea','mil','eng']);p.fame+=10;grow('int',1);await say(`몸짓 손짓으로 몇 달을 함께 지냈다. 그들이 그려 준 배 설계도와 총 이야기${t?` — 「${t.n}」의 실마리를 얻었다`:''}. 명성 +10`);}else{p.money+=150;await say('관아에서 상금 150냥을 내렸다. 그들이 어디로 끌려갔는지는 모른다.');}}},
];
function pevPool(){const p=G.p;const pf=profById(p.prof);const now=p.days;const H=p.pevH||(p.pevH={});return PEV.filter(e=>(e.prof?e.prof.includes(p.prof):e.g?e.g.includes(pf.g):false)&&(!H[e.id]||now-H[e.id]>=150));}
async function profEvent(force){const p=G.p;const L=pevPool();if(!L.length)return false;const e=force?L.find(x=>x.id===force)||pick(L):pick(L);(p.pevH||(p.pevH={}))[e.id]=p.days;try{await e.run();}catch(err){console.error(err);}return true;}
{const _pd=passDays;passDays=async function(n){const r=await _pd.apply(this,arguments);try{if(!G||!G.p)return r;const p=G.p;expMark();
  const mo=G.y*12+G.m;if(p.beastMo==null)p.beastMo=mo;if(p.beastMo!==mo){p.beastMo=mo;beastMonthly();}
  if(p.pevNext==null)p.pevNext=p.days+R(12,24);
  if(p.days>=p.pevNext&&!UI._pevBusy&&!UI.delegate&&$('#battle').hidden&&$('#ending').hidden&&!UI._jail){p.pevNext=p.days+R(25,45);UI._pevBusy=true;const ob=UI.busy;UI.busy=true;try{closeWin&&closeWin();await profEvent();}finally{UI.busy=ob;UI._pevBusy=false;refresh();}}}catch(e){console.error(e);}return r;};}

{const _jd=jailDays;jailDays=async function(){UI._jail=true;try{return await _jd.apply(this,arguments);}finally{UI._jail=false;}};}
if(typeof CC!=='undefined'&&(CC.name==='김현우'||!CC.name)){CC.name='낯선이';CC.start='random';}

/* ===== v225: 승리 조건 강화 · 조시팔 · 나무꾼 약초 · 미지의 동물 · 새 직업 9종 · 이벤트 음성 ===== */
/* --- 새 직업 --- */
PROFS.push(
 {id:'interp',n:'통역사',g:'전문직',fixed:{spe:85,int:70},fields:['biz'],d:'왜어·한어·서양말을 한다. 먼바다 교역에서 25% 더 받고, 외국 사람과 막힘없이 통한다.'},
 {id:'cook',n:'요리사',g:'서민',fixed:{cra:80},fields:['food'],d:'주막 일 수입 2배. 주막에서 잔치를 열어 민심과 양반 호감을 얻는다.'},
 {id:'singer',n:'소리꾼',g:'예인',fixed:{cha:80,spe:70},fields:['cul'],d:'장터에서 판소리 한 마당을 벌여 돈과 명성을 번다.'},
 {id:'painter',n:'화가',g:'예인',fixed:{cra:85},fields:['cul'],d:'장터에서 그림을 팔고, 대갓집 초상화를 맡아 양반 호감을 산다.'},
 {id:'shaman',n:'무속인',g:'예인',fixed:{cha:75},fields:[],d:'굿판을 벌여 민심을 달래고 돈을 번다. 산신령과 말이 통해 노여움을 사지 않는다.'},
 {id:'thief',n:'밤도둑',g:'뒷골목',fixed:{str:65},fields:[],d:'밤에 순라군 눈에 잘 안 띄고, 담을 넘어 대갓집·관아를 턴다.'},
 {id:'police',n:'경찰',g:'무인',fixed:{hp:85,tac:75},fields:['mil'],d:'현대 형사. 현상금 사냥 수입 2배, 포졸들이 같은 편처럼 봐준다.'},
 {id:'monk',n:'스님',g:'무인',fixed:{hp:85,int:70},fields:['med'],d:'약초를 두 배로 캐고, 산사에서 참선하면 기력이 가득 찬다.'},
 {id:'haenyeo',n:'해녀',g:'바다',fixed:{hp:90},fields:['sea'],d:'나루에서 물질로 전복·미역을 따고, 운이 좋으면 진주를 건진다.'});
UNLOCK_ORDER.splice(UNLOCK_ORDER.indexOf('뒷골목'),0,'예인');
/* 나무꾼: 승리 말고도 사냥터에서 약초를 30번 캐면 열린다 */
const WOOD_HERB=30;
{const _pu=profUnlocked;profUnlocked=function(id){if(_pu(id))return true;return id==='wood'&&(metaGet().herb||0)>=WOOD_HERB;};}
{const _h=herb;herb=async function(){const g0=(G.p.goods['약재']||0);const r=await _h.apply(this,arguments);try{const got=(G.p.goods['약재']||0)-g0;if(got>0){
  if(hasProf('wood','monk')){G.p.goods['약재']+=got;}
  const m=metaGet();const was=m.herb||0;m.herb=was+1;metaSet(m);if(was<WOOD_HERB&&m.herb>=WOOD_HERB&&!unlockedGroups(m)?.has('노동'))G.news.push('!산을 하도 누비다 보니 나무꾼 일이 손에 익었다. (다음 회차부터 「나무꾼」 직업이 열린다)');}}catch(e){}return r;};}
/* 사기꾼은 이름이 무조건 「조시팔」 */
const CON_NAME='조시팔';
{const _rc2=renderCreate;renderCreate=function(){if(CC.prof==='conman')CC.name=CON_NAME;else if(CC.name===CON_NAME)CC.name='낯선이';_rc2.apply(this,arguments);try{
  const nm=$('#cc-name');if(nm&&CC.prof==='conman'){nm.disabled=true;nm.title='사기꾼은 이름이 정해져 있다';}
  document.querySelectorAll('.pbtn.locked[data-prof="wood"]').forEach(b=>{b.title+=` · 또는 사냥터에서 약초를 ${WOOD_HERB}번 캐면 열린다 (지금 ${metaGet().herb||0}번)`;});}catch(e){}};}
{const _sg2=startGame;startGame=function(){if(CC.prof==='conman')CC.name=CON_NAME;return _sg2.apply(this,arguments);};}
{const _sw2=settingsWin;settingsWin=function(){_sw2.apply(this,arguments);try{if(G&&G.p&&G.p.prof==='conman'){const i=$('#st-name'),b=$('#st-name-ok');if(i){i.value=CON_NAME;i.disabled=true;}if(b){b.disabled=true;b.title='사기꾼의 이름은 바꿀 수 없다';}}}catch(e){}};}

/* --- 승리 조건 강화 --- */
function joseonIds(){return CITY_DEF.filter(d=>d[9]==='joseon').map(d=>d[0]).filter(id=>G.cities[id]);}
function expNeed(c){return (c.bld||[]).filter(b=>EXP_B0.includes(b));}
{const _ob2=openBuilding;openBuilding=function(id,quiet){try{if(G&&G.p){const closed=typeof isNightT==='function'&&isNightT()&&!NIGHT_OPEN.includes(id)&&!NIGHT_ROB.includes(id);if(!closed){const E=expS();E.cb=E.cb||{};const k=G.p.city;(E.cb[k]=E.cb[k]||{})[id]=1;}}}catch(e){}return _ob2.apply(this,arguments);};}
vicProg=function(){const p=G.p;const kc=Object.values(G.cities).filter(c=>typeof inKorea==='function'?inKorea(c):c.nation==='joseon');
  const mind=kc.length?Math.round(kc.reduce((a,c)=>a+(c.mind||0),0)/kc.length):0;const J=joseonIds();const took=J.filter(id=>G.cities[id].gangTook&&G.cities[id].owner==='player').length;
  const E=expS();E.cb=E.cb||{};const cs=expCities();let need=0,got=0;for(const id of cs){const L=expNeed(G.cities[id]);need+=L.length;got+=L.filter(b=>(E.cb[id]||{})[b]).length;}
  const cv=cs.filter(id=>E.c[id]).length;const wv=WCITIES.filter(w=>wcState(w.id).vis).length;
  return{conquest:{ok:!!(G.flags.endHegDone||G.hegemony),txt:`동아시아의 모든 고을을 차지한다 (지금 ${Object.values(G.cities).filter(c=>c.owner==='player').length} / ${Object.keys(G.cities).length}곳)`},
    science:{ok:p.techs.length>=TECHS.length,txt:`모든 기술 연구 ${p.techs.length} / ${TECHS.length}종`},
    culture:{ok:(p.fame||0)>=CUL_FAME&&mind>=90,txt:`명성 ${fmt(p.fame||0)} / ${fmt(CUL_FAME)} · 한반도 고을 평균 민심 ${mind} / 90`},
    dark:{ok:J.length>0&&took>=J.length,txt:`깡패 조직으로 장악한 조선 고을 ${took} / ${J.length}곳 (조선의 모든 고을)`},
    explore:{ok:cv>=cs.length&&got>=need&&wv>=WCITIES.length,txt:`고을 방문 ${cv} / ${cs.length} · 모든 고을의 모든 건물 들어가 보기 ${got} / ${need} · 세계 도시 방문 ${wv} / ${WCITIES.length}`}};};

/* --- 미지의 동물 (선원·선장이 먼 바다에서 데려온다) --- */
Object.assign(BEASTS,{
 elephant:{n:'코끼리',src:'sea',feed:60,pow:12,cls:'shield',cap:20,d:'걸어 다니는 성벽. 성문도 들이받는다.'},
 lion:{n:'사자',src:'sea',feed:40,pow:7,cls:'cav',cap:20,d:'아프리카 초원의 왕.'},
 camel:{n:'낙타',src:'sea',feed:8,pow:1.2,cls:'cav',cap:100,d:'짐을 많이 지고 사막을 건넌다.'},
 jaguar:{n:'재규어',src:'sea',feed:35,pow:6,cls:'cav',cap:15,d:'아메리카 밀림의 사냥꾼.'},
 orang:{n:'오랑우탄',src:'sea',feed:15,pow:2.5,cls:'spear',cap:15,d:'숲의 사람. 힘이 장사다.'},
 parrot:{n:'앵무새',src:'sea',feed:1,pow:0.05,cls:'bow',cap:50,d:'사람 말을 흉내 낸다. 구경꾼이 몰려 명성이 오른다.'},
 giraffe:{n:'기린',src:'sea',feed:30,pow:2,cls:'spear',cap:10,d:'목이 하늘에 닿는다. 멀리서 적을 본다.'}});
const EXOTIC={africa:['lion','elephant','giraffe'],india:['elephant','parrot'],sea:['orang','elephant','parrot'],america:['jaguar','parrot'],mideast:['camel','lion'],central:['camel'],russia:['camel'],europe:['parrot']};
async function exoticFind(w){const p=G.p;const L=EXOTIC[w.rg]||['parrot'];const k=pick(L);const b=BEASTS[k];const B=beasts();
  const c=await ask(`${w.n} 근처 숲에서 처음 보는 짐승을 만났다! 사람들이 「${b.n}」이라 부른다. ${b.d}`,['사로잡아 배에 싣는다','그림만 그려 둔다','멀리 피한다']);
  if(c===1){grow('int',1);p.fame+=5;await say(`${b.n}의 모습을 꼼꼼히 그려 두었다. 조선에 돌아가 보여 주면 다들 눈이 휘둥그레질 것이다. 명성 +5`);return;}if(c===2)return;
  const ok=Math.random()<Math.min(0.9,0.45+eff('cha')/200+(isTrainer()?0.25:0));
  if(!ok){await say(`${jo(String(b.n==null?'':b.n),'이')} 사납게 날뛰어 놓치고 말았다.`);if(b.pow>=5){const w2=await fight(b.pow*10,b.n);if(!w2)await say('크게 다쳐 배로 실려 왔다…');}return;}
  const n=k==='parrot'||k==='camel'?R(2,5):1;B[k]=Math.min(b.cap,(B[k]||0)+n);p.fame+=k==='elephant'||k==='giraffe'?20:8;sfx('victory');
  await say(`${b.n}${n>1?` ${n}마리`:''}를 배에 싣고 돌아왔다! 나루에 구경꾼이 구름같이 몰려든다. (동물 부대 ${b.n} ${B[k]}마리)`);
  if(k==='elephant'||k==='giraffe'){const g=await ask(`임금께서 ${b.n} 이야기를 들으시고 보고 싶어 하신다는 전갈이 왔다.`,['궁에 바친다 (명성 크게 ↑)','내가 기른다']);if(g===0){B[k]--;p.fame+=40;p.money+=500;await say(`${jo(String(b.n==null?'':b.n),'을')} 바치자 임금께서 크게 기뻐하시며 상을 내리셨다. 명성 +40 · 500냥`);}}}
{const _pv=pevVoyage;pevVoyage=async function(big){const before=new Set(WCITIES.filter(w=>wcState(w.id).vis).map(w=>w.id));await _pv.apply(this,arguments);try{const w=WCITIES.find(x=>wcState(x.id).vis&&!before.has(x.id))||pick(WCITIES.filter(x=>wcState(x.id).vis));if(w&&Math.random()<0.6)await exoticFind(w);}catch(e){console.error(e);}};}
beastWin=(function(_bw){return function(){_bw.apply(this,arguments);try{const w=$('#win');w&&w.querySelectorAll('td small').forEach(s=>{if(s.textContent==='사냥터에서 사로잡는다'){const tr=s.closest('tr');const k=tr&&tr.querySelector('[data-rel]')&&tr.querySelector('[data-rel]').dataset.rel;if(k&&BEASTS[k]&&BEASTS[k].src==='sea')s.textContent='선원이 먼 바다에서 데려온다';}});}catch(e){}};})(beastWin);
{const _cwb2=corpsWin;corpsWin=function(){_cwb2.apply(this,arguments);try{if(isTrainer()||!beastTotal())return;const w=$('#win');const t=w&&w.querySelector('table.corps');if(!t||t.querySelector('[data-go2="beast"]'))return;
  const tr=document.createElement('tr');tr.innerHTML=`<td><b>동물 부대</b><small>먼 바다에서 데려온 짐승들</small></td><td>${fmt(beastTotal())}마리</td><td><small>월 사료 ${fmt(beastFeed())}냥</small></td><td class="tb"><div class="tb-row"><button data-go2="beast">관리 →</button></div></td>`;t.appendChild(tr);tr.querySelector('button').addEventListener('click',()=>beastWin());}catch(e){}};}
{const _bm=beastMonthly;beastMonthly=function(){_bm.apply(this,arguments);try{const B=beasts();if(B.parrot>0){G.p.fame+=1;}}catch(e){}};}

/* --- 새 직업 효과 --- */
{const _wp=wPrice;wPrice=function(c,g,sell){const v=_wp.apply(this,arguments);return sell&&G&&G.p&&G.p.prof==='interp'?Math.round(v*1.25):v;};}
{const _tr=townRisk;townRisk=function(c){if(G.p.prof==='thief'&&isNightT()&&Math.random()<0.6)return null;if(G.p.prof==='police'&&Math.random()<0.5)return null;return _tr.apply(this,arguments);};}
{const _cb=catchBounty;catchBounty=async function(b){const m0=G.p.money;const r=await _cb.apply(this,arguments);try{const g=G.p.money-m0;if(g>0&&G.p.prof==='police'){G.p.money+=g;toast(`형사 솜씨로 현상금을 두 배로 받았다 (+${fmt(g)}냥)`);}}catch(e){}return r;};}
{const _ss=sansin;sansin=async function(c){if(G.p.prof==='shaman'){voxPlay2('ev_shaman_sansin');await say(`산이 울리며 산신령이 나타났다. 얼른 꿇어앉아 축원을 올리자, 노인이 수염을 쓰다듬는다. "허허, 네가 무녀(巫女)로구나. 이번만은 봐주마. 산짐승을 아껴라."`,{n:`${c.name} 산신령`,seed:7771,sex:'m',age:92});return;}return _ss.apply(this,arguments);};}
async function pAct(fn){if(UI.busy&&UI.act==null)return;UI.busy=true;UI._pact=1;UI._udSta=null;closeWin();try{await fn();if(UI._udSta!=null){const s=UI._udSta;UI._udSta=null;UI._pact=0;await spend(1,s);}}finally{UI._pact=0;UI._udSta=null;UI.busy=false;refresh();}}
const PACTS={
 singer:[{b:['market','tavern'],l:'판소리 한 마당 (하루)',fn:c=>pAct(async()=>{if(!(await useDay(15)))return;const m=Math.round(30+eff('cha')/2+(c.size||2)*15);G.p.money+=m;G.p.fame+=3;c.mind=clamp((c.mind||50)+1,0,100);grow('cha',0.6);voxPlay2('act_singer');await say(`"얼씨구! 좋다!" 북장단에 맞춰 춘향가 한 대목을 뽑자 장터가 들썩였다. 엽전이 비 오듯 쏟아진다. +${fmt(m)}냥 · 명성 +3`);})}],
 painter:[{b:['market'],l:'그림 그려 팔기 (하루)',fn:c=>pAct(async()=>{if(!(await useDay(10)))return;const m=Math.round(25+eff('cra')/2);G.p.money+=m;grow('cra',0.6);await say(`까치와 호랑이를 그린 민화가 금세 팔렸다. +${fmt(m)}냥`);})},
   {b:['mansion'],l:'대감 초상화 그려 드리기 (사흘)',fn:c=>pAct(async()=>{if(!(await useDay(20)))return;await spend(2,10);const m=Math.round(120+eff('cra')*2);G.p.money+=m;const f=pick(familiesNow());if(f)G.favor[f[0]]=(G.favor[f[0]]||0)+5;voxPlay2('act_painter');await say(`"허허, 터럭 한 올까지 나를 쏙 빼닮았구나!" 대감이 크게 기뻐한다. +${fmt(m)}냥 · 양반 호감 +5`,NPC('대감','m',60));})}],
 shaman:[{b:['slum','tavern','market'],l:'굿판 벌이기 (하루)',fn:c=>pAct(async()=>{if(!(await useDay(20)))return;const m=Math.round(40+eff('cha')/2);G.p.money+=m;c.mind=clamp((c.mind||50)+3,0,100);voxPlay2('act_shaman');await say(`징과 장구 소리에 맞춰 작두를 타고 넋을 달랬다. 아낙들이 눈물을 훔치며 복채를 놓는다. +${fmt(m)}냥 · 민심 +3`);})}],
 thief:[{b:['mansion','gwana','market'],night:1,l:'담 넘어 들어가기 (밤도둑)',fn:c=>pAct(async()=>{if(!(await useDay(15)))return;const ok=Math.random()<0.7+eff('str')/500;if(ok){const m=R(80,250)*(c.size||2);G.p.money+=m;G.p.notor=(G.p.notor||0)+3;voxPlay2('act_thief');await say(`기와 한 장 소리 없이 담을 넘었다. 곳간 자물쇠는 머리핀 하나면 충분하다. +${fmt(m)}냥 · 악명 +3`);}else{await say('개가 짖어 댔다! 담 위에서 미끄러졌다…');if(typeof caughtByPolice==='function')await caughtByPolice(c,'담을 넘다가',3);}})}],
 monk:[{b:['hunt'],l:'산사에서 참선 (사흘)',fn:c=>pAct(async()=>{await spend(3,0);G.p.sta=G.p.st.hp;grow('int',1);voxPlay2('act_monk');await say('산사 선방에 앉아 사흘 동안 숨을 고르자 몸과 마음이 맑아졌다. 기력 가득 · 지력 상승');})}],
 haenyeo:[{b:['port'],l:'물질 — 전복·미역 따기 (하루)',fn:c=>pAct(async()=>{if(!(await useDay(20)))return;let m=R(30,70)+Math.round(eff('hp')/4);let t=`"호오이—" 숨비소리를 길게 뱉으며 물 위로 올랐다. 망사리에 전복과 미역이 가득하다. +`;if(Math.random()<0.06){m+=R(300,800);t='바위틈 커다란 조개 속에서… 진주다! +';}G.p.money+=m;voxPlay2('act_haenyeo');await say(`${t}${fmt(m)}냥`);})}],
 cook:[{b:['tavern'],l:'잔치 음식 차리기 (200냥 · 하루)',fn:c=>pAct(async()=>{if(G.p.money<200){toast('재료비 200냥이 필요하다');return;}if(!(await useDay(15)))return;G.p.money-=200;c.mind=clamp((c.mind||50)+5,0,100);const f=pick(familiesNow());if(f)G.favor[f[0]]=(G.favor[f[0]]||0)+3;G.p.fame+=5;voxPlay2('act_cook');await say('신선로, 구절판, 떡갈비… 상다리가 휘어지게 차렸다. 온 고을이 배불리 먹었다. 민심 +5 · 양반 호감 +3 · 명성 +5');})}],
 interp:[{b:['port'],l:'외국 상인 통역 일 (하루)',fn:c=>pAct(async()=>{if(!(await useDay(10)))return;const m=Math.round(40+eff('spe')/2);G.p.money+=m;grow('spe',0.6);voxPlay2('act_interp');await say(`왜 상인과 조선 객주 사이에서 말을 옮겨 주었다. 흥정이 한 번에 끝나자 양쪽에서 수고비를 준다. +${fmt(m)}냥`);})}],
 police:[{b:['gwana'],l:'포도청 수사 돕기 (하루)',fn:c=>pAct(async()=>{if(!(await useDay(15)))return;const m=Math.round(50+eff('int')/2);G.p.money+=m;c.safe=clamp((c.safe||40)+2,0,100);G.p.fame+=3;voxPlay2('act_police');await say(`발자국 크기와 진흙 색으로 범인을 찾아냈다. 포도대장이 혀를 내두른다. +${fmt(m)}냥 · 치안 +2 · 명성 +3`);})}]};
{const _bp=bActions;bActions=function(id,c){let A=_bp.apply(this,arguments);try{const L=PACTS[G.p.prof];if(L){const night=isNightT();for(const a of L)if(a.b.includes(id)&&(!!a.night===night))A.unshift({l:a.l,fn:()=>a.fn(c),note:profById(G.p.prof).n+' 전용'});}}catch(e){console.error(e);}return A;};}
{const _wk=work;work=async function(label,base,mult,stat){if(G&&G.p&&G.p.prof==='cook'&&/주막|술/.test(String(label)))mult=(mult||1)*2;return _wk.call(this,label,base,mult,stat);};}

/* --- 새 직업 이벤트 --- */
PEV.push(
 {id:'interp_envoy',prof:['interp'],run:async()=>{const p=G.p;const k=await ask('통신사 행렬이 왜국으로 떠난다. 역관 하나가 병이 나 자리가 비었다며 정사가 부른다. "자네, 왜말을 한다지?"',['따라간다 (두 달)','사양한다'],NPC('통신사 정사','m',58));if(k)return;await spend(60,20);const m=R(400,900);p.money+=m;p.fame+=25;grow('spe',1.5);const J=Object.values(G.cities).find(c=>c.nation==='japan');if(J)expS().c[J.id]=1;await say(`에도까지 다녀왔다. 왜 관리들과의 말다툼을 매끄럽게 풀어 사행이 무사히 끝났다. 상 ${fmt(m)}냥 · 명성 +25`);}},
 {id:'interp_west',prof:['interp','captain'],run:async()=>{const p=G.p;const t=pevTech(['eng','phys','med','sea']);p.fame+=10;await say(`서양 배의 선원들이 말이 안 통해 관아와 시비가 붙었다. 영어로 몇 마디 건네자 모두 놀란다. 고마워하던 선원이 책 한 권을 건넨다.${t?` (「${t.n}」의 실마리를 얻었다)`:''} 명성 +10`,NPC('서양 선원','m',30));}},
 {id:'cook_king',prof:['cook'],run:async()=>{const p=G.p;const k=await ask('대전 수라간 상궁이 찾아왔다. "임금께서 입맛을 잃으셨소. 장안에 솜씨 좋은 이가 있다 하여 왔소."',['수라를 지어 올린다','감히 못 한다'],NPC('수라간 상궁','f',50));if(k)return;if(Math.random()<0.6+eff('cra')/300){p.fame+=30;p.money+=600;await say('맑은 곰탕 한 그릇을 올리자 임금께서 그릇을 비우셨다고 한다. 상 600냥 · 명성 +30');}else{p.fame=Math.max(0,p.fame-5);await say('간이 맞지 않았는지 수라상이 그대로 물려 나왔다… 명성 -5');}}},
 {id:'cook_fight',prof:['cook','barowner'],run:async()=>{const p=G.p;const m=R(100,300);p.money+=m;grow('biz',0.6);await say(`옆 주막 숙수가 국밥 솜씨 겨루기를 걸어 왔다. 사골을 밤새 고아 낸 국물에 손님들이 손을 들어 줬다. 내기 돈 ${fmt(m)}냥`,NPC('옆 주막 숙수','m',45));}},
 {id:'singer_master',prof:['singer'],run:async()=>{const p=G.p;const k=await ask('이름난 명창이 귀명창들 앞에서 한판 겨뤄 보자 한다. "목이 좋다는 소문이 자자하더군."',['맞붙는다','배움을 청한다'],NPC('명창','m',62));if(k===1){pevStat('cha',2);await say('석 달 동안 득음을 위해 폭포 앞에서 소리를 질렀다. 매력 +2');return;}if(Math.random()<0.45+eff('cha')/250){p.fame+=30;await say('「쑥대머리」 한 대목에 좌중이 숨을 죽였다. 명창이 부채를 내려놓고 고개를 숙인다. 명성 +30');}else{p.fame+=5;await say('한 끗이 모자랐다. 그래도 귀명창들이 박수를 쳐 준다. 명성 +5');}}},
 {id:'singer_feast',prof:['singer','shaman'],run:async()=>{const p=G.p;const m=R(200,500);p.money+=m;const f=pick(familiesNow());if(f)G.favor[f[0]]=(G.favor[f[0]]||0)+4;await say(`대갓집 회갑연에 불려 갔다. 사랑방이 떠나갈 듯 웃음이 터진다. 행하 ${fmt(m)}냥 · 양반 호감 +4`);}},
 {id:'painter_court',prof:['painter'],run:async()=>{const p=G.p;const k=await ask('도화서 화원이 그림을 보더니 묻는다. "어진(御眞)을 그리는 데 손이 모자라오. 함께하지 않겠소?"',['도화서에 들어간다 (한 달)','사양한다'],NPC('도화서 화원','m',48));if(k)return;await spend(30,20);p.fame+=35;p.money+=400;await say('임금의 초상을 그리는 일에 붓을 보탰다. 붓끝 하나에도 숨을 죽였다. 상 400냥 · 명성 +35');}},
 {id:'painter_map',prof:['painter','eng'],run:async()=>{const c=pevCity();c.road=clamp((c.road||20)+3,0,100);G.p.fame+=10;G.p.money+=150;await say(`${c.name} 사또가 고을 지도를 새로 그려 달라 한다. 산줄기와 물길을 하나하나 그려 넣으니 사또가 감탄한다. 150냥 · 도로 +3 · 명성 +10`,NPC('사또','m',55));}},
 {id:'shaman_well',prof:['shaman'],run:async()=>{const p=G.p;const c=pevCity();const k=await ask('마을 우물에서 썩은 냄새가 난다. 사람들이 "용왕님 노하셨다"며 굿을 해 달라 조른다.',['굿을 하면서 몰래 우물을 퍼낸다','굿만 한다'],NPC('마을 노인','m',70));const m=R(80,200);p.money+=m;if(k===0){c.san=clamp((c.san||20)+5,0,100);c.mind=clamp((c.mind||50)+5,0,100);await say(`징을 울리는 동안 장정들을 시켜 우물을 바닥까지 퍼냈다. 죽은 쥐가 나왔다. 물이 맑아졌다! 복채 ${fmt(m)}냥 · 위생 +5 · 민심 +5`);}else await say(`굿은 거창했지만 물 냄새는 그대로다… 복채 ${fmt(m)}냥`);}},
 {id:'shaman_fortune',prof:['shaman','taoist'],run:async()=>{const p=G.p;const m=R(100,400);p.money+=m;grow('spe',1);await say(`과거 보러 가는 선비가 점을 보러 왔다. "올해는 문(門)이 열리오." 낙방하면 어쩌나 했는데 급제했다며 비단을 싸 들고 왔다. ${fmt(m)}냥`,NPC('젊은 선비','m',24));}},
 {id:'thief_gold',prof:['thief'],run:async()=>{const p=G.p;const k=await ask('뒷골목 장물아비가 귀띔한다. "판서 대감 댁 금고에 청나라 은괴가 들었다더군. 오늘 밤 경비가 비네."',['오늘 밤 턴다','손 씻었다고 한다'],NPC('장물아비','m',55));if(k)return;if(Math.random()<0.6+eff('str')/400){const m=R(800,2000);p.money+=m;p.notor=(p.notor||0)+10;await say(`그림자처럼 들어갔다 나왔다. 은괴 ${fmt(m)}냥어치! 장안이 발칵 뒤집혔다. 악명 +10`);if(typeof setWanted==='function'&&Math.random()<0.3)setWanted(pevCity(),'판서 댁 금고털이');}else{await say('금고 앞에서 하인과 딱 마주쳤다!');await caughtByPolice(pevCity(),'판서 댁 담을 넘다가',5);}}},
 {id:'thief_robin',prof:['thief','sword'],run:async()=>{const p=G.p;const c=pevCity();c.mind=clamp((c.mind||50)+6,0,100);p.fame+=8;p.notor=(p.notor||0)+2;await say(`탐관오리 창고에서 턴 쌀을 밤새 빈민가 집집마다 문 앞에 두고 왔다. 아침이 되자 "의적이 다녀갔다!"는 소문이 돈다. 민심 +6 · 명성 +8`);}},
 {id:'police_case',prof:['police'],run:async()=>{const p=G.p;const k=await ask('포도대장이 머리를 싸맨다. "연쇄 방화범이 열흘째 잡히질 않소. 현대에서 왔다는 그대 솜씨를 빌려야겠소."',['수사에 나선다 (닷새)','바쁘다고 한다'],NPC('포도대장','m',50));if(k)return;await spend(5,20);const ok=await fight(50,'방화범');if(ok){p.money+=500;p.fame+=25;const c=pevCity();c.safe=clamp((c.safe||40)+6,0,100);await say('불탄 자리마다 남은 유황 냄새를 따라가 범인의 은신처를 찾았다. 현상금 500냥 · 명성 +25 · 치안 +6');}}},
 {id:'police_bribe',prof:['police'],run:async()=>{const p=G.p;const k=await ask('아전 하나가 은근히 전대를 내민다. "수사는 이쯤 덮어 두시지요. 섭섭지 않게 해 드리리다."',['체포한다','받는다'],NPC('수상한 아전','m',45));if(k===0){p.fame+=15;const c=pevCity();c.mind=clamp((c.mind||50)+4,0,100);await say('"뇌물 공여죄다." 그 자리에서 포박했다. 명성 +15 · 민심 +4');}else{p.money+=400;p.notor=(p.notor||0)+6;await say('묵직한 전대를 품에 넣었다. 400냥 · 악명 +6');}}},
 {id:'monk_temple',prof:['monk'],run:async()=>{const p=G.p;const k=await ask('관아에서 절에 부역을 매겨 스님들이 종이를 만들다 쓰러지고 있다. 주지스님이 눈물을 흘린다.',['관아에 가서 따진다','함께 종이를 뜬다 (닷새)'],NPC('주지스님','m',72));if(k===0){p.fame+=15;if(typeof ybDislike==='function')ybDislike(pevCity(),1);await say('사또 앞에서 조목조목 따지자 부역이 절반으로 줄었다. 명성 +15 · 양반들은 눈살을 찌푸린다');}else{await spend(5,30);pevStat('cra',2);await say('닥나무 껍질을 삶고 두드리며 한지를 떴다. 제조 +2');}}},
 {id:'monk_militia',prof:['monk'],cond:()=>Object.keys(G.wars||{}).length>0||G.y>=1592&&G.y<=1598,run:async()=>{const p=G.p;const k=await ask('나라에 난리가 났다. 승병장이 목탁 대신 창을 들자 한다. "중생을 구하는 것도 불도요."',['승병을 일으킨다','산문을 지킨다'],NPC('승병장','m',55));if(k)return;const a=army();a.raw=(a.raw||0)+300;p.fame+=30;await say('스님 삼백 명이 창을 들고 모였다. (맨손 장정 +300 · 명성 +30)');}},
 {id:'haenyeo_storm',prof:['haenyeo'],run:async()=>{const p=G.p;const k=await ask('물질 나간 동네 해녀 하나가 물 위로 올라오지 않는다! 바다가 거칠어지고 있다.',['뛰어든다','사람을 부르러 간다'],NPC('상군 해녀','f',58));if(k===0){if(Math.random()<0.75+eff('hp')/400){p.fame+=20;const c=pevCity();c.mind=clamp((c.mind||50)+5,0,100);await say('바위틈에 망사리 줄이 걸려 있었다. 칼로 끊고 끌어올렸다. 살았다! 명성 +20 · 민심 +5');}else{p.sta=Math.max(0,p.sta-40);await say('파도에 휩쓸려 겨우 살아 나왔다… 다행히 다른 해녀들이 그녀를 구했다.');}}else await say('사람들이 배를 띄워 그녀를 건져 올렸다. 숨이 붙어 있다.');}},
 {id:'haenyeo_pearl',prof:['haenyeo','sailor'],run:async()=>{const p=G.p;const m=R(400,1200);p.money+=m;await say(`깊은 바다 바위에서 손바닥만 한 전복을 땄다. 껍데기를 열자 영롱한 흑진주가 굴러 나왔다! ${fmt(m)}냥`);}},
 {id:'sea_kraken',prof:['sailor','captain','haenyeo'],run:async()=>{const p=G.p;const k=await ask('밤바다에서 배가 기우뚱했다. 뱃전 위로 집채만 한 다리가 넘실거린다! "바다 괴물이다!"',['작살을 든다','돛을 펴고 달아난다'],NPC('겁에 질린 선원','m',30));if(k===0){const ok=await fight(75,'대왕오징어');if(ok){p.fame+=30;p.money+=R(200,500);await say('작살이 눈 사이에 꽂히자 괴물이 먹물을 뿜으며 물러났다. 미끈한 다리 하나가 갑판 위에서 꿈틀댔다. 대왕오징어다! 명성 +30');}}else{p.sta=Math.max(0,p.sta-20);await say('밤새 노를 저어 겨우 빠져나왔다.');}}},
 {id:'sea_exotic',prof:['sailor','captain'],run:async()=>{const L=WCITIES.filter(w=>EXOTIC[w.rg]);const w=pick(L);await say(`${WRG[w.rg]}에서 돌아온 상선이 이상한 짐승을 싣고 왔다며 나루가 시끌벅적하다. 선장이 "자네 같은 바다 사내라면 다룰 수 있겠지" 하며 우리를 열어 보인다.`);await exoticFind(w);}});
PEV.forEach(e=>{if(e.cond){}});
{const _pp=pevPool;pevPool=function(){return _pp.apply(this,arguments).filter(e=>!e.cond||e.cond());};}

/* --- 이벤트 음성 (타입캐스트) --- */
const VOX2_ASSET='/_blob/890df99ecd71dec8ba03c3e48ecff62a';
const VOX2={data:null,loading:null};
function vox2Load(){if(VOX2.data)return Promise.resolve(VOX2.data);if(VOX2.loading)return VOX2.loading;
  VOX2.loading=new Promise(res=>{const url=!/claude|anthropic/i.test(location.hostname)?'snd/vox2.js':VOX2_ASSET;if(!url){VOX2.data={};res(VOX2.data);return;}try{const s=document.createElement('script');s.src=url;s.onload=()=>{VOX2.data=window.VOX2_DATA||{};res(VOX2.data);};s.onerror=()=>{VOX2.data={};res(VOX2.data);};document.head.appendChild(s);}catch(e){VOX2.data={};res(VOX2.data);}});return VOX2.loading;}
function voxPlay2(key,delay){if(!key||!AUD.on||!AUD.unlocked)return;vox2Load().then(d=>{const src=d[key];if(!src)return;setTimeout(()=>{try{if(VOX.el&&!VOX.el.paused)VOX.el.pause();const a=AUD.play(src,SND.vol.vo);if(!a)return;VOX.el=a;AUD.duck(a,200,SND.duckVo);}catch(e){}},delay||0);});}
{const _pe=profEvent;profEvent=async function(force){const p=G.p;const L=pevPool();if(!L.length)return false;const e=force?L.find(x=>x.id===force)||pick(L):pick(L);(p.pevH||(p.pevH={}))[e.id]=p.days;voxPlay2('ev_'+e.id,250);try{await e.run();}catch(err){console.error(err);}return true;};}

/* ===== 건물 공사 기간: 건물마다 짓는 데 걸리는 날이 다르다 (치트 모드는 한 번에) ===== */
const BUILD_DAYS={tavern:12,gamble:10,market:20,cloth:15,pharmacy:15,dojo:20,academy:30,workshop:18,port:35,hospital:45,school:40,factory:60,station:90,bakery:12,cafe:12,greenhouse:15};
function buildDays(b,c){let d=BUILD_DAYS[b];if(d==null){const cost=BUILD_COST[b]||800;d=typeof FACTORIES!=='undefined'&&FACTORIES[b]?50:Math.round(8+Math.sqrt(cost)/2);}
  try{if(corpsIn('build',c.id)>=100)d*=0.6;}catch(e){}if(G.p.techs.includes('road'))d*=0.9;return Math.max(3,Math.round(d));}
function consList(c){return c.cons||(c.cons=[]);}
function consMark(c){try{const w=$('#win');if(!w)return;const L=consList(c);w.querySelectorAll('[data-b]').forEach(x=>{const e=L.find(q=>q.b===x.dataset.b);if(!e)return;x.disabled=true;const left=Math.max(0,e.done-G.p.days);const sp=x.querySelector('span');if(sp)sp.textContent=`${BUILD[e.b].n} · 공사 중 (${left}일 남음)`;else x.textContent=`공사 중 ${left}일`;});
  if(L.length&&!w.querySelector('#cons-note')){const p=document.createElement('p');p.id='cons-note';p.className='note';p.innerHTML='🔨 공사 중: '+L.map(e=>`<b>${BUILD[e.b].n}</b> ${Math.max(0,e.done-G.p.days)}일 남음`).join(' · ')+(cheatOn()?'':' — 건축부대가 이 고을에 있으면 40% 빨라진다');const body=w.querySelector('.win-body')||w;body.insertBefore(p,body.firstChild);}}catch(e){}}
function consHook(c,reopen){UI._bwc={c,reopen};}
document.addEventListener('click',e=>{try{const t=e.target.closest&&e.target.closest('#win [data-b]');if(!t||!UI._bwc||UI._bwc.t!==($('#win')||{}).dataset.title)return;const{c,reopen}=UI._bwc;const before=new Set(c.bld);
  setTimeout(()=>{try{const added=c.bld.filter(b=>!before.has(b));if(!added.length)return;if(cheatOn()){toast('치트 모드: 공사가 한 번에 끝났다');return;}
    for(const b of added){c.bld.splice(c.bld.indexOf(b),1);const fx=BUILD_FX[b]||{};for(const[k,v]of Object.entries(fx))c[k]=clamp((c[k]||0)-v,0,100);const d=buildDays(b,c);consList(c).push({b,done:G.p.days+d,fx});toast(`${c.name}에 ${BUILD[b].n} 공사를 시작했다 — ${d}일 걸린다`,3500);}
    UI.layout=null;refresh();reopen&&reopen();}catch(er){console.error(er);}},0);}catch(er){}},true);
{const _bw=buildWin;buildWin=function(c){consHook(c,()=>buildWin(c));_bw.apply(this,arguments);try{UI._bwc.t=$('#win').dataset.title;}catch(e){}consMark(c);};}
{const _bz=bizWin;bizWin=function(c){consHook(c,()=>bizWin(c));_bz.apply(this,arguments);try{UI._bwc.t=$('#win').dataset.title;}catch(e){}consMark(c);};}
function consTick(){const p=G.p;for(const c of Object.values(G.cities)){if(!c.cons||!c.cons.length)continue;for(const e of c.cons.slice()){if(p.days<e.done)continue;c.cons.splice(c.cons.indexOf(e),1);if(!c.bld.includes(e.b))c.bld.push(e.b);if(c._bs&&!c._bs.includes(e.b))c._bs.push(e.b);if(c.bc&&c.bc[e.b])delete c.bc[e.b];for(const[k,v]of Object.entries(e.fx||{}))c[k]=clamp((c[k]||0)+v,0,100);UI.layout=null;G.news.push(`!${c.name}의 ${BUILD[e.b].n} 공사가 끝났다!`);}}}
{const _pdc=passDays;passDays=async function(n){const r=await _pdc.apply(this,arguments);try{if(G&&G.p)consTick();}catch(e){}return r;};}
{const _ch=cheatOn;cheatOn=function(){return _ch.apply(this,arguments);};}
/* 갈림길 기술: 한쪽을 연구하면 다른 쪽은 막힌다 · 과학 승리는 95% */
{const _ta=techAvailable;techAvailable=function(p,t){if(t&&t.excl&&p&&p.techs&&p.techs.includes(t.excl))return false;return _ta.apply(this,arguments);};}
{const _vp=vicProg;vicProg=function(){const P=_vp.apply(this,arguments);try{const n=Math.ceil(TECHS.length*0.95);const k=G.p.techs.length;P.science={ok:k>=n,txt:`기술 연구 ${k} / ${n}종 (전체 ${TECHS.length}종의 95%)`};}catch(e){}return P;};}
{const _pdx=passDays;passDays=async function(n){const r=await _pdx.apply(this,arguments);try{const t=G&&G.rt&&TECH[G.rt];if(t&&t.excl&&G.p.techs.includes(t.excl))G.rt=null;}catch(e){}return r;};}
/* 해외인재수입: 한국말을 익힌 외국 인재 — 조선 해안 고을 · 점령한 외국 고을 */
const TALENT_POOL=[
 {k:'w',pt:'western',from:'서양',n:[['John Matthews','존 매슈스'],['Peter Clark','피터 클라크'],['Thomas Brown','토마스 브라운'],['Henry Watson','헨리 왓슨'],['Lukas Weber','루카스 베버'],['Daniel Müller','다니엘 뮐러'],['Henri Martin','앙리 마르탱'],['Marco Rossi','마르코 로시'],['Алексей Петров','알렉세이 페트로프'],['William Green','윌리엄 그린']],f:[['Anna Schmidt','안나 슈미트'],['Marie Dubois','마리 뒤부아'],['Elena Rossi','엘레나 로시'],['Sophia Moore','소피아 무어']]},
 {k:'j',pt:'samurai',from:'일본',n:[['田中 健二','다나카 겐지'],['鈴木 浩','스즈키 히로시'],['佐藤 拓也','사토 다쿠야'],['山田 翔太','야마다 쇼타'],['小林 亮','고바야시 료']],f:[['田中 雪','다나카 유키'],['佐藤 花','사토 하나']]},
 {k:'c',pt:'jurchen',from:'청나라',n:[['王伟','왕웨이'],['李明','리밍'],['张浩','장하오'],['陈林','천린'],['刘洋','류양']],f:[['李娜','리나'],['王芳','왕팡']]}];
const TALENT_JOB=[['기술자',{cra:[70,95],int:[60,85]}],['의사',{int:[70,95]}],['무역상',{biz:[70,95],spe:[55,85]}],['학자',{int:[75,98]}],['군사 고문',{tac:[70,95],str:[55,85]}],['기술자',{cra:[65,90],biz:[50,75]}]];
function talentCity(c){if(!c||!G||!G.p||!(G.p.techs||[]).includes('cul_imp'))return false;
  return (c.port&&(c.nation==='joseon'||c.owner==='player')&&c.lon>124&&c.lon<131.5&&c.lat>33&&c.lat<43.2)||(c.owner==='player'&&c.nation!=='joseon');}
function talentResidents(c){const L=[];if(!talentCity(c))return L;const era=Math.floor(G.y/10);const n=c.size>=3?2:1;
  for(let i=0;i<n;i++){const id=`r_${c.id}_tal_${i}`;const rnd=srng(id+':'+era);
    const pool=c.nation==='japan'||c.owner==='japan'?TALENT_POOL[1]:c.nation==='china'||c.nation==='jurchen'?TALENT_POOL[2]:TALENT_POOL[rnd()<0.6?0:rnd()<0.5?1:2];
    const sex=rnd()<0.25?'f':'m';const names=sex==='f'?pool.f:pool.n;const nm0=names[(Math.floor(rnd()*names.length)+i*3)%names.length];const nm=nm0[0];
    const [job,b]=TALENT_JOB[Math.floor(rnd()*TALENT_JOB.length)];
    L.push({id,n:nm,kn:nm0[1],job:`${pool.from} ${job} (한국어 능통) · ${nm0[1]}`,place:'해외 인재',b:'talent',sex,age:Math.round(24+rnd()*24),seed:shash(id+era),st:mkStats(rnd,b),city:c.id,talent:pool.k,pt:pool.pt});}
  return L;}
{const _rs=residents;residents=function(c){const L=_rs.apply(this,arguments);try{L.push(...talentResidents(c));}catch(e){}return L;};}
{const _dc=drawCards;drawCards=function(w,L){_dc.apply(this,arguments);try{w.querySelectorAll('[data-face]').forEach(cv=>{const r=L.find(x=>String(x.id)===cv.dataset.face);if(r&&r.pt&&r.talent)drawPortrait(cv,{n:r.n,pt:r.pt,seed:r.seed,sex:r.sex,age:r.age});});}catch(e){}};}
const TALENT_HELLO={w:['안녕하십니까. 바다 건너 먼 나라에서 왔습니다. 한국말은 여기 와서 열심히 배웠지요.','이 나라 음식이 입에 잘 맞습니다. 김치는 이제 없으면 못 먹겠어요.','제 고향 기술을 이곳에 나누고 싶습니다. 일할 자리가 있다면 불러 주십시오.'],
 j:['처음 뵙겠습니다. 한국말이 서툴러도 너그러이 봐 주십시오. 아니, 이제는 꽤 잘하지요.','바다 하나 건넜을 뿐인데 사는 법이 많이 다르더군요. 배울 것이 많습니다.'],
 c:['반갑습니다. 장사 길을 따라 왔다가 아예 눌러앉았습니다. 한국말도 이제 술술 나옵니다.','이 고을 사람들 인심이 좋아 떠날 생각이 없습니다. 쓸 데가 있으면 말씀만 하십시오.']};
{const _mr=meetResident;meetResident=async function(r){if(!r||!r.talent)return _mr.apply(this,arguments);
  if(UI.busy)return;UI.busy=true;closeWin();try{if(!(await useDay(0)))return;const M=pmet();const m=M[r.id]||(M[r.id]={n:r.n,job:r.job,city:r.city,fr:0,times:0,seed:r.seed,sex:r.sex,age:r.age,st:r.st});m.times++;m.fr=Math.min(100,m.fr+R(5,10)+Math.round(eff('cha')/25));m.y=G.y;m.mo=G.m;
    const H=TALENT_HELLO[r.talent]||TALENT_HELLO.w;await say(`"${H[Math.floor(Math.random()*H.length)]}"`,{n:`${r.n} (${r.job})`,seed:r.seed,sex:r.sex,age:r.age,pt:r.pt});
    if(!G.met.some(x=>x.rid===r.id)&&!G.ret.some(x=>x.rid===r.id)){const npc={id:shash(r.id),rid:r.id,n:r.n,job:r.job,sex:r.sex,age:r.age,seed:r.seed,st:r.st,pride:R(30,70),city:r.city,pt:r.pt};if(G.met.length>=40)G.met.shift();G.met.push(npc);G.news.push(`해외 인재 ${jo(r.n,'과')} 안면을 텄다 — 「인재 등용」에서 가신으로 들일 수 있다`);}
    grow('cha',0.3);grow('spe',0.5);await spend(1,4);}finally{UI.busy=false;refresh();}};}
/* ===== 외국어 · 어학당 · AI 번역 ===== */
const LANGS=[['jp','일본어'],['cn','중국어'],['en','영어'],['mn','만주·몽골어'],['vi','베트남어']];const LANG_N=Object.fromEntries(LANGS);
function cityLang(c){if(!c)return null;const n=c.nation;return n==='japan'||n==='ryukyu'?'jp':n==='china'||n==='neutral'?'cn':n==='jurchen'||n==='mongol'?'mn':n==='annam'?'vi':null;}
const RG_LANG={europe:'en',america:'en',russia:'en',africa:'en',mideast:'en',india:'en',central:'mn',sea:'vi'};
function plang(){const p=G.p;if(!p.lang){const it=p.prof==='interp';p.lang=it?{jp:60,cn:65,en:40,mn:30,vi:20}:{jp:0,cn:Math.round((p.st.int||40)/8),en:0,mn:0,vi:0};}return p.lang;}
function hasAiTr(){return !!(G&&G.p&&(G.p.techs||[]).includes('eng_aitr'));}
function langU(l){if(!l||hasAiTr())return 1;return Math.min(1,(plang()[l]||0)/70);}
function langGain(l,v){const L=plang();L[l]=Math.min(100,Math.round(((L[l]||0)+v)*10)/10);}
// 외국 주민 대사 (원문 · 우리말 뜻) — 외국어 더빙: fl_<말>_<번호>_<m|f>
const FL={
 jp:[['こんにちは。どちらから来られましたか？','안녕하시오. 어디서 오셨소?'],['この町は初めてですか？','이 고을은 처음이오?'],['最近、米の値段が上がって困っています。','요즘 쌀값이 올라 걱정이오.'],['港に変わった船が来たそうですよ。','항구에 낯선 배가 들어왔다더군요.'],['言葉が通じないと商売も難しいですね。','말이 안 통하면 장사도 어렵지요.'],['お気をつけて行ってください。','조심히 가시오.']],
 cn:[['你好，你是从哪里来的？','안녕하시오. 어디서 오셨소?'],['第一次来这儿吗？','여기는 처음이오?'],['最近米价涨了，日子不好过。','요즘 쌀값이 올라 살기 힘드오.'],['听说港口来了一艘奇怪的船。','항구에 이상한 배가 왔다더군요.'],['语言不通，做生意也难啊。','말이 안 통하면 장사도 어렵지요.'],['一路小心。','조심히 가시오.']],
 en:[['Hello there. Where are you from?','안녕하시오. 어디서 오셨소?'],['Is this your first time in town?','이 고을은 처음이오?'],['Prices have gone up again lately.','요즘 물가가 또 올랐소.'],['I hear a strange ship has come into the harbor.','항구에 낯선 배가 들어왔다더군요.'],["It's hard to do business without a common language.",'말이 안 통하면 장사도 어렵지요.'],['Take care on the road.','조심히 가시오.']],
 mn:[['Сайн байна уу? Хаанаас ирсэн бэ?','안녕하시오. 어디서 오셨소?'],['Энд анх удаа ирж байна уу?','여기는 처음이오?'],['Сүүлийн үед үнэ өссөн.','요즘 값이 올랐소.'],['Боомтод хачин хөлөг ирсэн гэнэ.','항구에 이상한 배가 왔다더군요.'],['Хэл ойлголцохгүй бол наймаа хэцүү.','말이 안 통하면 장사도 어렵지요.'],['Замдаа болгоомжтой яваарай.','조심히 가시오.']],
 vi:[['Xin chào. Anh từ đâu đến?','안녕하시오. 어디서 오셨소?'],['Lần đầu đến đây à?','여기는 처음이오?'],['Dạo này giá gạo tăng, khổ quá.','요즘 쌀값이 올라 힘드오.'],['Nghe nói có chiếc thuyền lạ cập cảng.','항구에 낯선 배가 들어왔다더군요.'],['Không cùng tiếng nói thì buôn bán cũng khó.','말이 안 통하면 장사도 어렵지요.'],['Đi đường cẩn thận nhé.','조심히 가시오.']]};
const VOX3_ASSET='/_blob/b5f4605715155986d9e21b7a40bdb07c';const VOX3={data:null,loading:null};
function vox3Load(){if(VOX3.data)return Promise.resolve(VOX3.data);if(VOX3.loading)return VOX3.loading;
  VOX3.loading=new Promise(res=>{const url=!/claude|anthropic/i.test(location.hostname)?'snd/vox3.js':VOX3_ASSET;if(!url){VOX3.data={};res(VOX3.data);return;}try{const s=document.createElement('script');s.src=url;s.onload=()=>{VOX3.data=window.VOX3_DATA||{};res(VOX3.data);};s.onerror=()=>{VOX3.data={};res(VOX3.data);};document.head.appendChild(s);}catch(e){VOX3.data={};res(VOX3.data);}});return VOX3.loading;}
function voxPlay3(key,delay){if(!key||!AUD.on||!AUD.unlocked)return;vox3Load().then(d=>{const src=d[key];if(!src)return;setTimeout(()=>{try{if(VOX.el&&!VOX.el.paused)VOX.el.pause();const a=AUD.play(src,SND.vol.vo);if(!a)return;VOX.el=a;AUD.duck(a,200,SND.duckVo);}catch(e){}},delay||0);});}
function flGarble(text,u){if(u>=1)return text;if(u<0.3)return'';const w=text.split(' ');let out=[],gap=false;w.forEach((x,i)=>{if((shash(x+i)%1000)/1000<u){out.push(x);gap=false;}else if(!gap){out.push('…');gap=true;}});return out.join(' ');}
function flCompose(ft,kt,l,u){if(hasAiTr())return`「${ft}」 [AI 번역] ${kt}`;if(u>=1)return`「${ft}」 (${kt})`;const g=flGarble(kt,u);return g?`「${ft}」 (알아들은 말: ${g})`:`「${ft}」 …${LANG_N[l]}를 몰라 무슨 말인지 알아듣지 못했다.`;}
// 외국 고을에서 주민과 이야기할 때: 외국어로 말하고, 외국어 실력(또는 AI 번역)만큼 알아듣는다
{const _vp=voxPlay;voxPlay=function(key){if(UI._fl&&/^(ja|zh)_/.test(key||''))return;return _vp.apply(this,arguments);};}
{const _say=say;say=function(text,who,still){const F=UI._fl;if(F&&who&&typeof text==='string'&&who!==G.p&&!who.st){const u=langU(F.l);
  if(F.n++===0){const L=FL[F.l];const i=Math.floor(Math.random()*L.length);voxPlay3(`fl_${F.l}_${i}_${F.sex==='f'?'f':'m'}`,250);const rest=flGarble(text,u);text=flCompose(L[i][0],L[i][1],F.l,u)+(rest?` — ${rest}`:'');}
  else{const g=flGarble(text,u);text=g||`(${LANG_N[F.l]}로 무언가 말했지만 알아듣지 못했다)`;}}
  return _say.call(this,text,who,still);};}
function flWrap(fn,getC,getSex){return async function(){const c=getC.apply(this,arguments);const l=cityLang(c);if(!l||UI.busy)return fn.apply(this,arguments);UI._fl={l,sex:getSex.apply(this,arguments),n:0};
  try{return await fn.apply(this,arguments);}finally{UI._fl=null;try{langGain(l,0.4);}catch(e){}}};}
meetResident=(f=>{const w=flWrap(f,r=>r&&!r.talent?G.cities[r.city]:null,r=>r&&r.sex);return w;})(meetResident);
talk=flWrap(talk,c=>c,()=>Math.random()<0.6?'m':'f');
// 서양 인재는 영어로 먼저 인사한다
{const _mt=meetResident;meetResident=function(r){if(r&&r.talent==='w'&&!UI.busy){const i=0;voxPlay3(`fl_en_${i}_${r.sex==='f'?'f':'m'}`,200);}return _mt.apply(this,arguments);};}
// 외국 고을 사람은 말이 안 통하면 마음을 열기 어렵다
{const _mn=makeNpc;makeNpc=function(c){const n=_mn.apply(this,arguments);try{const l=cityLang(c);if(l&&n)n.pride=Math.round((n.pride||50)+(1-langU(l))*25);}catch(e){}return n;};}
// 외국 고을의 간판 · 글
const SIGN={jp:{gwana:'奉行所',market:'市場',tavern:'居酒屋',smith:'鍛冶屋',cloth:'呉服屋',pharmacy:'薬屋',dojo:'道場',academy:'藩校',gamble:'賭場',workshop:'工房',port:'港',hunt:'狩場',mansion:'屋敷',hospital:'病院',school:'学校',langsch:'語学塾'},
 cn:{gwana:'衙门',market:'市场',tavern:'酒馆',smith:'铁匠铺',cloth:'绸缎庄',pharmacy:'药铺',dojo:'武馆',academy:'书院',gamble:'赌坊',workshop:'作坊',port:'码头',hunt:'猎场',mansion:'府邸',hospital:'医院',school:'学堂',langsch:'语言学堂'},
 mn:{gwana:'Засаг захиргаа',market:'Зах',tavern:'Цайны газар',smith:'Дархан',cloth:'Даавууны дэлгүүр',pharmacy:'Эмийн сан',dojo:'Бөхийн өргөө',academy:'Сургууль',gamble:'Мөрийтэй газар',workshop:'Урлан',port:'Боомт',hunt:'Ан агнуур',mansion:'Ордон',hospital:'Эмнэлэг',school:'Сургууль',langsch:'Хэлний сургууль'},
 vi:{gwana:'Nha môn',market:'Chợ',tavern:'Quán rượu',smith:'Lò rèn',cloth:'Tiệm vải',pharmacy:'Hiệu thuốc',dojo:'Võ đường',academy:'Học đường',gamble:'Sòng bạc',workshop:'Xưởng',port:'Bến cảng',hunt:'Bãi săn',mansion:'Dinh thự',hospital:'Bệnh viện',school:'Trường học',langsch:'Trường ngoại ngữ'}};
{const _obl=openBuilding;openBuilding=function(id){const r=_obl.apply(this,arguments);try{const c=G.cities[G.p.city];const l=cityLang(c);const sg=l&&SIGN[l][id];if(sg){const u=langU(l);const t=document.querySelector('#win .win-title span');if(t){const k=t.textContent;t.textContent=u>=0.3?`${sg} · ${k}${hasAiTr()?' [AI 번역]':''}`:sg;}
  const sub=document.querySelector('#win .sub');if(sub&&u<1){const g=flGarble(sub.textContent,u);sub.textContent=g||`(${LANG_N[l]}로 쓰인 글이라 읽을 수 없다 — 어학당에서 ${LANG_N[l]}를 배우거나 AI 번역을 쓰자)`;}}}catch(e){}return r;};}
// 외국에 머물면 저절로 조금씩 는다 · 영어 원서는 연구를 돕는다 · 말이 통하면 해외 교역 값을 더 받는다
{const _pdl=passDays;passDays=async function(n){const r=await _pdl.apply(this,arguments);try{const l=cityLang(G.cities[G.p.city]);if(l&&(plang()[l]||0)<50)langGain(l,0.15*(n||1));}catch(e){}return r;};}
{const _nr=nationalResearch;nationalResearch=function(){const v=_nr.apply(this,arguments);try{return v*(1+(plang().en||0)/400);}catch(e){return v;}};}
{const _wp3=wPrice;wPrice=function(c,g,sell){const v=_wp3.apply(this,arguments);try{if(sell){const l=RG_LANG[c&&c.rg];if(l)return Math.round(v*(0.92+0.13*langU(l)));}}catch(e){}return v;};}
// 인물창: 외국어
{const _sw=statusWin;statusWin=function(){_sw.apply(this,arguments);try{const L=plang();const t=document.querySelector('#win .tbl');if(t)t.insertAdjacentHTML('afterend',`<h4>외국어${hasAiTr()?' <small>· AI 번역으로 어느 나라 말이든 알아듣는다</small>':''}</h4><table class="tbl">${LANGS.map(([k,n])=>`<tr><th>${n}</th><td><span class="bar"><i style="width:${Math.min(100,L[k]||0)}%"></i></span></td><td>${Math.round(L[k]||0)}</td></tr>`).join('')}</table><p class="note">외국어 70이면 막힘없이 알아듣는다. 어학당에서 배우거나, 그 나라 고을에 머물며 사람들과 이야기하면 는다. 영어는 서양 원서를 읽게 해 연구를 돕는다.</p>`);}catch(e){}};}
// 어학당 (건물)
Object.assign(BUILD,{langsch:{n:'어학당',d:'외국어를 가르치는 학당 — 일본어·중국어·영어·만주·몽골어·베트남어 반이 있다',inn:'school',roof:'giwa',w:1.9,h:24,wall:'#efe6cf',rc:'#6a3a2a'}});loadImg('langsch',!/claude|anthropic/i.test(location.hostname)?'img/langsch.webp':'/_blob/37342ec021b4deddb6801103c332413e');
Object.assign(BUILD_COST,{langsch:1200});Object.assign(BUILD_FX,{langsch:{edu:4,biz:2}});Object.assign(BLD_AMB,{langsch:'pages'});Object.assign(BSPAN,{langsch:2.3});BUILD_DAYS.langsch=25;
if(typeof MGR_KINDS!=='undefined')MGR_KINDS.langsch={n:'어학당',stat:'int'};
const LANG_CLASS=[['basic','기초반',20,1,'읽기·쓰기 기초'],['talk','회화반',40,1.7,'외국인 강사와 말하기'],['biz','통역·무역반',80,2.6,'교역 문서와 통역']];
function langClassWin(c){const draw=()=>{const L=plang();openWin(`${c.name} 어학당`,`<p class="sub">반을 골라 하루 공부한다. 지력이 높을수록, 아직 서툴수록 빨리 는다. 소지금 ${fmt(G.p.money)}냥${hasAiTr()?' · AI 번역이 있어도 직접 배우면 교역과 인재 등용에 도움이 된다':''}</p>
  <table class="tbl"><tr><th>말</th><th>실력</th>${LANG_CLASS.map(x=>`<th>${x[1]}<br><small>${x[2]}냥 · ${x[4]}</small></th>`).join('')}</tr>${LANGS.map(([k,n])=>`<tr><td><b>${n}</b></td><td><span class="bar sm"><i style="width:${Math.min(100,L[k]||0)}%"></i></span> ${Math.round(L[k]||0)}</td>${LANG_CLASS.map(x=>`<td><button data-l="${k}" data-c="${x[0]}"${G.p.money<x[2]||(L[k]||0)>=100?' disabled':''}>수업</button></td>`).join('')}</tr>`).join('')}</table>`,w=>{
  w.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;const k=b.dataset.l;const cl=LANG_CLASS.find(x=>x[0]===b.dataset.c);if(G.p.money<cl[2])return;UI.busy=true;try{if(!(await useDay()))return;G.p.money-=cl[2];
    const cur=plang()[k]||0;const g=(1.5+eff('int')/40)*cl[3]*(G.p.prof==='interp'?1.5:1)*Math.max(0.25,1-cur/130);langGain(k,g);grow(cl[0]==='basic'?'int':'spe',0.3);if(cl[0]==='biz')grow('biz',0.2);
    await spend(1,6);toast(`${LANG_N[k]} ${Math.round(cur)} → ${Math.round(plang()[k])}`);}finally{UI.busy=false;refresh();}draw();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='langsch'){A.unshift({l:'외국어 수업 듣기',note:'반 고르기',fn:()=>langClassWin(c)},{l:'외국어 실력 보기',fn:()=>say(`지금 외국어 실력 — ${LANGS.map(([k,n])=>`${n} ${Math.round(plang()[k]||0)}`).join(' · ')}${hasAiTr()?' (AI 번역 사용 중)':''}`)});}return A;};}
// 한양에는 처음부터 역관을 기르는 어학당(사역원)이 있다
{const _sgl=startGame;startGame=function(){const r=_sgl.apply(this,arguments);try{const h=G.cities.hanyang;if(h&&!h.bld.includes('langsch'))h.bld.push('langsch');plang();}catch(e){}return r;};}
/* 조선 밖 도적·짐승: 주인공이 그 나라 땅에 들어설 때 그 둘레에 생긴다 */
Object.assign(THREATS,{jbandit:{n:'야도 (일본 산적)',sym:'盜',col:'#5a2a3a',str:[40,180],mix:{spear:.45,shield:.3,bow:.25},pow:1.0,speed:0.08},
 bear:{n:'큰 곰',sym:'熊',col:'#4a3020',str:[2,5],mix:{beast:1},pow:9,speed:0.05},wolf:{n:'늑대 떼',sym:'狼',col:'#6a6a70',str:[4,12],mix:{beast:1},pow:4,speed:0.09}});
function spawnThreatNearCity(k,tgt){const T=THREATS[k];if(!T||!tgt)return;let dlon=(Math.random()-0.5)*1.4,dlat=(Math.random()-0.5)*1.0;for(let i=0;i<10&&!isLand(tgt.lon+dlon,tgt.lat+dlat);i++){dlon*=0.7;dlat*=0.7;}if(!isLand(tgt.lon+dlon,tgt.lat+dlat)){dlon=0.12;dlat=0.08;}
  threats().push({id:Date.now()%1e7+R(0,99999),k,lon0:tgt.lon+dlon,lat0:tgt.lat+dlat,to:tgt.id,t0:G.p.days,str:R(T.str[0],T.str[1]),local:1});}
function localThreatKinds(c){const n=c.nation;if(n==='japan')return['jbandit','jbandit','bear'];if(n==='ryukyu')return['jbandit'];if(n==='jurchen')return['wolf','bear','tiger'];if(n==='mongol')return['wolf','wolf'];if(n==='annam')return['cbandit','tiger'];
  if(n==='china')return c.lat>38?['cbandit','wolf']:c.lat<30?['cbandit','tiger']:['cbandit','cbandit'];return[];}
function localThreats(c,few){if(!c||inKorea(c))return;const K=localThreatKinds(c);if(!K.length)return;const all=Object.values(G.cities).filter(x=>x.nation===c.nation&&Math.hypot(x.lon-c.lon,x.lat-c.lat)<4);
  const near=threats().filter(th=>{const t=G.cities[th.to];return t&&t.nation===c.nation&&Math.hypot(t.lon-c.lon,t.lat-c.lat)<4;}).length;let want=(few?1:2+(Math.random()<0.5?1:0))-near;
  while(want-->0&&threats().filter(t=>t.local).length<40)spawnThreatNearCity(pick(K),pick(all.length?all:[c]));}
{const _pdt=passDays;passDays=async function(n){const r=await _pdt.apply(this,arguments);try{const c=G.cities[G.p.city];if(c&&G._thC!==c.id){G._thC=c.id;localThreats(c);}}catch(e){}return r;};}
{const _tm=threatMonthly;threatMonthly=function(){_tm.apply(this,arguments);try{const c=G.cities[G.p.city];if(c&&!inKorea(c)&&Math.random()<0.5)localThreats(c,true);}catch(e){}};}
if(typeof PT_RULES!=='undefined')PT_RULES.unshift([['서양 기술자','서양 의사','서양 무역상','서양 학자','서양 군사'],['pt_western']],[['일본 기술자','일본 의사','일본 무역상','일본 학자','일본 군사'],['pt_samurai']],[['청나라 기술자','청나라 의사','청나라 무역상','청나라 학자','청나라 군사'],['pt_jurchen']]);
/* ===== 도술: 스승 배정 · 바이칼호 환인 · 매혹술(매혹·여의) ===== */
SK_CATS.push({id:'charm',kind:'do',n:'매혹술',d:'적의 마음을 홀려 내 편으로 만든다'});
{const A=[{id:'ch_charm',cat:'charm',n:'매혹',t:'charm',r:170,n2:4,cd:16,rng:400,c:'#ff7ac8',d:'눈빛과 향기로 둘레의 적 몇을 홀려, 이번 싸움 동안 내 편으로 싸우게 한다'},
 {id:'ch_yeoui',cat:'charm',n:'여의',t:'charm',r:250,n2:10,cd:28,rng:430,join:1,c:'#ffd45a',d:'여의(如意)의 술법으로 적진 한 무리를 통째로 내 편으로 돌린다. 싸움에 이기면 살아남은 그 병사들이 내 부대에 들어온다'}];
 for(const s of A){s.kind='do';SKILLS.push(s);s.tier=SKILLS.filter(x=>x.cat===s.cat).indexOf(s)+1;SK[s.id]=s;}}
const SK_CH_ICON={ch_charm:'/_blob/517ca5caa0dbfe0767384e02a40ebd11',ch_yeoui:'/_blob/ffeba515a3497f61bb705cd98d265890'};
for(const id of['ch_charm','ch_yeoui'])loadImg('sk_'+id,!/claude|anthropic/i.test(location.hostname)||/__CH/.test(SK_CH_ICON[id])?'img/sk/'+id+'.webp':SK_CH_ICON[id]);
{const _cast=VSSK.cast;VSSK.cast=function(X,o,tg,d){if(!o||!o.s||o.s.t!=='charm')return _cast.apply(this,arguments);const s=o.s,pm=o.pm;this.label(X,s);
  const n=Math.max(1,Math.round(s.n2*(0.55+pm*0.6)));const L=this.near(X,tg.x,tg.y,s.r).filter(u=>!u.boss&&!u.golem).sort((a,b)=>Math.hypot(a.x-tg.x,a.y-tg.y)-Math.hypot(b.x-tg.x,b.y-tg.y)).slice(0,n);
  for(const u of L){u.side=0;u.q=-1;u.charmed=1;u.tx=null;u.face=-(u.face||1);if(s.join)u.charmJoin=1;this.fx({k:'ring',x:u.x,y:u.y,r:28,c:s.c,dur:800,w:3});}
  this.fx({k:'aura',x:tg.x,y:tg.y,r:s.r*0.7,c:s.c,dur:1000});this.fx({k:'ring',x:tg.x,y:tg.y,r:s.r,c:s.c,dur:900,w:5});try{X.play('bt_cry',120);}catch(e){}this.used[s.id]=1;};}
{const _end=VSSK.end;VSSK.end=function(){try{const X=this.X;this.joinMen=X?Math.round(0.5*X.U.filter(u=>u.charmJoin&&!u.dead).reduce((a,u)=>a+Math.max(0,u.hp)/20,0)):0;}catch(e){this.joinMen=0;}return _end.apply(this,arguments);};}
{const _hb=hrBattle;hrBattle=function(){VSSK.joinMen=0;return _hb.apply(this,arguments).then(r=>{try{const n=VSSK.joinMen||0;VSSK.joinMen=0;if(r&&r.win&&n>0){army().raw+=n;G.news.push(`!여의의 술법에 홀린 적병 ${fmt(n)}명이 우리 편으로 넘어왔다 (사병 · 맨손 +${fmt(n)})`);}}catch(e){}return r;});};}
// 스승: 바람은 풍백, 비는 우사, 회오리·땅은 운사, 불은 소서루, 얼음은 불리자도, 번개는 토루, 매혹은 환인
const SG_TEACH={ws_wind:'풍백',ws_rain:'우사',ws_tornado:'운사',ws_quake:'운사'};const SG_TEACH_CAT={fire:'소서루',ice:'불리자도',thunder:'토루',charm:'환인'};
function sgTeacher(s){return s&&(SG_TEACH[s.id]||SG_TEACH_CAT[s.cat])||null;}
SG_MTS.push({id:'baikal',n:'바이칼호',lon:108.2,lat:53.4,cat:'charm',sg:'환인',lake:1,d:'하늘처럼 맑고 깊은 북쪽의 큰 호수. 하늘님 환인(桓因)이 이곳에 내려와 사람의 마음을 다스리는 법을 가르친다는 전설이 있다.'});
{const M=Object.fromEntries(SG_MTS.map(m=>[m.id,m]));
 const fix=(id,d)=>{const m=M[id];if(!m)return;Object.defineProperty(m,'sg',{get(){const s=sgNext(m.cat);return sgTeacher(s)||sgTeacher(SKILLS.find(x=>x.cat===m.cat))||'선인';},configurable:true});if(d)m.d=d;};
 fix('halla','불을 뿜던 백록담의 산. 불의 술법을 아는 소서루가 산다고 한다.');fix('baekdu','눈 덮인 천지(天池)의 영봉. 얼음과 눈의 술법을 아는 불리자도가 산다는 말이 있다.');
 fix('taebaek','하늘에 제사 지내던 천제단의 산. 벼락을 부리는 토루가 산다고 한다.');fix('munmu','바다에 잠든 문무대왕의 바위섬(대왕암). 바람의 풍백, 비의 우사, 구름의 운사가 차례로 내려와 바람·비·회오리·땅의 술법을 가르친다.');}
{const _sl=sgLearn;sgLearn=function(s,teacher){return _sl.call(this,s,sgTeacher(s)||teacher);};}
{const _sb=sgBase;sgBase=function(m){if(m&&m.id==='baikal'){let b=null,bd=1e9;for(const c of Object.values(G.cities)){const d=Math.hypot(c.lon-m.lon,(c.lat-m.lat)*1.2);if(d<bd){bd=d;b=c;}}return b;}return _sb.apply(this,arguments);};}
{const _sw=sgWin;sgWin=function(m){_sw.apply(this,arguments);try{if(m&&m.lake){const w=document.getElementById('win');const p=w.querySelector('.win-body p:nth-of-type(2)');if(p&&!/환인/.test(p.textContent))p.insertAdjacentHTML('beforeend',' <b>가르치는 이: 환인</b>');}
  else if(m){const s=sgNext(m.cat);const t=sgTeacher(s);const p=document.querySelector('#win .win-body p:nth-of-type(2)');if(p&&t)p.insertAdjacentHTML('beforeend',` <b>가르치는 이: ${t}</b>`);}}catch(e){}};}
// 바이칼호는 지역지도 북쪽 끝 너머 — 지도에는 카라코룸 북동쪽 끝에 길목으로 표시하고, 카라코룸에서 길을 떠난다
{const _sx=sgXY;sgXY=function(m){if(m&&m.id==='baikal'){const k={...m,lon:106.4,lat:46.9};return _sx(k);}return _sx.apply(this,arguments);};}
{const bk=SG_MTS.find(m=>m.id==='baikal');if(bk)bk.d+=' 지도 북쪽 끝 너머에 있어, 카라코룸에서 북쪽으로 보름 길을 떠나야 호숫가에 닿는다.';}
// 도술 영상: 배울 때 · 도술 카드를 누를 때 (do_<기술id>)
{const _tv=techVidShow;techVidShow=function(id){if(typeof id==='string'&&id.startsWith('do_')&&!TECH[id]){const s=SK[id.slice(3)];if(!s)return;TECH[id]={n:'도술 · '+s.n};try{return _tv.call(this,id);}finally{delete TECH[id];}}return _tv.apply(this,arguments);};}
{const _sl2=sgLearn;sgLearn=async function(s){const r=await _sl2.apply(this,arguments);try{techVidShow('do_'+s.id);}catch(e){}return r;};}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.sk-card');if(!c||e.target.closest('button'))return;const nm=(c.querySelector('b')||{}).textContent;const s=nm&&SKILLS.find(x=>x.n===nm.replace(/^\d+\.\s*/,''));if(s&&s.kind==='do')setTimeout(()=>techVidShow('do_'+s.id),0);},true);
// 도술 영상 22개 (전투 장면 녹화 + Fish 노인 더빙)
Object.assign(TECHVID_URL,{do_ch_charm:'/_blob/052bb0014b4cd4d68f75e574b3cab6f2',do_ch_yeoui:'/_blob/f3b974df379564dc9793701d1e84bcde',do_cs_blizzard:'/_blob/9baa5b2bb422a25dee07ff27ae21f47e',do_cs_bolt:'/_blob/eb60a920baa151b00933cd0799479c26',do_cs_nova:'/_blob/28e351516487160ab1a4667f1c490a6d',do_cs_orb:'/_blob/ce7246e6ef1e4e9193ba4ecc1dd2008a',do_cu_weaken:'/_blob/30fab78e368493d7dd7db6c35f3abdfa',do_fs_ball:'/_blob/076ee514bc0ba73841a3c83b019bb616',do_fs_bolt:'/_blob/af72c3ebc4048e2930320228a561fe71',do_fs_meteor:'/_blob/bf002efaadfc92fe6a4f341746f6fe09',do_fs_wall:'/_blob/393b809cfd0979746d7b44ccb067f3ba',do_ls_chain:'/_blob/9847618bcfbef0ea3b25a7c731eca0a4',do_ls_charged:'/_blob/4e6bc49eb93425744dca78c62e91a8ea',do_ls_storm:'/_blob/ca1a25f17a64223c9ed0ef4e4a70a3ad',do_ls_tele:'/_blob/33099df51a6d682790be2ae623e571ca',do_su_golem:'/_blob/112d70dab83c2d9b72d19da9b14f1687',do_su_raven:'/_blob/3fafa9fdbe6f4fecff45255d94b956f0',do_su_wolf:'/_blob/7e986418b5cacd3fa9ee4139f11d8854',do_ws_quake:'/_blob/0806df8b89a2fb6ae2b3d46391d0f2aa',do_ws_rain:'/_blob/e9a10a961c1431c6a79521014d21e978',do_ws_tornado:'/_blob/c2adf71fb20ad42422b85a7f673c0597',do_ws_wind:'/_blob/91e73e83fc333711078310d31abc9851'});
// 매혹술 카드 그림(웹에서는 asset 주소로)
if(/claude|anthropic/i.test(location.hostname)){new MutationObserver(()=>{document.querySelectorAll('img[src^="img/sk/ch_"]').forEach(im=>{const id=im.getAttribute('src').match(/ch_[a-z]+/)[0];if(SK_CH_ICON[id])im.src=SK_CH_ICON[id];});}).observe(document.body,{childList:true,subtree:true});}
// 홀린 적 표시: 발밑 분홍(여의는 금빛) 기운 + 머리 위 하트
{const _vd=VSSK.draw;VSSK.draw=function(g,t,X){const r=_vd.apply(this,arguments);try{if(X&&X.U){g.save();for(const u of X.U){if(!u.charmed||u.dead||u.fled)continue;const c=u.charmJoin?'255,205,80':'255,110,190';const p=0.75+0.25*Math.sin(t/180+u.x);
  g.fillStyle=`rgba(${c},${0.28*p})`;g.beginPath();g.ellipse(u.x,u.y+2,16,7,0,0,7);g.fill();g.strokeStyle=`rgba(${c},${0.8*p})`;g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y+2,16,7,0,0,7);g.stroke();
  const hx=u.x,hy=u.y-40-Math.sin(t/240+u.y)*3;g.fillStyle=`rgba(${c},0.95)`;g.beginPath();g.moveTo(hx,hy+5);g.bezierCurveTo(hx-8,hy-2,hx-5,hy-9,hx,hy-4);g.bezierCurveTo(hx+5,hy-9,hx+8,hy-2,hx,hy+5);g.fill();}g.restore();}}catch(e){}return r;};}
// 도술 영상: 원래 술법 이펙트(전장 배경 위) + 노인 더빙으로 교체 (토우·매혹·여의는 전투 녹화 그대로)
Object.assign(TECHVID_URL,{do_su_wolf:'/_blob/1c34b7276d07e8d6d891f2c15075f236',do_fs_bolt:'/_blob/643bbedf894044d81c78f8a63b1c3580',do_fs_ball:'/_blob/c39ed2b49d69f77134bbfdac8a9b2890',do_fs_wall:'/_blob/a9d1604605df251583aafa0cffcf1d01',do_fs_meteor:'/_blob/1158697be2fdd6baf5e0cb8539cb595b',do_ls_charged:'/_blob/6152786793d8ba3d21d1ee3243d5d421',do_ls_chain:'/_blob/0ebff0cb48dc6ee9c7f501abee661c00',do_ls_storm:'/_blob/3b530b05b436412af017a6fac30eb3e3',do_ls_tele:'/_blob/7a3757d16b467ae527709b473577aabb',do_cs_bolt:'/_blob/e092488166cd7b79c1c217b05a4e7cc8',do_cs_nova:'/_blob/045ae8da02a3a8e6cb1c1730cc7b8005',do_cs_blizzard:'/_blob/e5ca4a20c25ded2c37718b03032c2201',do_cs_orb:'/_blob/dd8d92dd93b4b10a725e763a68dca8f3',do_su_raven:'/_blob/163d728d8b4d0927f15290019ed44b75',do_cu_weaken:'/_blob/701323434df55b51e6ff514d0dd85a58',do_ws_wind:'/_blob/e204f3e082b2caf7af6c8eb2a7715319',do_ws_rain:'/_blob/33314adae12c4d5985d405a2157985b8',do_ws_tornado:'/_blob/4b1bcbacd484891b5d3c03cdd994ac13',do_ws_quake:'/_blob/d79d386f1c1233e34b212364d9e15c85'});
// 기술영상 v4 (Codex) 웹 반영 — 102개
Object.assign(TECHVID_URL,{"abacus":"/_blob/21f162dc955a2c6c70bf237a0e5ed46b","agri_1_0":"/_blob/714daed3b5a8d7db629261cd2730ae29","agri_1_1":"/_blob/3e6ced860cc8c6cbb16dcc08d80fa8a4","agri_2_0":"/_blob/d9daa40eeed7d39d6faf3385b7ddc5b5","agri_2_1":"/_blob/249b1b4f68e919d848cd6c769320ed7b","agri_2_2":"/_blob/aeffedee27e64dc7d87aca907e51f6d6","agri_3_0":"/_blob/b0790af648c0e5213020187d876452ac","agri_3_1":"/_blob/ed1b50ddd6cd7bce69ad921a14a30b3f","agri_3_2":"/_blob/aa46a9d4dd002c2ee6a8df5645d25441","agri_4_0":"/_blob/0b37aa03d680611eefc176c176aac2b9","agri_4_1":"/_blob/ca6ad6342c92ae70becc4ace7f09e41b","agri_4_2":"/_blob/6673c70935f4236ec016b56428c4c5e7","agri_5_0":"/_blob/378bfc8a3db5c8c3d1de695a89021fcf","agri_5_1":"/_blob/7c89e7cb7ce71d5d67bedced4f7a5469","agri_5_2":"/_blob/6da4b67933d751a8e10ac9649abc325e","agri_6_0":"/_blob/4f88b676fee4099be357429edbb51837","agri_6_1":"/_blob/6ec3ddc7dae00c7b8b786cdc32218855","agri_6_2":"/_blob/4040c6682d325aa196c3bca89d4d0bba","agri_7_0":"/_blob/aa387ecaf33cfba73822157dc4243e77","agri_7_1":"/_blob/4950d3bcd7832144b5104f378375f977","agri_7_2":"/_blob/9285fb860d62bb9f6b1ec18bbf71492d","agri_8_0":"/_blob/afc2584ec07035d763a5a7e8d31ef756","agri_8_1":"/_blob/ec42be17fa76de7b41cc6868e17f9d66","agri_8_2":"/_blob/9e6aab46879f27c548314b5930b5f66a","animal_1_0":"/_blob/f9bdf1a505c4e7af937f4ad86ff1d347","animal_1_1":"/_blob/05a010a8c3bc752a758cb238d913f62f","animal_2_0":"/_blob/fa65eff8ee03c1bfe836dc7de5563258","animal_2_1":"/_blob/e7c6ab3c6b5fe10d235aacf9a29cfe91","animal_2_2":"/_blob/7fd0d41ad94087f37911c02c9dd659d3","animal_3_1":"/_blob/9bbc93e8a6e594c404218bdf8fa7963d","animal_3_2":"/_blob/f3f7148f1aadc1f8689cc96f17c1d506","animal_4_0":"/_blob/e9210f3558ea6305936b1d31e8285923","animal_4_1":"/_blob/af687abba861c121904f638516ccd767","animal_4_2":"/_blob/57513a32568ad7bae6e96c2e8b93eadf","animal_5_0":"/_blob/9908f81646ec5faae60fc9cf01f83acf","animal_5_1":"/_blob/d8a114e758776225672421c2b6d996dc","animal_5_2":"/_blob/e2a3ad3e80d87c9f463e67be6648d79b","animal_6_0":"/_blob/752bf4fd3da3f25389c99f4d73af4258","animal_6_1":"/_blob/485404b44f58f7b49478b590954dbd7a","animal_6_2":"/_blob/784c5a1cc3278d642ec87a8e707f3e23","animal_7_0":"/_blob/88cc61e6e1ca6248646579f4780cc015","animal_7_1":"/_blob/7d0acc9099a9d5ef7071e674a4487aa2","animal_7_2":"/_blob/870b07f7b307d10ed3195740e3911c04","animal_8_0":"/_blob/647f0eb5a265b589ebfb80a1cc28b650","animal_8_1":"/_blob/5ed7ad3249f51ad8d9e47774564e51f0","animal_8_2":"/_blob/3256b1e9dff2e38b26bec5eb3520e6b4","breed":"/_blob/1b856c3dff3ca5537504398ee6992a5e","cart":"/_blob/e97b68d2d8f613065d12738315ea7a7b","chem_1_0":"/_blob/3075a231de92035db7ace935245967c9","chem_2_0":"/_blob/e839fd5ec0eb0050a622ccff9ff0ac6c","chem_2_1":"/_blob/319a5be4872127e2728dac5b61e5ecde","chem_2_2":"/_blob/b04d49972203bbadbf4f75daa022008b","chem_3_0":"/_blob/e021c77ea2617b5f8ffa62b62866bf95","clock":"/_blob/696867f161a52c95d2364efb563d1ca6","compost":"/_blob/754f877c56e5d7417e06fd61e94eca43","crossbow":"/_blob/8cc470fb6165afdb8440c80389e6f418","distill":"/_blob/8738c091c4b16cb9dd9a95e2b6a99b52","electric":"/_blob/978ed3a9d352c6dd2addbc3af534b611","fertilizer":"/_blob/d17c94642b8a49d9fe52e1178523e292","firstaid":"/_blob/d9528897e2d84d54466bb182a8a39446","food_1_0":"/_blob/3c660e6a5c34f7afb6964f815eccfe71","food_1_1":"/_blob/d704aa4901983de2f6c6cd64682205a5","food_2_1":"/_blob/48d63499136f2d8e28e5481e5c3d2370","food_2_2":"/_blob/058953611b294f41964240e860479651","food_3_0":"/_blob/bcf35c4a6cece9df1d8af8e247bbbfcb","food_3_1":"/_blob/c51ce1b58c6c679805eb49086f84d24d","food_3_2":"/_blob/dd2613e3e66e519e45166d618ffc98c0","food_4_0":"/_blob/0dd015f971c6f2203980253c1da06a7b","food_4_1":"/_blob/68e7f919e58114269ff87be312a2c55b","food_4_2":"/_blob/0f579c338c6e9a6d983f6adf4fdb06d3","food_5_0":"/_blob/76590c8622b746d4ce6f012207dab52a","food_5_1":"/_blob/ace1a8a8f8c3fc107f39add3ff7277df","food_5_2":"/_blob/967b64ed1eee8657eee5ce4685dfac7d","food_6_0":"/_blob/c09f3435995e7d314740bf18cd29debb","food_6_1":"/_blob/78f7795013d27ab976825a48f642bd05","food_6_2":"/_blob/fe134f35cb33699ba756541d2b360749","food_7_0":"/_blob/5b7ab578522a25a7c15bfb044ee78437","food_7_1":"/_blob/451e5dd9242d6ff8f22fa00e516f3545","food_7_2":"/_blob/28aebb4ec0a6958c7fca5d0e470cd2d9","food_8_0":"/_blob/d807b09ffa14b2a9aaf2542513f43bde","food_8_1":"/_blob/42f42954bd75a7caa3aaa4e33c112f71","food_8_2":"/_blob/3c4f3dba19c2ee67b0ffaac40e3e4840","furnace":"/_blob/4f690b84cd197ce1fd4b8cf0ed7c6079","glass":"/_blob/e744bfd7e61c54740e1d8bb0ac338328","gunpowder":"/_blob/39e2157f54c36bd31c4a51e721a47469","industry":"/_blob/acdb7f3e12f5ce59b64d67d5c3fdaf28","ironclad":"/_blob/86d37f511d2a627bc099bcbabfdc5e5f","jewel":"/_blob/71e7fce876da0eb291f882fef900778b","match":"/_blob/b3a8f6e34c4f845dd6c80257793b67c3","mg":"/_blob/80da6f2e3e320e1c00a81f9758e7cc1a","penicillin":"/_blob/1d0737da0549ba07af9ddb0556533bb4","potato":"/_blob/aae1ca352fc4e2c61fd93ccf3d4a60ab","printing":"/_blob/50480f723f8107ce6ac1a3dee854cf68","railroad":"/_blob/629baa2df5839ea8b1c70bd20962ff6b","rifle":"/_blob/d8c50033502eef5be11a49c26fe68b00","road":"/_blob/0c5b0586eba41070e3000208fde9258e","salt":"/_blob/0441103653be00673dcfa3ca767e2575","steam":"/_blob/e28356c0ac3089483cb3a73f7bcea259","steamship":"/_blob/34266d35025ad4ee8cf86a3141aa160b","telegraph":"/_blob/0fbe616406bc58b528985964e4fe9026","vaccine":"/_blob/6b7224687b7fd181c9af1d3e2758d609","well":"/_blob/ba6cbe9f30f0e1b81762590d8fd18dbd"});
// 충차: 성을 칠 때 성벽의 힘 절반
{const _gp=garrisonPower;garrisonPower=function(c){const v=_gp.apply(this,arguments);try{if(G.p.techs.includes('mil_ram')&&c&&c.wall)return v*(1+c.wall/160)/(1+c.wall/80);}catch(e){}return v;};}

// 기술영상 v4 2차 반영 (133편)
Object.assign(TECHVID_URL,{"adm_1_1":"/_blob/80fb3e89d232dbf12a0f5907cfa57b25","adm_1_2":"/_blob/460cc86b10ea514fafcab142b1d8c370","adm_2_1":"/_blob/313fa04e66aa3358daea4622e2ef7e3f","adm_2_2":"/_blob/9001a3574855185847e83c284d7b782d","adm_3_0":"/_blob/a336ea1426da2e0f04fbb5e36f6a9779","adm_3_1":"/_blob/c279e31cf7a73a4a84ebba3885b6da20","biz_1_0":"/_blob/4e08ed85d942e558a5b896f8ed5f2c46","biz_1_2":"/_blob/eb1f697ba4b16e680e875e0aa3d85450","biz_2_0":"/_blob/f239532f0e01e0ba8bd3727f0abe0927","biz_2_2":"/_blob/1676898c810da02000f1cc0352d3c99c","biz_3_0":"/_blob/cbb6daeedd84336cd32b1b2aa945525b","biz_3_1":"/_blob/2701bb9f30caf43a9b4614cc680b8291","biz_3_2":"/_blob/696d8e3d568b9679d61b6d8a9bfc57a1","biz_4_0":"/_blob/583eb890f238233a850d4c752bda9390","biz_4_1":"/_blob/b6303cf06d1c37c88e22294fd55924fa","biz_4_2":"/_blob/bbe4358387321c254922dc52bc3d91ea","biz_5_0":"/_blob/bde56d73c35ea129e88544dbc768243a","biz_5_1":"/_blob/2162e3261dcee2d588842d74189edb99","biz_5_2":"/_blob/f07a2512a2ee02a2408ab89753f1c0f8","biz_6_0":"/_blob/5c3561035af1c658a962c9b2e374c36d","biz_6_1":"/_blob/16a6ae30be624835bb8a5ff42b797c1e","biz_6_2":"/_blob/2e6ee6b1fe3a20dac3e118bf8f6076bb","biz_7_0":"/_blob/0805f5d452e8a4562cbed6935214571e","biz_7_1":"/_blob/9f6fe5debfb46b77544c348078ee7820","biz_7_2":"/_blob/7c522290b6bf4280205f76a7ef9d1df1","biz_8_0":"/_blob/81a77905d849282a49177d411158d40f","biz_8_1":"/_blob/d44ad861222220119c9791490498045f","biz_8_2":"/_blob/bdf84fbe2dfb3120ebb133431b0a66f8","chem_3_1":"/_blob/12ac8f3e8aa4afb69910c8997a947e19","chem_3_2":"/_blob/2e226e77c93e2f5857d7355719f83d5d","chem_4_0":"/_blob/c1bc9d90eb09e38f66473a646acc0433","chem_4_1":"/_blob/7112625bccb9aeff6de0dc9d8ab5d793","chem_4_2":"/_blob/e2d8ebcd5ae214b3c66d6620c7454f9c","chem_5_0":"/_blob/5bde3db53539a94ddef1fd9d59ded0aa","chem_5_1":"/_blob/565bc9fe85f5cdb544b891af526ba1fe","chem_5_2":"/_blob/74e51006b8fbef9f259bcb110dd92b40","chem_6_0":"/_blob/0aae332b2746991d1ce32f9b96315e7f","chem_6_1":"/_blob/682d877bc80f6c6d31fddc0ccfe6f94c","chem_6_2":"/_blob/9bdbb18825c4b02d77e510e8132ec0ff","chem_7_0":"/_blob/594201f890c2bd958db5d6fbd91e233e","chem_7_1":"/_blob/9a2ab6a8b6b2b0781a7fc33b67484d07","chem_7_2":"/_blob/efa0cc39dbe4fd4b0602f93449dfda4e","chem_8_0":"/_blob/25a61d90c1f675b51978e6f571078ff4","chem_8_1":"/_blob/6eaaa5cad95f524551d24a9242068cc9","chem_8_2":"/_blob/a032bc32d9f9a82d95301c381ee1f724","craft_1_0":"/_blob/4756c41b57278865e2453774653daec4","craft_1_1":"/_blob/9c81aaa1c4e08d5e2a4b15046045fe2d","craft_1_2":"/_blob/6a673f41a9dc89424a2a08c3694d9bb4","craft_2_0":"/_blob/276c4a464ac9af196a8e1a45085a598b","craft_2_1":"/_blob/c634c7dfffb963a3bf171d8fcfdb3480","craft_3_0":"/_blob/bf812a37cf23a1991140f73cfb2c7c3a","craft_3_1":"/_blob/65f62ccc59da509c49208ba518701d4e","craft_4_0":"/_blob/da1d544866ea5a4093fef23a2b38414f","craft_4_1":"/_blob/c5033ed91d33a282b821c3b24ec71b35","craft_4_2":"/_blob/a98c7d63b1d4c1e5d4c863a979be2f78","craft_5_0":"/_blob/e9f6c93df1774c388b74043b306a9284","craft_5_1":"/_blob/8fea44d537b8face63962a8bdbb71b7c","craft_5_2":"/_blob/0af74a81e793c26a2aeb7515af4555b8","craft_6_0":"/_blob/b3d630e865fd3d5e9fef6829f383b986","craft_6_1":"/_blob/0f6fe35a4403f79e8587384c32571b7e","craft_6_2":"/_blob/6aaa3864a2b66361dfe5156cf5ba286f","craft_7_0":"/_blob/7a4bde398d2faf72cd6df6a4b08a66e8","craft_7_1":"/_blob/a2ad82bb7c65081f82e320872ef51ba9","craft_7_2":"/_blob/95300099ac73f22f3cebe52a284c7a76","craft_8_0":"/_blob/14cee0512707a5e450c1903834484310","craft_8_1":"/_blob/f4c40323bc56f1e4fbc3c4d5db0c7570","craft_8_2":"/_blob/b9b83d6de27daddcc489e4646d041f7d","eng_1_0":"/_blob/7635091c71157915922728e2fa45927e","eng_1_1":"/_blob/2debec06f835b43e69de549d6d5d94c7","eng_2_0":"/_blob/ece44f6e8aa3046445088c6028218ef3","eng_2_1":"/_blob/9e79138390312b6a3754e84682ecc5af","eng_3_0":"/_blob/11b04ecd41d93ed1c6e982c918c550c3","eng_3_1":"/_blob/45d9a71a3bd08e3487f4f73e29c36659","eng_3_2":"/_blob/4359473f34a3b7be34fcaf683b3c4b6c","eng_4_0":"/_blob/bd14624b7d55920e0497f1d5651c46f3","eng_4_1":"/_blob/a54aacd17b9ca91dcaabe6d8b05ceb1c","eng_4_2":"/_blob/c9f69bc1a8f427a7b81577a0805f2f27","eng_5_0":"/_blob/ad9ea584fc5648af6d4191ed40eeae6e","eng_5_1":"/_blob/434e14811f860d7709025317acc4a4ea","eng_5_2":"/_blob/4ec7aba35e98595508fe519a9bb153b6","eng_6_0":"/_blob/92e467abe0979fe906c9bbd6874fb1f7","eng_6_1":"/_blob/e34625d05013083c613ba7b16ea5d8c3","eng_6_2":"/_blob/5c8fbaf82cb44115034e7a24eb0bad17","eng_7_0":"/_blob/43dc3867f6a4cc88fe423c7982d99ec2","eng_7_1":"/_blob/cdd687eb06a0dd1d1b53d4ab4de76af8","eng_7_2":"/_blob/17013b3b9737ac7f691df2cb4ebbb616","eng_8_0":"/_blob/f295c485dd947d3cbb4181acc1820258","eng_8_1":"/_blob/9aa928fa82501e2f82fe9edf349ea3c8","eng_8_2":"/_blob/545c6f4bb6582ce15bfffb5260c3fde0","mil_1_0":"/_blob/e6dacc86f0a33981f9e29f5b4a9df30f","mil_1_1":"/_blob/4ebfe3734ae0f91707167c0a428bbd7b","mil_1_2":"/_blob/80135237b26cf21c427548b57f21e4b5","mil_2_0":"/_blob/c338da185a4a13cc64720ced5106a769","mil_2_2":"/_blob/b7fb071a822cb0577accb90bc18bfbc3","mil_3_0":"/_blob/075fa0221480fd4b03d8836262f87933","mil_3_1":"/_blob/c5e102615d88470a4af31cfa2970afb7","mil_3_2":"/_blob/662750b6ed75ee8b04043d1616b6633d","mil_4_0":"/_blob/236561c53bb6f03a871c9afc73e4a0e9","mil_4_2":"/_blob/0c386c70f515008fa25a30ab7e418c33","mil_5_0":"/_blob/96db8db5c0080de879a4ad24a0b05368","mil_5_1":"/_blob/6b5af4c758d3177d32e642b920af0724","mil_5_2":"/_blob/022199963f1d5a7d7997d4891d5aa0f8","mil_6_0":"/_blob/97210d710f1ec65205b5021f72d6abbd","mil_6_1":"/_blob/85fcd32b146a2fe45392ef73066ba7d7","mil_6_2":"/_blob/9c0a15551712b0cea8ec52bed9b60228","mil_7_0":"/_blob/5cd197326c0b4b64b094636f32e9c55a","mil_7_1":"/_blob/5ab88c87d6ada60df00e35ee7b9e7f36","mil_7_2":"/_blob/0bd6715fec949347e8cfda72a4555af8","mil_8_0":"/_blob/9014c0459f2983d71b969c9e5b769110","mil_8_1":"/_blob/7326a87ad9328facab995aca0886fc41","mil_8_2":"/_blob/86bb2ae1070fc4ce8737147dd013ed1c","sea_1_1":"/_blob/b499268b8455574014155320891fa18f","sea_1_2":"/_blob/32f74c1897848b4c52cb0e29b321daa0","sea_2_1":"/_blob/0581885fe555b58dea5fe218605c4f19","sea_2_2":"/_blob/21e7eda90521fa07b0fbf1cfda9c8024","sea_3_0":"/_blob/c7018a56dee3c4e72a1054e801e658c7","sea_3_1":"/_blob/1fd4fc9ae21ab7acc0adc106cf230610","sea_3_2":"/_blob/383445b3cc6407c63a72f453fd74ca83","sea_4_0":"/_blob/bf99600595d748d1d02aaf2732246645","sea_4_1":"/_blob/ab33499ac1966ed064b9f6c5e3de642e","sea_4_2":"/_blob/e28b5f1620fd7ca78e31b9cd30f77dfc","sea_5_0":"/_blob/ab13e49da280244a17eb26630e3f044a","sea_5_1":"/_blob/a3ffeefcc0df706f9dd784d2c6a9e7a4","sea_5_2":"/_blob/5f2eddd52f5a94295d7a0142e1dcaa67","sea_6_0":"/_blob/a4103a924ed732043de0b40bf39b4c06","sea_6_1":"/_blob/4397b0d599d7979f761162b967481f34","sea_6_2":"/_blob/29210d92bdce51ddacc0312bdeef0705","sea_7_0":"/_blob/14527a3c846647b827fc6ec9671db798","sea_7_1":"/_blob/b3d903691fe01a2739b704c42df07ddb","sea_7_2":"/_blob/d1a733a3f76855688ea92f6cc7d86dff","sea_8_0":"/_blob/15f89d06ae02627cbda6c621d61dd92a","sea_8_1":"/_blob/c739e2f55b5526c5cdd76f9af9754300","sea_8_2":"/_blob/9fc47d50862929b65ea120e62b923738"});

/* 조선입지전 — 소형 엔진 · 고무보트대(적선 침투) · 그물총(포박) · 해전에서 큰 배는 적을 찾아 둘레를 돈다 */
'use strict';
/* ---------- 새 기술 ---------- */
(function(){const A=[
 {id:'smallengine',n:'소형 엔진',f:['eng','sea'],t:6,lane:'eng',req:['eng_6_0'],mil:0.02,d:'산업화 · 공학 — 작고 가벼운 내연기관. 작은 배 꽁무니에 달아 물살을 가르고 달린다. 합성 고무와 함께 익히면 고무보트대를 꾸릴 수 있다.',prod:{n:'소형 엔진',cost:120,price:480}},
 {id:'netgun',n:'그물총',f:['mil'],t:4,lane:'mil',req:['rifle'],mil:0.03,d:'근대 · 군사 — 화약의 힘으로 무거운 추가 달린 그물을 쏘아 적을 휘감는다. 맞은 적은 꼼짝 못 하고 묶여 사로잡힌다.',prod:{n:'그물총',cost:60,price:260}}];
 for(const a of A){if(TECH[a.id])continue;const t=Object.assign({lv:0,cat:FIELD_CAT[a.lane]},a);TECHS.push(t);TECH[t.id]=t;if(CHAINS[a.lane])CHAINS[a.lane].push(t.id);}
 for(const f of['eng','mil'])if(CHAINS[f])CHAINS[f].sort((a,b)=>TECH[a].t-TECH[b].t||(TECH[a].sp?1:0)-(TECH[b].sp?1:0)||(TECH[a].j||0)-(TECH[b].j||0));
 if(typeof TT!=='undefined')TT.cache={};
 if(typeof FACTORIES!=='undefined'&&FACTORIES.arsenal){for(const n of['그물총','소형 엔진'])if(!FACTORIES.arsenal.items.includes(n))FACTORIES.arsenal.items.push(n);}
 if(typeof TECH_ICON!=='undefined'){const M={smallengine:'eng_6_0',netgun:'rifle'};for(const[k,v]of Object.entries(M))if(TECH_ICON[k]==null&&TECH_ICON[v]!=null)TECH_ICON[k]=TECH_ICON[v];}})();
/* ---------- 새 병과 ---------- */
UNITS.push(
 {k:'netgun',c:'bow',n:'그물총부대',pow:2.6,cost:4,prod:'그물총',d:'궁병 계열 · 그물을 쏘아 적을 묶는다 · 묶인 적은 전장에 누운 채 사로잡히고, 이기면 일부가 우리 편이 된다 · 그물총 1자루 필요'},
 {k:'rboat',c:'shield',n:'고무보트대',pow:3.6,cost:6,prod:'소형 엔진',per:6,need:['chem_7_1'],d:'검방 계열 · 고무보트(소형 엔진 1개)에 6명이 타고 적의 큰 배에 올라타 싸운다 · 적선을 빼앗으면 우리 배가 된다 · 「소형 엔진」과 「합성 고무」가 있어야 한다'});
for(const u of UNITS)UNIT[u.k]=u;
Object.assign(UIMG,{netgun:'u_gun',rboat:'u_gun'});
/* ---------- 해전에 고무보트를 데려간다 ---------- */
{const _no=navalOurs;navalOurs=function(orig){const out=_no(orig);try{const b=orig.find(s=>s.key==='rboat');if(b&&b.men>0)out.push({...b,n:`고무보트 ${Math.max(1,Math.ceil(b.men/6))}척`,img:'v_rboat',boat:true});}catch(e){}return out;};}
/* ---------- 전장 안 처리 ---------- */
(function(){const V=window.VSARM;if(!V)return;
 const _init=V.init.bind(V);
 V.init=function(X,opt,HW){_init(X,opt,HW);this.board=true;this.bound=0;this.boundMen=0;this.taken=0;this.X=X;
  for(const u of X.U){if(u.side!==0)continue;
   if(u.key==='netgun'){u.net=true;u.gun=true;u.rng=Math.max(u.rng||0,240);u.rcd=62;}
   if(u.key==='rboat'){if(this.naval){u.boat=true;u.ship=false;u.vh=0;u.img='v_rboat';u.spd=4.3;u.spd0=4.3;u.rng=30;u.gun=false;u.art=null;u.ox=R(-34,34);u.oy=R(-8,8);}else u.img='u_gun';}}
  if(this.naval&&X.U.some(u=>u.boat)){const h=document.getElementById('vs-help');if(h)h.textContent+=' · B 적선 침투 켜기/끄기 (고무보트가 적 배에 올라탄다)';
   const m=document.getElementById('vs-msg');if(m)m.textContent='전투 지침: 적선 침투 — 고무보트가 적 배에 올라탄다 (B로 끄고 켠다)';}};
 // 그물에 맞은 적은 묶여 눕는다 · 올라탄 병사는 배 위에서 세게 친다 · 배가 무너지면 빼앗는다
 V.onHit=function(a,t,dmg,X){if(!a||!t||t===X.hero)return;
  if(a.net&&t.side===1&&!t.ship){if(t.boss)return dmg*0.4;
   t.hp-=dmg*0.3;t.hit=performance.now()+120;if(t.hp<t.hpMax*0.7||Math.random()<0.4){t.dead=true;t.bound=true;t.bt=performance.now();t.ba=(t.face||1)*(Math.random()<0.5?1:-1);this.bound++;this.boundMen+=t.rep;X.play('bt_arrows',300);}return true;}
  if(a.boat&&a.board===t&&t.side===1&&t.ship){const d2=dmg*1.8;if(t.hp-d2<t.hpMax*0.28&&!t.boss){this.capture(t,X);return true;}return d2;}};
 V.capture=function(t,X){this.takenMen=(this.takenMen||0)+t.rep;(this.takenK=this.takenK||[]).push(/iron/.test(t.img)?'steam':/galleon/.test(t.img)?'galleon':'junk');t.side=0;t.q=-1;t.captured=true;t.hp=t.hpMax*0.5;t.face=-t.face;t.rng=Math.max(t.rng,300);t.gun=true;t.art={splash:30,shell:3};t.dmg*=0.8;this.taken++;
  for(const u of X.U)if(u.board===t){u.board=null;}X.shake=Math.max(X.shake,8);X.play('bt_cry',0);
  const m=document.getElementById('vs-msg');if(m)m.textContent=`적의 배를 빼앗았다! (빼앗은 배 ${this.taken}척) 이제 우리 편에서 싸운다`;
  if(window.VSSK)VSSK.fx({k:'ring',x:t.x,y:t.y,r:90,c:'#ffe08a',dur:600,w:6});};
 V.keyB=function(X){this.board=!this.board;if(!this.board)for(const u of X.U)if(u.boat)u.board=null;const m=document.getElementById('vs-msg');if(m)m.textContent=this.board?'전투 지침: 적선 침투! 고무보트가 적 배에 올라탄다':'전투 지침 해제: 고무보트가 주인공 곁을 지킨다';X.play('bt_cry',600);};
 // 큰 배: 뱀서처럼 가까운 적을 찾아 둘레를 빙빙 돌며 쏜다 · 고무보트: 적 배로 달려가 올라탄다
 V.move=function(u,t,d,X){if(!this.naval||u.dead)return null;
  if(u.boat&&u.side===0){if(u.board&&(u.board.dead||u.board.side!==1))u.board=null;
   if(u.board){const s=u.board;return[s.x+u.ox,s.y-4+u.oy,true];}
   if(!this.board)return null;let best=null,bd=1e9;const H=X.hero;for(const v of X.U){if(v.dead||v.fled||v.side!==1||!v.ship||Math.hypot(v.x-H.x,v.y-H.y)>900)continue;const dd=Math.hypot(v.x-u.x,v.y-u.y);if(dd<bd){bd=dd;best=v;}}
   if(!best)return null;if(bd<52){u.board=best;u.climb=performance.now();X.play('steps',300);if(Math.random()<0.4)X.play('bt_cry',2500);}return[best.x,best.y,true];}
  if(u.ship&&u.side===0&&t&&Math.hypot(t.x-X.hero.x,t.y-X.hero.y)<800){u.orb=u.orb||(Math.random()<0.5?1:-1);const R0=Math.min(260,(u.rng||300)*0.72)+((u.slot||0)%4)*18;const a=Math.atan2(u.y-t.y,u.x-t.x)+u.orb*0.42;return[t.x+Math.cos(a)*R0,t.y+Math.sin(a)*R0*0.8,true];}
  return null;};
 V.step=function(X,dt){if(!this.naval)return;for(const u of X.U){if(u.boat&&u.board&&!u.dead){const s=u.board;u.x=s.x+u.ox;u.y=s.y-4+u.oy;u.face=u.ox>0?-1:1;}}};
 V.end=function(X,win,msg){const out=[];if(this.boundMen>0){const men=Math.round(this.boundMen);out.push(`그물로 묶은 적 ${fmt(men)}명`);
   if(win&&window.VSSK){const j=Math.round(men*0.4);VSSK.joinMen=(VSSK.joinMen||0)+j;}
   try{G.news.push(`그물총부대가 적 ${fmt(men)}명을 그물로 묶어 사로잡았다${win?' · 일부는 우리 편이 되었다':''}`);}catch(e){}}
  if(this.taken>0){out.push(`빼앗은 적선 ${this.taken}척`);try{if(win&&typeof fleet==='function'){const F=fleet();const L=(this.takenK||[]).filter(k=>typeof SHIP==='undefined'||SHIP[k]);const n=Math.min(5,L.length,Math.max(1,Math.round((this.takenMen||0)/150)));for(let i=0;i<n;i++){const k=L[i];F[k]=(F[k]||0)+1;}G.news.push(`!고무보트대가 적의 배 ${this.taken}척에 올라타 빼앗았다 — 쓸 만한 배 ${n}척을 우리 함대에 넣었다`);}}catch(e){}}
  return out.length?`${msg} (${out.join(' · ')})`:msg;};
 // 묶여 누운 적 · 고무보트 그리기
 const _under=V.under.bind(V);
 V.under=function(g,t,X){for(const u of X.U){if(!u.bound)continue;const im=IMG[u.img];const h=(/cav|mongol|jurchen|tiger/.test(u.img||'')?46:40);const wig=Math.sin(t/140+u.x)*0.06*(t-u.bt<6000?1:0.3);
    g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(u.x,u.y,h*0.55,h*0.16,0,0,7);g.fill();
    g.save();g.translate(u.x,u.y-4);g.rotate(Math.PI/2*u.ba+wig);
    if(im&&im.complete&&im.naturalWidth){const w=h*im.naturalWidth/im.naturalHeight;g.drawImage(im,-w/2,-h*0.55,w,h);}else{g.fillStyle='#8a2a1a';g.fillRect(-6,-18,12,20);}
    g.restore();
    // 그물: 몸 위로 마름모 그물코 + 묶은 밧줄
    const L=h*0.6,T=h*0.22;g.save();g.beginPath();g.ellipse(u.x,u.y-5,L,T,0,0,7);g.clip();g.strokeStyle='rgba(235,220,170,.62)';g.lineWidth=1;
    for(let k=-L*2;k<=L*2;k+=6){g.beginPath();g.moveTo(u.x+k,u.y-5-T);g.lineTo(u.x+k+T*2,u.y-5+T);g.stroke();g.beginPath();g.moveTo(u.x+k,u.y-5+T);g.lineTo(u.x+k+T*2,u.y-5-T);g.stroke();}g.restore();
    g.strokeStyle='rgba(235,220,170,.8)';g.lineWidth=1.2;g.beginPath();g.ellipse(u.x,u.y-5,L,T,0,0,7);g.stroke();
    g.strokeStyle='#8a6a32';g.lineWidth=2.2;for(const q of[-0.35,0.3]){g.beginPath();g.ellipse(u.x+q*L,u.y-5,2.5,T*1.05,0,0,7);g.stroke();}
    g.fillStyle='#5a4426';for(const q of[-1,1]){g.beginPath();g.arc(u.x+q*L*0.95,u.y-5+T*0.6,2.4,0,7);g.fill();}}
  return _under(g,t,X);};
 V.drawUnit=function(g,u,t){if(!u.boat)return false;const sold=IMG[u.atk>t?'a_gun':'u_gun'];
  if(u.board){const k=Math.min(1,(t-(u.climb||0))/350);for(let i=0;i<2;i++){const x=u.x+(i?9:-9),y=u.y-18*k-(i?2:0);if(sold&&sold.naturalWidth){const h=28,w=h*sold.naturalWidth/sold.naturalHeight;g.save();g.translate(x,y);if(u.face<0)g.scale(-1,1);if(u.hit>t)g.filter='brightness(2)';g.drawImage(sold,-w/2,-h,w,h);g.restore();g.filter='none';}}
   g.strokeStyle='rgba(60,40,20,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(u.x,u.y-4);g.lineTo(u.x+u.ox*0.2,u.y+16);g.stroke();return true;}
  const f=u.face||1;g.save();g.translate(u.x,u.y);g.scale(f,1);
  g.fillStyle='rgba(235,248,255,.35)';g.beginPath();g.ellipse(-22,4,18,5,0,0,7);g.fill();
  g.fillStyle='#3d3f42';g.beginPath();g.moveTo(-20,-2);g.lineTo(16,-2);g.quadraticCurveTo(26,-2,24,4);g.lineTo(-20,6);g.closePath();g.fill();
  g.fillStyle='#e0702a';g.beginPath();g.ellipse(0,-3,22,5,0,0,7);g.fill();g.fillStyle='#2a2a2a';g.fillRect(-23,-10,5,10);
  if(sold&&sold.naturalWidth){for(let i=0;i<3;i++){const h=20,w=h*sold.naturalWidth/sold.naturalHeight;g.drawImage(sold,-12+i*9-w/2,-3-h,w,h);}}
  g.restore();g.fillStyle='#3a7ac0';g.fillRect(u.x-10,u.y+8,20*Math.max(0,u.hp/u.hpMax),3);return true;};
})();
/* ---------- 새 기술 소개 영상 (권일 더빙) ---------- */
if(typeof TECHVID_URL!=='undefined')Object.assign(TECHVID_URL,{smallengine:'/_blob/00ba0b3e686cfb9c4dc1e5cf20a8d9cd',netgun:'/_blob/f1449f75a6b78ea8b39dd222e5f2c38c'});
/* ================= 군용 헬기 · 비행기 재료: 강철·정련 구리·표준 부품이 많이 든다 ================= */
(function(){if(TECH.heli)return;const t={id:'heli',n:'군용 헬기',f:['mil','eng'],lane:'mil',t:7,sp:true,lv:0,cat:'mil',req:['eng_7_1','mil_7_1'],mil:0.06,
  d:'현대 · 군사 — 머리 위 큰 날개가 돌며 제자리에 떠 있는 비행기. 헬기대가 전장 위에 머물며 기관총과 로켓으로 적을 친다. 군수 공장에서만 만들고 강철·구리·부품이 아주 많이 든다.',
  prod:{n:'군용 헬기',cost:9000,price:32000}};TECHS.push(t);TECH.heli=t;(CHAINS.mil=CHAINS.mil||[]).push('heli');
  CHAINS.mil.sort((a,b)=>TECH[a].t-TECH[b].t||(TECH[a].sp?1:0)-(TECH[b].sp?1:0)||(TECH[a].j||0)-(TECH[b].j||0));if(typeof TT!=='undefined')TT.cache={};
  if(typeof TECH_ICON!=='undefined'&&TECH_ICON.heli==null&&TECH_ICON.eng_7_1!=null)TECH_ICON.heli=TECH_ICON.eng_7_1;
  if(typeof FACTORIES!=='undefined'&&FACTORIES.arsenal){for(const n of['군용 헬기','전투기'])if(!FACTORIES.arsenal.items.includes(n))FACTORIES.arsenal.items.push(n);}
  if(typeof FACTORY_ONLY!=='undefined'){FACTORY_ONLY.add('군용 헬기');FACTORY_ONLY.add('전투기');}})();
// 한 대 만드는 데 드는 재료 (공장 생산 때 함께 빠진다)
const PROD_MATS={'군용 헬기':{'강철':60,'정련 구리':20,'표준 부품':30},'전투기':{'강철':40,'정련 구리':12,'표준 부품':18}};
function matsLimit(item){const M=PROD_MATS[item];if(!M)return Infinity;const p=G.p;let n=Infinity;for(const[k,v]of Object.entries(M))n=Math.min(n,Math.floor((p.prods[k]||0)/v));return n;}
function matsText(item){const M=PROD_MATS[item];return M?Object.entries(M).map(([k,v])=>`${k} ${v}`).join('·'):'';}
{const _fm=facMonthly;facMonthly=function(){const p=G.p;const save={};// 재료가 모자라면 그만큼만 만든다
  if(p&&p.fac)for(const fs of Object.values(p.fac))for(const f of Object.values(fs)){if(f.item&&PROD_MATS[f.item]){save[f.item]=(save[f.item]||0);}}
  const before={};for(const k of Object.keys(PROD_MATS))before[k]=p.prods[k]||0;const cap0={};
  // 공장 한도를 재료 한도로 줄여 둔다
  const _fc=facCap;facCap=function(cid,k){const c=_fc(cid,k);const f=facOf(cid,k);return f&&f.item&&PROD_MATS[f.item]?Math.min(c,matsLimit(f.item)):c;};
  try{_fm();}finally{facCap=_fc;}
  for(const[item,M]of Object.entries(PROD_MATS)){const made=(p.prods[item]||0)-before[item];if(made>0){for(const[k,v]of Object.entries(M))p.prods[k]=Math.max(0,(p.prods[k]||0)-v*made);G.news.push(`${item} ${made}대를 만드느라 ${Object.entries(M).map(([k,v])=>`${k} ${fmt(v*made)}`).join(' · ')}을 썼다`);}
    else{let need=false;if(p.fac)for(const fs of Object.values(p.fac))for(const f of Object.values(fs))if(f.item===item)need=true;if(need&&matsLimit(item)<1)G.news.push(`!${item}을 만들 재료가 모자란다 (1대에 ${matsText(item)})`);}}};}
// 공장 품목 고르기 창에 재료를 보여 준다
{const _fu=facUnitCost;facUnitCost=function(n){return _fu(n);};}
UNITS.push({k:'heli',c:'bow',n:'헬기대',pow:24,cost:30,prod:'군용 헬기',per:3,air:1,heli:1,d:'궁병 계열 · 헬기 1대에 3명 · 전장 위에 떠서 기관총과 로켓으로 적을 친다 (「군용 헬기」 기술 · 군수 공장에서 생산, 강철 60·정련 구리 20·표준 부품 30)'});
for(const u of UNITS)UNIT[u.k]=u;
// 헬기 그림 (위에서 본 모습, 오른쪽을 향함) — 4프레임 큰 날개 회전
if(typeof spxSheet==='function')spxSheet('heli',4,(g,f)=>{g.fillStyle='#4f5a3c';g.strokeStyle='#1f2618';g.lineWidth=1.4;
  g.beginPath();g.ellipse(4,0,13,7,0,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(-8,-2);g.lineTo(-28,-1.2);g.lineTo(-28,1.2);g.lineTo(-8,2);g.closePath();g.fill();g.stroke();
  g.fillRect(-30,-6,4,12);g.fillStyle='#9fc6e8';g.beginPath();g.ellipse(12,0,5,4.5,0,0,7);g.fill();g.fillStyle='#2a2f22';g.fillRect(-2,-9,8,3);g.fillRect(-2,6,8,3);
  const a=f/4*Math.PI/2;g.strokeStyle='rgba(25,25,25,.8)';g.lineWidth=2.4;for(const d of[0,Math.PI/2]){g.beginPath();g.moveTo(3+Math.cos(a+d)*27,Math.sin(a+d)*27);g.lineTo(3-Math.cos(a+d)*27,-Math.sin(a+d)*27);g.stroke();}
  g.fillStyle='rgba(200,200,200,.18)';g.beginPath();g.arc(3,0,27,0,7);g.fill();g.fillStyle='#222';g.beginPath();g.arc(3,0,2.4,0,7);g.fill();});
// 전장: 헬기대는 주인공 곁에 떠서 가까운 적에게 기관총, 가끔 로켓
(function(){const B=window.VSSK;if(!B||typeof SUPX==='undefined')return;const _i=B.init.bind(B),_s=B.step.bind(B),_d=B.draw.bind(B);
 B.init=function(S){const P=SUPX.pend;let hs=[];if(P&&P.sup){hs=P.sup.filter(s=>s.heli);P.sup=P.sup.filter(s=>!s.heli);}_i(S);if(P)P.sup=P.sup.concat(hs);
   for(const s of hs){const n=Math.min(5,Math.max(1,Math.round(s.men/3)));for(let i=0;i<n;i++)SUPX.ents.push({k:'heli',a:i/n*Math.PI*2,r:170+i*25,x:S.hero.x-300,y:S.hero.y-200,cd:20+i*12,rk:120+i*40,dmg:s.men*s.pow/n*0.45});}};
 B.step=function(S,dt){const H=SUPX.ents.filter(e=>e.k==='heli');SUPX.ents=SUPX.ents.filter(e=>e.k!=='heli');try{_s(S,dt);}finally{SUPX.ents=SUPX.ents.concat(H);}if(!H.length)return;const en=S.alive(1),h=S.hero;
   for(const e of H){e.a+=0.012*dt;const tx=h.x+Math.cos(e.a)*e.r,ty=h.y-90+Math.sin(e.a)*e.r*0.55;e.x+=(tx-e.x)*0.03*dt;e.y+=(ty-e.y)*0.03*dt;e.cd-=dt;e.rk-=dt;
     let b=null,bd=1e9;for(const u of en){const d=Math.hypot(u.x-e.x,u.y-e.y);if(d<bd){bd=d;b=u;}}e.ang=b?Math.atan2(b.y-e.y,b.x-e.x):e.ang||0;
     if(b&&bd<600&&e.cd<=0){S.hit({side:0,x:e.x,y:e.y},b,e.dmg*0.35,true);e.tx=b.x;e.ty=b.y;e.tt=performance.now();e.cd=7;S.play('bt_gun',90);}
     if(b&&bd<650&&e.rk<=0){const bx=b.x,by=b.y;e.rt={x0:e.x,y0:e.y,x1:bx,y1:by,t:performance.now()};setTimeout(()=>{for(const u of S.alive(1))if(Math.hypot(u.x-bx,u.y-by)<80)S.hit({side:0,x:bx,y:by},u,e.dmg*1.4,true);S.fx.push({k:'smoke',x:bx,y:by,t:performance.now()});S.fx.push({k:'flash',x:bx,y:by-6,t:performance.now()});S.shake=Math.max(S.shake,5);S.play('bt_cannon',150);},380);e.rk=150+Math.random()*60;}}};
 B.draw=function(g,t,S){const H=SUPX.ents.filter(e=>e.k==='heli');SUPX.ents=SUPX.ents.filter(e=>e.k!=='heli');try{_d(g,t,S);}finally{SUPX.ents=SUPX.ents.concat(H);}
   for(const e of H){spxDraw(g,'heli',Math.floor(t/35),e.x+40,e.y+150,84,e.ang||0,0.22);spxDraw(g,'heli',Math.floor(t/35),e.x,e.y,96,e.ang||0);
     if(e.tt&&t-e.tt<90){g.strokeStyle='rgba(255,220,120,.9)';g.lineWidth=1.6;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.tx,e.ty-8);g.stroke();}
     if(e.rt&&t-e.rt.t<380){const q=(t-e.rt.t)/380;const x=e.rt.x0+(e.rt.x1-e.rt.x0)*q,y=e.rt.y0+(e.rt.y1-e.rt.y0)*q;g.fillStyle='#ffd27a';g.beginPath();g.arc(x,y,4,0,7);g.fill();g.fillStyle='rgba(220,220,220,.5)';g.beginPath();g.arc(x-(e.rt.x1-e.rt.x0)*0.05,y-(e.rt.y1-e.rt.y0)*0.05,6,0,7);g.fill();}}};})();
{const _os=ourSquads;ourSquads=function(){const sq=_os();for(const s of sq)if(s.key==='heli'){s.air=1;s.heli=1;s.img='u_gun';if(G.p.techs.includes('airforce'))s.pow*=1.2;}return sq;};}
Object.assign(UIMG,{heli:'u_gun'});
if(typeof TECHVID_URL!=='undefined')TECHVID_URL.heli='/_blob/d7d4e3aca63a9e536134b1ffe888ac9b';

/* ===== 자원 조달: 높은 단계(5단계 이상) 발명품은 자원이 든다. 고을 주변 땅에서 안 나는 자원은 상단을 보내 구해 온다 ===== */
// src: 'dom'=조선 안 다른 고을, 그 밖=외국. days=[최소,최대] 왕복 일수, cap=상단 하나가 실어 오는 양
const RAWM={
 '철':{p:40,src:'dom',from:'함경·강원 철광 고을',days:[10,16],cap:500},
 '구리':{p:70,src:'dom',from:'경상·강원 구리 광산',days:[10,16],cap:500},
 '은':{p:200,src:'dom',from:'단천 은광',days:[12,18],cap:300},
 '목재':{p:15,src:'dom',from:'강원·평안 산골',days:[8,14],cap:800},
 '소금':{p:15,src:'dom',from:'서해 염전 고을',days:[8,12],cap:800},
 '석탄':{p:18,src:'dom',from:'평안·강원 탄광',days:[10,16],cap:800},
 '유황':{p:45,src:'왜',from:'왜국 규슈 화산 지대',days:[28,40],cap:400},
 '초석':{p:50,src:'청',from:'청나라 산둥',days:[30,42],cap:400},
 '아연':{p:60,src:'청',from:'청나라 광둥',days:[34,46],cap:400},
 '주석':{p:80,src:'남만',from:'남만(말라카·샴)',days:[60,80],cap:300},
 '생고무':{p:90,src:'남만',from:'남만(말라카·자바)',days:[65,85],cap:300},
 '원유':{p:70,src:'남만',from:'남만(수마트라·보르네오)',days:[65,90],cap:300},
 '니켈':{p:140,src:'서양',from:'서양 상관(바타비아 경유)',days:[100,140],cap:250}};
const RAW_TRIP={dom:300,'왜':1200,'청':1400,'남만':3000,'서양':5000};
const RAW_RISK={dom:0.03,'왜':0.07,'청':0.07,'남만':0.1,'서양':0.12};
// 분야별 [주 자원, 7단계부터 더 드는 자원]
const RAW_FIELD={chem:['유황','원유'],eng:['철','니켈'],phys:['구리','생고무'],mil:['초석','니켈'],craft:['구리','주석'],agri:['철','원유'],animal:['소금','아연'],food:['소금','주석'],med:['은','아연'],arch:['석탄','철'],sea:['목재','원유'],bio:['소금','아연'],cul:['목재','구리'],edu:['목재','구리'],biz:['은','은'],adm:['은','은']};
const RAW_NAME={'고무':['생고무','유황'],'나일론 옷':['원유','원유'],'플라스틱 그릇':['원유','원유'],'다이너마이트':['초석','유황'],'연탄':['석탄','석탄'],'코크스':['석탄','석탄'],'등유':['원유','원유'],'시멘트':['석탄','석회'],'트랙터':['철','원유'],'전구':['구리','니켈'],'기관총':['철','초석']};
RAWM['석회']={p:12,src:'dom',from:'충청·강원 석회 산지',days:[8,14],cap:800};
function techMats(t){if(!t||!t.prod||(t.t||0)<5)return null;if(typeof PROD_MATS!=='undefined'&&PROD_MATS[t.prod.n])return null;
  const pair=RAW_NAME[t.prod.n]||RAW_FIELD[(t.f||[])[0]]||['철','구리'];const big=(t.prod.price||0)>=2000?10:1;const r=({5:0.2,6:0.3,7:0.5,8:0.8})[Math.min(8,t.t)]*big;
  const M={[pair[0]]:r};if(t.t>=7){const r2=(t.t>=8?0.4:0.2)*big;M[pair[1]]=(M[pair[1]]||0)+r2;}return M;}
function matHave(m){const p=G.p;let n=(p.mats&&p.mats[m])||0;if(p.goods&&p.goods[m])n+=p.goods[m];if(p.ware)for(const w of Object.values(p.ware))n+=w[m]||0;return Math.floor(n);}
function matNeed(M,n){const o={};for(const[k,v]of Object.entries(M))o[k]=Math.ceil(v*n-1e-9);return o;}
function matsCapT(t){const M=techMats(t);if(!M)return Infinity;let lo=0,hi=100000;while(lo<hi){const mid=(lo+hi+1)>>1;const need=matNeed(M,mid);if(Object.entries(need).every(([k,v])=>matHave(k)>=v))lo=mid;else hi=mid-1;}return lo;}
function matTake(m,q){const p=G.p;p.mats=p.mats||{};let left=q;const a=Math.min(left,p.mats[m]||0);p.mats[m]=(p.mats[m]||0)-a;left-=a;
  if(left>0&&p.ware)for(const w of Object.values(p.ware)){const b=Math.min(left,w[m]||0);if(b>0){w[m]-=b;left-=b;}if(left<=0)break;}
  if(left>0&&p.goods){const c=Math.min(left,p.goods[m]||0);p.goods[m]=(p.goods[m]||0)-c;left-=c;}return q-left;}
function matsUseT(t,n){const M=techMats(t);if(!M||n<=0)return'';const need=matNeed(M,n);for(const[k,v]of Object.entries(need))matTake(k,v);return Object.entries(need).map(([k,v])=>`${k} ${fmt(v)}`).join('·');}
function matsTxtT(t){const M=techMats(t);if(!M)return'';return Object.entries(M).map(([k,v])=>`${k} ${v<1?(v*10).toFixed(v*10%1?1:0)+'/10개':v}`).join('·');}
function matsShort(t,n){const M=techMats(t);if(!M)return'';const need=matNeed(M,n);return Object.entries(need).filter(([k,v])=>matHave(k)<v).map(([k,v])=>`${k} ${fmt(v-matHave(k))} 부족`).join(', ');}
// 공방 표: 자원 칸 덧붙이기
{const _cw=craftWin;craftWin=function(c,home){_cw(c,home);const w=$('#win');if(!w)return;const n=craftN(home);
  w.querySelectorAll('[data-c]').forEach(b=>{const t=TECH[b.dataset.c];const M=techMats(t);if(!M)return;const k=craftK(t,n);const td=b.closest('tr').children[1];const sh=matsShort(t,k);
    td.innerHTML+=`<br><small style="color:${sh?'#a33':'#5a6a3a'}">자원 ${Object.entries(matNeed(M,k)).map(([a,v])=>`${a} ${v}`).join('·')}${sh?' · '+sh:''}</small>`;if(sh)b.disabled=true;});
  const sub=w.querySelector('.sub');if(sub&&!w.querySelector('#raw-go')){const b=document.createElement('button');b.id='raw-go';b.textContent='자원 창고 · 상단 조달 →';b.style.margin='4px 0';b.addEventListener('click',rawWin);sub.after(b);}};}
// 운송부대 창·부대 창에서도 바로 가기
for(const fnName of['caravanWin','corpsWin']){if(typeof window[fnName]!=='function')continue;const _f=window[fnName];window[fnName]=function(){const r=_f.apply(this,arguments);try{const w=$('#win');const sub=w&&w.querySelector('.sub');if(sub&&!w.querySelector('#raw-go')){const b=document.createElement('button');b.id='raw-go';b.textContent='자원 조달 (상단 파견) →';b.style.margin='4px 6px 4px 0';b.addEventListener('click',rawWin);sub.after(b);}}catch(e){}return r;};}
// 자원 창고 · 조달 창
function rawWin(){const p=G.p;p.mats=p.mats||{};p.matx=p.matx||[];const own=new Set();if(p.ware)for(const[cid,w]of Object.entries(p.ware))for(const[g,n]of Object.entries(w))if(n>0&&RAWM[g])own.add(g);
  const used={};for(const id of p.techs){const t=TECH[id];const M=techMats(t);if(M)for(const k of Object.keys(M))(used[k]=used[k]||[]).push(t.prod.n);}
  const rows=Object.entries(RAWM).map(([m,R])=>{const trip=RAW_TRIP[R.src],d=Math.round((R.days[0]+R.days[1])/2);return`<tr><td><b>${m}</b>${own.has(m)?' <small style="color:#5a6a3a">내 땅에서 남</small>':''}</td><td>${fmt(matHave(m))}</td><td><small>${R.from}</small></td><td>${fmt(R.p)}냥 · 약 ${d}일<br><small>상단 1개 ${fmt(R.cap)}개 · 길삯 ${fmt(trip)}냥</small></td><td><small>${(used[m]||[]).slice(0,4).join(', ')}${(used[m]||[]).length>4?' 외':''}</small></td><td><button data-raw="${m}"${(p.traders||0)>0?'':' disabled'}>상단 보내기</button></td></tr>`;}).join('');
  const go=p.matx.length?`<h4>조달 나간 상단</h4><table class="tbl">${p.matx.map(x=>`<tr><td>${x.m} ${fmt(x.q)}개</td><td>상단 ${x.tr}개</td><td>${RAWM[x.m].from}</td><td>${Math.max(0,x.arr-p.days)}일 뒤 돌아옴</td></tr>`).join('')}</table>`:'';
  openWin('자원 창고 · 상단 조달',`<p class="sub">5단계 이상 발명품은 만들 때 자원이 든다. 자원은 내 땅(주변 땅 개발)·장터에서 산 물건·각 고을 「내 창고」·자원 창고에 있는 것을 모두 쓴다. 고을 주변에서 안 나는 자원은 놀고 있는 상단을 보내 구해 온다 (놀고 있는 상단 <b>${p.traders||0}</b>개 · 소지금 ${fmt(p.money)}냥).</p>
   <div class="tscroll"><table class="tbl"><tr><th>자원</th><th>가진 양</th><th>나는 곳</th><th>값·걸리는 날</th><th>쓰는 발명품</th><th></th></tr>${rows}</table></div>${go}
   <p class="note">외국에서 구해 오는 자원은 오래 걸리고 풍랑·해적으로 짐을 잃을 수 있다. 상단은 「부대」 메뉴에서 꾸린다.</p>`,w=>{
   w.querySelectorAll('[data-raw]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;const m=b.dataset.raw,R=RAWM[m];const idle=p.traders||0;if(idle<=0)return say('놀고 있는 상단이 없다.');
     const opts=[1,2,3,5,10].filter(n=>n<=idle);const trip=RAW_TRIP[R.src];
     const k=await ask(`${m}을(를) 구하러 상단을 몇 개 보낼까? (상단 1개 = ${fmt(R.cap)}개 · 값 ${fmt(R.cap*R.p)}냥 + 길삯 ${fmt(trip)}냥)`,[...opts.map(n=>`상단 ${n}개 · ${fmt(n*R.cap)}개 · ${fmt(n*(R.cap*R.p+trip))}냥`),'그만둔다']);if(k>=opts.length)return rawWin();
     const n=opts[k],cost=n*(R.cap*R.p+trip);if(p.money<cost){await say('돈이 모자란다.');return rawWin();}
     p.money-=cost;p.traders-=n;const days=R.days[0]+Math.floor(Math.random()*(R.days[1]-R.days[0]+1));p.matx.push({m,q:n*R.cap,tr:n,arr:p.days+days,src:R.src});sfx&&sfx('march');toast(`상단 ${n}개가 ${m}을(를) 구하러 ${R.from}(으)로 떠났다 (약 ${days}일)`);refresh();rawWin();}));});}
// 날마다: 조달 상단 귀환
{const _dt=typeof dailyTick==='function'?dailyTick:null;dailyTick=function(){if(_dt)_dt();const p=G&&G.p;if(!p||!p.matx||!p.matx.length)return;
  for(let i=p.matx.length-1;i>=0;i--){const x=p.matx[i];if(p.days<x.arr)continue;p.matx.splice(i,1);p.traders=(p.traders||0)+x.tr;p.mats=p.mats||{};let q=x.q,note='';
    if(Math.random()<RAW_RISK[x.src]){const lost=Math.round(q*(0.3+Math.random()*0.4));q-=lost;note=x.src==='dom'?` (산적을 만나 ${fmt(lost)}개를 잃었다)`:` (풍랑·해적으로 ${fmt(lost)}개를 잃었다)`;}
    p.mats[x.m]=(p.mats[x.m]||0)+q;G.news.push(`상단 ${x.tr}개가 ${x.m} ${fmt(q)}개를 구해 돌아왔다${note} · 자원 창고에 넣었다`);}};}
// 공장: 자원이 모자라면 그만큼만 만들고, 만든 만큼 자원을 쓴다
{const _fm2=facMonthly;facMonthly=function(){const p=G.p;if(!p||!p.fac)return _fm2();const before={};const items=new Set();
  for(const fs of Object.values(p.fac))for(const f of Object.values(fs))if(f.item&&techMats(facTech(f.item)))items.add(f.item);
  for(const it of items)before[it]=p.prods[it]||0;
  const _fc=facCap;let budget={};for(const it of items)budget[it]=matsCapT(facTech(it));
  facCap=function(cid,k){const c=_fc(cid,k);const f=facOf(cid,k);if(f&&f.item&&budget[f.item]!==undefined){const n=Math.min(c,budget[f.item]);budget[f.item]-=n;return n;}return c;};
  try{_fm2();}finally{facCap=_fc;}
  for(const it of items){const made=(p.prods[it]||0)-before[it];const t=facTech(it);if(made>0){const s=matsUseT(t,made);if(s)G.news.push(`공장에서 ${it} ${fmt(made)}개를 만드느라 ${s}을 썼다`);}else if(matsCapT(t)<1)G.news.push(`!공장: ${it}을 만들 자원이 모자란다 (${matsTxtT(t)}) — 「자원 창고 · 상단 조달」에서 구해 오자`);}};}

/* ===== 동물원 (사회 · 생물): 사냥터에서 처음 보는 짐승을 사로잡아 소지품에 넣고, 동물원으로 보낸다 ===== */
(function(){if(TECH.zoo)return;const t={id:'zoo',n:'동물원',f:['bio','cul'],lane:'bio',t:5,sp:true,lv:0,cat:'soc',req:['bio_4_1'],
  d:'근대 · 생물 — 나라 안팎의 진귀한 짐승을 모아 기르고 백성에게 보여 준다. 이 기술을 익히면 국내·외국 고을 사냥터에서 아직 못 본 짐승을 만나 사로잡을 수 있다. 사로잡은 짐승은 소지품(우리)에 넣어 다니다가 동물원으로 보낸다. 짐승이 늘수록 관람료와 명성이 오른다.'};
  TECHS.push(t);TECH.zoo=t;(CHAINS.bio=CHAINS.bio||[]).push('zoo');CHAINS.bio.sort((a,b)=>TECH[a].t-TECH[b].t||(TECH[a].sp?1:0)-(TECH[b].sp?1:0)||(TECH[a].j||0)-(TECH[b].j||0));
  if(typeof TT!=='undefined')TT.cache={};if(typeof TECH_ICON!=='undefined'&&TECH_ICON.zoo==null&&TECH_ICON.bio_1_0!=null)TECH_ICON.zoo=TECH_ICON.bio_1_0;})();
// 짐승: n 이름 · w 사는 곳(나라 또는 고을 id) · pop 인기(관람료) · diff 사로잡기 어려움 · d 설명
const ZOO_A=[
 {id:'tiger',n:'호랑이',w:['joseon','jurchen'],pop:40,diff:85,d:'산군(山君). 동물원의 으뜸 볼거리.'},
 {id:'leopard',n:'표범',w:['joseon'],pop:30,diff:70,d:'바위를 타는 날랜 사냥꾼.'},
 {id:'moonbear',n:'반달가슴곰',w:['joseon','neutral'],pop:24,diff:65,d:'가슴에 흰 반달 무늬.'},
 {id:'wolf',n:'늑대',w:['joseon','jurchen','mongol'],pop:14,diff:45,d:'무리 지어 우는 들개의 조상.'},
 {id:'fox',n:'여우',w:['joseon','japan'],pop:10,diff:25,d:'꼬리 긴 꾀쟁이.'},
 {id:'otter',n:'수달',w:['joseon'],pop:14,diff:30,d:'물속에서 물고기를 잡는 재주꾼.'},
 {id:'muskdeer',n:'사향노루',w:['joseon'],pop:12,diff:30,d:'수컷 송곳니가 길다. 사향 주머니로 유명.'},
 {id:'goral',n:'산양',w:['joseon'],pop:12,diff:40,d:'벼랑을 뛰어다니는 산 염소.'},
 {id:'leopardcat',n:'삵',w:['joseon','annam'],pop:10,diff:30,d:'호랑이 무늬 들고양이.'},
 {id:'crane',n:'두루미',w:['joseon','jurchen'],pop:18,diff:30,d:'붉은 정수리의 학. 장수를 뜻한다.'},
 {id:'spoonbill',n:'저어새',w:['joseon'],pop:14,diff:25,d:'주걱 같은 부리로 갯벌을 휘젓는다.'},
 {id:'amurleopard',n:'아무르표범',w:['jurchen'],pop:34,diff:75,d:'눈 덮인 숲의 털 긴 표범.'},
 {id:'brownbear',n:'불곰',w:['jurchen','matsumae'],pop:26,diff:72,d:'곰 가운데 가장 크다.'},
 {id:'reindeer',n:'순록',w:['jurchen'],pop:16,diff:30,d:'암수 모두 뿔이 있는 북쪽 사슴.'},
 {id:'lynx',n:'스라소니',w:['jurchen','mongol'],pop:18,diff:50,d:'귀 끝에 털 뭉치가 달린 큰 살쾡이.'},
 {id:'panda',n:'대웅묘 (판다)',w:['chengdu','chongqing','xian'],pop:60,diff:55,d:'대나무만 먹는 흑백 곰. 보기만 해도 사람이 몰린다.'},
 {id:'goldmonkey',n:'금빛원숭이',w:['chengdu','xian','chongqing'],pop:30,diff:45,d:'황금빛 털, 파란 얼굴의 원숭이.'},
 {id:'redpanda',n:'붉은판다',w:['chengdu','kunming'],pop:28,diff:35,d:'너구리를 닮은 붉은 털 짐승.'},
 {id:'alligator',n:'양쯔악어',w:['nanjing','anqing','wuchang','nanchang','hangzhou','suzhou','yangzhoufu'],pop:26,diff:55,d:'장강에 사는 작은 악어.'},
 {id:'davidsdeer',n:'사불상',w:['beijing','tianjin','baoding'],pop:22,diff:35,d:'말·소·사슴·당나귀를 다 닮았다는 사슴.'},
 {id:'peacock',n:'공작',w:['kunming','guilin','guangdong','hainan','hanoi'],pop:22,diff:20,d:'꽁지깃을 부채처럼 펼친다.'},
 {id:'gibbon',n:'긴팔원숭이',w:['hainan','kunming','hanoi'],pop:20,diff:35,d:'긴 팔로 나무 사이를 날아다닌다.'},
 {id:'chinatiger',n:'남중국호랑이',w:['changsha','guilin','fuzhou','nanchang'],pop:34,diff:80,d:'몸집이 작고 줄무늬가 촘촘한 범.'},
 {id:'snowleopard',n:'눈표범',w:['lanzhou','ningxia','karakorum'],pop:36,diff:80,d:'설산의 유령. 꼬리가 몸만큼 길다.'},
 {id:'bactrian',n:'쌍봉낙타',w:['mongol','lanzhou','ningxia','datong'],pop:18,diff:25,d:'혹이 둘. 사막을 건너는 배.'},
 {id:'takhi',n:'몽골야생말',w:['mongol'],pop:20,diff:45,d:'길들여진 적 없는 마지막 야생말.'},
 {id:'gazelle',n:'몽골가젤',w:['mongol'],pop:12,diff:40,d:'초원을 무리 지어 내달린다.'},
 {id:'goldeagle',n:'검독수리',w:['mongol','jurchen'],pop:20,diff:50,d:'유목민이 매사냥에 쓰는 큰 독수리.'},
 {id:'macaque',n:'일본원숭이',w:['japan'],pop:18,diff:30,d:'겨울에 온천에 몸을 담근다.'},
 {id:'sikadeer',n:'꽃사슴',w:['nara','kyoto','hiroshima'],pop:14,diff:20,d:'흰 점박이 사슴. 나라의 신사 사슴.'},
 {id:'serow',n:'일본산양',w:['japan'],pop:14,diff:40,d:'산속 바위틈에 사는 영양.'},
 {id:'tanuki',n:'너구리',w:['japan','joseon'],pop:8,diff:15,d:'둥그런 몸에 검은 눈두덩.'},
 {id:'ibis',n:'따오기',w:['niigata','kanazawa','akita'],pop:24,diff:30,d:'분홍빛 깃털의 귀한 새.'},
 {id:'iriomote',n:'류큐 바다거북',w:['ryukyu','kagoshima'],pop:20,diff:25,d:'남쪽 바다에서 알을 낳으러 오는 큰 거북.'},
 {id:'formosamonkey',n:'대만원숭이',w:['neutral'],pop:16,diff:30,d:'섬 숲에 사는 짧은 꼬리 원숭이.'},
 {id:'elephant',n:'코끼리',w:['annam'],pop:50,diff:70,d:'코가 손인 거대한 짐승. 태종 때 일본이 바친 적이 있다.'},
 {id:'saola',n:'사올라',w:['annam'],pop:40,diff:60,d:'안남 깊은 숲의 뿔 곧은 소. 좀처럼 보기 어렵다.'},
 {id:'waterbuffalo',n:'물소',w:['annam','guangdong'],pop:12,diff:35,d:'뿔이 활처럼 휜 논갈이 소.'}];
const ZOO_ID={};for(const a of ZOO_A)ZOO_ID[a.id]=a;
function zooS(){const p=G.p;if(!p.zoo)p.zoo={has:{},bag:{},visit:0};return p.zoo;}
function zooHere(c){return ZOO_A.filter(a=>a.w.includes(c.id)||a.w.includes(c.nation));}
function zooBagN(){return Object.values(zooS().bag).reduce((s,n)=>s+n,0);}
// 사냥: 동물원 기술이 있으면 아직 못 잡은 짐승을 만날 수 있다
{const _hz=hunt;hunt=async function(){const r=await _hz.apply(this,arguments);try{const p=G.p;if(!p.techs.includes('zoo'))return r;const c=G.cities[p.city];const Z=zooS();
    const L=zooHere(c).filter(a=>!Z.has[a.id]&&!Z.bag[a.id]);if(!L.length||Math.random()>0.45)return r;const a=pick(L);
    const k=await ask(`수풀 너머에서 ${jo(a.n,'이')} 눈에 띄었다! 아직 동물원에 없는 짐승이다. (${a.d})`,[`사로잡는다 (무력 판정 · 어려움 ${a.diff})`,'그냥 둔다']);
    if(k!==0)return r;const me=eff('str')*0.7+R(0,60)+(hasProf&&hasProf('tiger')?15:0);
    if(me>=a.diff*0.9){Z.bag[a.id]=(Z.bag[a.id]||0)+1;sfx&&sfx('coins');grow('str');await say(`${jo(a.n,'을')} 산 채로 사로잡아 우리에 넣었다! 소지품 「사로잡은 짐승」에 들어갔다. 동물원으로 보내자.`);}
    else{const hurt=Math.round(10+a.diff/4);p.sta=Math.max(0,p.sta-hurt);await say(`${jo(a.n,'이')} 그물을 찢고 달아났다… 몸만 다쳤다. (체력 -${hurt})`);}}catch(e){console.error(e);}return r;};}
// 소지품: 사로잡은 짐승
{const _iwz=invWin;invWin=function(){_iwz();try{const p=G.p,Z=zooS();const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;const bag=Object.entries(Z.bag).filter(x=>x[1]>0);
  if(!bag.length&&!p.techs.includes('zoo'))return;const d=document.createElement('div');
  d.innerHTML=`<h4>사로잡은 짐승 (우리)</h4>${bag.length?`<table class="tbl">${bag.map(([id,n])=>`<tr><td><b>${ZOO_ID[id].n}</b> ×${n}</td><td><small>${esc(ZOO_ID[id].d)}</small></td><td><button data-zs="${id}"${p.techs.includes('zoo')?'':' disabled'}>동물원으로 보내기</button></td></tr>`).join('')}</table>`:'<p>없음 · 사냥터에서 처음 보는 짐승을 만나면 사로잡을 수 있다</p>'}${p.techs.includes('zoo')?`<button class="mini-btn" id="zoo-go">동물원 보기 (${Object.keys(Z.has).length}/${ZOO_A.length}종) →</button>`:''}`;
  const first=body.querySelector('h4');body.insertBefore(d,first&&first.nextElementSibling?first.nextElementSibling.nextElementSibling:null);
  d.querySelectorAll('[data-zs]').forEach(b=>b.addEventListener('click',()=>{zooSend(b.dataset.zs);invWin();}));const g=d.querySelector('#zoo-go');if(g)g.addEventListener('click',zooWin);}catch(e){console.error(e);}};}
function zooSend(id){const p=G.p,Z=zooS(),a=ZOO_ID[id];if(!a||!(Z.bag[id]>0))return;if(!zooTowns().length){toast('먼저 마을에 동물원을 지어야 한다 (고을 「건설」 · 동물원 3,000냥)');return;}Z.bag[id]--;if(!Z.bag[id])delete Z.bag[id];
  if(Z.has[id]){Z.has[id].n++;toast(`${a.n} 한 마리를 더 동물원에 보냈다`);return;}Z.has[id]={n:1,y:G.y,m:G.m,city:p.city};const fame=Math.round(a.pop/4)+2;p.fame+=fame;
  toast(`동물원에 새 식구: ${a.n}! (명성 +${fame})`);G.news.push(`동물원에 ${jo(a.n,'이')} 들어왔다. 구경꾼이 몰려든다 (명성 +${fame})`);}
function zooIncome(){const Z=zooS();let s=0;for(const[id,o]of Object.entries(Z.has))s+=ZOO_ID[id].pop*(1+Math.min(4,o.n-1)*0.15);return Math.round(s*12);}
function zooWin(){const p=G.p,Z=zooS();const by={'조선':[],'만주·연해주':[],'청':[],'몽골':[],'일본·류큐':[],'대만·안남':[]};
  const grp=a=>a.w.some(x=>x==='joseon')?'조선':a.w.some(x=>x==='jurchen'||x==='matsumae'&&false)?'만주·연해주':a.w.some(x=>x==='mongol'||x==='karakorum')?'몽골':a.w.some(x=>x==='japan'||x==='ryukyu'||G.cities[x]&&G.cities[x].nation==='japan')?'일본·류큐':a.w.some(x=>x==='neutral'||x==='annam'||x==='hanoi')?'대만·안남':'청';
  for(const a of ZOO_A)by[grp(a)].push(a);const got=Object.keys(Z.has).length;
  const tw=zooTowns();openWin('동물원',`<p class="sub">모은 짐승 <b>${got}</b>/${ZOO_A.length}종 · 동물원 ${tw.length?tw.map(c=>c.name).join('·'):'<b style="color:#b3261e">아직 없음</b> (고을 「건설」에서 짓는다)'} · 한 달 관람료 약 <b>${fmt(tw.length?Math.round(tw.reduce((s,c)=>s+DAILY.zoo(c),0)*30):0)}</b>냥 · 사로잡은 짐승은 소지품이나 동물원에서 들여보낸다</p>
   ${Object.entries(by).map(([g,L])=>`<h4>${g}</h4><div class="tscroll"><table class="tbl">${L.map(a=>{const h=Z.has[a.id];const where=a.w.map(x=>G.cities[x]?G.cities[x].name:({joseon:'조선',jurchen:'만주',china:'청',mongol:'몽골',japan:'일본',ryukyu:'류큐',neutral:'대만',annam:'안남'}[x]||x)).slice(0,4).join('·');
     return`<tr><td>${h?`<b>${a.n}</b>`:'<span style="opacity:.55">？？？</span>'}</td><td><small>${h?esc(a.d)+` · ${h.n}마리 · ${h.y}년 ${h.m}월`:`사는 곳: ${where} 사냥터`}</small></td><td><small>인기 ${'★'.repeat(Math.max(1,Math.round(a.pop/12)))}</small></td></tr>`;}).join('')}</table></div>`).join('')}
   <p class="note">동물원 기술을 익힌 뒤 국내·외국 고을 사냥터에서 「사냥」을 하면 아직 동물원에 없는 그 지방 짐승을 만날 수 있다.</p>`);}
// 매달 관람료
/* 마을에 동물원 짓기: 건설 메뉴(내 고을) · 가게·시설 짓기(남의 고을) */
try{loadImg('zoo','img/ranch.webp');}catch(e){}
Object.assign(BSPAN,{zoo:2.7});Object.assign(BUILD,{zoo:{n:'동물원',d:'우리마다 진귀한 짐승이 구경꾼을 맞는다'}});Object.assign(BUILD_COST,{zoo:3000});Object.assign(BUILD_FX,{zoo:{mind:6,edu:3}});
if(typeof BUILD_REQ!=='undefined')BUILD_REQ.zoo='zoo';if(typeof BLD_AMB!=='undefined')BLD_AMB.zoo='boar';if(typeof BIZ_ANY!=='undefined'&&!BIZ_ANY.includes('zoo'))BIZ_ANY.push('zoo');
function zooTowns(){return Object.values(G.cities).filter(c=>c.bld&&c.bld.includes('zoo'));}
// 하루 관람료: 모은 짐승 인기 × 고을 크기 (동물원이 여러 곳이면 짐승을 돌려 가며 보여 준다)
if(typeof DAILY!=='undefined')DAILY.zoo=c=>{const base=zooIncome()/30;const n=Math.max(1,zooTowns().length);return base/Math.sqrt(n)*(0.6+(c.size||1)*0.2);};
// 사냥터 메뉴에 동물원 보기 · 동물원 건물 안
{const _baz=bActions;bActions=function(id,c){const A=_baz.apply(this,arguments);try{
  if(id==='zoo'){const Z=zooS();const bag=Object.entries(Z.bag).filter(x=>x[1]>0);A.unshift({l:`동물원 둘러보기`,note:`${Object.keys(Z.has).length}/${ZOO_A.length}종 · 하루 관람료 약 ${fmt(Math.round(DAILY.zoo(c)))}냥`,fn:()=>zooWin()});
    if(bag.length)A.unshift({l:`사로잡은 짐승 ${bag.reduce((s,x)=>s+x[1],0)}마리 들여보내기`,fn:()=>{for(const[k,n]of bag)for(let q=0;q<n;q++)zooSend(k);refresh();}});}if(id==='hunt'&&G.p.techs.includes('zoo')){const Z=zooS();const left=zooHere(c).filter(a=>!Z.has[a.id]&&!Z.bag[a.id]).length;A.push({l:`동물원 보기`,note:`이 고을 사냥터에 못 본 짐승 ${left}종`,fn:()=>zooWin()});}}catch(e){}return A;};}
if(typeof TECHVID_URL!=='undefined')TECHVID_URL.zoo='/_blob/eef8658ab69ac7bf72387ac91e90c94e';

/* ===== 근두운: 도사가 문무대왕릉에서 구름의 신 운사(雲師)를 만나 시험을 통과해야 얻는다 ===== */
const UNSA_CLOUD={baekdu:'백두산 천지의 흰 구름',taebaek:'태백산 천제단의 먹구름',halla:'한라산 백록담의 안개구름'};
function unsa(){const p=G.p;if(!p.unsa)p.unsa={st:0,c:{},tries:0};return p.unsa;}
function hasCloud(){return !!(G&&G.p&&G.p.unsa&&G.p.unsa.st===3);}
async function unsaSeek(m){const p=G.p,U=unsa();if(UI.busy)return;const base=sgBase(m);if(base&&p.city!==base.id){toast(`먼저 ${base.name}에 가야 ${m.n}에 오를 수 있다`);return;}
  if(p.sta<SG_STA){toast(`기력이 모자란다 (${SG_STA} 필요)`);return;}
  UI.busy=true;closeWin();try{U.tries++;await spend(SG_DAYS,SG_STA);
    // 운사에게서 이미 도술을 배웠으면 반드시, 아니면 도사라도 넷에 하나
    const S=skills();const knows=Object.keys(S).some(id=>SG_TEACH[id]==='운사');const hit=sgCheat()||knows||Math.random()<0.25;
    if(!hit){await say(`대왕암 앞바다에 구름이 낮게 깔렸지만, 그 속에 사람 그림자는 없었다… (운사 찾기 ${U.tries}번째)`);return;}
    await say(`바다 위 구름이 소용돌이치더니, 구름 수염을 늘어뜨린 노인이 파도 위에 섰다. "나는 환웅을 따라 내려온 운사(雲師)다. 구름을 타고 싶다고?"`,{n:'운사'});
    await say(`"구름은 가벼운 마음만 태운다. 조선의 세 영산 — 백두산·태백산·한라산에 올라 그 산의 구름을 한 줌씩 모아 오너라. 세 줌을 모두 가져오면 너만의 구름을 빚어 주마."`,{n:'운사'});
    U.st=1;G.news.push('!운사의 부탁: 백두산·태백산·한라산의 구름을 한 줌씩 모아 문무대왕릉으로 가져가자');}finally{UI.busy=false;refresh();}}
async function unsaGather(m){const p=G.p,U=unsa();if(UI.busy)return;const base=sgBase(m);if(base&&p.city!==base.id){toast(`먼저 ${base.name}에 가야 ${m.n}에 오를 수 있다`);return;}
  if(p.sta<20){toast('기력이 모자란다 (20 필요)');return;}UI.busy=true;closeWin();try{await spend(5,20);U.c[m.id]=1;sfx&&sfx('coins');
    const n=Object.keys(U.c).length;await say(`${m.n} 꼭대기에서 손을 뻗자 ${UNSA_CLOUD[m.id]}이 호리병 속으로 빨려 들어왔다. (구름 ${n}/3 줌)${n>=3?' 이제 문무대왕릉의 운사에게 돌아가자.':''}`);}finally{UI.busy=false;refresh();}}
async function unsaReturn(m){const p=G.p,U=unsa();if(UI.busy)return;const base=sgBase(m);if(base&&p.city!==base.id){toast(`먼저 ${base.name}에 가야 한다`);return;}
  UI.busy=true;closeWin();try{await spend(3,10);
    await say(`운사가 세 줌의 구름을 손바닥에 모아 입김을 불자, 구름이 뭉게뭉게 부풀어 사람 하나가 설 만한 금빛 구름이 되었다. "근두운(筋斗雲)이다. 마음이 무거워지면 떨어지니 조심하거라."`,{n:'운사'});
    U.st=3;p.fame+=20;grow('int',1);G.news.push('!운사에게서 근두운을 얻었다 — 먼 길을 구름 타고 날아간다 (이동 일수 크게 줄어듦)');toast('근두운을 얻었다!');}finally{UI.busy=false;refresh();}}
// 명산 창에 운사 관련 단추
{const _sgw=sgWin;sgWin=function(m){_sgw(m);try{const p=G.p;const w=$('#win');const acts=w&&w.querySelector('.acts');if(!acts)return;const U=unsa();const base=sgBase(m);const here=base&&p.city===base.id;
  const add=(html,fn)=>{const b=document.createElement('button');b.className='act';b.innerHTML=html;b.disabled=!here;b.addEventListener('click',fn);acts.appendChild(b);};
  if(m.id==='munmu'){
    if(p.prof!=='taoist'&&U.st!==3){const d=document.createElement('p');d.className='note';d.textContent='구름의 신 운사(雲師)는 도사만 상대해 준다. 도사라면 여기서 운사를 찾아 근두운을 얻을 수 있다.';acts.after(d);}
    else if(U.st===0)add(`<span>운사(雲師)를 찾는다 — 근두운을 얻으려면</span><small>${SG_DAYS}일 · 기력 ${SG_STA} · 도사만</small>`,()=>unsaSeek(m));
    else if(U.st===1&&Object.keys(U.c).length>=3)add('<span>운사에게 세 줌의 구름을 바친다</span><small>사흘 · 근두운을 받는다</small>',()=>unsaReturn(m));
    else if(U.st===1){const d=document.createElement('p');d.className='note';d.innerHTML=`운사의 부탁: 백두산·태백산·한라산의 구름을 한 줌씩 (${['baekdu','taebaek','halla'].map(k=>(U.c[k]?'✔ ':'○ ')+SG_MTS.find(x=>x.id===k).n).join(' · ')})`;acts.after(d);}
    else if(U.st===3){const d=document.createElement('p');d.className='note';d.textContent='근두운을 얻었다. 운사가 구름 위에서 손을 흔든다.';acts.after(d);}}
  if(UNSA_CLOUD[m.id]&&U.st===1&&!U.c[m.id])add(`<span>운사의 부탁 — ${m.n}의 구름 한 줌 모으기</span><small>닷새 · 기력 20 · 반드시 얻는다</small>`,()=>unsaGather(m));}catch(e){console.error(e);}};}
// 근두운: 길을 구름 타고 날아간다 (가장 빠른 탈것)
{const _vs=vehSpeed;vehSpeed=function(){const v=_vs();return hasCloud()?Math.min(v,0.3):v;};}
{const _bv=bestVeh;bestVeh=function(){const b=_bv();return hasCloud()&&(!b||VEH[b].spd>0.3)?'근두운':b;};}
if(typeof VEH!=='undefined')VEH['근두운']={cap:0,spd:0.3,seat:0};
// 소지품에 근두운 · 운사의 부탁
{const _iwc=invWin;invWin=function(){_iwc();try{const p=G.p;if(!p.unsa||!p.unsa.st)return;const U=p.unsa;const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;const d=document.createElement('div');
  d.innerHTML=U.st===3?'<h4>근두운</h4><p>운사(雲師)가 빚어 준 금빛 구름. 먼 길을 날아가 이동 일수가 크게 준다 (가장 빠른 탈것).</p>':`<h4>운사의 부탁</h4><p>구름 한 줌씩: ${['baekdu','taebaek','halla'].map(k=>(U.c[k]?'✔ ':'○ ')+SG_MTS.find(x=>x.id===k).n).join(' · ')} → 모두 모으면 문무대왕릉으로</p>`;
  body.insertBefore(d,body.firstChild);}catch(e){console.error(e);}};}

/* codex v4 기술영상 웹 연결 (177) */
Object.assign(TECHVID_URL,{adm_3_2:'/_blob/4035f1844f32a55ca26634e741bf3b3f',adm_4_0:'/_blob/a811dc760473ead82684fbaa2cd6f927',adm_4_1:'/_blob/c24d860de2968b085f05264f2db1a476',adm_4_2:'/_blob/ba56fe1cdffcb70d7e1ba324c564f5f4',adm_5_0:'/_blob/ac0ff42683ab8b058b47a87393b91a85',adm_5_1:'/_blob/82c633628489e5310de00386b0d89712',adm_5_2:'/_blob/4bfbcd6bf70c72a962e09926b2211e1f',adm_6_0:'/_blob/6435b1b089978e8aa37af2ab07aeac71',adm_6_1:'/_blob/52c3e1e9f98f5a71fced312dcf9933ba',adm_6_2:'/_blob/1ef68b811f5ce25cd04b6607d884c9a7',adm_7_0:'/_blob/257fa11d8df43973b78a0b07031862a4',adm_7_1:'/_blob/80375a2bde44ad80a4c8a099dd3b07bc',adm_7_2:'/_blob/df9794cb583af39a2c9a58ea49932f9a',adm_8_0:'/_blob/a00e6e607f296d064865430777a2fc0f',adm_8_1:'/_blob/98ef11dd4d903af4a612bf6916fb7e39',adm_8_2:'/_blob/1a6f53cfdc05e2674c05e1596524d103',airforce:'/_blob/cbb8addb64436000afbbebbddd08eaca',animal_1_3:'/_blob/6960cb2cb20bd3e3867bec6a3c7f84f6',ballis1:'/_blob/e7ffeee2b076f246dd177fefbab5b3f6',ballis2:'/_blob/340b8c49f754cc453dba8ae254bc61ab',ballis3:'/_blob/6d9a23453b4a22753707e8d434a7ae19',ballis4:'/_blob/d7696409b38fbe3884af35f97633f316',ballis5:'/_blob/1dcca22481765a5a0a73f03752040281',bicycle:'/_blob/1f57e10283bd4f424c64db45dfb90708',bio_1_0:'/_blob/77612efc7cddaa6db8eef9166455e981',bio_1_2:'/_blob/5b72979673bb2e6c8717e3c79006a7fd',bio_2_1:'/_blob/edcaa8354663f087e5eff628e85b5a8a',bio_2_2:'/_blob/81b5c1f954240ea986ce7834b6d9851e',bio_3_0:'/_blob/01f8c737ea035e5267a32aad87502092',bio_3_1:'/_blob/568e8df09739c8b0efcc27aa1a7711ad',bio_3_2:'/_blob/334d1f32496ae096806867b850015a7a',bio_4_0:'/_blob/131293ddf14679c909d5b8568f6198f9',bio_4_1:'/_blob/57023b0df7a66aa04642568562ba9960',bio_4_2:'/_blob/aa9c75170b12dc9f2bbdc6f01cfc3f24',bio_5_0:'/_blob/94a876fd775c7497d4ec68a94b92dc13',bio_5_1:'/_blob/cbb2f147bf09b66154a1ca706e7498e6',bio_5_2:'/_blob/6550a78b7dfbfa2caf42a95ef55ee4e5',bio_6_0:'/_blob/85565b683dff39f3073477545f1faeff',bio_6_1:'/_blob/5b306d52b18c28286a742473be7167fc',bio_6_2:'/_blob/84004f7bf28b8319617d8792acbb75f0',bio_7_0:'/_blob/e2a103244d0c208146ac491e38030eff',bio_7_1:'/_blob/17377c8ab72e009cce7921a77dca77ab',bio_7_2:'/_blob/dc4b7eb3ee6689237ab72879bfbef258',bio_8_0:'/_blob/60f019a551e782bbed5444d3a959bac0',bio_8_1:'/_blob/d63baa7056fbc1b110d56126c54baa28',bio_8_2:'/_blob/721e541cbc3584c8085a837731229326',breed_bee:'/_blob/5b8ab36f14b1a3adb686c585508ea876',breed_hen:'/_blob/8cd3eff48af9a201a918417772570fb5',breed_horse:'/_blob/0813a75b360d1c239e56cdb822b0ab94',breed_pig:'/_blob/5cbce92e2519b25eba3d14548c27e463',breed_silk:'/_blob/22a31dd5f10af839d27c890eab2eadee',car:'/_blob/a3350b063226e96eb8098334d5e37fbc',cm_radio:'/_blob/8ca8bd47fe8455d56fdb61a9cf07a5d0',cm_wire:'/_blob/0b0f5ada0b60a1244e01ed01afda4e09',colorwear:'/_blob/5e9f01cde3f56a7248a3996be47ed970',conv:'/_blob/9b7faa7db72477692d74c158a4e79d3b',cotton:'/_blob/9d442b276f803c06d92923e607452235',cul_1_2:'/_blob/c8246a847e19e8a2e8efa761d0dcde2c',cul_2_0:'/_blob/7c8d5cb81fb21f754ffa0f1285935da1',cul_2_1:'/_blob/b4aab3f1bc8ee506562ae921fe2d08b9',cul_2_2:'/_blob/b6f8ae3dfe6f628da3e9dd6d4fec2d4d',cul_3_0:'/_blob/4946ab10ab083e4c6a10c4e8cb555827',cul_3_1:'/_blob/ebb6e0c2c6043af7c25332730836244c',cul_3_2:'/_blob/92f7bb80841152a3c1b26d792a7159ea',cul_4_0:'/_blob/82b23f64f796bf6e40ac763ff1b9b3d5',cul_4_1:'/_blob/04f042be51587826d1463f5c49f2ae8f',cul_4_2:'/_blob/974599d1838ec83922ab8cf999f2360b',cul_5_0:'/_blob/9d1013af8da679122ad223f107333508',cul_5_1:'/_blob/68e4f362515bf3d5806ef3b1378742ab',cul_5_2:'/_blob/579f13fb94ac6b0a20b6388f9a42ae37',cul_6_0:'/_blob/4751b30d1bb98d5a73be9c9b487291e6',cul_6_1:'/_blob/27a6887f3ff18e525dc145c50f9aea96',cul_6_2:'/_blob/956297425d181eedcec231a4cbad17b0',cul_7_0:'/_blob/ef57a080ace1913670a3606901e4d941',cul_7_1:'/_blob/b3760c5dff7caab848d5ba936ca83b10',cul_7_2:'/_blob/afe1c71c16534cc3cf0ef269ad396ddc',cul_8_0:'/_blob/a1f6c9c007fc2fc7a846a2a12b53ba68',cul_8_1:'/_blob/836d412416befde3c3d1ca54f240dc82',cul_8_2:'/_blob/93298a8140eff3807be3453d86feffec',drone:'/_blob/6aac362bceb56fd2d13a3ae582877e42',ebike:'/_blob/d9d8b64ca2878c0f55ce3f445043ab83',ecar:'/_blob/75e1865a44cba3492dd543aa7271f934',edu_1_1:'/_blob/ecd81783ebc1501b21589aaa342565b7',edu_1_2:'/_blob/218e3c85fed5609216b9b2f55d310d5b',edu_2_1:'/_blob/16a65795b4821e1c8955681c3340f669',edu_2_2:'/_blob/c422842c920187c20d1333b2e2e264bd',edu_3_0:'/_blob/fb2b3e5e4e98fc6f89675e4de4efeb0c',edu_3_1:'/_blob/1aef773de2c12f5c8e7485809ae79258',edu_3_2:'/_blob/94cda905614d1e17147ddf5b256c88ae',edu_4_0:'/_blob/983024443ecc61f14ea6e3df570e7d87',edu_4_1:'/_blob/301ec1b07683341c10fcba86e62f17e8',edu_4_2:'/_blob/6fdc93822babe2f9f8672188a778eba1',edu_5_0:'/_blob/8a524d838ec3033a4040bb47eb2e85ea',edu_5_1:'/_blob/17b73b47a149d6df14c2e8732786642a',edu_5_2:'/_blob/9479f33f70b408849f48be9c36873646',edu_6_0:'/_blob/bae737ee786cc51a5f50b903f15295f1',edu_6_1:'/_blob/4526a8de45182805b43239939eaa9fbd',edu_6_2:'/_blob/4617f80f687f25825b2aaf0c8a6d3007',edu_7_0:'/_blob/69b7c0d13a39be7d6694e33a10dfad73',edu_7_1:'/_blob/00cdc8bb5d53e6f6938e7e5b1771dbb9',edu_7_2:'/_blob/7ed69524b3cc186bdc8c52c7fcd67309',edu_8_0:'/_blob/561f801e214767ef167dd76f8bea99bd',edu_8_1:'/_blob/3efbe4f2547f72d195c4ab8e679379b5',edu_8_2:'/_blob/4d71b94f8391eb9ae7552f2a96319285',etruck:'/_blob/cf2f8688232242a2bf5976cf525b3e7e',ginsengfarm:'/_blob/ead3e101235b52f2603e16c44265bc01',greenhouse:'/_blob/bb73f199223323f877e7c7bb1c646237',herbfarm:'/_blob/5ef1954d8b2af089302a7109416ce17a',marines:'/_blob/2e45688db80103de84f49776af7d90d9',med_1_1:'/_blob/e6e24da792fcd8c61c3e14d8cc01b763',med_1_2:'/_blob/8493b23136f768486a94c1abe884a864',med_2_0:'/_blob/65240c3b5041411b354ef7ea161806a8',med_2_1:'/_blob/54a034a8135cbaf6fa2b9cf50a16f928',med_2_2:'/_blob/122adde576267f931a977dd8eda2e83a',med_3_0:'/_blob/36c6ad7d2200f57a691d0651e6d4046d',med_3_1:'/_blob/ac62772a7ef221798c9bac7ce6187de7',med_3_2:'/_blob/966f6fb21026eaec60b96ca8e2458024',med_4_0:'/_blob/967f56c5785e914a2a89ecaf39a4c446',med_4_1:'/_blob/bd188c14d6c40eeb967cafc3c999a98b',med_4_2:'/_blob/8456f7224fdcd82a94d2b45dff19d347',med_5_0:'/_blob/708b8c8f13e65c48ccff19f01f3c2573',med_5_1:'/_blob/53487a18f35ba05b98c57b6cecbabc34',med_5_2:'/_blob/f5e7c2275f725af13179fb5a50c2f064',med_6_0:'/_blob/2f1a093b05acfab0abaefbd97f52ba08',med_6_1:'/_blob/8cf365993a025d75b6f139fc2caed5c6',med_6_2:'/_blob/b26bc5e7ba54cdc5ee846f4f9fb8a91c',med_7_0:'/_blob/cca53b8d433c5e2b52c43c47cf55c04a',med_7_1:'/_blob/622f3a9bc7713e0cc9b05b62cbbd9b5c',med_7_2:'/_blob/1af95c36c5f316d4ecba53b15b201449',med_8_0:'/_blob/e12a31521084bb753cd0a5b20611ba15',med_8_1:'/_blob/e590eb40004b338ad54ced5d2c5f604d',med_8_2:'/_blob/976b0f3ceb399cb7a4d01a3facea9fe9',motorbike:'/_blob/f279f864b0efb00b89040c194b4963dd',nv_convoy:'/_blob/0ad84cac19c0fd9c36730fe90586c76b',nv_cruiser:'/_blob/73d3d71583db8331f5761cd5211ec459',nv_destroyer:'/_blob/58500c909933f93e70766d9c53001e39',nv_escort:'/_blob/f743e9ff161f740b1d56007e78d61b05',nv_patrol:'/_blob/94ca6d8c44921b8c0f97ab6c25e4b0ca',nylon:'/_blob/ccca10ea981148c91777f3a283f903c7',orchard:'/_blob/9b452b77d44c46d5d80bea2d7357aafc',phys_1_1:'/_blob/22162b657c8f14e65380589b4d0c1759',phys_2_1:'/_blob/6eaaf489b506a72b4a4db56b21e6ed1c',phys_2_2:'/_blob/cca233c632ec823f5cfa17a3524deeab',phys_3_0:'/_blob/9b62b99636229f30481791efda6d5675',phys_3_1:'/_blob/374f4a53b031a966213054211151a06e',phys_3_2:'/_blob/139f75bc01e1ab8e00d46c5b769a4c0f',phys_4_0:'/_blob/2821c1ce36a07e9fae522c34b443ce73',phys_4_1:'/_blob/6e2ba65a17788c0a9cb5cbab2303c45a',phys_4_2:'/_blob/5cd16a981738de92c30e6deed7f3d355',phys_5_0:'/_blob/1b87f95d094a7d44f38456aacffb3905',phys_5_1:'/_blob/dd5f1e0834ca3eefd5eb453955fc99e3',phys_5_2:'/_blob/69dd89f20ee331c286cf8fbb5833f928',phys_6_0:'/_blob/051f8cb36bbc7108834e7892c4dbc32d',phys_6_1:'/_blob/7ed659b629438da98b14fba7ac571d1b',phys_6_2:'/_blob/caba96018de9f1f9884a284e24798c3d',phys_7_0:'/_blob/fa4f4163bbc8fd0119cdb4dcc5881c6b',phys_7_1:'/_blob/ae65a5c7bf3437ffd798e2dd50f59c0d',phys_7_2:'/_blob/972a2e28b08846ec9c1fe509fe7d08e4',phys_8_0:'/_blob/6e6a6d75702041aeef691c27f1f75b2c',phys_8_1:'/_blob/1b5bc84de85e3c498c890f5f438171b3',phys_8_2:'/_blob/32ba3386e818b1fa630345010acc42c3',rd_asphalt:'/_blob/f8bbb91ef1eb20b13e815df9ce7267d1',rd_dirt:'/_blob/d0e8e019c3dd2d5734471fcc21e409f8',rd_gravel:'/_blob/0a083a0a94a523472489cb9f1198f07f',rd_signal:'/_blob/7be0e3b45bcba242dddeebc50ba5c7de',rl_elec:'/_blob/b56e1daa4d325119854239cc2424433e',saltmake:'/_blob/8b61de39d641793b2d66419aebc1c7fd',seasoning:'/_blob/978ef8e27d5b831e23e09f7f51498062',septic:'/_blob/643d2d575e78fee2176ccea7183284bb',snack:'/_blob/f79252ddae6e6de4053e00dd647d046e',soap:'/_blob/48e548593ba14b94a8eb92f3d8b6148b',spg:'/_blob/512247d9b7047f1dbbba1358e732265e',steamcart:'/_blob/7546a48f5e3e84b5db41f6603ef169f4',sugar:'/_blob/e9285d2f562b43a6b52586e485075205',teafarm:'/_blob/db3bd4caa9d49c7d61181025185775e3',tobacco:'/_blob/cbdfb5bf9f12014794182c1f5c7eeeb1',truck:'/_blob/e94d8e2c2b145c6fd1911f3dbd264383'});

/* ================= 문화력 · 외국 지배 반감 · 게릴라 · 문화침투 · 반감제거 ================= */
Object.assign(THREATS,{guer:{n:'게릴라',sym:'抗',col:'#3e4a26',str:[30,160],mix:{spear:.35,bow:.4,shield:.25},pow:1.0,speed:0.07},
 uibyeong:{n:'의병',sym:'義',col:'#4a3a1a',str:[30,160],mix:{spear:.4,bow:.4,shield:.2},pow:1.0,speed:0.07}});
const CULPOW0={joseon:45,china:70,japan:55,jurchen:25,mongol:22,ryukyu:30,annam:35,russia:55};
function ownerCul(c){return c.owner==='player'?'joseon':c.owner;}
function culPow(n){const y=G?G.y:1500;if(n==='player'||n==='me'){const p=G.p;const ct=(p.techs||[]).filter(id=>{const t=TECH[id];return t&&(t.lane==='cul'||(t.f||[]).includes('cul'));}).length;
    return Math.round(40+ct*2+Math.min(25,(p.fame||0)/400)+((p.techs||[]).includes('cul_inf')?15:0));}
  return Math.round((CULPOW0[n]||30)+Math.max(0,Math.min(30,(y-1550)/15)));}
function cityCulPow(c){return c.owner==='player'?culPow('player'):culPow(c.owner);}
function foreignRuled(c){if(!c||!c.nation||!c.owner||c.owner==='neutral'||!NATIONS[c.nation]&&!CULPOW0[c.nation])return false;if(c.owner!=='player'&&!NATIONS[c.owner])return false;return ownerCul(c)!==c.nation;}
function guerKind(c){return c.nation==='joseon'?'uibyeong':'guer';}
function guerMonthly(){if(!G||!G.p)return;if(typeof colonial==='function'&&colonial())return;const p=G.p;const nores=(p.techs||[]).includes('cul_nores');const L=threats();
  let total=L.filter(t=>t.k==='guer'||t.k==='uibyeong').length;const born=[];
  for(const c of Object.values(G.cities)){if(!foreignRuled(c)||(c.owner!=='player'&&c.nation!=='joseon')){if(c.resent!=null){delete c.resent;delete c.ruleM;}continue;}
    const mine=c.owner==='player';c.ruleM=(c.ruleM||0)+1;if(c.resent==null)c.resent=Math.max(10,Math.min(90,60-(c.kinf||0)/2));
    const diff=cityCulPow(c)-culPow(c.nation);
    if(mine&&nores&&diff>0){c.resent=Math.max(0,c.resent-25);}
    else{let d=0.5-diff/40+(50-(c.mind||50))/100-(c.kinf||0)/50-(c.ruleM>24?0.5:0);if(mine&&nores)d-=2;if(mine&&p.techs.includes('soc_multi'))d-=0.5;c.resent=Math.max(0,Math.min(100,c.resent+d));}
    if(mine&&c.resent>30)c.mind=clamp((c.mind||50)-(c.resent-30)/40,0,100);
    const pr=c.resent/100*(mine?0.6:0.25);const here=L.filter(t=>(t.k==='guer'||t.k==='uibyeong')&&t.to===c.id).length;
    if(c.resent>=15&&here<2&&total<18&&Math.random()<pr){const k=guerKind(c);spawnThreatNearCity(k,c);const th=L[L.length-1];if(th&&th.k===k){th.str=Math.round(R(20,50)+c.resent*1.6+(c.size||2)*15);th.local=0;}total++;if(mine)born.push(c.name);}}
  if(born.length)G.news.push(`!다른 나라의 다스림을 싫어하는 사람들이 ${born.join('·')} 둘레에서 게릴라가 되었다 (경찰·수비군으로 막자. 문화침투·반감제거를 연구하면 반감이 준다)`);}
function culInfMonthly(){if(!G||!G.p)return;const p=G.p;if(!(p.techs||[]).includes('cul_inf'))return;
  const bonus=['cul_7_3','cul_8_3','cul_kpr','eng_aitr','cul_8_1'].filter(id=>p.techs.includes(id)).length;const mineC=owned();let hit=0,full=0;
  for(const c of Object.values(G.cities)){if(c.owner==='player'||!c.nation||c.nation==='joseon')continue;
    const near=mineC.some(m=>Math.hypot(m.lon-c.lon,m.lat-c.lat)<5);const trade=typeof ftOpen==='function'&&ftOpen(c);if(!near&&!trade)continue;
    const old=c.kinf||0;c.kinf=Math.min(100,old+1+bonus*0.5+(trade?1:0));hit++;if(old<100&&c.kinf>=100)full++;}
  if(full)G.news.push(`우리 문화가 외국 고을 ${full}곳에 깊이 스며들었다 (물듦 100%). 그 고을들은 차지해도 반감이 거의 없다`);
  if(hit&&!p.flags_culinf){p.flags_culinf=1;G.news.push(`!문화침투: 외국 고을 ${hit}곳에 우리 노래·드라마·음식이 퍼지기 시작했다`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{culInfMonthly();guerMonthly();}catch(e){console.error(e);}};}
{const _cw=cityWin;cityWin=function(ct){_cw(ct);try{const w=document.getElementById('win');if(!w)return;const sub=w.querySelector('.win-body .sub');if(!sub)return;const bits=[];
  if(foreignRuled(ct)&&ct.resent!=null)bits.push(`외국 지배 · 반감 <b>${Math.round(ct.resent)}</b>${ct.resent>=15?' (게릴라가 일어날 수 있다)':''} · 문화력 ${cityCulPow(ct)} 대 ${culPow(ct.nation)}`);
  if(ct.kinf)bits.push(`우리 문화 물듦 <b>${Math.round(ct.kinf)}%</b>`);
  if(bits.length){const n=document.createElement('p');n.className='note';n.innerHTML=bits.join(' · ');sub.after(n);}}catch(e){}};}

/* codex v4.10·v4.11 기술영상 웹 연결 (67) */
Object.assign(TECHVID_URL,{arch_1_0:'/_blob/37ec948cce5589114c5ea01842906734',arch_1_1:'/_blob/c0a906974faefdbdc6b0f6711b4268ae',arch_1_2:'/_blob/26d6daffeded293ee82f60510f0e229f',arch_2_0:'/_blob/125418d63bfeac9a1b57496c2a78bfac',arch_2_1:'/_blob/b1aeedb1eae644a848edc79eac650f88',arch_2_2:'/_blob/0bf662663a426535e17cb580cfdf80cb',arch_3_0:'/_blob/e160718a727f48d0d0d8e325e11551be',arch_3_1:'/_blob/871b2cb2f5ed122210d90c6ab487259e',arch_3_2:'/_blob/4d41af96c010b55f4229ab4692edeb92',arch_4_0:'/_blob/d4a2f3de26af773050c92f3fb3828fa1',arch_4_1:'/_blob/deaa74ff4fc2d6cf24e9262eb06f362b',arch_4_2:'/_blob/f7522c816c73a427124308b870502a92',arch_5_0:'/_blob/e6870475c709ca6bd281a06457439213',arch_5_1:'/_blob/e73382b898c13804537f33f8fd5798c4',arch_5_2:'/_blob/976a26ff74c5daf01d6ab4f34a5ae30c',arch_6_0:'/_blob/4c95918f8ee4f35df3222ddbbd108dd8',arch_6_1:'/_blob/f9a7133f99b95d42e6aac218d2d299b4',arch_6_2:'/_blob/a8a1f79d7b4918b7266285b70d4aa44d',arch_7_0:'/_blob/48def97bcecdf438ea4e5ed637edb20c',arch_7_1:'/_blob/808bef8618b88745b3e864df980b5ee9',arch_7_2:'/_blob/e368d0d55731234b3f7d9deb2866b41f',arch_8_0:'/_blob/1d68bf5f30eabcf6ce19da6f4b76f16a',arch_8_1:'/_blob/d4733d9c5619cd5d2fc242ed14dd8b36',arch_8_2:'/_blob/b9f7167f1e7cb38ad8c47070d0187f17',eng_7_3:'/_blob/fd15894d5b10f38a4c7c4948569ad955',adm_7_3:'/_blob/d29b81be7999a642aaada6b38a570d97',adm_8_3:'/_blob/7a183a46dfe5896698a4b521bfb665b5',biz_7_3:'/_blob/b114e53b88dad29e1c11a661c8f08bbb',edu_8_3:'/_blob/d34e13cfea6e8f5b17770745cab38874',biz_8_3:'/_blob/e58467c6913c6598b6d896865a87748a',soc_multi:'/_blob/4add46ccf76417600ff1d5cd6a45b82f',soc_nation:'/_blob/e608e1b97d307bcfa5f228940d602f78',cul_6_3:'/_blob/efe97d132a69d38b5f2043f5bebb4a0a',cul_7_3:'/_blob/776ddaf4835843594dbe5a0372cd848b',cul_8_3:'/_blob/282e3708b0be9da1217b62163d626c9c',cul_kpr:'/_blob/b3234e6423deeba3cebbfbe2701ddae0',cul_imp:'/_blob/ec9c8a6b39f3174c06b4392172764f43',arch_6_3:'/_blob/69b5bb3e939c02aef8930db9a6683803',arch_7_3:'/_blob/4384ef21ceab4c393949d7c22fd2f8cc',eng_aitr:'/_blob/a860bb7adc91a2be3a65cda4b8f13986',mil_ram:'/_blob/ca4b43eb82e2fd13332ede96379191a9',mil_tower:'/_blob/34d9e346f88b8a666896edabe35debdb',mil_xfire:'/_blob/c7e3c4f64cd132f4f5b1db4848ab72fe',agri_steam:'/_blob/b2e6b3bcbcd1fe7214e0ef9e73f0cf2e',agri_ice:'/_blob/98b62b313c0d3cfd63de7a59feecf7a8',mil_trench:'/_blob/d71b6dfdb8a8d4ddc313e4123cbee609',mil_warcry:'/_blob/d89df5208b62e3c16a0d2c58a05fbd2e',ski:'/_blob/610120d7eb9621b38fc80f6515e934ed',mil_horse:'/_blob/2a07b77f1fc34dc2233222a882083d73',mil_hbow:'/_blob/f720893b7bd34314d6c0efb69c519806',mil_mounted:'/_blob/14d85b6597416b607d3abacd6bd667bd',mil_ski:'/_blob/175b78306d7e362de57cd25702fe40dc',mil_bike:'/_blob/fe7001de9324f2dffe39b45976c85a99',mil_moto:'/_blob/c1bb2829a086ef645474ea31a8de625f',mil_gunfu:'/_blob/57c375ea56d89d1ede5ac2c6e7826953',mil_car:'/_blob/e3ddfda636369714799fb95befa2e1b3',mil_tankart:'/_blob/cc2ff4732dbb42bd6faf8f0b65d8c7af',mil_sling:'/_blob/9b66eee99f3156b8bc71c49d06c30589',mil_shield:'/_blob/b16c3619cbf776b58d59b3c13b58b371',mil_javelin:'/_blob/595d6b77f4566630e1e1934f80adefa8',mil_paper:'/_blob/d6c679de4e2ab64aed89e85cb933992a',mil_rubber:'/_blob/ece9cb24d3ed2582189e5ba85ed22566',mil_modern:'/_blob/3b86ac7a5360040c746ed05db9d20ae3',mil_future:'/_blob/46076ba616ec32f122d5c491b32a76ec',mil_robot:'/_blob/929bdf43ffd0e2e01d2ad963425920fd',cul_inf:'/_blob/cb9e30cc448f678c291165b3a510ccbd',cul_nores:'/_blob/a7f396c088d0d5eac5480df84bd34270'});

/* 기술 영상: 영상이 떠 있을 때 기술 창(영상 밖)을 누르면 영상만 닫는다. 그 클릭으로는 새 영상을 띄우지 않는다 */
let _tvSkip=0;
document.addEventListener('click',e=>{try{const o=document.getElementById('techvid');if(!o||o.style.visibility==='hidden')return;if(o.contains(e.target))return;techVidClose();_tvSkip=performance.now();}catch(err){}},true);
{const _tvs=techVidShow;techVidShow=function(id){if(performance.now()-_tvSkip<400)return;return _tvs.apply(this,arguments);};}

/* v4.12 가축 모델 새로 만든 축산 영상 19개로 교체 */
Object.assign(TECHVID_URL,{breed:'/_blob/3da49848201c03dbabb63cdede3c443f',breed_pig:'/_blob/161f55f62e61321a5692d2f86a25396d',breed_hen:'/_blob/eb4b31571a4dfd1544908bec8717cd32',breed_horse:'/_blob/b06b03dd1e89728e901b788e3d838b27',animal_1_0:'/_blob/b1d8ae7b87daf91633b4b8c1aab46d4d',animal_1_1:'/_blob/34b6c80db2ed7a1d07c94da576fa7b74',animal_1_3:'/_blob/4568ef6e311698fe67d1428283c6f3ca',animal_2_0:'/_blob/7ae329157bcf19271b172389548c8a1c',animal_2_1:'/_blob/322826c5d24547064d5cbb9967fdac24',animal_2_2:'/_blob/e385b717eebfed2fdbdda8639558dfdf',animal_3_1:'/_blob/f6f4c5702bb1ffc456cdb8b428ce17d0',animal_3_2:'/_blob/5e78f89bcc0a009fdc2a1cec0f659a11',animal_4_0:'/_blob/bd5bc5ebd1628585447864af13746453',animal_5_0:'/_blob/e14345c64e80e15b87bc9545a2ce8ad5',animal_5_1:'/_blob/1af5eb56cb1ac17dea818e4f9b78ccec',animal_6_1:'/_blob/0d3b1b98f604b615b489aaa7419653bb',animal_7_2:'/_blob/c34d0b206e7cd3e53b5c871b02c56ce8',animal_8_0:'/_blob/c6e60ac36085688fb965d8c1f71020c8',animal_8_2:'/_blob/5bbad8f7e8778194c9b7744f21743832'});

/* ===== 무술 · 선풍검 (떠돌이 큰칼 검객의 오의) ===== */
SK_CATS.push({id:'senpu',kind:'mu',n:'도술(刀術)',d:'칼 도(刀)의 술 — 무예도보통지의 큰칼 쓰는 법'});
{const A=[
 {id:'hm_senpu',cat:'senpu',n:'회오리참',t:'tornado',m:0.7,r:70,cd:7,rng:360,dur:2600,c:'#e6f2ff',d:'가까운 적 하나를 칼바람으로 붙잡아 세로로 고리를 그리며 하늘로 계속 올려 베고, 마지막에 땅으로 내리꽂는다'},
 {id:'hm_kogetsu',cat:'senpu',n:'회전참',t:'strike',m:2.6,r:60,cd:5,rng:200,kb:80,c:'#fff0c8',d:'칼끝에서 석 자 넘는 검기를 뿜으며 팽이처럼 돌면서 적진으로 밀고 들어간다'},
 {id:'hm_sake',cat:'senpu',n:'무예도보통지',t:'berserk',m:0.9,r:85,cd:18,rng:120,dur:4000,c:'#ffcf70',d:'무예도보통지의 예도 — 상단·내려베기·가로베기·가로막기·찌르기·갈무리·올려베기를 쉬지 않고 잇는다'},
 {id:'hm_tenha',cat:'senpu',n:'비결 최종참',t:'line',m:4.0,r:420,cd:24,rng:420,c:'#ffe080',d:'한 번 펼치면 회오리참·회전참·무예도보통지를 마나가 다할 때까지 끝없이 잇는다'}];
 for(const s of A){s.kind='mu';SKILLS.push(s);s.tier=SKILLS.filter(x=>x.cat===s.cat).indexOf(s)+1;SK[s.id]=s;}}
/* 아이콘: 도모AI 그림이 나오기 전까지는 비슷한 기존 그림을 빌려 쓴다 */
const SK_ALIAS_ICON={};
const SK_HM_ICON={hm_senpu:'/_blob/973401c9d84be71df40d1eba6efbf04a',hm_kogetsu:'/_blob/847056951be63d44834699ccef694d86',hm_sake:'/_blob/6ad50eb0ce014a8902d4ac7d2a17fe9b',hm_tenha:'/_blob/c441d35a5ea8f499857bc656cd8be04a'};
function skIconSrc(id){if(SK_HM_ICON[id]&&location.protocol!=='file:')return SK_HM_ICON[id];return 'img/sk/'+(SK_ALIAS_ICON[id]||id)+'.webp';}
for(const id of Object.keys(SK_ALIAS_ICON))loadImg('sk_'+id,skIconSrc(id));
new MutationObserver(()=>{document.querySelectorAll('img[src^="img/sk/hm_"]').forEach(im=>{const id=(im.getAttribute('src').match(/hm_[a-z]+/)||[])[0];if(id)im.setAttribute('src',skIconSrc(id));});}).observe(document.documentElement,{childList:true,subtree:true});
/* 무술·도술 수련 창의 「n/16」을 실제 기술 수로 */
{const _sw=skillWin;skillWin=function(kind){_sw.apply(this,arguments);try{const S=skills();document.querySelectorAll('#win .tt-cat[data-k]').forEach(b=>{const k=b.dataset.k;const sm=b.querySelector('small');if(sm)sm.textContent=`${SKILLS.filter(s=>s.kind===k&&S[s.id]).length}/${SKILLS.filter(s=>s.kind===k).length}`;});}catch(e){}};}

/* 선풍검 2D 전투: 주인공 몸이 직접 움직인다 — 휘돌기 · 뛰어올라 베기 · 비틀거리기 · 내달려 내리베기 */
{const _hmCast=VSSK.cast,_hmStep=VSSK.step;
 VSSK.hmTw=null;VSSK.hmSpin=0;VSSK.hmSake=0;
 VSSK.cast=function(X,o,tg,d){const s=o&&o.s;if(!s||!/^hm_/.test(s.id))return _hmCast.apply(this,arguments);
  const h=X.hero,now=performance.now(),ang=Math.atan2(tg.y-h.y,tg.x-h.x),pm=o.pm;this.label(X,s);const self=this;
  const swing=()=>{h.atk=performance.now()+220;};
  if(s.id==='hm_senpu'){// 두 바퀴 휘돌며 둘레를 베고, 끝에 회오리를 날린다
   this.hmSpin=now+620;this.fx({k:'whirl',x:h.x,y:h.y,r:s.r+20,c:s.c,dur:620,follow:1,tick:0,s:Object.assign({},s,{m:s.m*0.6}),pm});
   for(let q=0;q<4;q++)setTimeout(()=>{swing();self.fx({k:'arc',x:h.x,y:h.y-20,r:s.r+10,a:q*1.6,c:s.c,dur:240});},q*150);
   X.play('bt_sword',100);setTimeout(()=>{if(h.dead)return;const t2=X.alive(1).sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0]||tg;_hmCast.call(self,X,o,t2,d);},600);return;}
  if(s.id==='hm_kogetsu'){// 앞으로 뛰어오르며 초승달처럼 베어 올린다
   const L=Math.max(30,Math.min(d-24,150));const x1=h.x+Math.cos(ang)*L,y1=h.y+Math.sin(ang)*L;
   this.hmTw={x0:h.x,y0:h.y,x1,y1,t0:now,dur:420,jump:2.2};h.inv=Math.max(h.inv||0,now+500);X.play('bt_clash2',100);
   setTimeout(()=>{if(h.dead)return;swing();for(const u of self.near(X,h.x+Math.cos(ang)*30,h.y+Math.sin(ang)*30,s.r)){self.dmg(X,u,self.base(X,u)*s.m*pm,s);self.kb(X,u,s.kb||80);}
     self.fx({k:'arc',x:h.x+Math.cos(ang)*20,y:h.y-40,r:s.r,a:-Math.PI/2+(Math.cos(ang)<0?-0.5:0.5),c:'#fff0c8',dur:360});self.fx({k:'arc',x:h.x+Math.cos(ang)*20,y:h.y-40,r:s.r*0.75,a:-Math.PI/2+(Math.cos(ang)<0?-0.3:0.3),c:'#ffffff',dur:300,delay:60});X.shake=6;},150);return;}
  if(s.id==='hm_sake'){// 들이켜고 비틀거리며 휘두른다
   _hmCast.apply(this,arguments);this.hmSake=now+s.dur;this.fx({k:'burst',x:h.x,y:h.y-50,r:40,c:'rgba(255,207,112,',dur:500});return;}
  if(s.id==='hm_tenha'){// 기를 모았다가 단숨에 내달려 한 줄을 내리벤다
   this.fx({k:'aura',x:h.x,y:h.y,r:70,c:s.c,dur:420,follow:1});X.play('bt_cry',100);
   setTimeout(()=>{if(h.dead)return;const a2=Math.atan2(tg.y-h.y,tg.x-h.x);const L=Math.min(s.r*0.7,Math.max(120,d+60));
     _hmCast.call(self,X,o,{x:h.x+Math.cos(a2)*200,y:h.y+Math.sin(a2)*200},d);
     self.hmTw={x0:h.x,y0:h.y,x1:h.x+Math.cos(a2)*L,y1:h.y+Math.sin(a2)*L,t0:performance.now(),dur:180,jump:0.4};h.inv=Math.max(h.inv||0,performance.now()+400);swing();
     self.fx({k:'line',x:h.x,y:h.y-22,a:a2,r:s.r,c:'#ffffff',dur:420});X.shake=10;X.play('bt_cannon',100);},420);return;}
  return _hmCast.apply(this,arguments);};
 VSSK.step=function(X,dt){const r=_hmStep.apply(this,arguments);const h=X&&X.hero;if(!h||h.dead)return r;const now=performance.now();
  if(this.hmTw){const w=this.hmTw,k=Math.min(1,(now-w.t0)/w.dur);h.x=w.x0+(w.x1-w.x0)*k;h.y=w.y0+(w.y1-w.y0)*k;h.z=Math.sin(k*Math.PI)*w.jump;if(w.x1!==w.x0)h.face=w.x1>w.x0?1:-1;if(k>=1){h.z=0;this.hmTw=null;}}
  if(this.hmSpin>now){h.face=(Math.floor(now/70)%2)?1:-1;}
  if(this.hmSake>now){h.x+=Math.sin(now/170)*1.6;h.y+=Math.cos(now/230)*0.8;if(Math.random()<0.06)h.face=-h.face;if(Math.random()<0.08)h.atk=now+220;}
  return r;};}

/* 배우는 곳: 도술(刀術)은 조선 고을의 무술도장, 검술은 대마도(쓰시마)의 무술도장. 배운 뒤 쓰는 데는 제한이 없다 */
window._dojoAt=null;
const isTsu=c=>c&&(c.id==='tsushima');
function dojoLearnWin(cat,c){const L=SKILLS.filter(s=>s.cat===cat);const S=skills();const nm=cat==='senpu'?'도술(刀術)':'검술';
  (async()=>{const k=await ask(`${c.name} 무술도장 — ${nm}을(를) 배운다. (한 달 · 기력 30)`,L.map(s=>`${s.n}${S[s.id]?` (성취 ${S[s.id].m}% · 더 수련)`:''} — ${s.d.slice(0,30)}…`).concat(['그만둔다']));if(k>=L.length)return;
    window._dojoAt=c.id;try{await skTrain(L[k].id);}finally{window._dojoAt=null;}})();}
{const _ba=bActions;bActions=function(id,c){const A=_ba.apply(this,arguments);
  if(id==='dojo'){for(let q=A.length-1;q>=0;q--)if(/^무예도보통지 (배우기|수련)/.test(A[q].l))A.splice(q,1);
    if(isTsu(c))A.push({l:'검술 배우기',note:'대마도 도장',fn:()=>dojoLearnWin('sword',c),note:'왜의 검술은 이곳 대마도에서만 배운다'});
    else if(c&&c.nation==='joseon')A.push({l:'도술',note:'刀術 — 배우기',fn:()=>dojoLearnWin('senpu',c),note:'무예도보통지의 정석 칼 쓰는 법'});}
  return A;};
 const need=s=>s&&s.cat==='sword'?'tsu':s&&s.cat==='senpu'?'jo':null;
 const okHere=s=>{const n=need(s);if(!n)return true;const c=window._dojoAt&&G.cities[window._dojoAt];if(!c)return false;return n==='tsu'?isTsu(c):c.nation==='joseon';};
 const _sl=skLearnable;skLearnable=function(s){if(need(s)){if(skills()[s.id])return true;return okHere(s);}return _sl.apply(this,arguments);};
 const _st=skTrain;skTrain=async function(id){const s=SK[id];if(need(s)&&!skills()[id]&&!okHere(s)){toast(need(s)==='tsu'?'검술은 대마도(쓰시마)의 무술도장에서 배운다':'도술(刀術)은 조선 고을의 무술도장에서 배운다');return;}return _st.apply(this,arguments);};}
// 대마도에 무술도장을 둔다
setInterval(()=>{try{const c=G&&G.cities&&G.cities.tsushima;if(c&&c.bld&&!c.bld.includes('dojo'))c.bld.push('dojo');}catch(e){}},1500);

/* ===== 난이도: 노말 · 나이트메어 · 헬 (새로 시작할 때 고른다) =====
   노말: 조선 고을이 더 발달해 있다 · 나이트메어: 이웃 나라가 더 발전해 있고 싸움이 거세다 · 헬: 조선은 쇠약하고 이웃 나라는 크게 발전했으며 싸움이 매우 어렵다 */
const DIFFS={normal:{n:'노말',d:'조선 고을이 더 발달해 있다 (농업·상업·병력 +20%) · 싸움은 보통',jo:1.2,fo:1,bt:1},
  nightmare:{n:'나이트메어',d:'이웃 나라가 더 발전해 있다 (병력·성벽·상업 +40%) · 적군이 1.4배 거세다',jo:1,fo:1.4,bt:1.4},
  hell:{n:'헬',d:'조선은 쇠약하고 (−15%) 이웃 나라는 크게 발전했다 (+80%) · 적군이 2배 거세다',jo:0.85,fo:1.8,bt:2}};
const DIFF_NEED={nightmare:'normal',hell:'nightmare'};function diffOpen(k){if(!DIFF_NEED[k])return true;try{const m=metaGet();if(m.all||(m.runs||0)>=1)return true;}catch(e){}/* 1201 오너: 1회차를 마치면 노멀·나이트메어·헬 모두 */try{return localStorage.getItem('joseon_clear_'+DIFF_NEED[k])==='1';}catch(e){return false;}}
function gDiff(){return DIFFS[(typeof G!=='undefined'&&G&&G.diff)||'normal']||DIFFS.normal;}
{const _rc=renderCreate;renderCreate=function(){const r=_rc.apply(this,arguments);try{if(!CC.diff)CC.diff='normal';const foot=document.querySelector('.cr-foot');if(foot&&!document.getElementById('cc-diff')){
    const w=document.createElement('label');w.style.cssText='display:flex;align-items:center;gap:8px;margin-right:auto;font-size:14px';
    if(!diffOpen(CC.diff))CC.diff='normal';w.innerHTML=`난이도 <select id="cc-diff">${Object.keys(DIFFS).map(k=>`<option value="${k}"${CC.diff===k?' selected':''}${diffOpen(k)?'':' disabled'}>${DIFFS[k].n}${diffOpen(k)?'':' (잠김 — '+DIFFS[DIFF_NEED[k]].n+(k==='hell'?'를':'을')+' 깨면 열린다)'}</option>`).join('')}</select><small id="cc-diffd" style="opacity:.75;max-width:420px">${DIFFS[CC.diff].d}</small>`;
    foot.insertBefore(w,foot.firstChild);document.getElementById('cc-diff').addEventListener('change',e=>{CC.diff=e.target.value;document.getElementById('cc-diffd').textContent=DIFFS[CC.diff].d;});}}catch(e){console.error(e);}return r;};}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{const k=(typeof CC!=='undefined'&&CC.diff)||'normal';G.diff=k;const D=DIFFS[k];
    for(const c of Object.values(G.cities)){const jo=c.nation==='joseon';const m=jo?D.jo:D.fo;if(m===1)continue;
      if(jo){c.agri=Math.round(c.agri*m);c.biz=Math.round(c.biz*m);if(m<1)c.pop=Math.round(c.pop*m);c.soldiers=Math.round(c.soldiers*m);if(m>1)c.road=Math.round(c.road*1.1);}
      else{c.soldiers=Math.round(c.soldiers*m);c.wall=Math.round(c.wall*m);c.biz=Math.round(c.biz*m);c.edu=Math.round(c.edu*Math.sqrt(m));c.pop=Math.round(c.pop*Math.sqrt(m));}}
    if(G.news)G.news.push(`!난이도 ${D.n} — ${D.d}`);}catch(e){console.error(e);}return r;};}
// 싸움: 적군의 수와 힘을 난이도만큼 키운다
{const _vb=vsBattle;vsBattle=function(opt){try{const m=gDiff().bt;if(m!==1&&opt&&opt.theirs&&!opt._diff){opt._diff=1;opt.theirs=opt.theirs.map(s=>({...s,men:Math.round(s.men*Math.sqrt(m)),pow:(s.pow||1)*Math.sqrt(m)}));}}catch(e){}return _vb.apply(this,arguments);};}
// 이웃 나라는 난이도만큼 다달이 병력이 더 붙는다
{const _ms=typeof monthlyStock==='function'?monthlyStock:null;if(_ms)monthlyStock=function(){const r=_ms.apply(this,arguments);try{const m=gDiff().fo;if(m>1)for(const c of Object.values(G.cities))if(c.owner!=='player'&&c.nation!=='joseon')c.soldiers=Math.round(c.soldiers*(1+(m-1)*0.01));}catch(e){}return r;};}

// 엔딩(동아시아의 패자 · 세계 제국)을 보면 그 난이도를 깬 것 → 다음 난이도가 열린다
{const _en=ending;ending=function(title){try{if(title==='동아시아의 패자'||title==='세계 제국'){const k=(G&&G.diff)||'normal';const was=localStorage.getItem('joseon_clear_'+k)==='1';localStorage.setItem('joseon_clear_'+k,'1');
  const nx=k==='normal'?'nightmare':k==='nightmare'?'hell':null;if(!was&&nx&&typeof toast==='function')setTimeout(()=>toast(`${DIFFS[k].n} 난이도를 깼다 — 이제 새로 시작할 때 ${DIFFS[nx].n}${nx==='hell'?'을':'를'} 고를 수 있다`),1500);}}catch(e){}return _en.apply(this,arguments);};}
/* ===== 나이트메어·헬: 적 수도의 귀신·악마 수비군, 수도 가까운 고을 수복 ===== */
const CAPS={china:'beijing',japan:'kyoto',jurchen:'hetuala',ryukyu:'shuri'};
const capOf=c=>Object.keys(CAPS).find(n=>CAPS[n]===c.id&&c.owner===n);
function cityLL(c){const d=CITY_DEF.find(x=>x[0]===c.id);return d?[d[2],d[3]]:[0,0];}
function tintImg(src,key,mode){if(IMG[key])return key;const base=IMG[src];if(!base||!base.complete||!base.naturalWidth)return src;try{const cv=document.createElement('canvas');cv.width=base.naturalWidth;cv.height=base.naturalHeight;const g=cv.getContext('2d');g.drawImage(base,0,0);const id=g.getImageData(0,0,cv.width,cv.height),d=id.data;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const l=0.3*d[i]+0.59*d[i+1]+0.11*d[i+2];if(mode==='ghost'){d[i]=150+l*0.4;d[i+1]=190+l*0.25;d[i+2]=235;d[i+3]=d[i+3]*0.62;}else{d[i]=90+l*0.7;d[i+1]=l*0.18;d[i+2]=l*0.12;}}
  g.putImageData(id,0,0);const im=new Image();im.src=cv.toDataURL();IMG[key]=im;return key;}catch(e){/* 1122 file:// 에선 픽셀 읽기가 막힘 → 합성으로 색 입힌 캔버스를 그대로 그림으로 */try{const c2=document.createElement('canvas');c2.width=base.naturalWidth;c2.height=base.naturalHeight;const q=c2.getContext('2d');q.drawImage(base,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=mode==='ghost'?'rgba(150,195,240,0.72)':'rgba(120,10,6,0.6)';q.fillRect(0,0,c2.width,c2.height);if(mode==='ghost'){q.globalCompositeOperation='destination-in';q.fillStyle='rgba(0,0,0,0.62)';q.fillRect(0,0,c2.width,c2.height);}c2.complete=true;c2.naturalWidth=c2.width;c2.naturalHeight=c2.height;IMG[key]=c2;return key;}catch(e2){return src;}}}
function capAdd(opt){try{const D=G.diff;if((D==='nightmare'||D==='hell')&&opt&&opt.bg==='siege'&&opt.title&&opt.theirs&&!opt._cap){const nm=opt.title.replace(/ 공략$/,'');const c=Object.values(G.cities).find(x=>x.name===nm);const n=c&&capOf(c);
  if(n){opt._cap=1;const gar=opt.theirs.reduce((a,s)=>a+s.men,0),p0=opt.theirs[0]||{pow:1,img:'e_wako'};const add=[];
    const TT=D==='hell'?20000:10000,extra=Math.max(0,TT-gar),gm=D==='hell'?Math.round(extra/2):extra,dmn=D==='hell'?extra-gm:0;
    add.push({key:'ghost',n:'수도의 귀신',cls:'shield',men:gm,pow:p0.pow*1.1,img:tintImg(p0.img,'eg_'+p0.img,'ghost')});
    if(D==='hell')add.push({key:'demon',n:'수도의 악마',cls:'shield',men:dmn,pow:p0.pow*1.6,img:tintImg(p0.img,'ed_'+p0.img,'demon')});
    opt.theirs=opt.theirs.concat(add);opt.kind=(opt.kind||'')+(D==='hell'?' · 귀신·악마':' · 귀신');
    try{toast(`${nm} — ${nationName(n)}의 수도. 귀신 ${fmt(gm)}${D==='hell'?` · 악마 ${fmt(dmn)}`:''}이 수비군에 가세했다! (모두 ${fmt(TT)}명)`);}catch(e){}}}}catch(e){console.error(e);}}
// 나이트메어·헬: 성 수비군이 3,000명이 넘으면 두세 번에 나눠 싸우고, 사이마다 저장할 수 있다 (24번 칸)
{const _hb=hrBattle;hrBattle=async function(opt){try{if(opt&&opt.bg==='siege'&&opt.title&&opt.theirs&&!opt._clamp){opt._clamp=1;const nm0=opt.title.replace(/ 공략$/,'');const c0=Object.values(G.cities).find(x=>x.name===nm0);if(c0){const cap=garCap(c0),t0=opt.theirs.reduce((a,s)=>a+s.men,0);if(t0>cap){const f=cap/t0;opt.theirs=opt.theirs.map(s=>({...s,men:Math.max(1,Math.round(s.men*f))}));}}}}catch(e){}
  // 임진왜란·토벌·성벽 방어 같은 사건 전투: 적은 많아야 5,000명 (많던 만큼 한 명 한 명이 세진다)
  try{if(opt&&opt.bg!=='siege'&&opt.theirs&&!opt._clamp2){opt._clamp2=1;const t0=opt.theirs.reduce((a,s)=>a+s.men,0);if(t0>5000){const f=5000/t0,pw=Math.sqrt(t0/5000);opt.theirs=opt.theirs.map(s=>({...s,men:Math.max(1,Math.round(s.men*f)),pow:(s.pow||1)*pw}));}}}catch(e){}
  capAdd(opt);const D=G.diff;const tot=(opt.theirs||[]).reduce((a,s)=>a+s.men,0);
  if(tot<=3000||opt._wave)return _hb.apply(this,arguments);
  let N=Math.max(2,Math.ceil(tot/3000));const nm=(opt.title||'').replace(/ 공략$/,'');const city=opt.bg==='siege'?Object.values(G.cities).find(x=>x.name===nm):null;let ours=opt.ours;let left=opt.theirs.map(s=>({...s}));let r=null;let w0=0;
  /*1207 C-024: 24번 칸 중간 저장에서 불러온 뒤 같은 전투가 다시 열리면 저장해 둔 차수·병력·남은 적부터 이어간다*/{const ws=G.waveSave;if(ws&&ws.key===opt.title&&Array.isArray(ws.left)&&Array.isArray(ws.ours)&&ws.w>0&&ws.w<ws.N){w0=ws.w;N=ws.N;ours=ws.ours.map(s=>({...s}));left=ws.left.map(s=>({...s}));try{toast(`저장해 둔 ${w0+1}/${N}차부터 이어간다`);}catch(e){}}G.waveSave=null;}
  for(let w=w0;w<N;w++){const part=left.map(s=>({...s,men:Math.round(s.men/(N-w))})).filter(s=>s.men>0);for(let q=0;q<left.length;q++)left[q].men-=Math.round(left[q].men/(N-w));
    r=await _hb.call(this,{...opt,_wave:1,title:`${opt.title} — ${w+1}/${N}차 ${city?'공방':'싸움'}`,ours,theirs:part});
    const rem=r.theirs.reduce((a,s)=>a+s.men,0)+left.reduce((a,s)=>a+s.men,0);if(city)city.soldiers=Math.max(0,Math.round(rem*(city.soldiers/Math.max(1,tot))));
    if(!r.win||w===N-1){if(!r.win){r={...r,theirs:r.theirs.concat(left)};}return r;}
    ours=r.ours.map(s=>({...s}));if(!ours.some(s=>s.men>0))return r;
    const k=await ask(`${w+1}차 ${city?'공방':'싸움'}에서 이겼다! ${city?'성 안에':'적진에'} 아직 ${fmt(left.reduce((a,s)=>a+s.men,0))}명이 남았다. 우리 군 ${fmt(ours.reduce((a,s)=>a+s.men,0))}명.`,[city?'저장하고 다음 공방':'저장하고 다음 싸움',city?'바로 다음 공방':'바로 다음 싸움','일단 물러난다']);
    if(k===0){G.waveSave={key:opt.title,N,w:w+1,ours:ours.map(s=>({...s})),left:left.map(s=>({...s}))};/*1207 C-024*/const hid=(UI._evBusy&&window.HEV_CUR1207&&window.HEV_CUR1207.id)||null;let hv=null;try{if(hid&&G.hev&&G.hev[hid]){hv=G.hev[hid];G.waveSave.hevId=hid;delete G.hev[hid];}}catch(e){}
      const ok=lsSet(SKEY+'24',(G.savedAt=Date.now(),JSON.stringify(G)));try{if(hid&&hv!==null)G.hev[hid]=hv;}catch(e){}G.waveSave=null;toast(ok?'24번 칸에 저장했다 (공성 중간)':'저장할 수 없는 환경이다');}
    if(k===2){return {...r,win:false,ran:true,theirs:left};}}
  return r;};}
{const _wt=warTick;warTick=function(){const r=_wt.apply(this,arguments);try{const D=G.diff;if(D!=='nightmare'&&D!=='hell')return r;let ch=false;
  for(const [n,cid] of Object.entries(CAPS)){const cap=G.cities[cid];if(!cap||cap.owner!==n)continue;const P=cityLL(cap);
    for(const c of Object.values(G.cities)){if(c.owner!=='player'||c.nation!==n)continue;const Q=cityLL(c),dd=Math.hypot(P[0]-Q[0],P[1]-Q[1]);if(dd>7)continue;
      if(Math.random()>(D==='hell'?0.3:0.18)*(1-dd/9))continue;
      const atk=Math.max(cap.soldiers*0.35,2500)*nationMil(n)*(D==='hell'?2:1.5)*(0.8+Math.random()*0.4),def=(typeof garDefMen==='function'?garDefMen(c):c.soldiers)*milMult()*(1+c.wall/80)*(0.85+Math.random()*0.3);
      if(atk>def){c.owner=n;c.soldiers=Math.round(Math.max(800,atk*0.25/Math.max(0.5,nationMil(n))));ch=true;G.news.push(`!${jo(nationName(n),'이')} 수도 ${cap.name} 가까운 ${jo(c.name,'을')} 되찾았다! (${DIFFS[D].n})`);}
      else{c.soldiers=Math.max(0,Math.round(c.soldiers*(1-atk/def*0.4)));G.news.push(`!${c.name}에서 ${nationName(n)}의 수복군을 막아냈다. (수비군이 줄었다)`);}}}
  if(ch&&typeof hexOwners==='function')try{hexOwners(true);}catch(e){}}catch(e){console.error(e);}return r;};}
/* ===== 수도 공략 토우 · 한양 CG · 대기시간 반지 · 반지 다섯 개 ===== */
// 나이트메어 수도 공략: 적 토우 1, 헬: 2 (직접 지휘 전투에 나온다)
{const _ca=capAdd;capAdd=function(opt){const had=opt&&opt._cap;_ca.apply(this,arguments);try{if(opt&&opt._cap&&!had){const D=G.diff;window.__CAPGOLEM=D==='hell'?2:D==='nightmare'?1:0;if(window.__CAPGOLEM)try{toast(`적 토우 ${window.__CAPGOLEM}기가 성문 앞을 지킨다!`);}catch(e){}}}catch(e){}};}
{const _in=VSSK.init;VSSK.init=function(X){const r=_in.apply(this,arguments);try{const n=window.__CAPGOLEM|0;if(n&&X&&X.U){window.__CAPGOLEM=0;const m=gDiff().bt;for(let k=0;k<n;k++){const hp=Math.round(2200*m);X.U.push({side:1,q:-1,rep:2,hp,hpMax:hp,dmg:Math.round(26*Math.sqrt(m)),cls:'shield',rng:34,gun:false,spd:1.4,spd0:1.4,img:'e_garrison',boss:true,name:'적 토우',golem:true,cd:0,face:-1,slot:960+k,x:VS_W-360,y:VS_H/2+(k?110:-40)});}}}catch(e){console.error(e);}return r;};}
// 대기시간 반지 (반지 칸에 낀다): 앞의 스킬 몇 개의 대기시간을 줄인다
EQUIPS.push({id:'r_cd2',s:'ring',n:'쌍바람 가락지',p:0,cdr:2,cdp:0.6,d:'앞의 스킬 2개 대기시간 -40%'},{id:'r_cd3',s:'ring',n:'세바람 가락지',p:0,cdr:3,cdp:0.55,d:'앞의 스킬 3개 대기시간 -45%'},{id:'r_8282',s:'ring',n:'8282링',p:0,cdr:99,cdp:0.5,d:'모든 스킬 대기시간 -50% (헬에서 한양을 얻으면)'});
for(const e of EQUIPS.slice(-3))EQ[e.id]=e;
{const _in2=VSSK.init;VSSK.init=function(X){const r=_in2.apply(this,arguments);try{const p=G.p;let n=0,m=1;for(const id of Object.values(p.equip||{})){const e=EQ[id];if(e&&e.cdr&&e.cdr>n){n=e.cdr;m=e.cdp;}}if(n&&this.L){this.L.slice(0,n).forEach(o=>{o.cd=Math.round(o.cd*m);});}}catch(e){}return r;};}
// 반지는 다섯 개까지: 새 반지를 끼면 먼저 낀 반지는 둘째~다섯째 칸으로 옮겨 간다
for(let k=2;k<=5;k++)if(!EQUIP_SLOTS.some(x=>x[0]==='ring'+k))EQUIP_SLOTS.push(['ring'+k,'반지 '+k]);
{let last=null;setInterval(()=>{try{const p=G&&G.p;if(!p||!p.equip)return;const cur=p.equip.ring||null;
  for(let k=2;k<=5;k++){const id=p.equip['ring'+k];if(id&&(id===cur||!p.ownEq.includes(id)))delete p.equip['ring'+k];}
  if(last&&cur&&last!==cur&&p.ownEq.includes(last)){const used=['ring2','ring3','ring4','ring5'].map(s=>p.equip[s]);const cnt=[cur,...used].filter(x=>x===last).length,own=p.ownEq.filter(x=>x===last).length;
    if(cnt<own){const free=['ring2','ring3','ring4','ring5'].find(s=>!p.equip[s]);if(free){p.equip[free]=last;toast(`${EQ[last].n}은(는) ${free.slice(4)}번째 반지 칸으로 옮겨 꼈다 (반지는 다섯 개까지)`);}}}
  last=cur;}catch(e){}},700);}
// 한양을 얻으면: CG + 반지
function hanyangCG(){return new Promise(res=>{const d=document.createElement('div');d.id='hy-cg';
  d.innerHTML=`<style>#hy-cg{position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 1.2s}#hy-cg.on{opacity:1}
   #hy-cg svg{width:100%;height:100%;position:absolute;inset:0;animation:hyz 14s ease-out forwards}@keyframes hyz{from{transform:scale(1.12)}to{transform:scale(1)}}
   #hy-cg .tx{position:absolute;left:0;right:0;bottom:9%;text-align:center;color:#fff3d6;font:600 clamp(18px,3vw,34px)/1.6 serif;text-shadow:0 2px 12px #000;padding:0 16px;opacity:0;animation:hyt 2s 1.6s forwards}
   #hy-cg .sb{display:block;font-size:.55em;opacity:.85;margin-top:8px}@keyframes hyt{to{opacity:1}}#hy-cg .bars:before,#hy-cg .bars:after{content:'';position:absolute;left:0;right:0;height:10%;background:#000}#hy-cg .bars:before{top:0}#hy-cg .bars:after{bottom:0}</style>
   <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a3a"/><stop offset=".45" stop-color="#d0704a"/><stop offset=".7" stop-color="#f6c27a"/><stop offset="1" stop-color="#fbe2b0"/></linearGradient><radialGradient id="hsun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d0"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient></defs>
   <rect width="1600" height="900" fill="url(#hs)"/><circle cx="800" cy="560" r="260" fill="url(#hsun)"/><circle cx="800" cy="560" r="70" fill="#fff4cf"/>
   <path d="M0 620 L180 470 L330 560 L520 400 L700 540 L860 430 L1040 560 L1220 420 L1400 540 L1600 450 L1600 900 L0 900Z" fill="#3a2a3a" opacity=".85"/>
   <path d="M0 700 L240 600 L480 680 L760 610 L1000 690 L1280 620 L1600 690 L1600 900 L0 900Z" fill="#2a1e28"/>
   <g fill="#140e14"><rect x="560" y="640" width="480" height="70"/><path d="M500 650 L800 560 L1100 650Z"/><path d="M540 600 L800 520 L1060 600 L1000 610 L800 555 L600 610Z"/><rect x="640" y="700" width="320" height="120"/>
    <rect x="770" y="740" width="60" height="80" fill="#f6c27a" opacity=".5"/><rect x="200" y="760" width="1200" height="20"/>
    ${Array.from({length:9},(_,i)=>`<rect x="${260+i*135}" y="690" width="6" height="80"/><path d="M${266+i*135} 690 l46 12 l-46 12z" fill="${i%2?'#b8432f':'#d9b44a'}"/>`).join('')}</g></svg><div class="bars"></div>
   <div class="tx">드디어 한양의 성문에 새 깃발이 올랐다.<br>조선에 새로운 변화가 시작되었다.<span class="sb">— 아무 곳이나 누르면 계속 —</span></div>`;
  document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));try{sfx('victory');}catch(e){}
  setTimeout(()=>{d.addEventListener('click',()=>{d.style.opacity=0;setTimeout(()=>{d.remove();res();},900);});},1500);});}
{let busy=false;setInterval(async()=>{try{if(busy||!G||!G.cities||!G.cities.hanyang||G.cities.hanyang.owner!=='player'||G.flags&&G.flags.hyCG)return;const bt=document.getElementById('battle');if(bt&&!bt.hidden)return;
  busy=true;G.flags=G.flags||{};G.flags.hyCG=1;await hanyangCG();const D=G.diff||'normal';const id=D==='hell'?'r_8282':D==='nightmare'?'r_cd3':'r_cd2';const p=G.p;p.ownEq.push(id);if(!p.equip.ring)p.equip.ring=id;else{const free=['ring2','ring3','ring4','ring5'].find(s=>!p.equip[s]);if(free)p.equip[free]=id;}
  await say(`한양을 얻은 기념으로 「${EQ[id].n}」을(를) 받아 끼었다. ${EQ[id].d}. 반지는 이제 다섯 개까지 낄 수 있다.`);}catch(e){console.error(e);}finally{busy=false;}},1500);}

/* ===== 고을 수비군 상한: 수도 5,000 · 큰 고을 3,000 · 나머지 1,000 (전투 규모를 맞추려고) ===== */
function garCap(c){if(c.id==='hanyang'||Object.values(CAPS).includes(c.id))return 5000;if((c.size||0)>=4||c.id==='edo')return 3000;return 1000;}
function garClamp(){try{for(const c of Object.values(G.cities)){if(c.owner==='player')continue;const m=garCap(c);if(c.soldiers>m)c.soldiers=m;}}catch(e){}}
{const _ms=monthlyStock;monthlyStock=function(){const r=_ms.apply(this,arguments);garClamp();return r;};}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{if(r&&typeof r.then==='function')r.then(garClamp);else garClamp();}catch(e){}setTimeout(garClamp,1500);return r;};}
setInterval(()=>{try{if(typeof G!=='undefined'&&G&&G.cities)garClamp();}catch(e){}},4000);
/* ===== 타이틀: 새로 시작 · 불러오기(저장 칸은 그 안에) · 종료 ===== */
{const _rt=renderTitle;renderTitle=function(){const r=_rt.apply(this,arguments);try{const el=$('#title-slots');const btns=el.querySelectorAll('[data-load]');const has=btns.length>0;
  const box=document.createElement('div');box.id='title-loadbox';box.hidden=true;box.style.cssText='display:flex;flex-direction:column;gap:6px;max-height:42vh;overflow:auto;margin-top:6px';
  btns.forEach(b=>box.appendChild(b));if(!has)box.innerHTML='<p style="opacity:.75;margin:4px 0">저장된 게임이 없다.</p>';
  const back=document.createElement('button');back.className='btn';back.textContent='← 닫기';back.addEventListener('click',()=>{box.hidden=true;menu.hidden=false;});box.appendChild(back);
  const menu=document.createElement('div');menu.style.cssText='display:flex;flex-direction:column;gap:8px';
  const lb=document.createElement('button');lb.className='btn';lb.id='t-load';lb.textContent='불러오기'+(has?` (${btns.length})`:'');lb.addEventListener('click',()=>{try{sfx('click');}catch(e){}menu.hidden=true;box.hidden=false;});
  const qb=document.createElement('button');qb.className='btn';qb.id='t-quit';qb.textContent='종료';qb.addEventListener('click',quitGame);
  menu.appendChild(lb);menu.appendChild(qb);el.innerHTML='';el.appendChild(menu);el.appendChild(box);}catch(e){console.error(e);}return r;};}
function quitGame(){try{AUD&&AUD.bgm&&AUD.bgm(null);}catch(e){}try{window.close();}catch(e){}
  setTimeout(()=>{if(document.getElementById('quit-ov'))return;const o=document.createElement('div');o.id='quit-ov';o.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b0907;color:#e9dcc0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font:600 22px/1.6 serif;text-align:center;padding:16px';
   o.innerHTML='<div style="font-size:40px;letter-spacing:.2em">시간여행조선전</div><div>게임을 마쳤다. 이 창(탭)을 닫으면 된다.</div><button class="btn" id="quit-back" style="font-size:16px">다시 처음 화면으로</button>';document.body.appendChild(o);
   document.getElementById('quit-back').addEventListener('click',()=>{o.remove();try{showScreen('title');}catch(e){}});},150);}
// 게임 안 설정 창에도 "처음 화면으로 · 종료"
{const _sw=settingsWin;settingsWin=function(){const r=_sw.apply(this,arguments);try{setTimeout(()=>{const w=document.getElementById('win');if(!w||w.querySelector('#set-quit'))return;const d=document.createElement('div');d.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:10px';
  d.innerHTML='<button class="mini-btn" id="set-title">처음 화면으로</button><button class="mini-btn" id="set-quit">게임 종료</button>';(w.querySelector('.win-body')||w).appendChild(d);
  d.querySelector('#set-title').addEventListener('click',async()=>{const k=await ask('저장하지 않은 진행은 사라진다. 처음 화면으로 갈까?',['간다','그만둔다']);if(k===0){closeWin();showScreen('title');}});
  d.querySelector('#set-quit').addEventListener('click',async()=>{const k=await ask('저장하지 않은 진행은 사라진다. 게임을 끝낼까?',['끝낸다','그만둔다']);if(k===0){closeWin();quitGame();}});},50);}catch(e){}return r;};}
try{if(!document.getElementById('title').hidden)renderTitle();}catch(e){}
/* ===== 전투는 늘 3D. 2D 전투는 치트 모드에서만 고를 수 있다 ===== */
/* PC는 3D, 안드로이드·아이폰은 2D (치트 모드에선 설정 칸으로 바꿀 수 있다) */
window.IS_MOBILE=(function(){try{const u=navigator.userAgent||'';return /Android|iPhone|iPad|iPod|Mobile/i.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}catch(e){return false;}})();
view3d=function(){try{if(typeof cheatOn==='function'&&cheatOn()&&G.settings&&typeof G.settings.view3d==='boolean')return G.settings.view3d;}catch(e){}return !window.IS_MOBILE;};
// 3D 그림을 미리 불러 둔다 (전투가 2D로 떨어지지 않게)
setTimeout(function pre(){try{if(window.IS_MOBILE)return;if(typeof T3!=='undefined'&&T3.st!=='ready'&&T3.st!=='loading'&&typeof t3Load==='function')t3Load(()=>{});}catch(e){}},1500);
// 전투 직전에도 3D가 준비 안 됐으면 불러올 때까지 잠깐 기다린다
{const _vb=vsBattle;vsBattle=async function(opt){try{if(view3d()&&typeof T3!=='undefined'&&T3.st!=='ready'&&typeof t3Load==='function'){if(T3.st!=='loading')t3Load(()=>{});for(let k=0;k<60&&T3.st==='loading';k++)await new Promise(r=>setTimeout(r,250));}}catch(e){}return _vb.apply(this,arguments);};}
// 설정 창의 「3D 전장」 칸은 치트 모드에서만 보인다
{const _sw2=settingsWin;settingsWin=function(){const r=_sw2.apply(this,arguments);setTimeout(()=>{try{const c=document.getElementById('st-3d');if(c){const l=c.closest('label')||c.parentElement;if(!(typeof cheatOn==='function'&&cheatOn())){l.style.display='none';}else l.lastChild&&(l.lastChild.textContent=' 3D 전장 (PC 3D · 폰 2D가 기본 — 치트 모드에서만 바꿈)');}}catch(e){}},60);return r;};}
// 치트 상자에 「3D/2D 전투」 바꾸기 칸 (다른 손질이 화면 칸을 지워도 여기서는 보인다)
{const _sw3=settingsWin;settingsWin=function(){const r=_sw3.apply(this,arguments);setTimeout(()=>{try{if(!(typeof cheatOn==='function'&&cheatOn()))return;const box=document.getElementById('st-cheatbox');if(!box||document.getElementById('st-3dc'))return;const d=document.createElement('label');d.style.cssText='display:flex;gap:6px;align-items:center;margin-top:6px';d.innerHTML=`<input type="checkbox" id="st-3dc"${view3d()?' checked':''}> 3D 전투 (끄면 2D · 기본: PC 3D, 폰 2D)`;box.appendChild(d);d.querySelector('input').addEventListener('change',e=>{if(!G.settings)G.settings={};G.settings.view3d=e.target.checked;try{T3.key=null;}catch(_){}toast(e.target.checked?'3D 전투':'2D 전투');});}catch(e){}},80);return r;};}
/* ===== 지도 소식: 누가 어디를 점령하면, 왜구·외적이 쳐들어오면 전체 지도에서 보여준다 ===== */
const MNEWS={on:false,t0:0,chg:[],fleets:[],armies:[],focus:[]};let MN_G=null,MN_OWN=null,MN_NAMES=null;
function mnSnap(){const o={};for(const c of Object.values(G.cities))o[c.id]=c.owner;return o;}
function mnCityIn(line){if(!MN_NAMES||MN_NAMES.g!==G){MN_NAMES={g:G,L:Object.values(G.cities).filter(c=>c.name&&c.name.length>=2).sort((a,b)=>b.name.length-a.name.length)};}
  const out=[];let s=line;for(const c of MN_NAMES.L){const i=s.indexOf(c.name);if(i>=0){out.push(c);s=s.slice(0,i)+'□'.repeat(c.name.length)+s.slice(i+c.name.length);}}return out;}
const MN_SEA=/왜구|왜적|왜선|왜군|일본군|왜란|왜변|수적|해적|함대/,MN_INV=/침공|쳐들|침입|상륙|약탈|습격|왜란|왜변|몰려|출몰|공격|함락|난을/;
function mnSeaPos(c){// 도시 앞바다 (바다 쪽으로 밀어낸 자리)
  let best=null;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;for(const r of[0.35,0.6,0.9]){const lo=c.lon+Math.cos(a)*r,la=c.lat+Math.sin(a)*r*0.8;if(typeof isLand==='function'&&!isLand(lo,la)){if(!best||r<best.r)best={lo,la,r,a};break;}}}
  return best||{lo:c.lon+0.4,la:c.lat-0.5,r:0.6,a:-1.2};}
function mnSeaPt(c,a0,r0,r1){for(let k=0;k<12;k++){const a=a0+(Math.random()-0.5)*1.4,r=r0+Math.random()*(r1-r0);const lo=c.lon+Math.cos(a)*r,la=c.lat+Math.sin(a)*r*0.8;if(typeof isLand!=='function'||!isLand(lo,la))return[lo,la];}return null;}
const MN_SYM={japan:'倭',china:'淸',joseon:'朝',player:'朝'};
async function mapNews(){if(!G||!G.p||!G.cities||document.getElementById('game').hidden)return;
  if(MN_G!==G){MN_G=G;MN_OWN=mnSnap();}
  const lines=(G.news||[]).filter(l=>typeof l==='string'&&(l.startsWith('!')||l.startsWith('※'))).map(l=>'!'+l.replace(/^[!※]\s*/,''));const raids=(G._mnRaids||[]).splice(0);G._mnRaids=[];const chg=[];
  for(const c of Object.values(G.cities)){const o=MN_OWN[c.id];if(o!==undefined&&o!==c.owner)chg.push({c,from:o,to:c.owner});}
  MN_OWN=mnSnap();
  const fleets=[],armies=[],cap=[];const seen=new Set();
  const ivL=l=>(typeof INVASIONS!=='undefined'?INVASIONS:[]).some(iv=>l.startsWith(`!${iv.n}! `));for(const l of lines){if(MN_SEA.test(l)&&MN_INV.test(l)&&!ivL(l)&&!/함락|점령|되찾|빼앗/.test(l)){let cs=mnCityIn(l).filter(c=>c.port);if(!cs.length){const ks=Object.values(G.cities).filter(c=>c.port&&c.nation==='joseon'&&c.lat<35.6);cs=ks.length?[ks.sort((a,b)=>b.lon-a.lon)[0]]:[];}
      for(const c of cs.slice(0,2)){if(seen.has(c.id))continue;seen.add(c.id);const sp=mnSeaPos(c);const n=/왜란|일본군|왜군|함대/.test(l)?10:6;for(let i=0;i<n;i++){const st=mnSeaPt(c,sp.a,0.55,1.9);if(!st)continue;fleets.push({c,lo0:st[0],la0:st[1],lo1:sp.lo+(Math.random()-0.5)*0.25,la1:sp.la+(Math.random()-0.5)*0.2,d:Math.random()*0.4,sym:/수적|해적/.test(l)?'寇':'倭',col:'#8a1a1a'});}cap.push(l);}}
    for(const iv of (typeof INVASIONS!=='undefined'?INVASIONS:[]))if(l.startsWith(`!${iv.n}! `)){const p=iv.path.map(id=>G.cities[id]).filter(Boolean);const c0=p[0];if(!c0)continue;
      for(let i=0;i<14;i++){const c=p[Math.min(p.length-1,Math.floor(i/5))];armies.push({lo:c.lon+(Math.random()-0.5)*0.6,la:c.lat+(Math.random()-0.5)*0.45,col:nationColor(iv.nation),sym:iv.nation==='japan'?'倭':'淸',d:Math.random()*0.5});}
      if(iv.nation==='japan'){const sp=mnSeaPos(c0);for(let i=0;i<12;i++){const st=mnSeaPt(c0,sp.a,0.7,2.2);if(!st)continue;fleets.push({c:c0,lo0:st[0],la0:st[1],lo1:sp.lo+(Math.random()-0.5)*0.35,la1:sp.la+(Math.random()-0.5)*0.25,d:Math.random()*0.4,sym:'倭',col:nationColor('japan')});}}
      cap.push(l);}}
  for(const rd of raids){const c=G.cities[rd.to];const T=THREATS[rd.k];if(!c||!T)continue;const cap0=`${jo(T.n,'이')} ${jo(c.name,'을')} 습격했다${rd.def?' — 물리쳤다':''}`;
    if(T.sea){if(seen.has(c.id))continue;seen.add(c.id);const sp=mnSeaPos(c);for(let i=0;i<7;i++){const st=mnSeaPt(c,sp.a,0.55,1.8);if(!st)continue;fleets.push({c,lo0:st[0],la0:st[1],lo1:sp.lo+(Math.random()-0.5)*0.25,la1:sp.la+(Math.random()-0.5)*0.2,d:Math.random()*0.4,sym:T.sym,col:T.col});}cap.push('!'+cap0);}
    else if(/jurchen|mongol/.test(rd.k)){for(let i=0;i<8;i++)armies.push({lo:c.lon+(Math.random()-0.5)*0.7,la:c.lat+0.2+Math.random()*0.5,col:T.col,sym:T.sym,d:Math.random()*0.5});cap.push('!'+cap0);}}
  if(fleets.length&&typeof threats==='function'){const fc=fleets.filter(f=>f.c).map(f=>f.c);let nth=0;for(const th of threats())if(THREATS[th.k]&&THREATS[th.k].sea&&nth<3&&fc.some(c=>{const[lo,la]=threatPos(th);return Math.hypot(lo-c.lon,la-c.lat)<3;})){nth++;const[lo,la]=threatPos(th);for(let i=0;i<3;i++)fleets.push({c:null,lo0:lo+(Math.random()-0.5)*0.3,la0:la+(Math.random()-0.5)*0.25,lo1:lo+(Math.random()-0.5)*0.3,la1:la+(Math.random()-0.5)*0.25,d:0,sym:THREATS[th.k].sym,col:THREATS[th.k].col});}}
  const ch=chg.slice(0,10);for(const x of ch){for(let i=0;i<4;i++){const a=Math.random()*6.28,r=0.12+Math.random()*0.3;armies.push({lo:x.c.lon+Math.cos(a)*r,la:x.c.lat+Math.sin(a)*r*0.8,col:nationColor(x.to),sym:MN_SYM[x.to]||'軍',d:0.3+Math.random()*0.6});}}
  if(!ch.length&&!fleets.length&&!armies.length)return;
  for(const x of ch){const l=lines.find(s=>s.includes(x.c.name));if(l&&!cap.includes(l))cap.push(l);}
  // 카메라를 사건 자리에 맞춘다
  const pts=[];for(const x of ch)pts.push(cityXY(x.c));for(const f of fleets){pts.push([wx(f.lo0),wy(f.la0)]);}for(const a of armies)pts.push([wx(a.lo),wy(a.la)]);
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const cvW=(CV&&CV.clientWidth)||innerWidth,cvH=(CV&&CV.clientHeight)||innerHeight;
  const stl=document.getElementById('still');const svS=stl?stl.hidden:true;if(stl)stl.hidden=true;const wn=document.getElementById('win');const svW=wn?wn.hidden:true;if(wn)wn.hidden=true;const sv={x:CAM.x,y:CAM.y,z:CAM.z,mode:UI.mode};UI.mode='map';try{refresh();}catch(e){}
  const tz=clamp(Math.min(cvW/((x1-x0)+90),cvH*0.7/((y1-y0)+90)),2.2,11);const tx=(x0+x1)/2,ty=(y0+y1)/2+18/tz;
  Object.assign(MNEWS,{on:true,t0:performance.now(),chg:ch,fleets,armies});
  const from={x:CAM.x,y:CAM.y,z:CAM.z};const T0=performance.now();await new Promise(res=>{const st=()=>{const f=Math.min(1,(performance.now()-T0)/900),e=f<0.5?2*f*f:1-Math.pow(-2*f+2,2)/2;CAM.x=from.x+(tx-from.x)*e;CAM.y=from.y+(ty-from.y)*e;CAM.z=from.z+(tz-from.z)*e;if(f<1)requestAnimationFrame(st);else res();};st();});
  MNEWS.t0=performance.now();try{sfx(fleets.length||armies.length?'battle':'victory');}catch(e){}
  try{const jp=fleets.some(f=>f.sym==='倭')||armies.some(x=>x.sym==='倭')||ch.some(x=>x.to==='japan');const qg=armies.some(x=>x.sym==='淸'||x.sym==='女')||ch.some(x=>x.to==='china'&&G.y>=1616);const k=jp?'japan':qg?'qing':null;
    if(k&&typeof AUD!=='undefined'&&AUD.on!==false){const u=!/claude|anthropic/i.test(location.hostname)?'snd/thug_'+k+'.webm':(k==='japan'?'/_blob/870e35d64ee58da16eae1b3b6e7f11fc':'/_blob/5eb706b001031b545ad4bc15c904f77f');const au=new Audio(u);au.volume=0.95;setTimeout(()=>{au.play().catch(()=>{});try{AUD.duck&&AUD.duck(au,500);}catch(e){}},500);MNEWS.voice=k;}}catch(e){}
  const box=document.createElement('div');box.id='mnews-box';box.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9000;max-width:min(720px,92vw);background:rgba(28,20,12,.92);color:#f1e6cc;border:2px solid #c9a24a;border-radius:10px;padding:12px 16px;font:15px/1.55 "Gowun Batang",serif;box-shadow:0 6px 24px rgba(0,0,0,.5);cursor:pointer';
  const own=x=>x==='player'?(G.p.name||'나'):nationName(x);
  const chHtml=ch.map(x=>`<div>⚑ <b style="color:${nationColor(x.to)}">${own(x.to)}</b> → <b>${x.c.name}</b> 점령 <small style="opacity:.7">(전 주인: ${own(x.from)})</small></div>`).join('');
  const lnHtml=[...new Set(cap)].slice(0,4).map(l=>`<div>${l.slice(1)}</div>`).join('');
  box.innerHTML=`<div style="font-weight:700;color:#f4d36b;margin-bottom:4px">지도 소식</div>${lnHtml}${chHtml}${fleets.length?`<div style="color:#ff9a8a">⚓ 바다에 적의 배 ${fleets.length}척이 보인다</div>`:''}${armies.length?`<div style="color:#ff9a8a">⚑ 군대 깃발 ${armies.length}개</div>`:''}<div style="opacity:.6;font-size:12px;margin-top:4px">누르면 넘어간다</div>`;
  document.body.appendChild(box);
  await new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;removeEventListener('keydown',kd);box.remove();res();};const kd=e=>{if(e.key==='Enter'||e.key===' '||e.key==='Escape')fin();};setTimeout(()=>{box.onclick=fin;addEventListener('keydown',kd);},400);setTimeout(fin,20000);});
  MNEWS.on=false;if(stl)stl.hidden=svS;if(wn)wn.hidden=svW;CAM.x=sv.x;CAM.y=sv.y;CAM.z=sv.z;UI.mode=sv.mode;try{refresh();}catch(e){}}
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);if(!MNEWS.on||!G||!G.p)return r;try{const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);const k=1/CAM.z;const t=performance.now(),el=(t-MNEWS.t0)/1000;
  for(const x of MNEWS.chg){const[cx,cy]=cityXY(x.c);const pr=(el*1.2)%1;const col=nationColor(x.to);g.strokeStyle=col;g.globalAlpha=1-pr;g.lineWidth=3*k;g.beginPath();g.arc(cx,cy,(14+pr*40)*k,0,7);g.stroke();g.globalAlpha=1;
    const fl=Math.min(1,el/1.2);const fc=fl<0.5?nationColor(x.from):col;const sx=Math.abs(Math.cos(fl*Math.PI));g.strokeStyle='#2a1a10';g.lineWidth=2*k;g.beginPath();g.moveTo(cx,cy-8*k);g.lineTo(cx,cy-44*k);g.stroke();g.fillStyle=fc;g.fillRect(cx,cy-44*k,24*k*Math.max(0.1,sx),15*k);g.strokeRect(cx,cy-44*k,24*k*Math.max(0.1,sx),15*k);
    const lb=`${x.to==='player'?(G.p.name||'나'):nationName(x.to)} 점령`;g.font=`700 ${12*k}px "Gowun Batang",serif`;const tw=g.measureText(lb).width;g.fillStyle='rgba(20,12,6,.85)';g.fillRect(cx-tw/2-4*k,cy-62*k,tw+8*k,16*k);g.fillStyle='#f4d36b';g.textAlign='center';g.textBaseline='middle';g.fillText(lb,cx,cy-54*k);}
  for(const f of MNEWS.fleets){const k=1.7/CAM.z;const p=clamp((el-f.d)/3.2,0,1),e=1-Math.pow(1-p,2);const lo=f.lo0+(f.lo1-f.lo0)*e,la=f.la0+(f.la1-f.la0)*e;const x=wx(lo),y=wy(la);const bob=Math.sin(t/300+f.lo0*9)*1.2*k;const dir=f.lo1>=f.lo0?1:-1;
    g.fillStyle='rgba(235,248,255,.35)';g.beginPath();g.ellipse(x-dir*9*k,y+3*k,12*k,3*k,0,0,7);g.fill();
    g.fillStyle='#4a2c16';g.beginPath();g.moveTo(x-11*k,y-2*k+bob);g.lineTo(x+11*k,y-2*k+bob);g.lineTo(x+7*k,y+4*k+bob);g.lineTo(x-7*k,y+4*k+bob);g.closePath();g.fill();
    g.fillStyle='#efe4c8';g.fillRect(x-5*k,y-17*k+bob,10*k,13*k);g.strokeStyle='#2a1a10';g.lineWidth=1*k;g.strokeRect(x-5*k,y-17*k+bob,10*k,13*k);g.fillStyle=f.col;g.font=`700 ${9*k}px serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(f.sym,x,y-10.5*k+bob);}
  for(const a of MNEWS.armies){const k=1.5/CAM.z;const p=clamp((el-a.d)/0.6,0,1);if(p<=0)continue;const x=wx(a.lo),y=wy(a.la)-elevAt(a.lo,a.la)*MAP.EH;const wv=Math.sin(t/220+a.lo*7)*2*k;g.globalAlpha=p;g.strokeStyle='#2a1a10';g.lineWidth=1.6*k;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-24*k);g.stroke();g.fillStyle=a.col;g.beginPath();g.moveTo(x,y-24*k);g.lineTo(x+15*k,y-22*k+wv);g.lineTo(x+14*k,y-12*k+wv);g.lineTo(x,y-13*k);g.closePath();g.fill();g.lineWidth=1*k;g.stroke();g.fillStyle='#fff';g.font=`700 ${8*k}px serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(a.sym,x+7*k,y-18*k+wv*0.5);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x,y,4*k,1.5*k,0,0,7);g.fill();g.globalAlpha=1;}
  g.setTransform(1,0,0,1,0,0);}catch(e){console.error(e);}return r;};}
/* 1126 사용자: 지도 탐색 중 전쟁 소식(mapNews) 끔 — 남의 싸움은 한 달 보고(recordReport)에만 */{const _fn=flushNews;const WAR=/공격|침공|쳐들어|함락|점령|빼앗|쳐부|격퇴|물리쳤|침입|약탈|노략/;flushNews=async function(){try{if(G&&G.news&&G.news.length){const mine=Object.values(G.cities||{}).filter(c=>c.owner==='player').map(c=>c.name);const hold=[];G.news=G.news.filter(l=>{if(typeof l!=='string'||!WAR.test(l))return true;if(/우리|나의|내 |주인공/.test(l)||mine.some(n=>n&&l.includes(n)))return true;hold.push(l);return false;});if(hold.length&&typeof recordReport==='function')recordReport(hold);}}catch(e){console.error(e);}return _fn.apply(this,arguments);};}
setInterval(()=>{try{if(typeof G!=='undefined'&&G&&G.cities&&MN_G!==G){MN_G=G;MN_OWN=mnSnap();}}catch(e){}},700);

// 위협이 고을에 닿으면 지도 소식에 쓰도록 적어 둔다 (습격 소식은 한달 결산으로 넘어가 G.news 에 남지 않는다)
{const _th2=threatHit;threatHit=function(th){const c=G.cities&&G.cities[th.to];const s0=c?c.soldiers:0;const r=_th2.apply(this,arguments);try{const T=THREATS[th.k];if(T&&(T.sea||/jurchen|mongol/.test(th.k))){(G._mnRaids=G._mnRaids||[]).push({to:th.to,k:th.k,def:c&&c.soldiers>s0*0.75&&s0>0});}}catch(e){}return r;};}
/* 한양을 얻다 CG: 도모 3D 그림 (남자 주인공 K1 · 여자 주인공 K2) — 면류관을 쓴 새 임금 */
hanyangCG=function(){return new Promise(res=>{const f=G&&G.p&&G.p.sex==='f';const loc=!/claude|anthropic/i.test(location.hostname);
  const src=loc?('img/hanyang_cg_'+(f?'f':'m')+'.jpg'):(f?'/_blob/ec3d02bbcbd33eee946e2fd4dd1c7c29':'/_blob/3c8a86068c16ac9314deb70521d32acb');
  const d=document.createElement('div');d.id='hy-cg';
  d.innerHTML=`<style>#hy-cg{position:fixed;inset:0;z-index:9999;background:#000;overflow:hidden;opacity:0;transition:opacity 1.2s}#hy-cg.on{opacity:1}
   #hy-cg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:hyz 16s ease-out forwards}@keyframes hyz{from{transform:scale(1.14) translateY(2%)}to{transform:scale(1)}}
   #hy-cg .tx{position:absolute;left:0;right:0;bottom:9%;text-align:center;color:#fff3d6;font:600 clamp(18px,3vw,34px)/1.6 serif;text-shadow:0 2px 12px #000,0 0 30px #000;padding:0 16px;opacity:0;animation:hyt 2s 1.6s forwards}
   #hy-cg .sb{display:block;font-size:.55em;opacity:.85;margin-top:8px}@keyframes hyt{to{opacity:1}}#hy-cg .bars:before,#hy-cg .bars:after{content:'';position:absolute;left:0;right:0;height:8%;background:#000}#hy-cg .bars:before{top:0}#hy-cg .bars:after{bottom:0}</style>
   <img src="${src}" alt=""><div class="bars"></div>
   <div class="tx">드디어 한양의 성문에 새 깃발이 올랐다.<br>${jo(G.p.name||'나','이')} 면류관을 쓰고 새 임금이 되었다.<span class="sb">— 아무 곳이나 누르면 계속 —</span></div>`;
  document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));try{sfx('victory');}catch(e){}
  setTimeout(()=>{d.addEventListener('click',()=>{d.style.opacity=0;setTimeout(()=>{d.remove();res();},900);});},1500);});};

/* ==================== 월초 회의 · 임무 · 도장 가르침 ==================== */
(function(){
// ---- 임무 진행 세기 ----
function MS(){const p=G.p;if(!p.mis)p.mis={cur:{},merit:{},log:[],cnt:{fight:0,issue:0,visit:{}}};if(!p.mis.cnt)p.mis.cnt={fight:0,issue:0,visit:{}};return p.mis;}
{const _f=fight;fight=async function(){const w=await _f.apply(this,arguments);try{if(w&&G&&G.p)MS().cnt.fight++;}catch(e){}return w;};}
if(typeof hrBattle==='function'){const _h=hrBattle;hrBattle=async function(){const r=await _h.apply(this,arguments);try{if(r&&r.win&&G&&G.p)MS().cnt.fight++;}catch(e){}return r;};}
function hookIssues(){try{for(const c of Object.values(G.cities)){const a=c.issues;if(!a||a.__mh)continue;Object.defineProperty(a,'__mh',{value:1});Object.defineProperty(a,'splice',{value:function(){if(G&&G.p&&arguments[1]>0)MS().cnt.issue++;return Array.prototype.splice.apply(this,arguments);}});}}catch(e){}}
{const _pd=passDays;passDays=async function(){hookIssues();const r=await _pd.apply(this,arguments);try{const m=MS();m.cnt.visit[G.p.city]=1;hookIssues();}catch(e){}return r;};}
// ---- 누가 나에게 임무를 주나 ----
function orgs(){const p=G.p,L=[];if(G.king)return L;if(p.rank>=2)L.push('court');else if(p.rank===1)L.push('gwana');try{if(G.y>=1860&&dh().r>=1)L.push('dh');}catch(e){}return L;}
const ORGN={court:'조정',gwana:'관아',dh:'동학'};
const BOSS={court:()=>['승지',`한양 조정 조회 — ${G.qRegent?'수렴청정 — 대신들이 발 앞에 모인다':RANKS[G.p.rank].n+' 이상 벼슬아치가 모인다'}`],gwana:()=>{const c=G.cities[G.p.home&&G.p.home[0]]||G.cities[G.p.city];return['사또',`${c?c.name:''} 관아 월초 회의 — 향리들이 모인다`];},dh:()=>[(DH_RANKS[Math.min(5,dh().r+1)]||'접주'),'동학 월초 모임 — 접소에 교도들이 모인다']};
function nearCities(f,n){const me=G.cities[G.p.city];if(!me)return[];return Object.values(G.cities).filter(c=>c.id!==me.id&&f(c)).map(c=>[c,Math.hypot(c.lon-me.lon,c.lat-me.lat)]).sort((a,b)=>a[1]-b[1]).slice(0,n).map(x=>x[0]);}
function makeMission(org){const p=G.p,m=MS();const rk=Math.max(1,p.rank||1);const T=[];
  const near=nearCities(c=>org==='dh'?(['전라','충청'].includes(c.prov)):c.owner==='joseon',8);
  if(near.length)T.push(()=>{const c=pick(near);return{k:'visit',cid:c.id,t:org==='dh'?`${c.name}에 가서 포교한다 (그 고을에서 하루 이상 머문다)`:`${c.name} 고을을 시찰하고 온다 (그 고을에서 하루 이상 머문다)`};});
  T.push(()=>{const n=org==='dh'?150*Math.max(1,dh().r):org==='court'?200*rk:120;return{k:'pay',n,t:org==='dh'?`군자금 ${fmt(n)}냥을 모아 바친다`:`세곡·상납금 ${fmt(n)}냥을 바친다`};});
  T.push(()=>({k:'fight',n:1,t:org==='dh'?'탐관오리의 앞잡이나 도적을 한 번 무찌른다 (싸움 1번 이기기)':'도적·왜구를 한 번 토벌한다 (싸움 1번 이기기)'}));
  if(org!=='dh')T.push(()=>({k:'issue',n:2,t:'백성의 민원을 2건 해결한다 (어느 고을 관아든)'}));
  const o=pick(T)();o.org=org;o.y=G.y;o.mo=G.m;o.f0=m.cnt.fight;o.i0=m.cnt.issue;o.paid=0;m.cnt.visit={};o.done=false;return o;}
function prog(o){const m=MS();if(o.k==='visit')return m.cnt.visit[o.cid]||o.done?1:0;if(o.k==='pay')return Math.min(1,o.paid/o.n);if(o.k==='fight')return Math.min(1,(m.cnt.fight-o.f0)/o.n);if(o.k==='issue')return Math.min(1,(m.cnt.issue-o.i0)/o.n);return 0;}
function progTxt(o){const m=MS();if(o.k==='visit')return prog(o)>=1?'다녀왔다':'아직';if(o.k==='pay')return`${fmt(o.paid)}/${fmt(o.n)}냥`;if(o.k==='fight')return`${Math.min(o.n,m.cnt.fight-o.f0)}/${o.n}번`;if(o.k==='issue')return`${Math.min(o.n,m.cnt.issue-o.i0)}/${o.n}건`;return'';}
async function promoteBy(org){const p=G.p;if(org==='dh'){const d=dh();if(d.r<5){d.r++;try{dhDosul();}catch(e){}await say(`임무를 거듭 해낸 공으로 동학 안에서 「${DH_RANKS[d.r]}」 자리에 올랐다!`,npcOf('교주'));}return;}
  if(p.rank>=7)return;const nx=RANKS[p.rank+1];p.fame=Math.max(p.fame,nx.fame);p.rank++;sfx('gong');try{voice('royal');}catch(e){}await say(`임무를 거듭 훌륭히 해낸 공을 높이 사 ${jo(p.name,'을')} ${nx.n}에 제수한다.`,npcOf('승지'));
  if(nx.cities){const cand=Object.values(G.cities).filter(c=>c.owner==='joseon'&&c.size<=nx.maxSize&&c.id!=='hanyang').map(c=>[c,findPath(p.city,c.id)]).filter(x=>x[1]).sort((a,b)=>a[1].days-b[1].days);if(cand.length){const c=cand[0][0];c.owner='player';applyTech(c);await say(`${c.name}의 수령으로 나간다. 관아에서 다스릴 수 있다.`);}}}
async function judge(o){const p=G.p,m=MS();const ok=prog(o)>=1;const rk=Math.max(1,p.rank||1);
  if(ok){const fg=org2fame(o.org);const money=o.org==='court'?60*rk:o.org==='gwana'?50:30;p.fame+=fg;p.money+=money;m.merit[o.org]=(m.merit[o.org]||0)+1;m.log.unshift(`${G.y}.${G.m} ${ORGN[o.org]}: 해냈다 (명성 +${fg}, 상 ${money}냥)`);
    await say(`지난달 맡긴 일 「${o.t}」을 잘 해냈다. 명성 +${fg}, 상으로 ${fmt(money)}냥을 내린다.`,npcOf(BOSS[o.org]()[0]));
    if(m.merit[o.org]>=3){m.merit[o.org]=0;await promoteBy(o.org);}}
  else{const fl=8+rk*2;p.fame=Math.max(0,p.fame-fl);m.merit[o.org]=Math.max(0,(m.merit[o.org]||0)-1);if(o.paid>0){}m.log.unshift(`${G.y}.${G.m} ${ORGN[o.org]}: 소홀했다 (명성 -${fl})`);
    try{if(o.org!=='dh'){const top=Object.entries(G.favor||{}).sort((a,b)=>b[1]-a[1])[0];if(top)G.favor[top[0]]=Math.max(0,G.favor[top[0]]-3);}}catch(e){}
    await say(`「${o.t}」 — 맡긴 일을 소홀히 했구나! 명성 -${fl}.`,npcOf(BOSS[o.org]()[0]));}
  m.log=m.log.slice(0,24);}
function org2fame(org){const rk=Math.max(1,G.p.rank||1);return org==='dh'?10+dh().r*3:org==='court'?12+rk*3:10;}
async function myMeetings(){const p=G.p,m=MS();const key=G.y*12+G.m;if(m.key===key)return;m.key=key;
  for(const org of Object.keys(m.cur)){const o=m.cur[org];if(o)await judge(o);}m.cur={};
  for(const org of orgs()){const [boss,place]=BOSS[org]();const o=makeMission(org);m.cur[org]=o;sfx('gong');await say(`【${place}】 ${boss}: "${p.name}, 이달 그대가 맡을 일이다 — ${o.t}. 다음 달 초 회의에서 결과를 따지겠다."`,npcOf(boss));}
  refresh();}
// ---- 월초에 회의를 꼭 연다 (바쁘면 기다렸다가) ----
let Q=0;function runQ(){if(!Q)return;if(!G||!G.p){Q=0;return;}if(UI.busy||!$('#msg').hidden){setTimeout(runQ,700);return;}
  Q=0;UI.busy=true;(async()=>{try{await myMeetings();}catch(e){console.error(e);}finally{UI.busy=false;}
    if(owned().length||G.ret.length){const key=G.y*12+G.m;if(!G.council||G.council.shownKey!==key)councilWin();}})();}
{const _ms=monthlyStock;monthlyStock=function(){_ms.apply(this,arguments);try{if(G&&G.p){Q=1;setTimeout(runQ,150);}}catch(e){}};}
// ---- 내 집 회의: 가신 임무 결과 · 포상 · 문책 ----
Object.assign(ORD,{recruit:'징병',trade:'장사·물자 조달'});
const OST={develop:'int',conquer:'tac',found:'cra',patrol:'str',recruit:'cha',trade:'biz'};
{const _om=ordersMonthly;ordersMonthly=function(){_om.apply(this,arguments);try{for(const r of G.ret){const o=r.order;if(!o||o.k==='none'){r.last=null;continue;}const c=o.cid&&G.cities[o.cid];
    if(o.k==='recruit'&&c&&c.owner==='player'){const n=Math.round(40+rS(r,'cha')*1.5+rS(r,'str'));c.soldiers=(c.soldiers||0)+n;G.news.push(`${jo(r.n,'이')} ${c.name}에서 군사 ${n}명을 모았다`);}
    if(o.k==='trade'){const g=Math.round(80+rS(r,'biz')*4+R(0,120));G.p.money+=g;G.news.push(`${jo(r.n,'이')} 장사로 ${fmt(g)}냥을 벌어 왔다`);}
    const v=rS(r,OST[o.k]||'int')+(r.loy||50)/2+R(0,60);const ok=v>=75;r.fame=r.fame||0;
    if(ok){r.fame+=4;r.loy=Math.min(100,(r.loy||50)+1);r.last={k:o.k,ok:1};}else{r.fame=Math.max(0,r.fame-5);r.loy=Math.max(0,(r.loy||50)-1);r.last={k:o.k,ok:0};G.news.push(`${jo(r.n,'이')} 「${ORD[o.k]}」 임무를 소홀히 했다 (명성 -5)`);}}}catch(e){console.error(e);}};}
{const _cw=councilWin;councilWin=function(){const r=_cw.apply(this,arguments);try{const key=G.y*12+G.m;if(G.council)G.council.shownKey=key;const w=$('#win');const home=(G.p.home||[]).map(id=>G.cities[id]).filter(Boolean)[0];
  const h=w.querySelector('h4');if(h&&!w.querySelector('#mtg-res')){const L=G.ret.filter(r=>r.last);
    h.insertAdjacentHTML('beforebegin',`<p class="note" id="mtg-res">회의 자리: <b>${home?home.name+' 내 집':'내 처소'}</b> — 대장이 가신마다 임무를 맡기고, 지난달 결과를 따진다.</p>${L.length?`<h4>지난달 임무 결과</h4><table class="tbl">${L.map(r=>`<tr><td><b>${r.n}</b> · ${ORD[r.last.k]||r.last.k} — ${r.last.ok?'<b style="color:#2a7a3a">해냈다</b>':'<b style="color:#b03020">소홀했다</b>'}<br><small>명성 ${r.fame||0} · 충성 ${r.loy}</small></td><td>${r.last.ok?`<button data-rw="${r.id}"${G.p.money<100?' disabled':''}>포상 100냥 (충성 +6)</button>`:`<button data-pn="${r.id}">문책 (충성 -3, 다음 달 분발)</button>`}</td></tr>`).join('')}</table>`:''}`);
    w.querySelectorAll('[data-rw]').forEach(b=>b.addEventListener('click',()=>{const x=G.ret.find(q=>String(q.id)===b.dataset.rw);if(!x||G.p.money<100)return;G.p.money-=100;x.loy=Math.min(100,(x.loy||50)+6);x.fame=(x.fame||0)+2;x.last=null;sfx('coins');toast(`${x.n}에게 상을 내렸다`);refresh();councilWin();}));
    w.querySelectorAll('[data-pn]').forEach(b=>b.addEventListener('click',()=>{const x=G.ret.find(q=>String(q.id)===b.dataset.pn);if(!x)return;x.loy=Math.max(0,(x.loy||50)-3);x.st&&(x.st.tac=Math.min(100,(x.st.tac||30)+0.5));x.last=null;toast(`${jo(String(x.n==null?'':x.n),'을')} 꾸짖었다`);councilWin();}));}}catch(e){console.error(e);}return r;};}
// ---- 임무 창 ----
function missionWin(){const m=MS();const cur=Object.values(m.cur||{});openWin('임무',`<p class="sub">윗사람이 월초 회의에서 맡긴 일이다. 해내면 명성과 상을 받고, 세 번 해내면 자리가 오른다. 소홀하면 명성이 깎인다.</p>
  ${cur.length?`<table class="tbl">${cur.map(o=>`<tr><td><b>${ORGN[o.org]}</b> — ${o.t}<br><small>진행: ${progTxt(o)} · 공 ${m.merit[o.org]||0}/3</small></td><td>${o.k==='pay'&&o.paid<o.n?`<button data-pay="${o.org}"${G.p.money<o.n-o.paid?' disabled':''}>${fmt(o.n-o.paid)}냥 바치기</button>`:prog(o)>=1?'<b style="color:#2a7a3a">다 했다</b>':''}</td></tr>`).join('')}</table>`:`<p class="note">지금 맡은 임무가 없다. ${G.p.rank<1?'향리(관아)나 벼슬에 오르거나 동학에 들면 월초 회의에서 임무를 받는다.':'다음 달 초 회의에서 받는다.'}</p>`}
  ${G.ret.length?`<h4>가신들의 이달 임무</h4><table class="tbl">${G.ret.map(r=>`<tr><td><b>${r.n}</b> — ${ORD[(r.order||{}).k||'none']}${r.order&&r.order.cid&&G.cities[r.order.cid]?' · '+G.cities[r.order.cid].name:''}</td><td><small>명성 ${r.fame||0} · 충성 ${r.loy}</small></td></tr>`).join('')}</table><p><button id="mis-cw">내 집 월초 회의 열기</button></p>`:''}
  ${m.log.length?`<h4>지난 기록</h4><p class="note">${m.log.slice(0,10).join('<br>')}</p>`:''}`,w=>{
   w.querySelectorAll('[data-pay]').forEach(b=>b.addEventListener('click',()=>{const o=MS().cur[b.dataset.pay];const need=o.n-o.paid;if(G.p.money<need)return;G.p.money-=need;o.paid=o.n;sfx('coins');refresh();missionWin();}));
   const cw=w.querySelector('#mis-cw');cw&&cw.addEventListener('click',()=>councilWin());});}
window.missionWin=missionWin;
setTimeout(()=>{try{addCmd('임무',()=>missionWin());}catch(e){}},0);
// ---- 도장: 가르침 (내가 익힌 기술을 가신에게 전수) ----
function rsk(r){if(!r.skills)r.skills={};return r.skills;}
{const _rs=rS;rS=function(r,k){let v=_rs(r,k);if(r&&r.skills){for(const id in r.skills){const s=SK[id];if(!s)continue;const m=r.skills[id].m||0;if(k==='str'&&s.kind==='mu')v+=Math.round(m/25);else if(k==='int'&&s.kind==='do')v+=Math.round(m/25);else if(k==='tac')v+=Math.round(m/60);}}return v;};}
async function teach(c){const p=G.p;if(!G.ret.length){await say('가르칠 가신이 없다. 주막에서 사람을 들이자.');return;}const S=skills();const mine=Object.keys(S).filter(id=>SK[id]&&S[id].m>=30);
  if(!mine.length){await say('남에게 가르칠 만큼 익힌 기술이 없다. (성취도 30 이상인 기술만 가르칠 수 있다)');return;}
  const ri=await ask('누구를 가르칠까?',G.ret.map(r=>`${r.n} (무${rS(r,'str')} 지${rS(r,'int')} · 아는 기술 ${Object.keys(rsk(r)).length})`).concat(['그만둔다']));if(ri>=G.ret.length)return;const r=G.ret[ri];const K=rsk(r);
  const ok=id=>{const s=SK[id];if(K[id])return true;if(s.tier===1)return true;const prev=SKILLS.find(x=>x.cat===s.cat&&x.tier===s.tier-1);return prev&&K[prev.id]&&K[prev.id].m>=25;};
  const L=mine.filter(ok);if(!L.length){await say(`${r.n}에게는 지금 가르칠 수 있는 기술이 없다. (앞 단계 기술부터 가르쳐야 한다)`);return;}
  const si=await ask(`${r.n}에게 무엇을 전수할까? (열흘 · 기력 25)`,L.map(id=>`${SK[id].kind==='mu'?'무예':'도술'} 「${SK[id].n}」 — 내 성취 ${S[id].m}%${K[id]?` · ${r.n} ${K[id].m}%`:''}`).concat(['그만둔다']));if(si>=L.length)return;const id=L[si],s=SK[id];
  if(p.sta<25&&!(typeof cheatOn==='function'&&cheatOn())){await say('기력이 모자란다 (25 필요).');return;}
  await spend(10,25);const base=S[id].m*(0.45+(s.kind==='mu'?rS(r,'str'):rS(r,'int'))/200)+R(-5,5);
  if(!K[id]){K[id]={m:Math.round(clamp(base,8,S[id].m)),lv:1};await say(`도장에서 열흘 동안 ${r.n}에게 「${s.n}」${jo(s.n,'을').slice(s.n.length)} 가르쳤다. ${r.n}의 성취도 ${K[id].m}%`,{n:r.n,seed:r.seed||7,sex:r.sex||'m',age:r.age||30});}
  else{const old=K[id].m;K[id].m=Math.min(S[id].m,old+Math.max(3,Math.round((S[id].m-old)*0.4)));K[id].lv++;await say(`「${s.n}」을 거듭 가르쳤다. ${r.n}의 성취도 ${old}% → ${K[id].m}%`);}
  r.loy=Math.min(100,(r.loy||50)+2);p.fame+=1;refresh();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='dojo')A.push({l:'가르침',note:'가신에게 기술 전수',fn:()=>teach(c),note:'열흘 · 기력 25'/* 1207 C-017 실제 소요(spend(10,25))와 안내 일치 */});return A;};}
})();

/* ===== 처음 직업: 도술가(刀術家) — 도술(刀術) 네 기술을 처음부터 쓴다 ===== */
PROFS.push({id:'swordsman',n:'도술가',g:'무인',fixed:{str:88,hp:80},fields:[],d:'한자로 刀術家. 무예도보통지를 익힌 큰칼 검객. 도술(刀術) 네 기술(회오리참·회전참·무예도보통지·비결 최종참)을 처음부터 제한 없이 쓴다.'});
{const give=()=>{try{if(!G||!G.p||G.p.prof!=='swordsman'||G.p._swInit)return;G.p._swInit=1;const S=skills();for(const s of SKILLS.filter(x=>x.cat==='senpu'))if(!S[s.id])S[s.id]={m:45,lv:1,y:G.y,mo:G.m};}catch(e){}};
 const _rf=refresh;refresh=function(){give();return _rf.apply(this,arguments);};setInterval(give,2000);}
/* 1201 오너: 도술가는 3회차부터(무인 그룹 규칙) — 늘 열어 두던 덮어쓰기 없앰 */

/* ===== 가신(인재)의 외국어 — 사용자 요청(11/17): 외국어 잘하는 인재를 데리고 있으면 외국 고을의 글·말이 잘 보이게 ===== */
// 해외 인재(「… (한국어 능통)」)는 제 나라 말이 모국어, 외국 고을에서 만난 사람은 그 고을 말, 역관·통역은 여러 말을 한다.
function langOfJob(job){const j=job||'';return /일본|왜|류큐|琉球/.test(j)?'jp':/청|명나라|중국|대만|광둥|복건/.test(j)?'cn':/몽골|여진|만주/.test(j)?'mn':/베트남|안남|월남/.test(j)?'vi':/한국어 능통/.test(j)?'en':null;}
function genLang(native,int,job,id){const L={};LANGS.forEach(([k])=>{L[k]=Math.round(((shash(String(id)+k)%1000)/1000)*Math.max(4,(int||40)/4));});
  if(native)L[native]=Math.max(L[native],78+(shash(String(id)+'n')%18));
  if(/역관|통역|사역원/.test(job||''))LANGS.forEach(([k])=>{if(k!==native)L[k]=Math.max(L[k],45+(shash(String(id)+k+'i')%40));});
  return L;}
function retLang(r){G.nlang=G.nlang||{};let L=G.nlang[r.id];if(!L){L=G.nlang[r.id]=genLang(langOfJob(r.job),r.st&&r.st.int,r.job,r.id);}return L;}
function bestInterp(l){let b=null;(G.ret||[]).forEach(r=>{const v=retLang(r)[l]||0;if(!b||v>b.v)b={r,v};});return b;}
// 외국 고을에서 만난 사람에게 그 고을 말을 모국어로
{const _mn2=makeNpc;makeNpc=function(c){const n=_mn2.apply(this,arguments);try{if(n){G.nlang=G.nlang||{};if(!G.nlang[n.id])G.nlang[n.id]=genLang(cityLang(c)||langOfJob(n.job),n.st&&n.st.int,n.job,n.id);}}catch(e){}return n;};}
// 알아듣는 정도 = 주인공과 가신 가운데 가장 잘하는 사람 (가신은 70이면 막힘없이)
{const _lu=langU;langU=function(l){const a=_lu.apply(this,arguments);if(!l||a>=1)return a;const b=bestInterp(l);return b?Math.max(a,Math.min(1,b.v/70)):a;};}
function interpTag(l){if(!l||hasAiTr())return'';const own=Math.min(1,(plang()[l]||0)/70);const b=bestInterp(l);return b&&b.v/70>own&&b.v>=21?` [통역: ${b.r.n}]`:'';}
// 대사·간판에 누가 통역했는지 붙인다
{const _fc=flCompose;flCompose=function(ft,kt,l,u){const s=_fc.apply(this,arguments);return s+interpTag(l);};}
{const _obl2=openBuilding;openBuilding=function(id){const r=_obl2.apply(this,arguments);try{const c=G.cities[G.p.city];const l=cityLang(c);const tag=interpTag(l);if(l&&tag&&SIGN[l][id]){const t=document.querySelector('#win .win-title span');if(t&&!t.textContent.includes('[통역'))t.textContent+=tag;}}catch(e){}return r;};}
// 가신 창: 외국어 한 줄
{const _rw=retWin;retWin=function(){_rw.apply(this,arguments);try{const rows=document.querySelectorAll('#win .tbl tr');(G.ret||[]).forEach((r,i)=>{const tr=rows[i];if(!tr)return;const L=retLang(r);const best=LANGS.filter(([k])=>(L[k]||0)>=40).map(([k,n])=>`${n} ${L[k]}`).join(' · ');const td=tr.querySelector('td');if(td&&best&&!td.querySelector('.rlang'))td.insertAdjacentHTML('beforeend',`<br><small class="rlang" style="color:#2e5e8e">외국어 ${best}</small>`);});}catch(e){}};}
// 인재 등용 창: 외국어 표시
{const _rcw=recruitWin;recruitWin=function(c){_rcw.apply(this,arguments);try{const rows=document.querySelectorAll('#win .tbl tr');(G.met||[]).forEach((n,i)=>{const tr=rows[i];if(!tr)return;G.nlang=G.nlang||{};const L=G.nlang[n.id]||(G.nlang[n.id]=genLang(cityLang(G.cities[n.city])||langOfJob(n.job),n.st&&n.st.int,n.job,n.id));const best=LANGS.filter(([k])=>(L[k]||0)>=40).map(([k,nn])=>`${nn} ${L[k]}`).join(' · ');const td=tr.querySelector('td');if(td&&best)td.insertAdjacentHTML('beforeend',`<br><small style="color:#2e5e8e">외국어 ${best}</small>`);});}catch(e){}};}
