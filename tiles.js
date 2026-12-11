/* 조선입지전 — 땅 개발 (특산 시설 · 일반 시설 · 특수 건물) · 영지 창고 */
'use strict';
// out: 매달 나는 물건과 양 · city: 다 지으면 고을이 한 번 오르는 값 · fx: 매달 효과
const IMPS={
 paddy:{n:'논',res:'쌀',ter:[10,11,16],tech:null,cost:300,days:30,out:120,city:{agri:3},d:'물을 대 벼를 심는다'},
 ginseng:{n:'인삼밭',res:'인삼',tech:'agri_1_1',cost:900,days:60,out:25,d:'그늘막을 치고 인삼을 기른다'},
 mine:{n:'광산',res:['철','구리','은'],tech:'eng_1_1',cost:1100,days:60,out:{철:70,구리:45,은:15},d:'갱도를 파 쇠붙이를 캔다'},
 ranch:{n:'목장',res:'말',tech:'animal_1_0',cost:800,days:45,out:6,d:'울타리를 둘러 말을 키운다'},
 lodge:{n:'사냥터',res:'모피',tech:null,cost:250,days:20,out:30,d:'사냥꾼이 머물며 짐승 가죽(모피)을 모은다'},
 saltpan:{n:'염전',res:'소금',tech:null,cost:400,days:30,out:160,d:'바닷물을 말려 소금을 얻는다'},
 fishery:{n:'어장',res:'건어물',tech:null,cost:350,days:25,out:110,d:'그물과 덕장을 놓는다'},
 teafield:{n:'차밭',res:'차',tech:'agri_1_1',cost:600,days:45,out:45,d:'비탈에 차나무를 심는다'},
 silk:{n:'양잠장',res:'비단',tech:'animal_1_2',cost:900,days:50,out:25,d:'뽕나무를 심고 누에를 친다'},
 cotton:{n:'목화밭',res:'면포',tech:null,cost:400,days:35,out:90,d:'목화를 길러 무명을 짠다'},
 paper:{n:'닥나무밭',res:'한지',tech:null,cost:400,days:35,out:90,d:'닥나무로 종이를 뜬다'},
 kiln:{n:'가마터',res:'도자기',tech:'craft_1_0',cost:900,days:50,out:35,d:'흙가마를 쌓아 그릇을 굽는다'},
 herb:{n:'약초밭',res:'약재',tech:'med_1_1',cost:500,days:40,out:45,d:'약초를 길러 말린다'},
 tealumber:{n:'벌목장',res:'목재',tech:null,cost:250,days:20,out:110,d:'나무를 베어 재목을 만든다'},
 // 특산이 없는 땅
 farm:{n:'농장',gen:true,ter:[10,11],noForest:true,tech:null,cost:250,days:30,out:{쌀:60},city:{agri:2},d:'밭을 일궈 곡식을 거둔다'},
 lumber:{n:'벌목장',gen:true,ter:[10,11,13,16],forest:true,tech:null,cost:200,days:20,out:{목재:60},d:'숲을 베어 재목을 얻는다'},
 quarry:{n:'채석·광산',gen:true,ter:[16,17],tech:'eng_1_1',cost:700,days:45,out:{철:25},city:{wall:2},d:'언덕을 깎아 돌과 쇠를 얻는다'},
 // 특수 건물 (어느 땅이든)
 barracks:{n:'병영',sp:true,tech:'mil_1_0',cost:1500,days:60,fx:'soldiers',d:'고을 병력이 매달 늘어난다 (+60명)'},
 college:{n:'서원 분원',sp:true,tech:'edu_1_0',cost:1800,days:60,fx:'research',city:{edu:4},d:'국가 연구력 +5'},
 fair:{n:'장시',sp:true,tech:'biz_1_0',cost:1200,days:45,fx:'income',city:{biz:5},d:'매달 장세 +40냥, 상업이 오른다'},
 fort:{n:'산성',sp:true,ter:[16,17],tech:'mil_2_2',cost:2000,days:75,city:{wall:12,safe:5},d:'산에 성을 쌓아 고을을 지킨다'},
 beacon:{n:'봉수대',sp:true,ter:[16,17],tech:'mil_1_2',cost:600,days:30,city:{safe:6},fx:'beacon',d:'도적·외적이 다가오면 미리 알아 피해가 줄어든다'},
 granary:{n:'창고',sp:true,tech:'adm_1_0',cost:900,days:40,fx:'store',city:{mind:3},d:'영지 창고가 3000개 더 넓어지고, 흉년에 민심이 덜 떨어진다'},
};
const IMP_RES={};for(const[k,v]of Object.entries(IMPS))if(v.res)for(const r of[].concat(v.res))IMP_RES[r]=k;
const WARE_CAP=5000;
function imps(){if(!G.imps)G.imps={};return G.imps;}
function hexKey(j){return (j%HEX.cols)+','+((j/HEX.cols)|0);}
function impAt(j){return imps()[hexKey(j)];}
function tileCity(j){const o=HEX.own[j];return o>=0?HEX_CITIES[o]:null;}
function impOut(im,j){const I=IMPS[im.k];if(!I.out)return null;if(typeof I.out==='number')return{[HEX.res[j]||[].concat(I.res)[0]]:I.out};if(I.res){const r=HEX.res[j];return{[r]:I.out[r]||20};}return I.out;}
function impTechOk(I){return !I.tech||G.p.techs.includes(I.tech);}
function buildCrewBoost(){try{return corpsMen('build')>0?2:1;}catch(e){return 1;}}
// 이 칸에 지을 수 있는 것
function impChoices(j){const t=HEX.ter[j],out=[];if(!HEX.land[j]||HEX.city[j])return out;const res=HEX.res[j];
  for(const[k,I]of Object.entries(IMPS)){if(I.res&&!I.gen){if(!res||![].concat(I.res).includes(res))continue;}
    else if(I.gen){if(res)continue;if(I.ter&&!I.ter.includes(t))continue;if(I.forest&&!HEX.forest[j])continue;if(I.noForest&&HEX.forest[j])continue;}
    else if(I.sp){if(I.ter&&!I.ter.includes(t))continue;}
    out.push(k);}return out;}
function wareOf(cid){const p=G.p;if(!p.ware)p.ware={};if(!p.ware[cid])p.ware[cid]={};return p.ware[cid];}
function wareCap(cid){let cap=WARE_CAP;for(const[key,im]of Object.entries(imps()))if(im.cid===cid&&im.k==='granary'&&im.done)cap+=3000;return cap;}
function wareLoad(cid){return Object.values(wareOf(cid)).reduce((a,b)=>a+b,0);}
function impDone(im){const I=IMPS[im.k];im.done=true;im.left=0;const c=G.cities[im.cid];if(c&&I.city&&!im.applied){for(const[a,v]of Object.entries(I.city))c[a]=clamp((c[a]||0)+v,0,100);im.applied=true;}}
function tileWin(j){const p=G.p;const ct=tileCity(j);const t=HEX.ter[j];const mine=ct&&ct.owner==='player';const im=impAt(j);
  const head=`<p class="sub">${TER[t].n}${HEX.forest[j]?' · 숲':''}${HEX.res[j]?` · 특산 <b>${HEX.res[j]}</b>`:''}${ct?` · ${ct.name} 땅`:' · 주인 없는 땅'} · 소지금 ${fmt(p.money)}냥</p>`;
  let body='';
  if(im){const I=IMPS[im.k];const o=impOut(im,j);body=`<h4>${I.n}${im.done?'':' (짓는 중)'}${im.broken?' — 부서짐':''}</h4><p>${I.d}${o?` · 매달 ${Object.entries(o).map(([g,n])=>`${g} ${n}개`).join(', ')}가 ${ct?ct.name:''} 영지 창고에 쌓인다`:''}</p>
    ${im.done?'':`<p>완성까지 약 ${Math.ceil(im.left)}일 남았다${buildCrewBoost()>1?' (건축부대가 돕는 중 · 두 배 빠름)':''}</p>`}
    <div class="acts">${im.broken?`<button class="act" id="ti-fix"${p.money<Math.round(I.cost*0.3)?' disabled':''}><span>고치기</span><small>${fmt(Math.round(I.cost*0.3))}냥 · 다음 달부터 다시 나온다</small></button>`:''}${mine?`<button class="act" id="ti-del"><span>헐기</span><small>시설을 없애고 다른 것을 지을 수 있게 한다</small></button>`:''}</div>`;}
  else if(!HEX.land[j])body='<p>바다다. 내 영지와 맞닿은 연안에는 양식장·바다 어장(진주가 나면 진주 양식장)을 짓고, 먼 깊은 바다는 「증기선」 연구 뒤 원양 어장·해상 유전을 짓는다.</p>';
  else if(HEX.city[j])body='<p>고을 자리다. 고을 안 건물은 마을 화면 관아에서 짓는다.</p>';
  else if(!mine)body=`<p>${ct?`${jo(ct.name,'은')} 내 영지가 아니다.`:'아무 고을에도 속하지 않은 땅이다.'} 내 영지 안의 땅만 개발할 수 있다. (관직으로 현감이 되거나, 고을을 무력으로 빼앗거나, 지도에서 새 고을을 세우자)</p>`;
  else{const ch=impChoices(j);body=`<h4>무엇을 지을까</h4><div class="acts">${ch.map(k=>{const I=IMPS[k];const okT=impTechOk(I);const o=I.out?impOut({k},j):null;const days=Math.ceil(I.days/buildCrewBoost());
      return`<button class="act" data-b="${k}"${!okT||p.money<I.cost?' disabled':''}><span>${I.sp?'★ ':''}${I.n} · ${fmt(I.cost)}냥 · ${days}일</span><small>${I.d}${o?` · 매달 ${Object.entries(o).map(([g,n])=>`${g} ${n}`).join(', ')}`:''}${!okT?` · <b style="color:#a33">연구 필요: ${TECH[I.tech].n}</b>`:''}</small></button>`;}).join('')||'<p>이 땅에는 지을 것이 없다.</p>'}</div>
    <p class="note">${ct.name}의 개발 칸: ${Object.values(imps()).filter(x=>x.cid===ct.id).length}곳. 시설에서 난 물건은 ${ct.name} 장터의 「내 영지 창고」에 쌓인다 (창고 ${fmt(wareLoad(ct.id))}/${fmt(wareCap(ct.id))}). 운송부대가 그 고을에서 출발하면 창고 물건을 공짜로 싣는다.</p>`;}
  openWin(`땅 · ${TER[t].n}${HEX.res[j]?' · '+HEX.res[j]:''}`,head+body,w=>{
    w.querySelectorAll('[data-b]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.b;const I=IMPS[k];if(p.money<I.cost||!impTechOk(I))return;p.money-=I.cost;imps()[hexKey(j)]={k,cid:ct.id,left:I.days,done:false};sfx('chop');toast(`${ct.name} 땅에 ${jo(I.n,'을')} 짓기 시작했다`);refresh();tileWin(j);}));
    const fx=w.querySelector('#ti-fix');fx&&fx.addEventListener('click',()=>{const I=IMPS[im.k];const c=Math.round(I.cost*0.3);if(p.money<c)return;p.money-=c;im.broken=false;sfx('anvil');refresh();tileWin(j);});
    const dl=w.querySelector('#ti-del');dl&&dl.addEventListener('click',()=>{delete imps()[hexKey(j)];toast('시설을 헐었다');tileWin(j);});});}
// 매달: 공사 진행, 산물 거두기, 특수 효과, 도적·메뚜기 피해
function impMonthly(){if(!G||!G.p||!HEX)return;const p=G.p;const lines=[];const sum={};const boost=buildCrewBoost();let income=0,rs=0;
  const near=[];try{for(const th of G.threats||[]){const[lon,lat]=threatPos(th);near.push([wx(lon),wy(lat),th]);}}catch(e){}
  for(const[key,im]of Object.entries(imps())){const[c,r]=key.split(',').map(Number);const j=hexIdx(c,r);const ct=G.cities[im.cid];if(!ct||j<0){delete imps()[key];continue;}
    if(ct.owner!=='player'){im.lost=true;continue;}im.lost=false;const I=IMPS[im.k];
    if(!im.done){if(im.left<=0){impDone(im);lines.push(`!${ct.name} 땅에 ${jo(I.n,'이')} 다 지어졌다`);}continue;}
    // 가까이 있는 도적·메뚜기가 시설을 망가뜨린다 (봉수대가 있으면 덜하다)
    const[x,y]=hexCenter(c,r);const beacon=Object.values(imps()).some(o=>o.cid===im.cid&&o.k==='beacon'&&o.done);
    for(const[tx,ty,th]of near){if(Math.hypot(tx-x,ty-y)<HX.W*5&&Math.random()<(beacon?0.04:0.12)&&!I.sp){im.broken=true;lines.push(`!${(THREATS[th.k]||{}).n||'도적'} 때문에 ${ct.name}의 ${jo(I.n,'이')} 부서졌다. 지도에서 그 칸을 눌러 고친다`);break;}}
    if(im.broken)continue;
    const o=impOut(im,j);if(o){const wh=wareOf(ct.id);const cap=wareCap(ct.id);for(const[g,n]of Object.entries(o)){const room=Math.max(0,cap-wareLoad(ct.id));const k=Math.min(n,room);if(k>0){wh[g]=(wh[g]||0)+k;sum[ct.name+' '+g]=(sum[ct.name+' '+g]||0)+k;}}}
    if(I.fx==='soldiers')ct.soldiers+=60;if(I.fx==='income')income+=40;if(I.fx==='research')rs+=5;}
  if(income){p.money+=income;lines.push(`장시 장세 +${income}냥`);}
  const s=Object.entries(sum);if(s.length)lines.push(`영지 산물: ${s.map(([k,n])=>`${k} ${n}`).join(' · ')} (영지 창고)`);
  for(const l of lines)G.news.push(l);}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)try{impMonthly();}catch(e){console.error(e);}};}
{const _pdI=passDays;passDays=async function(n){const _d0=G&&G.p?G.p.days:0;const _r=await _pdI.apply(this,arguments);try{if(G&&G.p&&typeof imps==='function'){const b=buildCrewBoost()*Math.max(0,G.p.days-_d0);if(b>0)for(const im of Object.values(imps())){if(im.done||im.lost)continue;im.left-=b;if(im.left<=0){impDone(im);const ct=G.cities[im.cid];G.news.push('!'+(ct?ct.name:'')+' · '+((IMPS[im.k]||{}).n||im.k)+' ✔');}}}}catch(e){console.error(e);}return _r;};}
{const _nr=nationalResearch;nationalResearch=function(){let s=_nr();for(const im of Object.values(G.imps||{}))if(im.k==='college'&&im.done&&!im.broken&&!im.lost)s+=5;return s;};}
// 장터: 내 영지 창고
function wareWin(c){const p=G.p;const draw=()=>{const wh=wareOf(c.id);const list=Object.entries(wh).filter(([,n])=>n>0);
  openWin(`${c.name} · 내 창고`,`<p class="sub">영지 시설과 내 농장·목장에서 난 물건이 쌓인다. 창고 ${fmt(wareLoad(c.id))}/${fmt(wareCap(c.id))} · 짐 ${fmt(load())}/${fmt(capacity())} · 소지금 ${fmt(p.money)}냥</p>
   ${list.length?`<table class="tbl trade"><tr><th>물품</th><th>창고</th><th>이 장터 팔 값</th><th></th></tr>${list.map(([g,n])=>{const sp=Math.round(price(c,g)*Math.min(0.95,sellMult()));return`<tr><td>${g}</td><td>${fmt(n)}</td><td>${fmt(sp)}</td><td class="tb" style="white-space:nowrap"><div class="tb-row"><button data-s="${g}" data-n="10">팔기 10</button><button data-s="${g}" data-n="100">팔기 100</button><button data-s="${g}" data-n="999999">전부 팔기</button></div><div class="tb-row"><button data-t="${g}" data-n="10">짐에 넣기 10</button><button data-t="${g}" data-n="999999">짐에 전부</button></div></td></tr>`;}).join('')}</table>`:'<p>창고가 비었다. 지도에서 내 영지 칸을 눌러 논·광산 같은 시설을 짓자.</p>'}`,w=>{
   w.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.s;let left=Math.min(+b.dataset.n,wh[g]||0);if(!left)return;ensureStock(c);while(left>0){const room=10-(press(c,g)%10+10)%10;const k=Math.min(left,room||10);p.money+=tradeSellUnit1203(c,g,press(c,g)+(room||10)/2)*k;wh[g]-=k;c.stock[g]+=k;addPress(c,g,k);left-=k;}if(!wh[g])delete wh[g];sfx('coins');draw();refresh();}));
   w.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.t;const k=Math.min(+b.dataset.n,wh[g]||0,capacity()-load());if(k<=0)return toast('짐 칸이 모자란다');wh[g]-=k;if(!wh[g])delete wh[g];p.goods[g]=(p.goods[g]||0)+k;draw();refresh();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='market'&&G.p.ware&&G.p.ware[c.id]&&Object.values(G.p.ware[c.id]).some(n=>n>0))A.push({l:`내 창고`,note:`${fmt(wareLoad(c.id))}개`,fn:()=>wareWin(c)});return A;};}
// 운송부대: 출발 고을의 창고 물건을 공짜로 싣는다
{const _bw=caravanBuyWin;caravanBuyWin=function(c,v){_bw(c,v);const wh=G.p.ware&&G.p.ware[v.from];const list=wh?Object.entries(wh).filter(([,n])=>n>0):[];if(!list.length)return;const w=$('#win');const body=w.querySelector('.win-body');const box=document.createElement('div');
  box.innerHTML=`<h4>내 영지 창고에서 싣기 (공짜)</h4><table class="tbl">${list.map(([g,n])=>`<tr><td>${g}</td><td>창고 ${fmt(n)}</td><td class="tb" style="white-space:nowrap"><button data-wh="${g}" data-n="100">싣기 100</button><button data-wh="${g}" data-n="999999">가득</button></td></tr>`).join('')}</table>`;
  const back=body.querySelector('#w-back');body.insertBefore(box,back);
  box.querySelectorAll('[data-wh]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.wh;if(v.hold&&v.hold.n&&(v.hold.g!==g||v.hold.inv))return toast('한 부대는 한 가지 물건만 싣는다');const k=Math.min(+b.dataset.n,wh[g]||0,caravanRoom(v));if(k<=0)return;wh[g]-=k;if(!wh[g])delete wh[g];v.hold=v.hold&&v.hold.n?v.hold:{g,n:0,cost:0,inv:false};v.hold.n+=k;v.lastBuy={g,inv:false,ware:true};caravanBuyWin(c,v);}));};}
// 다시 실을 때 창고 물건을 먼저 쓴다
{const _rb=caravanRebuy;caravanRebuy=function(v){if(v.lastBuy&&v.lastBuy.ware){const wh=G.p.ware&&G.p.ware[v.from];const g=v.lastBuy.g;const k=Math.min(cvCap(v),(wh&&wh[g])||0);if(k>0){wh[g]-=k;if(!wh[g])delete wh[g];v.hold={g,n:k,cost:0,inv:false};return k;}}return _rb(v);};}
// 지도에 시설 그림
function drawImp(g,j,x,y,k){const im=impAt(j);if(!im)return;const I=IMPS[im.k];const R=HX.R;
  g.save();if(!im.done){g.strokeStyle='rgba(255,230,150,.9)';g.lineWidth=0.35;g.setLineDash([0.8,0.6]);hexPath(g,x,y,R*0.78);g.stroke();g.setLineDash([]);}
  const K=im.k;
  if(K==='paddy'||K==='farm'){g.fillStyle=K==='paddy'?'rgba(110,170,190,.75)':'rgba(214,180,70,.85)';for(let a=0;a<2;a++)for(let b=0;b<2;b++)g.fillRect(x-2.2+a*2.3,y-1.6+b*1.7,2,1.4);g.strokeStyle='rgba(80,110,40,.9)';g.lineWidth=0.2;for(let a=0;a<2;a++)for(let b=0;b<2;b++)g.strokeRect(x-2.2+a*2.3,y-1.6+b*1.7,2,1.4);}
  else if(K==='mine'||K==='quarry'){g.fillStyle='#3a2c20';g.beginPath();g.arc(x,y+0.8,1.4,Math.PI,0);g.lineTo(x+1.4,y+1.6);g.lineTo(x-1.4,y+1.6);g.fill();g.strokeStyle='#a07a40';g.lineWidth=0.35;g.beginPath();g.arc(x,y+0.8,1.5,Math.PI,0);g.stroke();g.fillStyle='#6a5a48';g.fillRect(x+1.7,y+0.9,1.2,0.7);}
  else if(K==='ranch'){g.strokeStyle='#7a5a32';g.lineWidth=0.3;g.strokeRect(x-2.2,y-1.2,4.4,2.6);for(let a=0;a<5;a++){g.beginPath();g.moveTo(x-2.2+a*1.1,y-1.6);g.lineTo(x-2.2+a*1.1,y+1.4);g.stroke();}g.fillStyle='#5a3a20';g.beginPath();g.ellipse(x,y+0.2,0.9,0.5,0,0,7);g.fill();}
  else if(I.sp){const col={barracks:'#8a2a20',college:'#2a4a7a',fair:'#a8742a',fort:'#6a6258',beacon:'#b84a20',granary:'#7a5a32'}[K]||'#555';
    g.fillStyle=col;g.fillRect(x-1.8,y-0.6,3.6,2.2);g.fillStyle='#2a1a10';g.beginPath();g.moveTo(x-2.4,y-0.5);g.lineTo(x,y-2.2);g.lineTo(x+2.4,y-0.5);g.fill();
    if(K==='beacon'){g.fillStyle='#ffb040';g.beginPath();g.arc(x,y-2.6,0.7,0,7);g.fill();}if(K==='fort'){g.fillStyle='#8a8070';g.fillRect(x-2.6,y+1.2,5.2,0.8);}}
  else{g.fillStyle='#5a4028';g.fillRect(x-1.4,y-0.2,2.8,1.6);g.fillStyle='#8a2a20';g.beginPath();g.moveTo(x-1.9,y-0.1);g.lineTo(x,y-1.5);g.lineTo(x+1.9,y-0.1);g.fill();}
  if(I.sp||true){g.fillStyle='rgba(28,18,10,.85)';const tw=I.n.length*1.05+0.8;g.fillRect(x-tw/2,y+2.05,tw,1.3);g.fillStyle='#f6e7b8';g.font=`700 1.05px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(I.n,x,y+2.72);}
  if(im.broken){g.strokeStyle='#e03020';g.lineWidth=0.5;g.beginPath();g.moveTo(x-1.6,y-1.6);g.lineTo(x+1.6,y+1.6);g.moveTo(x+1.6,y-1.6);g.lineTo(x-1.6,y+1.6);g.stroke();}
  g.restore();}
