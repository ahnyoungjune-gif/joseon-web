/* 조선입지전 — 탈것: 자전거·증기 수레·오토바이·자동차·트럭·전기 탈것 · 길 두 배 · 군대 수송 */
'use strict';
// cap: 한 대당 짐 칸 · spd: 이동 일수 배율 (작을수록 빠름) · seat: 군대를 태우는 인원
const VEH={'자전거':{cap:50,spd:0.85,seat:1},'증기 수레':{cap:3000,spd:0.8,seat:15},'오토바이':{cap:100,spd:0.6,seat:1},'자동차':{cap:500,spd:0.5,seat:4},'트럭':{cap:5000,spd:0.6,seat:20},'전기 자전거':{cap:80,spd:0.7,seat:1},'전기차':{cap:600,spd:0.45,seat:4},'전기 트럭':{cap:6000,spd:0.55,seat:20}};
VEH['스키']={cap:20,spd:0.88,seat:1};
const TRAVEL_MUL=2; // 고을 사이 길을 예전의 두 배로
{const _ed=edgeDays;edgeDays=function(r){return _ed(r)*TRAVEL_MUL;};}
function myVeh(){const p=G.p;return Object.entries(p.prods||{}).filter(([n,v])=>VEH[n]&&v>0);}
function bestVeh(){let b=null;for(const[n]of myVeh())if(!b||VEH[n].spd<VEH[b].spd)b=n;return b;}
function vehSpeed(){const b=bestVeh();return b?VEH[b].spd:1;}
function travelDays(d){return Math.max(1,Math.round(d*vehSpeed()));}
// 짐: 탈것은 짐으로 치지 않고, 대수만큼 짐 칸을 늘린다
{const _cap=capacity;capacity=function(){let c=_cap();for(const[n,v]of myVeh())c+=VEH[n].cap*v;return c;};}
{const _ld=load;load=function(){let n=_ld();for(const[k,v]of myVeh())n-=v;return Math.max(0,n);};}
{const _dg=dropGoods;dropGoods=function(f){const p=G.p;const keep={};for(const[n,v]of myVeh())keep[n]=v;const r=_dg(f);for(const[n,v]of Object.entries(keep))p.prods[n]=v;return r;};}
// 군대 수송: 공방 「병사 무장」에서 탈것을 군대에 붙인다
function armyVeh(){const p=G.p;if(!p.armyVeh)p.armyVeh={};return p.armyVeh;}
function armyMob(){const av=armyVeh();let seats=0,ws=0;for(const[n,v]of Object.entries(av)){if(!VEH[n]||!v)continue;const s=VEH[n].seat*v;seats+=s;ws+=s*VEH[n].spd;}const tot=Math.max(1,armyTotal());const f=Math.min(1,seats/tot);return{f,spd:seats?ws/seats:1,seats};}
function armyMarch(d){const m=armyMob();return Math.max(1,Math.round(d*(1-m.f*(1-m.spd))));}
{const _ap=armyPower;armyPower=function(mix){return _ap(mix)*(1+0.2*armyMob().f);};}
{const _aw=armWin;armWin=function(){_aw();const p=G.p;const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;const av=armyVeh();const m=armyMob();const own=myVeh();
  const box=document.createElement('div');box.innerHTML=`<h4>군대 수송 (탈것)</h4><p class="note">탈것을 군대에 붙이면 행군이 빨라지고 전투력이 오른다 (다 태우면 전투력 +20%). 태울 수 있는 인원 ${fmt(m.seats)} / 사병 ${fmt(armyTotal())}명 · 행군 일수 ×${(1-m.f*(1-m.spd)).toFixed(2)}</p>
   <table class="tbl">${Object.keys(VEH).filter(n=>(av[n]||0)>0||(p.prods[n]||0)>0).map(n=>`<tr><td><b>${n}</b><small> 1대 ${VEH[n].seat}명</small></td><td>군대 ${fmt(av[n]||0)}대 · 창고 ${fmt(p.prods[n]||0)}대</td><td class="tb" style="white-space:nowrap"><button data-va="${n}" data-n="1"${(p.prods[n]||0)<1?' disabled':''}>+1</button><button data-va="${n}" data-n="999999"${(p.prods[n]||0)<1?' disabled':''}>전부</button><button data-vr="${n}"${(av[n]||0)<1?' disabled':''}>빼기</button></td></tr>`).join('')||'<tr><td>탈것이 없다. 자전거·트럭 등을 연구해 공방에서 만들자.</td></tr>'}</table>`;
  body.appendChild(box);
  box.querySelectorAll('[data-va]').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.va;const k=Math.min(+b.dataset.n,p.prods[n]||0);if(k<1)return;p.prods[n]-=k;if(!p.prods[n])delete p.prods[n];av[n]=(av[n]||0)+k;sfx('march');refresh();armWin();}));
  box.querySelectorAll('[data-vr]').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.vr;const k=av[n]||0;if(!k)return;p.prods[n]=(p.prods[n]||0)+k;delete av[n];refresh();armWin();}));};}
// 소지품에 탈것 표시
{const _iw=invWin;invWin=function(){_iw();const b=bestVeh();const w=$('#win');const body=w&&w.querySelector('.win-body');if(!body)return;const d=document.createElement('p');d.className='note';d.innerHTML=b?`탈것: <b>${b}</b> — 길이 ×${VEH[b].spd} 로 빨라진다 · 탈것 짐 칸 +${fmt(myVeh().reduce((a,[n,v])=>a+VEH[n].cap*v,0))}`:'탈것이 없다. 자전거를 연구해 만들면 길이 빨라진다.';body.insertBefore(d,body.firstChild);};}
// 운송부대에 탈것 붙이기 (트럭·증기 수레 등)
function caravanVehWin(c,v){const p=G.p;if(!v.veh)v.veh={};const draw=()=>{const a=G.cities[v.from],b=G.cities[v.to];const rows=Object.keys(VEH).filter(n=>(v.veh[n]||0)>0||(p.prods[n]||0)>0);
  openWin(`운송부대 탈것 · ${a.name} → ${b.name}`,`<p class="sub">만든 탈것을 운송부대에 붙인다. 짐 칸이 늘고, 실은 짐을 탈것이 다 감당하면 탈것 빠르기로 달린다 (길이 짧아지면 길삯도 줄고 습격도 덜 당한다). 대신 탈것마다 하루 연료비가 든다 (증기 12냥 · 기름 10냥 · 전기 6냥). 탈것은 털리지 않고, 해산하면 돌아온다.</p>
   <div class="rt-target">짐 칸 <b>${fmt(cvCap(v))}</b> (수레 ${v.wagons}대 ${fmt(v.wagons*CART_CAP)}) · 길 <b>${cvDays(v)}일</b> (원래 ${v.days}일) · 한 번 길삯 ${fmt(tripCost(v))}냥</div>
   <table class="tbl">${rows.map(n=>`<tr><td><b>${n}</b><small> 1대 짐 ${fmt(VEH[n].cap)} · 빠르기 ×${VEH[n].spd}</small></td><td>부대 ${v.veh[n]||0}대 · 창고 ${p.prods[n]||0}대</td><td class="tb" style="white-space:nowrap"><button data-a="${n}" data-n="1"${(p.prods[n]||0)<1?' disabled':''}>+1</button><button data-a="${n}" data-n="999999"${(p.prods[n]||0)<1?' disabled':''}>전부</button><button data-r="${n}"${(v.veh[n]||0)<1?' disabled':''}>-1</button></td></tr>`).join('')||'<tr><td>탈것이 없다. 증기기관·내연기관·전력망을 연구한 뒤 공방에서 증기 수레·트럭 등을 만들자.</td></tr>'}</table>
   <button class="mini-btn" id="w-back">← 운송부대로</button>`,w=>{
   w.querySelectorAll('[data-a]').forEach(x=>x.addEventListener('click',()=>{const n=x.dataset.a;const k=Math.min(+x.dataset.n,p.prods[n]||0);if(k<1)return;p.prods[n]-=k;if(!p.prods[n])delete p.prods[n];v.veh[n]=(v.veh[n]||0)+k;sfx('march');refresh();draw();}));
   w.querySelectorAll('[data-r]').forEach(x=>x.addEventListener('click',()=>{const n=x.dataset.r;if(!(v.veh[n]>0))return;if(v.hold&&v.hold.n>cvCap(v)-VEH[n].cap)return toast('짐이 많아 이 탈것을 뺄 수 없다. 먼저 짐을 줄이자');v.veh[n]--;if(!v.veh[n])delete v.veh[n];p.prods[n]=(p.prods[n]||0)+1;refresh();draw();}));
   w.querySelector('#w-back').addEventListener('click',()=>caravanWin(c));});};draw();}
