/* 조선입지전 — 해상이동: 나루가 있는 고을끼리 배를 타고 빠르게 오간다 */
'use strict';
const SEA_FAST=0.55; // 바닷길 일수에 곱한다 (배는 빠르다)
function coastPort(c){return !!c&&(c.port||(c.bld||[]).includes('port'));}
// 강 나루: 큰 강가에 있는 고을은 강배로 오간다
let RIVER_ADJ=null;
function riverNet(){if(RIVER_ADJ)return RIVER_ADJ;RIVER_ADJ={};if(!G||!G.cities)return RIVER_ADJ;const cs=Object.values(G.cities);
  RIVERS.forEach((rv,ri)=>{const on=[];let acc=0;const seg=[];for(let i=1;i<rv.length;i++){const[x1,y1]=rv[i-1],[x2,y2]=rv[i];const L=Math.hypot(x2-x1,y2-y1);seg.push([x1,y1,x2,y2,L,acc]);acc+=L;}
    for(const c of cs){let best=null;for(const[x1,y1,x2,y2,L,a0]of seg){const t=Math.max(0,Math.min(1,((c.lon-x1)*(x2-x1)+(c.lat-y1)*(y2-y1))/(L*L||1)));const px=x1+(x2-x1)*t,py=y1+(y2-y1)*t;const d=Math.hypot(c.lon-px,c.lat-py);if(!best||d<best[0])best=[d,a0+L*t];}
      if(best&&best[0]<0.25)on.push([c,best[1]]);}
    on.sort((a,b)=>a[1]-b[1]);for(let i=1;i<on.length;i++){const[a,ta]=on[i-1],[b,tb]=on[i];const e={a:a.id,b:b.id,sea:true,river:ri,d:Math.max(0.2,tb-ta)};(RIVER_ADJ[a.id]=RIVER_ADJ[a.id]||[]).push([b.id,e]);(RIVER_ADJ[b.id]=RIVER_ADJ[b.id]||[]).push([a.id,e]);}
    for(const[c]of on)c.riverPort=true;});return RIVER_ADJ;}
function isRiverPort(c){riverNet();return !!c&&!!c.riverPort;}
function isPort(c){return coastPort(c)||isRiverPort(c);}
function seaPath(from,to){if(from===to)return null;const A=G.cities[from],B=G.cities[to];if(!isPort(A)||!isPort(B))return null;
  const dist={},prev={};riverNet();const Q=new Set(Object.keys(G.cities).filter(id=>isPort(G.cities[id])));for(const k of Q)dist[k]=Infinity;dist[from]=0;
  while(Q.size){let u=null;for(const k of Q)if(u===null||dist[k]<dist[u])u=k;Q.delete(u);if(u===to||dist[u]===Infinity)break;for(const[v,r]of [...adj(u),...(riverNet()[u]||[])]){if(!r.sea||!Q.has(v))continue;const nd=dist[u]+edgeDays(r)*SEA_FAST*(r.river!=null?1.15:1);if(nd<dist[v]){dist[v]=nd;prev[v]=u;}}}
  if(dist[to]===Infinity)return null;const path=[to];while(path[0]!==from)path.unshift(prev[path[0]]);return{path,days:Math.max(1,Math.round(dist[to]))};}
function seaFare(r){return Math.round(20+r.days*8+load()/50);}
async function seaTravel(to){const p=G.p;const r=typeof heroWx==='function'?heroWx(()=>seaPath(p.city,to)):seaPath(p.city,to);/*S4FIX*/if(!r)return;const fare=seaFare(r);if(p.money<fare){await say(`배삯 ${fmt(fare)}냥이 모자란다.`);return;}
  UI.busy=true;closeWin();p.money-=fare;sfx('amb_port');
  if(Math.random()<0.04+r.days*0.003){await say('수평선에서 검은 돛이 다가온다! "배를 세워라! 짐을 넘겨라!"',npcOf('해적 두목'));UI.busy=false;await skirmish('해적',1+load()/8000);UI.busy=true;}
  UI.forceBoat=true;try{if(typeof animTravel==='function')await animTravel(r.path);}finally{UI.forceBoat=false;}
  G.p.city=to;UI.layout=null;UI.path=null;UI._onRoad=1;try{await passDays(r.days);}finally{UI._onRoad=0;}
  await say(`해상이동으로 ${r.days}일 만에 ${G.cities[to].name}에 닿았다. (배삯 ${fmt(fare)}냥)`);UI.mode='town';UI.busy=false;refresh();}
function seaWin(c){const p=G.p;const list=Object.values(G.cities).filter(x=>x.id!==c.id&&isPort(x)).map(x=>[x,seaPath(c.id,x.id)]).filter(([,r])=>r).sort((a,b)=>a[1].days-b[1].days).slice(0,18);
  openWin(`${c.name} 나루 · 해상이동`,`<p class="sub">나루가 있는 고을끼리 배로 오간다. 큰 강가 고을(강 나루)은 강배로 바다 나루와 이어진다. 뭍길보다 훨씬 빠르다. 배삯은 길이와 짐에 따라 다르다. 소지금 ${fmt(p.money)}냥</p>
   <div class="acts">${list.map(([x,r])=>{const land=findPath(c.id,x.id);const fare=seaFare(r);return`<button class="act" data-s="${x.id}"${p.money<fare?' disabled':''}><span>${x.name}${!coastPort(x)?' <small>(강 나루)</small>':''} · 해상이동 ${r.days}일</span><em>${fmt(fare)}냥</em><small>${land?`뭍길 ${typeof travelDays==='function'?travelDays(land.days):land.days}일 · `:''}${r.path.map(id=>G.cities[id].name).join(' → ')}</small></button>`;}).join('')||'<p>배로 갈 수 있는 나루가 없다.</p>'}</div>`,w=>{
   w.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{if(!UI.busy)seaTravel(b.dataset.s);}));});}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='port'){const i=A.findIndex(a=>a.l==='바닷길로 떠나기');const it={l:'해상이동',note:'배 타고 다른 나루로',fn:()=>seaWin(c)};if(i>=0)A[i]=it;else A.unshift(it);}return A;};}
// 지도에서 나루 고을을 누르면 해상이동 단추도 보인다
{const _cw=cityWin;cityWin=function(ct){_cw(ct);const p=G.p;if(ct.id===p.city)return;const r=seaPath(p.city,ct.id);if(!r)return;const acts=document.querySelector('#win .acts');if(!acts)return;const fare=seaFare(r);
  const b=document.createElement('button');b.className='act';b.innerHTML=`<span>해상이동</span><em>${r.days}일 · ${fmt(fare)}냥</em><small>배로 가기: ${r.path.map(id=>G.cities[id].name).join(' → ')}</small>`;if(p.money<fare)b.disabled=true;
  b.addEventListener('click',()=>{if(!UI.busy)seaTravel(ct.id);});const go=acts.querySelector('#cw-go');go?go.after(b):acts.prepend(b);};}

// 강 나루 고을은 마을에 나루가 없어도 관아에서 해상이동을 고를 수 있다
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='gwana'&&isRiverPort(c)&&!coastPort(c))A.push({l:'해상이동',note:'강 나루에서 배 타기',fn:()=>seaWin(c)});return A;};}
// 지도 배너에 나루 표시: 바다 나루 津, 강 나루 江
{const _db=drawBanner;drawBanner=function(g,ct,x,y,k){_db(g,ct,x,y,k);const sea=coastPort(ct),riv=!sea&&isRiverPort(ct);if(!sea&&!riv)return;const fs=12*k;g.font=`700 ${fs}px "Gowun Batang",serif`;const tw=g.measureText(ct.name).width;const h=fs+6*k,w=tw+h+12*k;const bx=x-w/2,by=y+HX.R*0.55;
  const cx=bx+w+h*0.55,cy=by+h/2;g.fillStyle=sea?'#2c5f8a':'#3a8a7a';g.beginPath();g.arc(cx,cy,h*0.48,0,7);g.fill();g.strokeStyle='#f4e3b0';g.lineWidth=1*k;g.stroke();g.fillStyle='#fff';g.font=`700 ${fs*0.85}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(sea?'津':'江',cx,cy+0.5*k);};}
// 도시 정보에 나루 종류
{const _cw2=cityWin;cityWin=function(ct){_cw2(ct);const sub=document.querySelector('#win .win-body .sub');if(sub&&isPort(ct))sub.insertAdjacentHTML('beforeend',` · <b style="color:${coastPort(ct)?'#2c5f8a':'#3a8a7a'}">${coastPort(ct)?'바다 나루':'강 나루'} (해상이동 가능)</b>`);};}
// 운송부대: 육상이동 / 해상이동 고르기 (두 고을 다 나루이고 뱃길이 이어질 때)
function cvMode(v,mode){const r=seaPath(v.from,v.to);if(mode==='sea'&&!r)return false;if(v.landDays==null){v.landDays=v.days;v.landSea=!!v.sea;}
  if(mode==='sea'){v.mode='sea';v.days=r.days;v.sea=true;}else{v.mode='land';v.days=v.landDays;v.sea=v.landSea;}return true;}
{const _cv=caravanWin;caravanWin=function(c){_cv(c);const p=G.p;const list=p.caravans;document.querySelectorAll('#win [data-g]').forEach(b=>{const i=+b.dataset.g;const v=list[i];if(!v)return;const r=seaPath(v.from,v.to);if(!r)return;
  const land=v.mode==='sea'?v.landDays:v.days;const bt=document.createElement('button');bt.textContent=v.mode==='sea'?'⇄ 육상이동으로':'⇄ 해상이동으로';bt.title=`육상 ${land}일 · 해상 ${r.days}일`;
  bt.addEventListener('click',()=>{cvMode(v,v.mode==='sea'?'land':'sea');toast(`${G.cities[v.from].name}→${G.cities[v.to].name} 운송부대: ${v.mode==='sea'?'해상이동':'육상이동'} (${v.days}일)`);caravanWin(c);});
  b.parentElement.appendChild(bt);const row=b.closest('tr');const cell=row&&row.querySelector('td');if(cell)cell.insertAdjacentHTML('beforeend',`<br><small style="color:${v.mode==='sea'?'#2c5f8a':'#7a5a32'}">${v.mode==='sea'?'해상이동':'육상이동'} · 육상 ${land}일 / 해상 ${r.days}일</small>`);});};}
