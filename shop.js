/* 조선입지전 — 내 점포: 마을에 건물로 보이기 · 발명품 위탁 판매 · 상점주인 고용 */
'use strict';
['myshop1','myshop2','myshop3'].forEach(n=>loadImg(n,'img/'+n+'.webp'));
Object.assign(BSPAN,{myshop1:2.0,myshop2:2.2,myshop3:2.6});
for(const n of ['myshop1','myshop2','myshop3'])BUILD[n]={n:'내 점포',roof:'giwa',w:1.4,h:20,wall:'#bfa984',rc:'#9a7a44'};

/* ---------- 마을 빈자리에 점포 세우기 ---------- */
/* 점포 자리는 render.js townLayout이 건물 자리 하나를 내어 준다 */
{const _bs=buyShop;buyShop=async function(c){await _bs(c);UI.layout=null;UI.layoutFor=null;refresh();};}

/* ---------- 상점주인 ---------- */
function shopMgr(cid){const p=G.p;if(!p.shopMgr)p.shopMgr={};return p.shopMgr[cid]||null;}
function shopMgrMult(cid){const m=shopMgr(cid);return m?1+(m.biz+m.cha*0.6)/120:1;}
function mgrCandidates(c){const k=G.y*12+G.m;if(!c.mgrPool||c.mgrPool.k!==k){const pool=[];for(let i=0;i<3;i++){const biz=R(20,95),cha=R(15,90);const sex=Math.random()<0.4?'f':'m';pool.push({n:pick(sex==='f'?['김씨 부인','박 여사','최 과부','윤 아씨','한 주모']:['허 행수','장 객주','오 서방','민 첨지','강 도가','배 행수']),sex,biz,cha,sal:Math.round(15+biz*0.9+cha*0.4)});}c.mgrPool={k,pool};}return c.mgrPool.pool;}

/* ---------- 위탁 판매 ---------- */
function shopStock(cid){const p=G.p;if(!p.shopStock)p.shopStock={};if(!p.shopStock[cid])p.shopStock[cid]={};return p.shopStock[cid];}
function shopCap(cid){const lv=G.p.shops[cid]||0;const m=shopMgr(cid);return Math.round(lv*40*(m?1+m.biz/100:1));}
function shopRetail(c,t,cid){const m=shopMgr(cid);return Math.round(prodPrice(c,t)*1.15*(m?1+m.cha/600:1));}
function shopWinMy(c){const p=G.p;const draw=()=>{const lv=p.shops[c.id]||0;const st=shopStock(c.id);const m=shopMgr(c.id);const inv=Object.entries(p.prods).filter(([k,v])=>v>0&&k!=='수레');
  const rows=[...new Set([...inv.map(x=>x[0]),...Object.keys(st).filter(k=>st[k]>0)])];
  openWin(`${c.name} · 내 점포`,`<p class="sub">점포 ${lv}단계 · 상점주인 ${m?`<b>${m.n}</b> (상업 ${m.biz} · 매력 ${m.cha} · 월급 ${m.sal}냥)`:'없음 — 내가 없을 때는 장사가 더디다'} · 한 달에 진열품 최대 ${fmt(shopCap(c.id))}개를 판다 (소매가는 장터 시세보다 15% 비싸다)</p>
   ${p.shopLast&&p.shopLast[c.id]?`<div class="rt-target">지난달: ${p.shopLast[c.id]}</div>`:''}
   <h4>발명품 진열</h4>${rows.length?`<table class="tbl"><tr><th>물건</th><th>내 짐</th><th>진열</th><th>소매가</th><th></th></tr>${rows.map(n=>{const t=TECHS.find(x=>x.prod&&x.prod.n===n);if(!t)return'';const have=p.prods[n]||0,on=st[n]||0;return`<tr><td>${n}</td><td>${fmt(have)}</td><td>${fmt(on)}</td><td>${fmt(shopRetail(c,t,c.id))}냥</td><td class="tb"><div class="tb-row"><button data-put="${n}" data-n="10"${have?'':' disabled'}>진열 10</button><button data-put="${n}" data-n="999999"${have?'':' disabled'}>전부 진열</button><button data-take="${n}"${on?'':' disabled'}>회수</button></div></td></tr>`;}).join('')}</table>`:'<p>진열할 발명품이 없다. 공방에서 만들어 오자.</p>'}
   <div class="acts"><button class="act" id="ms-hire"><span>상점주인 ${m?'바꾸기':'고용'}</span><small>상업이 높으면 더 많이 팔고, 매력이 높으면 더 비싸게 판다</small></button>${m?'<button class="act" id="ms-fire"><span>상점주인 내보내기</span></button>':''}<button class="act" id="ms-up"${lv>=3?' disabled':''}><span>점포 증축 (${fmt(1500*(lv+1))}냥)</span><small>${lv>=3?'최대 단계':'건물이 커지고 수익이 는다'}</small></button></div>`,w=>{
   w.querySelectorAll('[data-put]').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.put;const k=Math.min(+b.dataset.n,p.prods[n]||0);if(!k)return;p.prods[n]-=k;st[n]=(st[n]||0)+k;sfx('coins');draw();refresh();}));
   w.querySelectorAll('[data-take]').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.take;p.prods[n]=(p.prods[n]||0)+(st[n]||0);delete st[n];draw();refresh();}));
   $('#ms-hire').addEventListener('click',()=>hireMgrWin(c));const f=$('#ms-fire');f&&f.addEventListener('click',()=>{delete p.shopMgr[c.id];draw();});
   $('#ms-up').addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{await buyShop(c);}finally{UI.busy=false;}shopWinMy(c);});});};draw();}
function hireMgrWin(c){const p=G.p;const pool=mgrCandidates(c);openWin(`${c.name} · 상점주인 고용`,`<p class="sub">이번 달 이 고을에서 일자리를 찾는 사람들. 고용하면 첫 달 월급을 먼저 준다. 다음 달에는 다른 사람들이 찾아온다.</p>
  <div class="acts">${pool.map((m,i)=>`<button class="act" data-m="${i}"${p.money<m.sal?' disabled':''}><span>${m.n}</span><small>상업 ${m.biz} · 매력 ${m.cha} · 월급 ${m.sal}냥 · 수익 ×${(1+(m.biz+m.cha*0.6)/120).toFixed(2)}</small></button>`).join('')}</div><button class="mini-btn" id="mg-back">← 점포로</button>`,w=>{
  w.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{const m=pool[+b.dataset.m];if(p.money<m.sal)return;p.money-=m.sal;if(!p.shopMgr)p.shopMgr={};p.shopMgr[c.id]={...m};pool.splice(+b.dataset.m,1);sfx('coins');toast(`${m.n}${pp(m.n,'을')} 상점주인으로 들였다`);refresh();shopWinMy(c);}));
  $('#mg-back').addEventListener('click',()=>shopWinMy(c));});}
function shopMonthly(){const p=G.p;if(!p.shopLast)p.shopLast={};let sal=0;const lines=[];
  for(const[cid,lv]of Object.entries(p.shops||{})){const c=G.cities[cid];if(!c||!lv)continue;const m=shopMgr(cid);if(m)sal+=m.sal;const st=shopStock(cid);let cap=shopCap(cid),rev=0,sold=0;
    for(const n of Object.keys(st)){if(cap<=0)break;const t=TECHS.find(x=>x.prod&&x.prod.n===n);if(!t||!st[n])continue;let k=Math.min(st[n],cap);let left=k;while(left>0){const q=Math.min(10,left);rev+=shopRetail(c,t,cid)*q;addPress(c,'#'+n,Math.ceil(q/2));left-=q;}st[n]-=k;if(!st[n])delete st[n];cap-=k;sold+=k;}
    p.money+=rev;p.shopLast[cid]=sold?`발명품 ${fmt(sold)}개 판매 · +${fmt(rev)}냥${m?` (상점주인 ${m.n})`:''}`:`팔 진열품이 없었다${m?` (상점주인 ${m.n})`:''}`;if(sold)lines.push(`${c.name} ${fmt(sold)}개 +${fmt(rev)}냥`);}
  if(sal){p.money=Math.max(0,p.money-sal);}if(lines.length||sal)G.news.push(`점포: ${lines.join(' · ')||'판매 없음'}${sal?` (상점주인 월급 ${fmt(sal)}냥)`:''}`);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)shopMonthly();};}
{const _ba=bActions;bActions=function(id,c){if(/^myshop/.test(id)){return[{l:'점포 관리 · 발명품 진열',fn:()=>shopWinMy(c)},{l:'상점주인 고용',fn:()=>hireMgrWin(c)}];}const A=_ba(id,c);if(id==='market'&&G.p.shops[c.id])A.push({l:'내 점포 관리',fn:()=>shopWinMy(c)});return A;};}
{const amb=typeof BLD_AMB!=='undefined'?BLD_AMB:null;if(amb){amb.myshop1='coins';amb.myshop2='coins';amb.myshop3='coins';}}
