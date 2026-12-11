/* 조선입지전 — 다듬기: 메뉴 모양 · 3D 전장 없앰 · 산·숲 호랑이 굴 · 배로 해안 이동 · 카드 바탕 통일 */
'use strict';
/* ---------- 오른쪽 메뉴: 접이식 단추도 위 단추와 같은 모양 · 「창」 글자 빼기 ---------- */
(function(){const s=document.createElement('style');s.textContent=`
#cmd details.command-group{border:none;background:none}
#cmd details.command-group>summary{list-style:none;display:block;font-family:var(--display);font-size:15px;background:linear-gradient(#5a3826,#3a2418);color:var(--hanji);border:1px solid var(--golddim);padding:9px 6px;border-radius:2px;letter-spacing:.15em;text-align:center}
#cmd details.command-group>summary::-webkit-details-marker{display:none}#cmd details.command-group>summary::marker{content:''}
#cmd details.command-group>summary:hover{border-color:var(--gold2);color:var(--gold2)}
#cmd details.command-group[open]>summary{background:linear-gradient(#b5482f,#8a2f20);border-color:var(--gold2);color:#fff6dc}
#cmd details.command-group>.command-children{padding:5px 2px 4px}
#cmd .command-subgroup>summary{list-style:none;text-align:center}#cmd .command-subgroup>summary::-webkit-details-marker{display:none}#cmd .command-subgroup>summary::marker{content:''}
/* 기술 카드: 바탕색 통일 (연구 가능은 파란 띠, 완료는 초록 띠로만 구분) */
.tt-node,.tt-node.av,.tt-node.done,.tt-node.lock{background:#ece2cb}
.tt-node.done{border-left:5px solid #5f9a5a;color:var(--ink)}.tt-node.lock{color:#8a7b62}
/* 무술·도술 카드: 칸 높이·바탕 통일 */
.sk-col h4{height:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sk-card,.sk-card.done,.sk-card.av,.sk-card.lock{height:118px;box-sizing:border-box;background:#ece2cb;overflow:hidden}
.sk-card.av{border-left:4px solid var(--blue)}.sk-card.done{border-left:4px solid #5f9a5a}.sk-card.lock{opacity:.62}
.sk-card>div{height:100%}.sk-card small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sk-card button{margin-top:auto}`;document.head.appendChild(s);})();
function renameMenu(){if(typeof COMMAND_DOM==='undefined')return;const nm={personal:'개인정보',nation:'나라정보',manage:'도시경영'};for(const[k,n]of Object.entries(nm)){const b=COMMAND_DOM[k];const d=b&&b.closest('details');const s=d&&d.querySelector(':scope>summary');if(s&&s.textContent!==n)s.textContent=n;}}
{const _rf=refresh;refresh=function(){_rf();try{renameMenu();}catch(e){}};}
setTimeout(()=>{try{renameMenu();}catch(e){}},80);

/* ---------- 3D 전장 설정 없앰 (전투는 늘 디오라마 2D) ---------- */
view3d=function(){return false;};
{const _sw=settingsWin;settingsWin=function(){_sw();const c=document.getElementById('st-3d');if(c){const box=c.closest('div');if(box)box.remove();}};}

/* ---------- 호랑이 굴: 산·숲이 3칸 넘게 이어진 곳엔 늘 호랑이가 있다 ---------- */
const TLAIR={hex:null,list:[]};
function tigerLairs(){if(!HEX)return[];if(TLAIR.hex===HEX)return TLAIR.list;const N=HEX.land.length;const ok=new Uint8Array(N);
  for(let j=0;j<N;j++){if(!HEX.land[j]||HEX.city[j])continue;if(!(HEX.ter[j]===17||HEX.forest[j]))continue;const[x,y]=hexXY(j);const[lon,lat]=xyToLonLat(x,y);if(lon>119&&lon<135&&lat>33&&lat<46.5)ok[j]=1;}
  const seen=new Uint8Array(N);const list=[];for(let j=0;j<N;j++){if(!ok[j]||seen[j])continue;const q=[j];seen[j]=1;for(let h=0;h<q.length;h++){const i=q[h],c=i%HEX.cols,r=(i/HEX.cols)|0;for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(c,r,k));if(jj>=0&&ok[jj]&&!seen[jj]){seen[jj]=1;q.push(jj);}}}
    if(q.length>=3){let sx=0,sy=0;for(const i of q){const[x,y]=hexXY(i);sx+=x;sy+=y;}sx/=q.length;sy/=q.length;let best=q[0],bd=1e9;for(const i of q){const[x,y]=hexXY(i);const d=(x-sx)**2+(y-sy)**2;if(d<bd){bd=d;best=i;}}list.push({id:list.length,j:best,cells:q,size:q.length});}}
  TLAIR.hex=HEX;TLAIR.list=list;return list;}
function lairMonthly(){if(!G||!G.p)return;if(!HEX)buildHex();const L=tigerLairs();const mi=G.y*12+G.m;if(!G.lairDead)G.lairDead={};const had=new Set(G.lairHad||[]);const now=new Set();const T=threats();
  for(const t of T)if(t.lair!=null)now.add(t.lair);
  for(const id of had)if(!now.has(id)&&!(G.lairDead[id]>mi))G.lairDead[id]=mi+6; // 잡힌 굴은 반년 뒤 다시 들어선다
  for(const c of L){if(G.lairDead[c.id]>mi)continue;const need=1;let cur=T.filter(t=>t.lair===c.id).length;
    while(cur<need){const j=cur===0?c.j:c.cells[R(0,c.cells.length-1)];const[x,y]=hexXY(j);const[lon,lat]=xyToLonLat(x,y);let near=null,nd=1e9;for(const ct of Object.values(G.cities)){const d=Math.hypot(ct.lon-lon,ct.lat-lat);if(d<nd){nd=d;near=ct;}}
      T.push({id:Date.now()%1e7+R(0,99999),k:'tiger',lon0:lon,lat0:lat,to:near?near.id:G.p.city,t0:G.p.days,str:R(2,6)+Math.floor(c.size/150),lair:c.id,hold:1e12});cur++;now.add(c.id);}}
  G.lairHad=[...now];G.lairM=mi;}
// 굴 호랑이는 다른 위협 수(상한)에 넣지 않는다 · 가끔 굴에서 내려와 고을을 덮친다
function withoutLairs(fn){return function(...a){if(!G||!G.threats)return fn.apply(this,a);const all=G.threats;const lairs=all.filter(t=>t.lair!=null);G.threats=all.filter(t=>t.lair==null);try{return fn.apply(this,a);}finally{G.threats=G.threats.concat(lairs.filter(t=>!G.threats.includes(t)));}};}
threatMonthly=withoutLairs(threatMonthly);threatTopUp=withoutLairs(threatTopUp);
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{lairMonthly();for(const t of threats())if(t.lair!=null&&Math.random()<0.03){spawnThreat('tiger');const n=threats()[threats().length-1];if(n&&n.k==='tiger'&&n.lair==null){n.lon0=t.lon0;n.lat0=t.lat0;G.news.push(`!산에서 호랑이 한 마리가 ${(G.cities[n.to]||{}).name||'고을'} 쪽으로 내려온다`);}}}catch(e){console.error(e);}};}
{const _rf=refresh;refresh=function(){_rf();try{if(G&&G.p&&G.lairM!==G.y*12+G.m)lairMonthly();}catch(e){}};}

/* ---------- 배가 있으면 해안을 따라 배로 간다 ---------- */
function coastal(ct){if(!HEX)return false;const j=hexIdx(...cityHex(ct));if(j<0)return false;return typeof nearSea==='function'?nearSea(j):false;}
function seaPathCells(s,t){const N=HEX.land.length;const steam=G.p.techs.includes('steamship');const ok=j=>j===s||j===t||!HEX.land[j];const cst=j=>HEX.land[j]?1:HEX.ter[j]===0?(steam?1:2.2):1;
  const dist=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N);const hk=[],hv=[];
  const push=(k,v)=>{hk.push(k);hv.push(v);let n=hk.length-1;while(n>0){const q=(n-1)>>1;if(hk[q]<=hk[n])break;[hk[q],hk[n]]=[hk[n],hk[q]];[hv[q],hv[n]]=[hv[n],hv[q]];n=q;}};
  const pop=()=>{const v=hv[0];const lk=hk.pop(),lv=hv.pop();if(hk.length){hk[0]=lk;hv[0]=lv;let n=0;for(;;){const l=2*n+1,r2=l+1;let m=n;if(l<hk.length&&hk[l]<hk[m])m=l;if(r2<hk.length&&hk[r2]<hk[m])m=r2;if(m===n)break;[hk[m],hk[n]]=[hk[n],hk[m]];[hv[m],hv[n]]=[hv[n],hv[m]];n=m;}}return v;};
  const[tx,ty]=hexXY(t);const hh=j=>{const[x,y]=hexXY(j);return Math.hypot(x-tx,y-ty)/HX.W;};dist[s]=0;push(hh(s),s);let g=0;
  while(hk.length&&g++<150000){const i=pop();if(done[i])continue;done[i]=1;if(i===t)break;const c=i%HEX.cols,r=(i/HEX.cols)|0;for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(c,r,k));if(jj<0||done[jj]||!ok(jj))continue;const nd=dist[i]+cst(jj);if(nd<dist[jj]){dist[jj]=nd;prev[jj]=i;push(nd+hh(jj),jj);}}}
  if(dist[t]>=1e9)return null;const cells=[t];while(cells[0]!==s)cells.unshift(prev[cells[0]]);cells.cost=dist[t];return cells;}
function shipDays(n){const steam=G.p.techs.includes('steamship');return Math.max(1,Math.round(n*0.18*(steam?0.5:1)*(1-Math.min(0.4,(typeof seaBonus==='function'?seaBonus():0)))));}
async function shipGo(ct){const p=G.p;if(UI.busy)return;const from=G.cities[p.city];const s=p.field?p.field.j:hexIdx(...cityHex(from));const t=hexIdx(...cityHex(ct));const cells=seaPathCells(s,t);if(!cells){toast('뱃길이 이어지지 않는다');return;}
  const days=shipDays(cells.cost||cells.length);UI.busy=true;closeWin();sfx('amb_port');
  try{if(Math.random()<0.03+days*0.003){await say('수평선에서 검은 돛이 다가온다! "배를 세워라!"',npcOf('해적 두목'));UI.busy=false;await skirmish('해적',1);UI.busy=true;}
    UI.forceBoat=true;try{if(typeof animCells==='function')await animCells(cells);}finally{UI.forceBoat=false;}
    p.field=null;p.city=ct.id;UI.layout=null;UI.path=null;UI._onRoad=1;try{await passDays(days);}finally{UI._onRoad=0;}await say(`내 배를 타고 해안을 따라 ${days}일 만에 ${ct.name}에 닿았다.`);UI.mode='town';}
  finally{UI.busy=false;refresh();}}
{const _cw=cityWin;cityWin=function(ct){_cw(ct);const p=G.p;if(ct.id===p.city&&!p.field)return;const F=typeof fleetN==='function'?fleetN():0;const from=G.cities[p.city];if(!coastal(ct))return;const acts=document.querySelector('#win .acts');if(!acts)return;
  if(!F){const b=document.createElement('button');b.className='act';b.disabled=true;b.innerHTML='<span>배로 해안을 따라 가기</span><small>내 배가 없다 · 조선소에서 배를 지으면 해안 고을 사이를 배로 바로 오간다</small>';acts.appendChild(b);return;}
  const s=p.field?p.field.j:hexIdx(...cityHex(from));if(!p.field&&!coastal(from))return;const cells=seaPathCells(s,hexIdx(...cityHex(ct)));if(!cells)return;
  const b=document.createElement('button');b.className='act';b.innerHTML=`<span>내 배로 해안을 따라 가기</span><em>${shipDays(cells.cost||cells.length)}일</em><small>함대 ${F}척 · 뱃길 ${cells.length}칸 · 배삯 없음</small>`;b.addEventListener('click',()=>shipGo(ct));acts.appendChild(b);};}

/* ---------- 위협 공격: 내 자리에서 바로 · 길이 없어도 들판을 가로질러 간다 ---------- */
function threatCell(th){const[lon,lat]=threatPos(th);return hexIdx(...hexAt(wx(lon),wy(lat)));}
function threatReach(th){const hj=hereCell(),tj=threatCell(th);if(hj<0||tj<0)return null;const[ax,ay]=hexXY(hj),[bx,by]=hexXY(tj);const hexd=Math.hypot(ax-bx,ay-by)/HX.W;
  if(hexd<=2.6)return{days:0,cells:[hj],tj,near:true};const r=typeof fieldPath==='function'?fieldPath(hj,tj):null;if(r)return{days:r.days,cells:r.cells,tj};
  const[lon,lat]=threatPos(th);const nc=Object.values(G.cities).map(x=>[x,Math.hypot(x.lon-lon,x.lat-lat)]).sort((a,b)=>a[1]-b[1])[0][0];const p2=findPath(G.p.city,nc.id);return p2?{days:p2.days,city:nc.id,tj}:null;}
threatWin=function(th){const T=THREATS[th.k];const c=G.cities[th.to];const known=intelLv()>=1||T.locust;const p=G.p;const[lon,lat]=threatPos(th);
  const near=Object.values(G.cities).map(x=>[x,Math.hypot(x.lon-lon,x.lat-lat)]).sort((a,b)=>a[1]-b[1])[0][0];const R=threatReach(th);
  openWin(`${T.n}`,`<p class="sub">${near.name} 부근${th.lair!=null?' · 산속 호랑이 굴':''}${c&&th.lair==null?` · ${c.name} 쪽으로 움직이는 중`:''}</p><p>세력: ${known?(T.locust?'하늘을 뒤덮은 떼':`약 ${fmt(th.str)}${th.k==='tiger'?'마리':'명'}`):'알 수 없다 (정보부대가 있으면 알 수 있다)'}</p>
   <p>우리 편: 군인 ${fmt(armyTotal())}명 · 호위 무사 ${fmt(p.guards||0)}명${T.locust?` · 청소부대 ${fmt(corpsMen('clean'))}명`:''}</p>
   <div class="acts"><button class="act" id="th-atk"${R?'':' disabled'}><span>${T.locust?'방제하러 간다':R&&R.near?'바로 공격한다':'가서 공격한다'}</span><small>${!R?'갈 길이 없다':R.near?'바로 곁에 있다 · 날짜가 들지 않는다':`${R.days}일 거리${R.cells?' · 들판을 가로질러 간다':''}`}</small></button><button class="act" id="th-av"><span>피한다</span><small>지켜보기만 한다</small></button></div>`,w=>{
   $('#th-av').addEventListener('click',()=>{closeWin();toast(`${jo(T.n,'을')} 피했다`);});
   $('#th-atk').addEventListener('click',async()=>{if(UI.busy||!R)return;closeWin();UI.busy=true;try{
      const[l0,a0]=threatPos(th);th.lon0=l0;th.lat0=a0;th.hold=Math.max(th.hold&&th.lair!=null?0:0,G.p.days+(R.days||0)+3);
      if(R.days>0){if(R.cells&&R.cells.length>1){if(typeof animCells==='function')await animCells(R.cells);const hc=HEX.city[R.tj]?Object.values(G.cities).find(x=>hexIdx(...cityHex(x))===R.tj):null;if(hc){p.field=null;p.city=hc.id;}else{p.field={j:R.tj};const nc=nearestCity(R.tj);if(nc)p.city=nc.id;}}else if(R.city){p.field=null;p.city=R.city;}UI.layout=null;await passDays(R.days);}
      if(!threats().includes(th)){await say(`${jo(T.n,'은')} 이미 다른 곳으로 사라졌다.`);return;}
      if(th.lair!=null||th.stay)th.hold=1e12;await fightThreat(th);}finally{UI.busy=false;refresh();}});});};
// 도적·왜구·호랑이 등의 고을 습격 소식은 날마다 띄우지 않고 한달 결산 보고에만 모은다
{const _th=threatHit;threatHit=function(th){const n0=G.news.length;_th(th);const lines=G.news.splice(n0);if(!lines.length)return;
  try{recordReport(lines);}catch(e){}const a=G.p._atk||(G.p._atk={n:0,loot:0,def:0,mine:0});
  for(const l of lines){a.n++;if(/물리쳤다|막아냈다/.test(l))a.def++;else a.loot++;const c=G.cities[th.to];if(c&&c.owner==='player'&&!/물리쳤다|막아냈다/.test(l))a.mine++;}};}
{const _mo=monthly;monthly=function(){const a=G.p&&G.p._atk;if(a&&a.n){G.news.push(`지난달 고을 습격 ${a.n}건 — 피해 ${a.loot}곳 · 막아냄 ${a.def}곳${a.mine?` · 내 영지 피해 ${a.mine}곳`:''} (자세한 건 개인정보 「한달 결산 보고」)`);G.p._atk=null;}return _mo.apply(this,arguments);};}
// 날마다 바로 띄우는 건 큰 역사 사건뿐. 나머지(습격·부대·연구·장사 소식)는 한달 결산 보고에 쌓았다가 달이 바뀔 때 한 번에 알린다
const HIST_RE=/즉위|승하|왜란|호란|양요|군란|정변|사화|환국|농민|동학|봉기|반란|반군|진압|민란|전쟁이 벌어|전쟁을 선포|전쟁이 끝|끝났다\. 적군|개항|조약|청일|러일|병합|통감|을사|경술|갑오|갑신|을미|임오|조정의 판도|조짐|막을 내렸다/;
{const _f=flushNews;flushNews=async function(){if(!G||!G.news||!G.news.length)return _f();const mk=G.y*12+G.m;const turn=UI._fm!=null&&UI._fm!==mk;UI._fm=mk;
  const L=G.news.splice(0);const hist=L.filter(l=>l.startsWith('!')&&HIST_RE.test(l));const rest=L.filter(l=>!hist.includes(l)).map(l=>l.startsWith('!')?'※ '+l.slice(1):l);
  if(turn){G.news.push(...hist,...rest);return _f();}
  if(rest.length)try{recordReport(rest);}catch(e){}
  if(hist.length){G.news.push(...hist);return _f();}};}
