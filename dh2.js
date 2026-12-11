/* 조선입지전 — 산채(도적 소굴) · 동학군 배치 · 소규모 동학군 포섭 */
'use strict';
// ---------- 산채: 호랑이 굴이 있는 산·숲 덩어리마다 도적 소굴 하나 ----------
function campMonthly(){if(!G||!G.p)return;if(!HEX)buildHex();const L=tigerLairs();const mi=G.y*12+G.m;if(!G.campDead)G.campDead={};const T=threats();
  const had=new Set(G.campHad||[]);const now=new Set();for(const t of T)if(t.camp!=null)now.add(t.camp);
  for(const id of had)if(!now.has(id)&&!(G.campDead[id]>mi))G.campDead[id]=mi+6; // 소탕된 산채는 반년 뒤 다시 들어선다
  for(const c of L){if(G.campDead[c.id]>mi||now.has(c.id))continue;
    const j=c.cells.length>1?c.cells.find(x=>x!==c.j&&c.cells.indexOf(x)>=c.cells.length/2)||c.cells.find(x=>x!==c.j):c.j;const[x,y]=hexXY(j);const[lon,lat]=xyToLonLat(x,y);
    let near=null,nd=1e9;for(const ct of Object.values(G.cities)){const d=Math.hypot(ct.lon-lon,ct.lat-lat);if(d<nd){nd=d;near=ct;}}
    if(!near||near.nation!=='joseon')continue; // 조선 땅의 산과 숲에만
    const k='bandit';const S=THREATS[k].str;
    T.push({id:Date.now()%1e7+R(0,99999),k,lon0:lon,lat0:lat,to:near?near.id:G.p.city,t0:G.p.days,str:R(S[0],S[1])+Math.floor(c.size/40)*5,camp:c.id,stay:1,hold:1e12});now.add(c.id);}
  // 산채에서 이따금 패거리가 내려와 고을을 노린다
  for(const t of T.slice())if(t.camp!=null&&Math.random()<0.06){spawnThreat(t.k);const n=threats()[threats().length-1];if(n&&n.k===t.k&&n.camp==null){n.lon0=t.lon0;n.lat0=t.lat0;n.str=Math.max(10,Math.round(t.str*0.5));G.news.push(`산채의 ${THREATS[t.k].n} 패거리가 ${(G.cities[n.to]||{}).name||'고을'} 쪽으로 내려온다`);}}
  G.campHad=[...now];G.campM=mi;}
// 산채·배치된 동학군은 떠도는 위협 수 세기에서 뺀다 (원래 도적·왜구도 그대로 생긴다)
function withoutStay(fn){return function(...a){if(!G||!G.threats)return fn.apply(this,a);const all=G.threats;const st=all.filter(t=>t.stay);G.threats=all.filter(t=>!t.stay);try{return fn.apply(this,a);}finally{G.threats=G.threats.concat(st.filter(t=>!G.threats.includes(t)));}};}
threatMonthly=withoutStay(threatMonthly);if(typeof threatTopUp==='function')threatTopUp=withoutStay(threatTopUp);
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{campMonthly();}catch(e){console.error(e);}};}
{const _rf=refresh;refresh=function(){_rf();try{if(G&&G.p&&G.campM!==G.y*12+G.m)campMonthly();}catch(e){}};}

// ---------- 동학군 배치: 봉기가 일어난 고을과 그 둘레에 진을 친다 ----------
function dhDeploy(cid){const c=G.cities[cid];if(!c)return;const onLand=(lon,lat)=>{if(!HEX)return true;const j=hexIdx(...hexAt(wx(lon),wy(lat)));return j>=0&&!!HEX.land[j];};
  const put=(str,dl,da)=>{const th=spawnAt('dharmy',cid,1);if(!th)return;for(let k=0;k<12&&!onLand(c.lon+dl,c.lat+da);k++){dl*=0.8;da*=0.8;const a=Math.random()*6.28;dl+=Math.cos(a)*0.1;da+=Math.sin(a)*0.1;}if(!onLand(c.lon+dl,c.lat+da)){dl=0;da=0;}th.lon0=c.lon+dl;th.lat0=c.lat+da;th.str=str;th.stay=1;th.dh=1;th.hold=1e12;};
  put(R(700,1400),(Math.random()-0.5)*0.12,(Math.random()-0.5)*0.1); // 고을을 지키는 본진
  const n=R(2,4);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=0.3+Math.random()*0.5;put(R(60,260),Math.cos(a)*r,Math.sin(a)*r*0.8);}}
{const _dt=dhTake;dhTake=function(ids){const got=_dt(ids);try{for(const id of ids){const c=G.cities[id];if(c&&c.owner==='donghak'&&!threats().some(t=>t.dh&&t.to===id&&t.str>400))dhDeploy(id);}}catch(e){console.error(e);}return got;};}
// 전봉준이 잡히면 본진은 흩어지고, 작은 무리(잔당)만 남는다
{const E=DONGHAK_EVENTS.find(e=>e.id==='dh_end');if(E){const _fx=E.fx;E.fx=async function(){await _fx.apply(this,arguments);if(!G.flags.dhWin){const T=threats();for(const t of T.slice())if(t.dh&&t.str>300)T.splice(T.indexOf(t),1);}};}}

// ---------- 소규모 동학군 포섭 ----------
const DH_RECRUIT_MAX=300;
function dhRecruitInfo(th){const p=G.p;const mem=dh().r>0;const cost=mem?0:Math.round(th.str*3);
  const ch=mem?1:clamp(0.2+eff('spe')/220+eff('cha')/320+Math.min(0.2,p.fame/3000)-(p.officialSide?0.1:0),0.08,0.92);return{mem,cost,ch};}
async function dhRecruit(th){const p=G.p;const I=dhRecruitInfo(th);if(p.money<I.cost){toast('포섭할 돈(곡식값)이 모자란다');return;}
  if(th.rTry&&p.days-th.rTry<30){toast('얼마 전에 거절당했다. 한 달은 지나야 다시 말을 붙일 수 있다');return;}
  closeWin();UI.busy=true;try{
    if(!I.mem&&Math.random()>I.ch){th.rTry=p.days;await say(`동학군 접주가 고개를 젓는다. "관아 편인지 왜놈 편인지 모를 사람을 어찌 믿겠소." 포섭에 실패했다. (한 달 뒤 다시 해 볼 수 있다)`);return;}
    p.money-=I.cost;const a=army();const n=th.str;const sp=Math.round(n*0.55),bw=Math.round(n*0.2);a.spear+=sp;a.bow+=bw;a.raw+=n-sp-bw;
    const T=threats();T.splice(T.indexOf(th),1);
    if(I.mem){dhUp(dh().r,5);}else{p.notor+=2;addRel('donghak',5);}
    await say(`${I.mem?'같은 동학 교도로서 손을 내밀자':'쌀과 돈을 풀어 먹이고 뜻을 나누자'} 동학군 ${fmt(n)}명이 내 깃발 아래 모였다! (창군 ${fmt(sp)} · 활군 ${fmt(bw)} · 장정 ${fmt(n-sp-bw)})${I.cost?` · ${fmt(I.cost)}냥 씀`:''}`);
  }finally{UI.busy=false;refresh();}}
{const _tw=threatWin;threatWin=function(th){_tw(th);try{const w=document.getElementById('win');if(!w)return;
  const sub=w.querySelector('.sub');if(sub&&th.camp!=null)sub.textContent=sub.textContent.replace(/ · .*쪽으로 움직이는 중/,'')+' · 산채 (도적 소굴)';
  if(sub&&th.dh)sub.textContent=sub.textContent.replace(/ · .*쪽으로 움직이는 중/,'')+(th.str>DH_RECRUIT_MAX?' · 동학군 본진':' · 동학군 작은 무리');
  if(th.k!=='dharmy')return;const acts=w.querySelector('.acts');if(!acts)return;
  if(th.str>DH_RECRUIT_MAX){acts.insertAdjacentHTML('afterbegin',`<button class="act" disabled><span>포섭한다</span><small>${fmt(DH_RECRUIT_MAX)}명이 넘는 본진은 포섭할 수 없다</small></button>`);return;}
  const I=dhRecruitInfo(th);acts.insertAdjacentHTML('afterbegin',`<button class="act" id="th-rec"${G.p.money<I.cost?' disabled':''}><span>포섭한다</span><small>${I.mem?'같은 동학 교도라 그냥 합류한다':`${fmt(I.cost)}냥 · 성공 약 ${Math.round(I.ch*100)}% (화술·매력·명성)`} → 내 군대 ${fmt(th.str)}명</small></button>`);
  document.getElementById('th-rec').addEventListener('click',()=>{if(!UI.busy)dhRecruit(th);});}catch(e){console.error(e);}};}
// 동학군이 진을 친 곳은 온 나라가 아는 일이라 안개 속에서도 보인다
{const _tv=threatVisible;threatVisible=function(th){return !!th.dh||_tv(th);};}
