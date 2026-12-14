/* 조선입지전 — 게임 로직 */
'use strict';
let G=null;
const UI={mode:'town',hover:null,busy:false,path:null,found:null,foundMode:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
const $=s=>document.querySelector(s);
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const ABIL=STAT.filter(s=>s.k!=='hp');
const fmt=n=>Math.round(n).toLocaleString('ko-KR');
function jo(w,t){const c=w.charCodeAt(w.length-1);const has=c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28>0;const m={'이':['이','가'],'을':['을','를'],'은':['은','는'],'과':['과','와'],'으로':[(c-0xAC00)%28===8?'로':'으로','로']}[t];return w+(has?m[0]:m[1]);}
function pp(w,t){return jo(w,t).slice(w.length);}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

/* ---------- 시대·세력 ---------- */
function kingAt(y){let k=KINGS[0];for(const x of KINGS)if(y>=x[0])k=x;return k;}
function kingName(){if(G.king)return G.p.name+'(나)';return kingAt(G.y)[1];}
function reignLabel(){if(G.king)return`${G.p.name} 왕 ${G.y-G.kingYear?G.y-G.kingYear+'년':'즉위년'}`;const k=kingAt(G.y);const n=G.y-k[0];return`${k[1]} ${n?n+'년':'즉위년'}`;}
function familiesNow(){let f=FAMILY_ERAS[0];for(const x of FAMILY_ERAS)if(G.y>=x.from)f=x;return f.list;}
function nationName(id){const y=G?G.y:1500;if(id==='china')return y>=1636?'청':'명';if(id==='japan')return y<1573?'무로마치 막부':y<1603?'도요토미 정권':y<1868?'에도 막부':'메이지 일본';if(id==='jurchen')return y>=1616?'후금':'여진';if(id==='player')return G.king?'조선(국왕)':G.p.name+' 세력';if(id==='joseon')return'조선 조정';return NATIONS[id]?NATIONS[id].n:id;}
function nationColor(id){return(NATIONS[id]||NATIONS.joseon).c;}
function nationMil(id){const y=G.y;if(id==='japan')return y>=1868?1.8:(y>=1590&&y<1650)?1.25:1;if(id==='china')return y>=1636?(y>=1840?0.9:1.15):1;if(id==='jurchen')return 1.1;if(id==='russia')return 1.6;return 1;}
function raiderName(c){if(G.y>=1860&&c.port)return'서양 함대';if(c.lat>39)return G.y>=1616?'후금 군사':'여진족';return'왜구';}

/* ---------- 캐릭터 생성 ---------- */
const CC={};
function profById(id){return PROFS.find(p=>p.id===id);}
/* 사용자 요청(11/18): 치트 — 능력치 자유 · 현대 물건 제한 없음 */
function ccCheat(){try{return typeof metaGet==='function'&&!!metaGet().all;}catch(e){return false;}}
function rollStats(){const p=profById(CC.prof);CC.base={};for(const s of STAT)CC.base[s.k]=s.k==='hp'?100:(p.fixed[s.k]??R(5,75));CC.bonus=Object.fromEntries(STAT.map(s=>[s.k,0]));}
function ccMods(){return{str:Math.round((CC.height-170)/6+(CC.weight-65)/10),cha:(CC.looks-5)*3};}
function ccFinal(k){const m=ccMods();return clamp(CC.base[k]+CC.bonus[k]+(m[k]||0),1,100);}
function ccBonusLeft(){return 100-Object.values(CC.bonus).reduce((a,b)=>a+b,0);}
function randomizeCC(all){
  CC.sex=Math.random()<0.5?'m':'f';CC.name=CC.sex==='m'?pick(['김','이','박','최','정'])+pick(['민준','서준','도윤','지호','현우','준혁']):pick(['김','이','박','최','정'])+pick(['서연','지우','하윤','수아','민지','예린']);
  CC.age=R(18,45);CC.height=CC.sex==='m'?R(165,185):R(155,172);CC.weight=CC.sex==='m'?R(58,85):R(45,65);CC.looks=R(3,9);CC.life=R(60,90);CC.wealth=R(0,3);CC.know=R(0,2);CC.itemLimit=2;CC.techLimit=R(1,3);CC.techsCustom=false;CC.techs=null;
  CC.prof=pick(PROFS).id;CC.era=pick(ERAS).id;CC.start='random';CC.items=new Set();
  const pool=MODERN.map(m=>m.id).sort(()=>Math.random()-0.5);for(let i=0;i<CC.itemLimit;i++)CC.items.add(pool[i]);
  CC.seed=R(1,1e9);rollStats();
}
function initCC(){Object.assign(CC,{name:'김현우',sex:'m',age:28,height:174,weight:68,looks:5,life:80,wealth:1,know:1,itemLimit:2,techLimit:2,prof:'chem',era:'early',start:'random',items:new Set(['encyclo','aspirin']),techs:null,techsCustom:false,seed:R(1,1e9)});rollStats();}
const WEALTH=[['무일푼',10],['보통',100],['여유',300],['부자',1000]];
const KNOW=[['상식 수준',0.8],['대학 졸업',1],['석박사',1.3]];

function renderCreate(){
  const el=$('#create');
  const opt=(arr,v)=>arr.map((a,i)=>`<option value="${i}"${i==v?' selected':''}>${a[0]}</option>`).join('');
  const groups={};PROFS.forEach(p=>(groups[p.g]=groups[p.g]||[]).push(p));
  CC.itemLimit=ccCheat()?MODERN.length:2;ccTechSync();const prof=profById(CC.prof);const left=ccBonusLeft();const m=ccMods();
  const money=(WEALTH[CC.wealth][1]*(prof.moneyMul||1)+(CC.items.has('gold')?500:0));
  el.innerHTML=`
  <div class="cr-head"><h2>시간을 건너는 자</h2><p>현대에서 조선으로 떨어질 인물을 만든다. 직업을 누를 때마다 능력치가 새로 굴려진다.</p></div>
  <div class="cr-grid">
   <section class="panel cr-basic">
    <h3>기본 설정</h3>
    <label>이름<input id="cc-name" maxlength="8" value="${esc(CC.name)}"></label>
    <div class="row2"><label>성별<select id="cc-sex"><option value="m"${CC.sex==='m'?' selected':''}>남</option><option value="f"${CC.sex==='f'?' selected':''}>여</option></select></label>
    <label>나이 <b>${CC.age}</b><input type="range" id="cc-age" min="15" max="70" value="${CC.age}"></label></div>
    <div class="row2"><label>키 <b>${CC.height}cm</b><input type="range" id="cc-height" min="140" max="200" value="${CC.height}"></label>
    <label>몸무게 <b>${CC.weight}kg</b><input type="range" id="cc-weight" min="40" max="120" value="${CC.weight}"></label></div>
    <div class="row2"><label>외모 <b>${CC.looks}</b>/10<input type="range" id="cc-looks" min="1" max="10" value="${CC.looks}"></label>
    <label>수명 <b>${CC.life}세</b><input type="range" id="cc-life" min="50" max="100" value="${CC.life}"></label></div>
    <div class="row2"><label>재산<select id="cc-wealth">${opt(WEALTH,CC.wealth)}</select></label>
    <label>지식 수준<select id="cc-know">${opt(KNOW,CC.know)}</select></label></div>
    <div class="row2"><label>물건 제한 <b>2개</b><span class="fixv">고정</span></label>
    <label>테크 제한 <b>${CC.techLimit}단계</b><input type="range" id="cc-techLimit" min="1" max="4" value="${CC.techLimit}"></label></div>
    <label>떨어질 시대<select id="cc-era">${ERAS.map(e=>`<option value="${e.id}"${CC.era===e.id?' selected':''}>${e.n} (${e.y}년)</option>`).join('')}</select></label>
    <p class="note">${ERAS.find(e=>e.id===CC.era).desc}</p>
    <label>도착 지점<select id="cc-start"><option value="random">무작위</option>${CITY_DEF.filter(d=>d[9]==='joseon').map(d=>`<option value="${d[0]}"${CC.start===d[0]?' selected':''}>${d[1]} (${d[4]})</option>`).join('')}</select></label>
   </section>
   <section class="panel cr-prof">
    <h3>직업 <button class="btn sm" id="cc-random">전부 무작위</button></h3>
    ${Object.entries(groups).map(([g,ps])=>`<div class="pgroup"><span>${g}</span><div>${ps.map(p=>`<button class="pbtn${p.id===CC.prof?' on':''}" data-prof="${p.id}">${p.n}</button>`).join('')}</div></div>`).join('')}
    <div class="pdesc"><b>${prof.n}</b> — ${prof.d}<br><small>전문 분야: ${prof.fields.length?prof.fields.map(f=>f==='all'?'전 분야':FIELD_N[f]).join(', '):'없음'}</small></div>
    <div class="ccT" id="cc-tech">${ccTechHTML()}</div>
   </section>
   <section class="panel cr-stat">
    <div class="cr-face"><canvas id="cc-face" width="132" height="160"></canvas>
     <div><div class="big">${esc(CC.name)}</div><div>${prof.n} · ${CC.sex==='m'?'남':'여'} · ${CC.age}세</div><div>시작 자금 <b>${fmt(money)}냥</b></div><button class="btn sm" id="cc-reroll">능력치 다시 굴리기</button></div></div>
    <h3>능력치 <span class="bonus ${left?'':'zero'}">${ccCheat()?"능력치 자유":"보너스 "+left}</span></h3>
    <table class="stbl"><thead><tr><th></th><th>기본</th><th>보너스</th><th>체형</th><th>최종</th><th></th></tr></thead><tbody>
    ${ABIL.map(s=>{const f=ccFinal(s.k);return`<tr><th>${s.n}</th><td>${CC.base[s.k]}${profById(CC.prof).fixed[s.k]!=null?'<i>고정</i>':''}</td><td>
      <button class="mini" data-dec="${s.k}" aria-label="${s.n} 감소">−</button><b>${CC.bonus[s.k]}</b><button class="mini" data-inc="${s.k}" aria-label="${s.n} 증가">+</button></td>
      <td>${m[s.k]?(m[s.k]>0?'+':'')+m[s.k]:''}</td><td><b>${f}</b></td><td class="barcell"><span class="bar"><i style="width:${f}%"></i></span></td></tr>`;}).join('')}
    </tbody></table>
    <h3>초상 고르기 <small>${CC.pt?'고정':'자동: 옷차림·신분에 따라 바뀜'}</small></h3>
    <div class="ptpick"><button class="ptc auto${!CC.pt?' on':''}" data-pt="">자동</button>${PT_NAMES.map(k=>`<button class="ptc${CC.pt===k?' on':''}" data-pt="${k}" style="background-image:url(img/pt_${k}.webp)" aria-label="초상 ${k}"></button>`).join('')}</div>
    <h3>가지고 갈 현대 물건 <small>${CC.items.size}/${CC.itemLimit}</small></h3>
    <div class="items">${MODERN.map(it=>`<label class="chk${CC.items.has(it.id)?' on':''}"><input type="checkbox" data-item="${it.id}"${CC.items.has(it.id)?' checked':''}><span><b>${it.n}</b><small>${it.d}</small></span></label>`).join('')}</div>
   </section>
  </div>
  <div class="cr-foot"><button class="btn" id="cc-back">돌아가기</button><button class="btn primary" id="cc-go">조선으로 떨어진다</button></div>`;
  drawPortrait($('#cc-face'),{sex:CC.sex,pt:CC.pt||(CC.sex==='f'?'f_modern':'m_modern')});
  el.querySelectorAll('[data-pt]').forEach(b=>b.addEventListener('click',()=>{CC.pt=b.dataset.pt||null;renderCreate();}));
  const bindRange=(id,k,re)=>{const e=$('#cc-'+id);e&&e.addEventListener(re?'change':'input',()=>{CC[k]=+e.value;renderCreateKeep(id);});};
  ['age','height','weight','looks','life','techLimit'].forEach(k=>bindRange(k,k));ccTechBind();
  $('#cc-name').addEventListener('change',e=>{CC.name=e.target.value.trim()||'이름없음';renderCreate();});
  $('#cc-sex').addEventListener('change',e=>{CC.sex=e.target.value;renderCreate();});
  $('#cc-wealth').addEventListener('change',e=>{CC.wealth=+e.target.value;renderCreate();});
  $('#cc-know').addEventListener('change',e=>{CC.know=+e.target.value;renderCreate();});
  $('#cc-era').addEventListener('change',e=>{CC.era=e.target.value;renderCreate();});
  $('#cc-start').addEventListener('change',e=>{CC.start=e.target.value;});
  el.querySelectorAll('[data-prof]').forEach(b=>b.addEventListener('click',()=>{CC.prof=b.dataset.prof;CC.techsCustom=false;CC.ttab=null;rollStats();renderCreate();}));
  el.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.inc;if(ccCheat()&&ccFinal(k)<100){CC.bonus[k]+=Math.min(5,100-ccFinal(k));renderCreate();}else if(ccBonusLeft()>0&&ccFinal(k)<100){CC.bonus[k]+=Math.min(5,ccBonusLeft(),100-ccFinal(k));renderCreate();}}));
  el.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.dec;if(ccCheat()&&ccFinal(k)>1){CC.bonus[k]-=Math.min(5,ccFinal(k)-1);renderCreate();}else if(CC.bonus[k]>0){CC.bonus[k]=Math.max(0,CC.bonus[k]-5);renderCreate();}}));
  el.querySelectorAll('[data-item]').forEach(b=>b.addEventListener('change',()=>{const id=b.dataset.item;if(b.checked){if(CC.items.size<CC.itemLimit)CC.items.add(id);}else CC.items.delete(id);renderCreate();}));
  $('#cc-random').addEventListener('click',()=>{randomizeCC();renderCreate();});
  $('#cc-reroll').addEventListener('click',()=>{rollStats();renderCreate();});
  $('#cc-back').addEventListener('click',()=>showScreen('title'));
  $('#cc-go').addEventListener('click',e=>{const b=e.currentTarget;b.disabled=true;b.textContent='조선 땅을 그리는 중…';setTimeout(startGame,40);});
}
/* 기억하는 현대 기술 고르기 — 테크 제한 단계 안에서, 지식 수준만큼 */
function ccTechPool(){return TECHS.filter(t=>t.t<=CC.techLimit*2);}
function ccTechMax(){return 6+CC.know*3;}
function ccMine(t){const pf=profById(CC.prof);return pf.fields.includes('all')||t.f.some(f=>pf.fields.includes(f));}
function ccProfTechs(){const by={};ccTechPool().filter(ccMine).sort((a,b)=>a.t-b.t||(a.j||0)-(b.j||0)).forEach(t=>(by[t.t]=by[t.t]||[]).push(t.id));const ts=Object.keys(by).sort((a,b)=>a-b),out=[],max=ccTechMax();for(let r=0;out.length<max&&ts.some(k=>by[k].length);r++)for(const k of ts){if(out.length>=max)break;const id=by[k].shift();if(id)out.push(id);}return out;}
function ccTechSync(){if(!CC.techs||!CC.techsCustom){CC.techs=new Set(ccProfTechs());return;}const ok=new Set(ccTechPool().map(t=>t.id));CC.techs=new Set([...CC.techs].filter(id=>ok.has(id)).slice(0,ccTechMax()));}
function ccFieldName(f){const r=typeof TFIELDS!=='undefined'&&TFIELDS.find(x=>x[0]===f);return r?r[1]:FIELD_N[f]||f;}
function ccTechHTML(){
  const pool=ccTechPool(),max=ccTechMax(),pf=profById(CC.prof),lim=Math.min(8,CC.techLimit*2);
  const order=(typeof TFIELDS!=='undefined'?TFIELDS.map(x=>x[0]):Object.keys(FIELD_N));
  const fields=order.filter(f=>pool.some(t=>t.f.includes(f)));
  fields.sort((a,b)=>(pf.fields.includes(b)?1:0)-(pf.fields.includes(a)?1:0));
  if(!CC.ttab||!fields.includes(CC.ttab))CC.ttab=fields.find(f=>pf.fields.includes(f))||fields[0];
  const cnt=f=>pool.filter(t=>t.f.includes(f)&&CC.techs.has(t.id)).length;
  const list=pool.filter(t=>t.f.includes(CC.ttab)).sort((a,b)=>a.t-b.t||(a.j||0)-(b.j||0));
  const full=CC.techs.size>=max;
  const ic=id=>{if(typeof TECH_ICON==='undefined')return'';const i=TECH_ICON[id];if(i==null)return'<i class="tci none"></i>';return`<i class="tci" style="background-position:${-(i%TECH_ICON_C)*42}px ${-Math.floor(i/TECH_ICON_C)*31}px"></i>`;};
  const chosen=[...CC.techs].map(id=>TECH[id]).filter(Boolean);
  return`<h3>기억하는 기술 <small class="${full?'full':''}">${CC.techs.size}/${max}</small><span class="ccTb"><button class="btn sm" id="cc-trec">직업 추천</button><button class="btn sm" id="cc-tclr">비우기</button></span></h3>
   <p class="note">테크 제한 <b>${CC.techLimit}단계</b> → <b>${ERA_N[lim]}</b> 기술까지 기억해 갈 수 있다. 고른 기술은 조선에서 <b>연구 비용 30%, 기간 절반</b>. 지식 수준이 높을수록 더 많이 고른다. ★ 전문 분야</p>
   <div class="ctabs">${fields.map(f=>{const c=cnt(f);return`<button class="ctab${f===CC.ttab?' on':''}${pf.fields.includes(f)||pf.fields.includes('all')?' mine':''}" data-tf="${f}">${pf.fields.includes(f)?'★':''}${ccFieldName(f)}${c?`<i>${c}</i>`:''}</button>`;}).join('')}</div>
   <div class="clist">${list.map(t=>{const on=CC.techs.has(t.id);return`<label class="tchip${on?' on':''}${full&&!on?' dis':''}" title="${esc(t.d||'')}"><input type="checkbox" data-tk="${t.id}"${on?' checked':''}${full&&!on?' disabled':''}>${ic(t.id)}<span><b>${t.n}</b><small>${ERA_N[t.t]||''}${ccMine(t)?' · ★':''}</small></span></label>`;}).join('')}</div>
   <div class="cpick">${chosen.length?chosen.sort((a,b)=>a.t-b.t).map(t=>`<button class="cpk" data-tx="${t.id}" title="빼기">${t.n} ✕</button>`).join(''):'<small>고른 기술이 없다. 맨몸의 지식으로 떨어진다.</small>'}</div>`;
}
function ccTechRefresh(){const box=$('#cc-tech');if(!box)return;const l=box.querySelector('.clist'),st=l?l.scrollTop:0;box.innerHTML=ccTechHTML();const l2=box.querySelector('.clist');if(l2)l2.scrollTop=st;ccTechBind();}
function ccTechBind(){const box=$('#cc-tech');if(!box)return;
  box.querySelectorAll('[data-tf]').forEach(b=>b.addEventListener('click',()=>{CC.ttab=b.dataset.tf;ccTechRefresh();box.querySelector('.clist').scrollTop=0;}));
  box.querySelectorAll('[data-tk]').forEach(b=>b.addEventListener('change',()=>{const id=b.dataset.tk;CC.techsCustom=true;if(b.checked){if(CC.techs.size<ccTechMax())CC.techs.add(id);}else CC.techs.delete(id);ccTechRefresh();}));
  box.querySelectorAll('[data-tx]').forEach(b=>b.addEventListener('click',()=>{CC.techsCustom=true;CC.techs.delete(b.dataset.tx);ccTechRefresh();}));
  $('#cc-trec').addEventListener('click',()=>{CC.techsCustom=false;CC.techs=new Set(ccProfTechs());ccTechRefresh();});
  $('#cc-tclr').addEventListener('click',()=>{CC.techsCustom=true;CC.techs=new Set();ccTechRefresh();});}
function renderCreateKeep(id){if(CC.items.size>CC.itemLimit){CC.items=new Set([...CC.items].slice(0,CC.itemLimit));}renderCreate();const e=$('#cc-'+id);if(e)e.focus();}

/* ---------- 새 게임 ---------- */
function makeCity(d,y){
  const[id,name,lat,lon,prov,size,port,goods,demand,nation]=d;let owner=nation;
  if(nation==='jurchen'&&y>=1636)owner='china';if(id==='haesamwi'&&y>=1860)owner='russia';
  const pop=([0,700,2000,5000,12000,30000][size]+R(0,300))*POPK;
  return{id,name,lat,lon,prov,size,port:!!port,goods,demand,nation,owner,pop,agri:R(25,45),biz:15+size*8+R(0,10),san:R(12,30),road:15+size*5+R(0,10),safe:R(35,55),wall:size*12+R(0,8),edu:8+size*5,mind:R(45,60),soldiers:(nation==='joseon'?size*350:size*550)+R(0,200),bld:defaultBld(size,port,id),issues:[],seed:R(1,1e9),gov:null,tapplied:[]};
}
function defaultBld(size,port,id){const b=['gwana','market','tavern'];if(size>=2)b.push('workshop','cloth','pharmacy');if(size>=3)b.push('dojo','academy','gamble');if(size>=4||id==='hanyang')b.push('mansion');if(port)b.push('port');return b;}
function buildRoutes(){
  const cs=Object.values(G.cities);const dd=(a,b)=>Math.hypot((a.lon-b.lon)*Math.cos((a.lat+b.lat)/2*Math.PI/180),a.lat-b.lat);
  const seaFrac=(a,b)=>{let s=0;const n=14;for(let i=1;i<n;i++){const lon=a.lon+(b.lon-a.lon)*i/n,lat=a.lat+(b.lat-a.lat)*i/n;if(!isLand(lon,lat))s++;}return s/(n-1);};
  const routes=[];const has=new Set();const add=(a,b,sea)=>{const k=a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id;if(has.has(k))return;has.add(k);routes.push({a:a.id,b:b.id,sea,d:dd(a,b)});};
  for(const a of cs){const near=cs.filter(b=>b!==a).map(b=>[b,dd(a,b)]).sort((x,y)=>x[1]-y[1]);let n=0;
    for(const[b,d]of near){if(n>=4||d>3.2)break;const sf=seaFrac(a,b);if(sf<0.12){add(a,b,false);n++;}}
    if(a.port){let m=0;for(const[b,d]of near){if(m>=3||d>7)break;if(!b.port)continue;const sf=seaFrac(a,b);if(sf>=0.12){add(a,b,true);m++;}}}
    if(!routes.some(r=>r.a===a.id||r.b===a.id)){const[b]=near[0];add(a,b,seaFrac(a,b)>=0.12);}}
  // connectivity
  for(let guard=0;guard<20;guard++){const comp=components(routes,cs);if(comp.length<=1)break;const A=comp[0],B=comp.slice(1).flat();let best=null;for(const a of A)for(const b of B){const d=dd(a,b);if(!best||d<best[2])best=[a,b,d];}add(best[0],best[1],seaFrac(best[0],best[1])>=0.12);}
  G.routes=routes;
}
function components(routes,cs){const adj={};cs.forEach(c=>adj[c.id]=[]);routes.forEach(r=>{adj[r.a].push(r.b);adj[r.b].push(r.a);});const seen=new Set(),out=[];for(const c of cs){if(seen.has(c.id))continue;const q=[c.id],comp=[];seen.add(c.id);while(q.length){const x=q.pop();comp.push(G.cities[x]);for(const y of adj[x])if(!seen.has(y)){seen.add(y);q.push(y);}}out.push(comp);}return out;}

function startGame(){
  abortRun1207();
  const era=ERAS.find(e=>e.id===CC.era);const prof=profById(CC.prof);
  G={v:1,y:era.y,m:era.m,d:1,era:era.id,cities:{},routes:[],favor:{},met:[],ret:[],wars:{},king:false,rebel:false,hegemony:false,world:[],news:[],flags:{},inv:{},seq:1};
  if(!TERRAIN)TERRAIN=buildTerrain();
  for(const d of CITY_DEF)G.cities[d[0]]=makeCity(d,era.y);
  G.popv=2;if(typeof popCalibrate==='function')popCalibrate(true);
  buildRoutes();
  const st={};STAT.forEach(s=>st[s.k]=ccFinal(s.k));
  const known=CC.techs?[...CC.techs].filter(id=>TECH[id]):TECHS.filter(t=>t.t<=CC.techLimit*2&&(prof.fields.includes('all')||t.f.some(f=>prof.fields.includes(f)))).map(t=>t.id);
  const start=CC.start==='random'?pick(Object.values(G.cities).filter(c=>c.nation==='joseon')).id:CC.start;
  G.p={pt:CC.pt||null,rpts:0,name:CC.name,sex:CC.sex,age:CC.age,height:CC.height,weight:CC.weight,looks:CC.looks,life:CC.life,prof:CC.prof,seed:CC.seed,know:CC.know,
    st,sta:st.hp,money:WEALTH[CC.wealth][1]*(prof.moneyMul||1)+(CC.items.has('gold')?500:0),fame:0,notor:0,rank:0,
    equip:{coat:'modern'},ownEq:['modern'],goods:{},prods:{},meds:{ssang:1},items:[...CC.items],aspirin:CC.items.has('aspirin')?5:0,
    techs:CC.items.has('seeds')?['potato']:[],research:{},known,city:start,home:[],shops:{},works:{},gwageo:0,days:0,stolen:0,battles:0,solved:0};
  for(const[f]of familiesNow())G.favor[f]=0;{const f0=(prof.fields.find(f=>CHAINS[f])||'agri');G.rt=CHAINS[f0][0];RTAB=f0;}
  for(const c of Object.values(G.cities))if(c.nation==='joseon'||c.nation==='jurchen')for(let i=0;i<R(1,2);i++)spawnIssue(c);
  showScreen('game');UI.mode='town';UI.layout=null;resizeCanvas();refresh();AUD.bgm('town');
  intro();
}
async function intro(){
  UI.busy=true;const c=G.cities[G.p.city];
  const FILM=(typeof FILM1123==='function')?await FILM1123():false;   // 1123: 내레이션 대신 시작 영상
  if(!FILM){voice('intro1');setTimeout(()=>sfx('crowd'),4500);await say(`눈앞이 하얗게 번쩍였다. 정신을 차려 보니 흙먼지 날리는 길 위다. 초가지붕, 상투 튼 사람들, 낯선 말소리...`,null,'intro');}
  if(!FILM){voice('jumo_intro');sfx('crowd');await say(`"이보시오, 옷차림이 해괴하구려. 어디서 온 뉘시오?" 지나던 사람이 수군댄다. 여기는 ${jo(c.name,'이')}고, 지금은 ${reignLabel()}(${G.y}년)이라 한다.`,npcOf('주막 주모','f'),'intro');}
  if(!FILM){voice('intro2');await say(`(${G.p.name}. 나는 ${jo(profById(G.p.prof).n,'이')}었다. 이 시대에서 살아남아야 한다. 주막에서 사람들 이야기를 듣고, 일을 해서 돈을 벌고, 내가 가진 지식으로 이 나라를 바꿀 수 있을지도...)`);}
  if(G.p.known.length)await say(`(머릿속에 현대 지식이 생생하다: ${G.p.known.slice(0,4).map(id=>TECH[id].n).join(', ')}${G.p.known.length>4?' 등':''}. 서원에서 연구하면 금방 되살릴 수 있겠어.)`);
  await say('마을의 건물을 눌러 들어가 보자. 하루에 한 가지 행동을 할 수 있고, 일을 하면 체력이 10씩 줄어든다. 지치면 주막이나 자택에서 쉬자.');
  UI.busy=false;refresh();
}
function npcOf(job,sex){return{n:job,seed:R(1,1e9),sex:sex||'m',age:R(25,60)};}

/* ---------- 이슈 ---------- */
function spawnIssue(c,type,sev){
  if(c.issues.length>=4)return;
  if(!type){const w={poverty:3,famine:2,disease:2,sanit:3,road:2,sprawl:c.size>=3?2:0,absurd:2,gang:c.size>=3?2:1,thug:3,tyranny:c.nation==='joseon'?2:0,corrupt:c.nation==='joseon'?3:1,taxevade:c.size>=3?2:0,tiger:c.size<=3?3:1,raider:(c.lat>39.5||(c.port&&c.lat<36))?2:0};
    if(G.era==='end'){w.corrupt+=3;w.tyranny+=2;w.disease+=1;}if(G.y>=1590&&G.y<1600&&c.lat<36.5)w.raider+=2;
    const ks=Object.keys(w).filter(k=>w[k]>0&&!c.issues.some(i=>i.type===k));if(!ks.length)return;let tot=ks.reduce((a,k)=>a+w[k],0),r=Math.random()*tot;type=ks[0];for(const k of ks){r-=w[k];if(r<=0){type=k;break;}}}
  if(c.issues.some(i=>i.type===type))return;
  c.issues.push({type,sev:sev||R(1,3),fam:pick(familiesNow())[0],id:G.seq++});
}
function issueText(c,is){const d=ISSUES[is.type];return pick(d.t).replace('{c}',c.name).replace('{f}',is.fam).replace('{r}',raiderName(c));}

/* ---------- 메시지 ---------- */
let msgResolve=null,typing=null;
function say(text,who,still){if(still)showStill(still);return new Promise(res=>{showMsg(text,who,null);msgResolve=res;});}
function ask(text,options,who){return new Promise(res=>{showMsg(text,who,options);msgResolve=res;});}
function showMsg(text,who,options){
  const box=$('#msg');box.hidden=false;$('#msgname').textContent=who?who.n:'';$('#msgname').hidden=!who;
  const face=$('#msgface');face.parentElement.hidden=!who;if(who)drawPortrait(face,who);
  const t=$('#msgtext');const ch=$('#msgchoices');ch.innerHTML='';$('#msgnext').hidden=!!options;
  let i=0;clearInterval(typing);t.textContent='';
  const finish=()=>{clearInterval(typing);typing=null;t.textContent=text;if(options){ch.innerHTML=options.map((o,k)=>{const oo=typeof o==='string'?{l:o}:o;return`<button class="choice" data-k="${k}"${oo.dis?' disabled':''}>${esc(oo.l)}${oo.note?`<small>${esc(oo.note)}</small>`:''}</button>`;}).join('');ch.querySelectorAll('.choice').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();closeMsg(+b.dataset.k);}));}};
  if(UI.reduce)finish();else typing=setInterval(()=>{i+=2;t.textContent=text.slice(0,i);if(i>=text.length)finish();},16);
  box._finish=finish;box._options=options;
}
function abortRun1207(){/* C-023/C-024: 이전 회차의 대기 중 대화·이벤트를 끊는다. resolve 하지 않으므로 옛 흐름은 이어지지 않는다 */msgResolve=null;try{$('#msg').hidden=true;hideStill();}catch(e){}UI.busy=false;UI._evBusy=false;try{if(typeof HEV_Q!=='undefined')HEV_Q.length=0;}catch(e){}}
function closeMsg(v){$('#msg').hidden=true;hideStill();const r=msgResolve;msgResolve=null;r&&r(v);}
function msgClick(){const box=$('#msg');if(typing){box._finish();return;}if(!box._options)closeMsg();}

/* ---------- 창 ---------- */
function openWin(title,html,bind){const w=$('#win');const same=!w.hidden&&w.dataset.title===title;const keep=same?[...w.querySelectorAll('.win-body,.tscroll')].map(e=>e.scrollTop):null;w.hidden=false;w.dataset.title=title;w.innerHTML=`<div class="win-title"><span>${title}</span><button class="x" id="win-x" aria-label="닫기">✕</button></div><div class="win-body">${html}</div>`;$('#win-x').addEventListener('click',closeWin);bind&&bind(w);if(keep)[...w.querySelectorAll('.win-body,.tscroll')].forEach((e,i)=>{if(keep[i]!=null)e.scrollTop=keep[i];});}
function closeWin(){const w=$('#win');if(w.hidden)return;w.hidden=true;if(UI.cmd){UI.cmd=null;refresh();}const cb=w._onclose;w._onclose=null;cb&&cb();}

/* ---------- 능력치 ---------- */
function eff(k){const p=G.p;let v=p.st[k];for(const id of Object.values(p.equip)){const e=EQ[id];if(e&&e[k])v+=e[k];}
  if(k==='cra'&&p.items.includes('knife'))v+=8;if(k==='tac'&&p.items.includes('binocular'))v+=8;if(k==='cha'&&p.items.includes('watch'))v+=5;if(k==='cha'&&p.rank>=3)v+=p.rank;return Math.max(1,v);}
function grow(k,mult=1){if(k==='hp')return 0;const p=G.p;let m=mult*(p.prof==='none'?1.5:1);if(k==='spe'&&p.prof==='hostess')m*=2;let g=0;for(let t=0;t<Math.ceil(m);t++){const ch=(1-p.st[k]/115)*Math.min(1,m-t);if(Math.random()<ch&&p.st[k]<100){p.st[k]++;g++;}}if(g)G.news.push(`내 능력 · ${SN[k]} +${g}${UI.act?` (${UI.act})`:''}`);return g;}
function hasProf(...ids){return ids.includes(G.p.prof);}
function capacity(){return Math.round(20+G.p.st.hp/4)*(hasProf('porter','peddler')?2:1);}
function load(){return Object.values(G.p.goods).reduce((a,b)=>a+b,0);}
// 가신 능력치 + 입은 장비
function rS(r,k){let v=r.st[k]!=null?r.st[k]:(k==='tac'?30:0);for(const id of Object.values(r.eq||{})){const e=EQ[id];if(e&&e[k])v+=e[k];}return v;}
function topRet(k,n=1){return G.ret.slice().sort((a,b)=>b.st[k]-a.st[k]).slice(0,n).reduce((a,r)=>a+r.st[k],0);}
function milMult(){let m=1;for(const t of G.p.techs)if(TECH[t].mil)m+=TECH[t].mil;return m;}
function owned(){return Object.values(G.cities).filter(c=>c.owner==='player');}

/* ---------- 시간 ---------- */
async function spend(days=1,sta=10){G.p.sta=Math.max(0,G.p.sta-sta);await passDays(days);}
async function passDays(n){
  for(let i=0;i<n;i++){G.d++;G.p.days++;if(typeof dailyTick==='function')dailyTick();if(G.d>30){G.d=1;G.m++;if(G.m>12){G.m=1;G.y++;yearly();}monthly();}
    if(Math.random()<0.035)lifeEvent();}
  await flushNews();
  await checkEnd();
  refresh();
}
function lifeEvent(){const p=G.p;const ev=pick([
  ()=>{p.st.cha=clamp(p.st.cha+1,1,100);return'길에서 짐 진 노인을 도왔다. 소문이 좋게 났다. 매력 +1';},
  ()=>{p.st.int=clamp(p.st.int+1,1,100);return'버려진 서책을 주워 밤새 읽었다. 지력 +1';},
  ()=>{p.sta=Math.max(0,p.sta-10);return'돌부리에 걸려 넘어졌다. 체력 -10';},
  ()=>{const m=R(3,20);p.money+=m;return`길에서 엽전 꾸러미를 주웠다. +${m}냥`;},
  ()=>{p.st.spe=clamp(p.st.spe+1,1,100);return'장터 흥정꾼과 입씨름을 했다. 화술 +1';},
  ()=>{p.st.str=clamp(p.st.str+1,1,100);return'산길을 오르내리다 보니 몸이 단단해졌다. 무력 +1';}]);G.news.push('· '+ev());}
// 한달 결산 보고: 소식을 달마다 모아 개인정보에서 다시 볼 수 있게 남긴다
function recordReport(lines){const p=G.p;if(!p||!lines.length)return;p.reports=p.reports||[];const t=`${G.y}년 ${G.m}월`;let r=p.reports[p.reports.length-1];
  if(!r||r.t!==t){r={t,lines:[],money:p.money,prev:p._repMoney==null?p.money:p._repMoney};p.reports.push(r);if(p.reports.length>36)p.reports.shift();}
  for(const l of lines)r.lines.push(l);r.money=p.money;p._repMoney=p.money;}
function reportHtml(i){const p=G.p;const rs=p.reports||[];if(!rs.length)return'<p>아직 결산 보고가 없다. 결산 보고는 이 기능이 생긴 뒤부터 기록된다. 다음 달 1일이 되면 첫 보고가 쌓인다. (휴식을 길게 하면 빨리 볼 수 있다)</p>';i=Math.max(0,Math.min(rs.length-1,i));const r=rs[i];const d=r.money-r.prev;
  return`<div class="tb-row" style="align-items:center;gap:8px;margin:6px 0"><button class="mini-btn" data-rep="${i-1}"${i<=0?' disabled':''}>◀ 이전 달</button><b style="flex:1;text-align:center">${r.t} 결산</b><button class="mini-btn" data-rep="${i+1}"${i>=rs.length-1?' disabled':''}>다음 달 ▶</button></div>
  <p class="sub">소지금 ${fmt(r.money)}냥 <span style="color:${d>=0?'#2e6b2e':'#a33'}">(지난 결산보다 ${d>=0?'+':''}${fmt(d)}냥)</span></p>
  ${(()=>{const mine=r.lines.filter(l=>/냥|운송|점포|공방|제작|부대|가신|영지|연구|내 능력|투자/.test(l)),world=r.lines.filter(l=>!mine.includes(l));const row=l=>{const big=l.startsWith('!');const txt=big?l.slice(1):l;const m=txt.match(/([+-])[\d,]+냥/);const col=big?'#8a4b00':m?(m[1]==='+'?'#2e6b2e':'#a33'):(/품삯|급료|길삯/.test(txt)?'#a33':'');return`<tr><td style="${col?`color:${col};`:''}${big?'font-weight:bold':''}">${esc(txt)}</td></tr>`;};
   return`<div class="tscroll" style="max-height:360px"><h4>내 살림</h4><table class="tbl">${mine.map(row).join('')||'<tr><td>이달은 수입·지출 소식이 없다</td></tr>'}</table><h4>세상 소식</h4><table class="tbl">${world.map(row).join('')||'<tr><td>조용한 달이었다</td></tr>'}</table></div>`;})()}
  <div hidden><table>${r.lines.map(l=>{const big=l.startsWith('!');const txt=big?l.slice(1):l;const m=txt.match(/([+-])[\d,]+냥/);const col=big?'#8a4b00':m?(m[1]==='+'?'#2e6b2e':'#a33'):(/품삯|급료|녹봉 지출|길삯/.test(txt)?'#a33':'');return`<tr><td style="${col?`color:${col};`:''}${big?'font-weight:bold':''}">${esc(txt)}</td></tr>`;}).join('')}</table></div>`;}
function reportWin(i){const p=G.p;const rs=p.reports||[];if(i==null)i=rs.length-1;openWin('개인정보 · 한달 결산 보고',reportHtml(i)+'<button class="mini-btn" id="w-back">← 개인정보로</button>',w=>{w.querySelectorAll('[data-rep]').forEach(b=>b.addEventListener('click',()=>reportWin(+b.dataset.rep)));w.querySelector('#w-back').addEventListener('click',()=>statusWin());});}
async function flushNews(){if(!G.news.length)return;const lines=G.news.splice(0);recordReport(lines);const big=lines.filter(l=>l.startsWith('!'));const small=lines.filter(l=>!l.startsWith('!'));
  for(const b of big){if(b.includes('임진왜란')||b.includes('왜군'))voice('imjin');else if(b.includes('병자호란')||b.includes('압록강'))voice('war');else if(b.includes('함대'))voice('west');if(b.includes('!'))sfx('gong');await say(b.slice(1),null,b.includes('임진왜란')||b.includes('왜군')?'imjin':(b.includes('병자호란')||b.includes('함대')||b.includes('난을')||b.includes('군란'))?'battle':null);}if(small.length){const mine=small.filter(l=>/냥/.test(l));const show=(mine.length?mine:small).slice(-6);}if(small.length)toast(((small.filter(l=>/냥/.test(l)).length?small.filter(l=>/냥/.test(l)):small).slice(-6)).join('  ·  ')+'  (개인정보 › 결산 보고에서 다시 볼 수 있다)',9000);}
function toast(t,ms){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,ms||3600);}

function monthly(){
  const p=G.p;let income=0,upkeep=0;
  // 왕위 계승
  const k=kingAt(G.y);if(!G.king&&G.lastKing&&G.lastKing!==k[1])G.news.push(`!${k[1]}께서 즉위하셨다. 새 임금의 시대가 열린다.`);G.lastKing=k[1];
  const fams=familiesNow().map(f=>f[0]);for(const f of fams)if(G.favor[f]==null){G.favor[f]=0;G.news.push(`!조정의 판도가 바뀌었다. ${f} 집안이 새로 권세를 잡았다.`);}
  for(const f in G.favor)G.favor[f]=Math.max(0,G.favor[f]-(fams.includes(f)?1:3));
  for(const c of Object.values(G.cities)){
    const grow=(c.agri+c.san+c.mind-120)/6000;c.pop=Math.max(200,Math.round(c.pop*(1+grow)));
    {const gp=c.pop/POPK;c.size=gp<1000?1:gp<3000?2:gp<8000?3:gp<20000?4:5;}
    if(c.owner!=='player'){const capS=c.id==='hanyang'?Math.max(10000,c.size*900):c.size*900;c.soldiers=c.soldiers>capS?c.soldiers:Math.min(capS,c.soldiers+c.size*25);}
    c.mind=clamp(c.mind-c.issues.length*0.6+(c.owner==='player'?0.5:0),0,100);
    if((c.nation==='joseon'||c.owner==='player'||c.founded)&&Math.random()<0.07)spawnIssue(c);
    if(c.owner==='player'){const tax=c.pop/POPK/65*(0.4+c.biz/90+c.agri/120)*(1+techBonus().tax)*(p.techs.includes('industry')?2:1)*(p.techs.includes('telegraph')?1.1:1);income+=tax;upkeep+=c.soldiers*0.02;
      if(c.gov!=null){const r=G.ret.find(x=>x.id===c.gov);if(r){const k=pick(['agri','biz','san','road','safe','edu']);const sk={agri:'int',biz:'biz',san:'int',road:'cra',safe:'str',edu:'int'}[k];c[k]=clamp(c[k]+(r.st[sk]>60?2:1),0,100);}else c.gov=null;}
      if(c.mind<15&&Math.random()<0.4){c.owner=c.nation==='joseon'&&!G.king?'joseon':c.founded?'player':c.nation;if(c.owner!=='player')G.news.push(`!${c.name}에서 민란이 일어나 내 손을 떠났다!`);}}
  }
  for(const[cid,lv]of Object.entries(p.shops)){const c=G.cities[cid];if(!c)continue;income+=(c.biz*1.3+c.pop/POPK/180)*lv*(1+eff('biz')/250)*(hasProf('shop')?1.3:hasProf('barowner')?1.2:1)*(typeof shopMgrMult==='function'?shopMgrMult(cid):1);}
  for(const[cid,tid]of Object.entries(p.works)){const t=TECH[tid];if(t&&t.prod)income+=(t.prod.price-t.prod.cost)*(3+eff('cra')/15);}
  let sal=0;for(const r of G.ret)sal+=r.sal;
  const net=Math.round(income-upkeep);p.money+=net;
  if(p.money>=sal){p.money-=sal;G.ret.forEach(r=>r.loy=clamp(r.loy+1,0,100));}else{G.ret.forEach(r=>r.loy=clamp(r.loy-10,0,100));G.news.push('!녹봉을 주지 못했다. 가신들의 불만이 커진다.');}
  for(const r of G.ret.slice())if(r.loy<20&&Math.random()<0.35){G.ret.splice(G.ret.indexOf(r),1);owned().forEach(c=>{if(c.gov===r.id)c.gov=null;});G.news.push(`!가신 ${jo(r.n,'이')} 떠나갔다.`);}
  if(income>0||upkeep>0||sal>0)G.news.push(`월 결산: 수입 ${fmt(income)} · 군비 ${fmt(upkeep)} · 녹봉 ${fmt(sal)}냥`);
  timedEvents();invasionTick();warTick();monthlyResearch();monthlyCraft();monthlyStock();if(Math.random()<0.5)sfx('rooster');
  if(!G.hegemony&&Object.values(G.cities).every(c=>c.owner==='player')){G.hegemony=true;G.flags.endHeg=1;}
}
function yearly(){const p=G.p;p.age++;if(G.y>=1910&&!G.king)G.flags.endLost=1;if(p.age>p.life)G.flags.endDeath=1;}
function timedEvents(){for(const[y,m,t,iss]of TIMED){if(G.y===y&&G.m===m&&!G.flags['t'+y+m]){G.flags['t'+y+m]=1;G.news.push('!'+t);if(iss){const c=G.cities[iss[0]];if(c)spawnIssue(c,iss[1],3);}}}}
function invasionTick(){
  for(const iv of INVASIONS){const st=G.y*12+G.m,s0=iv.start[0]*12+iv.start[1],e0=iv.end[0]*12+iv.end[1];
    if(st===s0&&!G.flags[iv.id]){G.flags[iv.id]=1;G.inv[iv.id]={step:0,army:iv.army};G.news.push(`!${iv.n}! ${iv.text}`);}
    const S=G.inv[iv.id];if(!S||S.done)continue;
    if(st>=e0){S.done=1;for(const c of Object.values(G.cities))if(c.nation==='joseon'&&c.owner===iv.nation)c.owner=G.king?'player':'joseon';G.news.push(`!${jo(iv.n,'이')} 끝났다. 적군이 물러갔다.`);continue;}
    if(S.step<iv.path.length&&S.army>2000){const c=G.cities[iv.path[S.step]];
      if(c.owner===iv.nation){S.step++;continue;}
      const atk=S.army*0.35*nationMil(iv.nation);
      if(c.owner==='player'){const def=(typeof garDefMen==='function'?garDefMen(c):c.soldiers)*milMult()*(typeof garPM==='function'?garPM(c):1)*(1+c.wall/80)*(1+eff('tac')/150);if(atk>def){c.owner=iv.nation;c.soldiers=Math.round(S.army*0.12);S.army*=0.85;G.news.push(`!${nationName(iv.nation)} 군이 나의 ${jo(c.name,'을')} 함락했다!`);S.step++;}else{S.army-=atk*0.6;c.soldiers=Math.max(0,Math.round(c.soldiers-atk*0.3));G.news.push(`!${c.name} 수비군이 ${nationName(iv.nation)} 군을 막아냈다!`);}}
      else if(Math.random()<0.8){c.owner=iv.nation;c.soldiers=Math.round(S.army*0.12);S.army*=0.92;G.news.push(`!${jo(c.name,'이')} ${nationName(iv.nation)} 군에게 함락되었다! 백성들이 피란길에 오른다.`);spawnIssue(c,'raider',3);S.step++;}}
    // 조선 관군 반격
    for(const c of Object.values(G.cities))if(c.nation==='joseon'&&c.owner===iv.nation&&Math.random()<0.08){c.owner='joseon';G.news.push(`!관군과 의병이 ${jo(c.name,'을')} 되찾았다.`);}
  }
}
function warTick(){
  const enemies=Object.keys(G.wars).filter(n=>G.wars[n]);if(!enemies.length)return;
  for(const n of enemies){if(Math.random()>0.3)continue;
    const fronts=[];for(const r of G.routes){const a=G.cities[r.a],b=G.cities[r.b];if(a.owner===n&&b.owner==='player')fronts.push([a,b]);if(b.owner===n&&a.owner==='player')fronts.push([b,a]);}
    if(!fronts.length)continue;const[src,dst]=pick(fronts);
    // 조선 조정은 대개 위협만 한다: 군사를 국경에 늘어세우고 겁을 줄 뿐, 실제로 쳐들어오는 일은 드물다 (열에 하나)
    if(n==='joseon'&&Math.random()>0.1){dst.mind=clamp(dst.mind-1,0,100);G.news.push(`${src.name}의 조선 관군이 ${jo(dst.name,'을')} 노려보며 위협한다. (민심 -1)`);continue;}
    const send=Math.round(src.soldiers*0.6);if(send<300)continue;
    const trA=typeof garTrM==='function'?garTrM(src):1,trD=typeof garPM==='function'?garPM(dst):1;
    const atk=send*nationMil(n)*trA*(0.85+Math.random()*0.3),def=(typeof garDefMen==='function'?garDefMen(dst):dst.soldiers)*milMult()*trD*(1+dst.wall/80)*(1+eff('tac')/200)*(0.85+Math.random()*0.3);
    src.soldiers-=send;
    if(atk>def){dst.owner=n;dst.soldiers=Math.round(send*(1-def/atk*0.7));G.news.push(`!${nationName(n)} 군이 ${jo(dst.name,'을')} 빼앗았다!`);}
    else{dst.soldiers=Math.max(0,Math.round(dst.soldiers*(1-atk/def*0.5)));G.news.push(`!${dst.name}에서 ${nationName(n)} 군의 공격을 물리쳤다.`);}
  }
}
async function checkEnd(){
  if(G.flags.endDeath){G.flags.endDeath=0;return ending('천수를 다하다',`${G.p.name}, 향년 ${G.p.age}세. 현대에서 온 한 사람이 조선 땅에 남긴 발자취가 전해진다.`);}
  if(G.flags.endLost){G.flags.endLost=0;return ending('국권 상실',`1910년, 나라가 문을 닫았다. ${G.p.name}의 노력도 역사의 큰 흐름을 막지 못했다.`);}
  if(G.flags.endHeg){G.flags.endHeg=0;return ending('동아시아의 패자',`조선의 깃발이 북경과 에도에 나부낀다. ${jo(G.p.name,'은')} 동아시아를 하나로 묶었다. 이제 세계로 나아갈 수 있다.`,true);}
  if(G.world.length===WORLD.length&&!G.flags.worldDone){G.flags.worldDone=1;return ending('세계 제국',`해가 지지 않는 조선. ${G.p.name}의 이름은 세계사에 새겨졌다.`,true);}
}
function ending(title,text,cont){voice({'천수를 다하다':'death','국권 상실':'lost','동아시아의 패자':'hegemony','세계 제국':'world'}[title]);AUD.bgm(title==='국권 상실'||title==='천수를 다하다'?'map':'battle');
  const p=G.p;const el=$('#ending');el.hidden=false;el.style.backgroundImage=`linear-gradient(rgba(10,6,4,.55),rgba(10,6,4,.75)),url(img/sc_${title==='국권 상실'?'imjin':title==='천수를 다하다'?'title':'ending'}.webp)`;
  el.innerHTML=`<div class="end-card"><div class="end-seal">終</div><h2>${title}</h2><p>${esc(text)}</p>
   <dl><dt>시대</dt><dd>${G.y}년 ${G.m}월 · ${reignLabel()}</dd><dt>신분</dt><dd>${RANKS[p.rank].n}</dd><dt>재산</dt><dd>${fmt(p.money)}냥</dd><dt>명성/악명</dt><dd>${p.fame} / ${p.notor}</dd><dt>영지</dt><dd>${owned().length}곳</dd><dt>기술</dt><dd>${p.techs.length}종</dd><dt>해결한 문제</dt><dd>${p.solved}건</dd></dl>
   <div class="end-btns">${cont?'<button class="btn primary" id="end-cont">계속 다스린다</button>':''}<button class="btn" id="end-new">처음으로</button></div></div>`;
  return new Promise(res=>{$('#end-new').addEventListener('click',()=>{el.hidden=true;abortRun1207();showScreen('title');/*1207 C-023: res() 하지 않아 엔딩 전 흐름(passDays·이벤트)이 이어지지 않는다*/});const c=$('#end-cont');c&&c.addEventListener('click',()=>{el.hidden=true;res();});});
}

/* ---------- 이동 ---------- */
function adj(id){const out=[];for(const r of G.routes){if(r.a===id)out.push([r.b,r]);else if(r.b===id)out.push([r.a,r]);}return out;}
function edgeDays(r){const rd=typeof routeDeg==='function'?routeDeg(r):r.d;let d=r.sea?rd*1.5:rd*3.2;const p=G.p;if(p.items.includes('compass'))d*=0.85;if(hasProf('peddler'))d*=0.8;
  if(r.sea){d*=1-Math.min(0.5,techBonus().sea);if(hasProf('sailor','captain'))d*=0.7;if(p.techs.includes('steamship'))d*=0.45;}else{if(p.techs.includes('road'))d*=0.8;if(p.techs.includes('railroad'))d*=0.35;}return Math.max(1,d);}
function findPath(from,to){const dist={},prev={};const Q=new Set(Object.keys(G.cities));for(const k of Q)dist[k]=Infinity;dist[from]=0;
  while(Q.size){let u=null;for(const k of Q)if(u===null||dist[k]<dist[u])u=k;Q.delete(u);if(u===to||dist[u]===Infinity)break;for(const[v,r]of adj(u)){const nd=dist[u]+edgeDays(r);if(nd<dist[v]){dist[v]=nd;prev[v]=u;}}}
  if(dist[to]===Infinity)return null;const path=[to];while(path[0]!==from)path.unshift(prev[path[0]]);return{path,days:Math.max(1,Math.round(dist[to]))};}
async function travel(to){
  const r=findPath(G.p.city,to);if(!r)return;UI.busy=true;closeWin();sfx('steps');
  const enemy=r.path.slice(1,-1).find(id=>G.wars[G.cities[id].owner]);
  if(enemy)await say(`경로 중 ${jo(G.cities[enemy].name,'은')} 적지다. 위험을 무릅쓰고 지나간다.`);
  if(Math.random()<0.12+r.days*0.004){await say('길에서 산적 떼가 나타났다! "가진 것 다 내놓아라!"',npcOf('산적 두목'));const ok=await fight(35+R(0,30),'산적');if(!ok){const lost=Math.round(G.p.money*0.2);G.p.money-=lost;await say(`산적에게 ${lost}냥을 빼앗겼다...`);}}
  if(typeof animTravel==='function')await animTravel(r.path);
  G.p.city=to;UI.layout=null;UI.path=null;UI._onRoad=1;try{await passDays(r.days);}finally{UI._onRoad=0;}
  await say(`${r.days}일 만에 ${G.cities[to].name}에 도착했다.`);
  UI.mode='town';UI.busy=false;refresh();
}

/* ---------- 전투 ---------- */
async function fight(enemy,label){
  const p=G.p;if(!UI.act)UI.act=`${label}${pp(label,'과')} 싸움`;let pow=eff('str')*1.0+eff('tac')*0.4+p.st.hp*0.3+topRet('str',2)*0.25;
  if(hasProf('martial','fighter','boxer'))pow*=1.15;if(hasProf('sword'))pow*=1.2;if(label==='범'&&hasProf('tiger'))pow*=1.3;
  pow*=0.55+0.45*(p.sta/Math.max(1,p.st.hp));
  const prob=pow*pow/(pow*pow+enemy*enemy);const win=Math.random()<prob;sfx(label==='범'?'tiger':['멧돼지','사슴','토끼'].includes(label)?'boar':'clash');
  const lines=win?[`${jo(label,'과')} 맞붙었다!`,'치열한 공방 끝에 빈틈을 찔렀다!','승리했다!']:[`${jo(label,'과')} 맞붙었다!`,'상대가 생각보다 강하다...','결국 물러서고 말았다.'];
  await say(lines.join(' '));p.battles++;
  if(win){grow('str',1.2);grow('tac',1);p.sta=Math.max(0,p.sta-15);}else{sfx('hurt');p.sta=Math.max(0,p.sta-35);grow('tac',0.5);}
  return win;
}

/* ---------- 건물 행동 ---------- */
function bActions(id,c){
  const p=G.p;const mine=c.owner==='player';const A=[];const add=(l,fn,o={})=>A.push({l,fn,...o});
  switch(id){
   case'gwana':
    add('민원 · 의뢰 처리',()=>issuesWin(c),{day:1});
    add('관직 · 승진',promote);
    if(c.id==='hanyang')add('과거 응시',gwageo,{day:1,dis:p.gwageo===G.y,note:p.gwageo===G.y?'올해는 이미 응시':''});
    if(c.id==='hanyang'&&p.rank>=7&&!G.king)add('왕위에 도전한다',claimThrone,{day:1});
    if(!p.home.includes(c.id))add('집 구입',()=>buyHome(c),{note:`${fmt(300*c.size)}냥`});
    if(mine){add('도시 개발',()=>devWin(c));add('주변 땅 개발 (특산)',()=>landWin(c));add('건설',()=>buildWin(c));add('징병',()=>draftWin(c));add('출병',()=>attackWin(c));}
    add('관아 창고 털기',()=>steal(85,1000,4000,'관아 창고'),{day:1,danger:1});
    break;
   case'market':
    add('교역',()=>tradeWin(c));add('운송부대',()=>caravanWin(c));add('짐꾼 일',()=>work('짐꾼 일',8+p.st.hp/10,hasProf('porter')?2:hasProf('parttime')?1.5:1,'hp'),{day:1});
    add(`점포 ${p.shops[c.id]?'증축':'매입'} (${fmt(1500*((p.shops[c.id]||0)+1))}냥)`,()=>buyShop(c),{dis:(p.shops[c.id]||0)>=3});
    add('사람들과 대화',()=>talk(c),{day:1});add('소매치기',()=>steal(40,10,60,'소매치기'),{day:1,danger:1});
    if(hasProf('thug'))add('자릿세 갈취 (깡패)',()=>extort(c),{day:1,danger:1});
    break;
   case'tavern':
    add('사람들과 대화',()=>talk(c),{day:1});add('휴식 (5냥)',()=>rest('tavern'),{day:1});add('주막 허드렛일',()=>work('주막 일',6+eff('cha')/15,hasProf('barowner')?2:hasProf('housewife','parttime')?1.5:1,'spe'),{day:1});
    add('의뢰 게시판',()=>boardWin(c));add('호위 무사 고용',()=>guardWin());add('인재 등용',()=>recruitWin(c),{day:1});
    if(hasProf('conman'))add('사기 치기 (사기꾼)',()=>con(c),{day:1,danger:1});
    break;
   case'cloth':add('의복 · 장신구 구입',()=>shopWin('cloth'));break;
   case'pharmacy':add('약 구입',medWin);add('약초 손질 일',()=>work('약초 손질',6+eff('int')/15,hasProf('parttime')?1.5:1,'int'),{day:1});
    if(hasProf('doctor','physio','memory','taoist'))add('진료 (의술)',()=>heal(c),{day:1});break;
   case'dojo':add('무술 수련 (10냥)',train,{day:1});add('대련',spar,{day:1});break;
   case'academy':add('연구',()=>researchWin(),{day:1});add('독서',read,{day:1});break;
   case'gamble':add('홀짝',()=>gambleWin());break;
   case'workshop':add('제조',()=>craftWin(c),{day:1});add('제작 의뢰 (가신)',()=>commissionWin(c));add('제작부대 (대량생산)',()=>crewWin(c));add('무기·갑옷 구입',()=>shopWin('smith'));add('풀무질 일',()=>work('풀무질',8+eff('cra')/12,hasProf('parttime')?1.5:1,'cra'),{day:1});break;
   case'port':add('바닷길로 떠나기',()=>setMode('map'));add('하역 일',()=>work('하역',10+p.st.hp/8,hasProf('sailor','captain','porter')?1.5:1,'hp'),{day:1});break;
   case'hunt':add('사냥',hunt,{day:1});{const pn=Object.keys(PELTS).reduce((a,g)=>a+(p.goods[g]||0),0)+(p.goods['모피']||0);add(`가죽·약재 팔기 (사냥꾼 매입)${(pn||p.goods['약재'])?` · 가죽 ${pn} · 약재 ${p.goods['약재']||0}`:''}`,()=>pelterWin(c),{dis:!(pn||p.goods['약재'])});}add('나무하기',()=>work('나무하기',7+p.st.hp/12,hasProf('wood')?2:1,'hp'),{day:1});add('약초 캐기',herb,{day:1});break;
   case'mansion':add('세도가 방문',()=>familyWin(),{day:1});add('담 넘어 털기',()=>steal(70,200,1500,'대갓집'),{day:1,danger:1});break;
   case'home':add('휴식 (무료)',()=>rest('home'),{day:1});add('연구',()=>researchWin(),{day:1});add('소규모 제작',()=>craftWin(c,true),{day:1});add('저장',saveWin);break;
   case'hospital':add('진료소 운영 (위생+)',async()=>{if(!(await useDay()))return;c.san=clamp(c.san+3,0,100);c.mind=clamp(c.mind+2,0,100);G.p.fame+=2;await spend(1,10);},{day:1});break;
   case'school':add('강학 (교육+)',async()=>{if(!(await useDay()))return;c.edu=clamp(c.edu+3,0,100);grow('spe');G.p.fame+=2;await spend(1,10);},{day:1});break;
   case'factory':add('공장 감독 (상업+)',async()=>{if(!(await useDay()))return;c.biz=clamp(c.biz+3,0,100);grow('cra');G.p.money+=c.size*80;await spend(1,10);},{day:1});break;
   case'station':add('기차로 떠나기',()=>setMode('map'));break;
  }
  return A;
}
const BLD_AMB={tavern:'crowd',market:'crowd',gamble:'dice',pharmacy:'amb_pharm',hospital:'amb_pharm',hunt:()=>pick(['tiger','boar']),gwana:'amb_gwana',workshop:'anvil',smith:'anvil',cloth:'amb_cloth',dojo:'march',academy:'pages',school:'amb_bell',port:'amb_port',mansion:'amb_chime',home:'amb_chime',factory:'amb_factory',station:'amb_station'};
function openBuilding(id,quiet){
  if(UI.busy)return;UI.cmd=null;if(!quiet){sfx('door');{const amb=BLD_AMB[id];const k=typeof amb==='function'?amb():amb;if(k)setTimeout(()=>sfx(k),650);}if(id==='tavern'&&Math.random()<0.5)setTimeout(()=>voice('jumo'),900);}const c=G.cities[G.p.city];const acts=bActions(id,c);const b=BUILD[id];
  openWin(b.n+(id==='gwana'&&c.nation==='japan'?'(城)':''),`<div class="win-art" style="background-image:url(img/in_${/^myshop/.test(id)?'market':(BUILD[id]&&BUILD[id].inn)||id}.webp)"></div><p class="sub">${c.name} · ${bDesc(id,c)||(BUILD[id]&&BUILD[id].d)||'나의 점포 · 발명품을 진열해 팔고 수익을 낸다'}</p><div class="acts">${acts.map((a,i)=>`<button class="act${a.danger?' danger':''}" data-i="${i}"${a.dis?' disabled':''}><span>${a.l}</span>${a.day?(typeof delegOk==='function'&&delegOk(id,c,a)?`<em>${esc(delegOf(id,c).n)}</em>`:'<em>1일</em>'):''}${a.note?`<small>${a.note}</small>`:''}</button>`).join('')}</div>`,w=>{
    w.querySelectorAll('.act').forEach(btn=>btn.addEventListener('click',async()=>{if(UI.busy)return;const a=acts[+btn.dataset.i];UI.busy=true;UI.act=String(a.l).replace(/\s*\(.*$/,'');const ttl=w.dataset.title;const dg=typeof delegOk==='function'&&delegOk(id,c,a)?delegOf(id,c):null;UI.delegate=dg;UI.delegNext=dg;try{await a.fn();}finally{UI.delegate=null;UI.delegNext=null;UI.busy=false;UI.act=null;refresh();}
      // 투자·증설·품목 정하기처럼 건물 상태가 바뀌는 일은 끝나자마자 그 건물 창을 다시 열어 바로 보여 준다
      if(a.reopen||/투자|증설|정하기|늘리기|올리기/.test(String(a.l))){const cw=$('#win');if(G.p.city===c.id&&(!cw||cw.hidden||cw.dataset.title===ttl))openBuilding(id,true);}}));});
}
function bDesc(id,c){return{gwana:`${c.owner==='player'?'나의 영지':nationName(c.owner)} · 민원 ${c.issues.length}건`,market:'물건이 오가는 저잣거리',tavern:'소문과 사람이 모이는 곳',smith:'갑옷과 장갑',cloth:'옷과 장신구',pharmacy:'탕약과 약재',dojo:'무력·체력 수련',academy:'연구와 학문',gamble:'운을 시험하는 곳',workshop:'발명품 제조 · 장비 · 대량생산',port:'바닷길 나루터',hunt:'마을 밖 산',mansion:'세도가의 저택',home:'나의 집',hospital:'근대식 병원',school:'근대식 학교',factory:'증기 공장',station:'철도역'}[id]||'';}
async function useDay(sta=10){if(G.p.sta<sta){await say(`너무 지쳐서 움직일 수 없다. (체력 ${G.p.sta}/${G.p.st.hp}) 주막이나 자택에서 쉬거나 약을 먹자.`);return false;}closeWin();if(UI._pact)UI._udSta=sta;return true;}

async function work(name,base,mult,stat){if(!(await useDay()))return;sfx(name.includes('풀무')?'anvil':name.includes('나무')?'chop':name.includes('주막')?'crowd':name.includes('짐꾼')||name.includes('하역')?'steps':'sigh');const pay=Math.round(base*mult*(0.85+Math.random()*0.3));G.p.money+=pay;grow(stat,0.8);G.news.push(`${name}으로 ${pay}냥을 벌었다`);await spend(1,10);}
async function rest(where){const p=G.p;closeWin();sfx(where==='tavern'?'rest_tavern':'snore');if(where==='tavern'){if(p.money<5){await say('쉴 돈 5냥이 없다. 주막 처마 밑에서 웅크려 잔다.');p.sta=Math.min(p.st.hp,p.sta+Math.ceil(p.st.hp/6));await passDays(1);return;}p.money-=5;}
  const amt=Math.ceil(p.st.hp/3)+1;p.sta=Math.min(p.st.hp,p.sta+Math.round(amt*(hasProf('housewife')?1.2:1)));G.news.push(`푹 쉬었다. 체력 ${p.sta}/${p.st.hp}`);await passDays(1);}
async function train(){if(G.p.money<10){await say('수련비 10냥이 없다.');return;}if(!(await useDay(15)))return;G.p.money-=10;sfx('march');grow('str',1.5);grow('hp',1.2);await say('사범의 호령 아래 땀을 쏟았다. 몸이 단단해진다.',npcOf('도장 사범'));await spend(1,15);}
async function spar(){if(!(await useDay()))return;sfx('march');const ok=await fight(30+R(0,40),'도장 문하생');grow('tac',1.2);if(ok)G.p.fame+=1;await spend(1,10);}
async function read(){if(!(await useDay()))return;grow('int',1);grow('tac',0.4);G.news.push('서원에서 경서와 병법서를 읽었다');await spend(1,10);}
async function herb(){if(!(await useDay()))return;const n=R(1,3)*(hasProf('taoist')?2:1);G.p.goods['약재']=(G.p.goods['약재']||0)+n;grow('int',0.4);G.news.push(`약재 ${n}단을 캤다`);await spend(1,10);}
async function heal(c){if(!(await useDay()))return;const pay=Math.round(20+eff('int')/3);G.p.money+=pay;G.p.fame+=1;grow('int',0.8);await say(`앓는 이들을 돌봤다. "의원님 덕에 살았소!" (${pay}냥, 명성 +1)`,npcOf('환자'));const d=c.issues.find(i=>i.type==='disease');if(d&&Math.random()<0.3){c.issues.splice(c.issues.indexOf(d),1);G.p.fame+=5;G.p.solved++;await say(`${c.name}의 돌림병이 잦아들었다! 명성 +5`);}await spend(1,10);}
const PELTS={토끼가죽:12,여우가죽:35,사슴가죽:55,멧돼지가죽:45,곰가죽:220,범가죽:650};
function peltPrice(c,g,hunter){let m=1;if(c.goods.includes('모피'))m=0.8;else if(c.demand.includes('모피'))m=1.5;const ci=CITY_DEF.findIndex(d=>d[0]===c.id),gi=Object.keys(PELTS).indexOf(g);const fl=0.9+hash2(ci*37+gi+99,G.y*12+G.m)*0.2;return Math.max(1,Math.round(PELTS[g]*m*fl*pressMult(c,'@'+g)*Math.min(0.95,sellMult())*(hunter?0.9:1)));}
function sellPelt(c,g,n,hunter){const p=G.p;let left=Math.min(n,p.goods[g]||0);while(left>0){const room=10-(press(c,'@'+g)%10+10)%10;const k=Math.min(left,room||10);p.money+=peltPrice(c,g,hunter)*k;p.goods[g]-=k;addPress(c,'@'+g,k);left-=k;}if(!p.goods[g])delete p.goods[g];}
function pelterWin(c){const p=G.p;const draw=()=>{openWin('사냥터 · 사냥꾼 매입',`<p class="sub">사냥꾼 객주가 그 자리에서 사 간다. 장터보다 조금 싸지만 하루가 지나지 않는다. 소지금 ${fmt(p.money)}냥</p><table class="tbl trade">${Object.keys(PELTS).filter(g=>p.goods[g]).map(g=>{const pr=peltPrice(c,g,true);const n=p.goods[g];return`<tr><td><b>${g}</b></td><td>개당 ${fmt(pr)}냥</td><td>내 짐 ${n}</td><td class="tb"><div class="tb-row"><button data-pl="${g}" data-n="1">팔기 1</button><button data-pl="${g}" data-n="10">팔기 10</button><button data-pl="${g}" data-n="999999">전부 팔기</button></div></td></tr>`;}).join('')}${['모피','약재'].map(g=>{const pr=Math.round(price(c,g)*0.8*Math.min(0.95,sellMult()));const n=p.goods[g]||0;return`<tr><td><b>${g}</b></td><td>개당 ${fmt(pr)}냥</td><td>내 짐 ${n}</td><td class="tb"><div class="tb-row"><button data-s="${g}" data-n="1"${n?'':' disabled'}>팔기 1</button><button data-s="${g}" data-n="10"${n?'':' disabled'}>팔기 10</button><button data-s="${g}" data-n="999999"${n?'':' disabled'}>전부 팔기</button></div></td></tr>`;}).join('')}</table>`,w=>{
  w.querySelectorAll('[data-pl]').forEach(b=>b.addEventListener('click',()=>{sellPelt(c,b.dataset.pl,+b.dataset.n,true);sfx('coins');draw();refresh();}));
  w.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.s;const n=Math.min(+b.dataset.n,p.goods[g]||0);if(!n)return;const pr=Math.round(price(c,g)*0.8*Math.min(0.95,sellMult()));p.money+=pr*n;p.goods[g]-=n;if(!p.goods[g])delete p.goods[g];sfx('coins');draw();refresh();}));});};draw();}
async function hunt(){if(!(await useDay(15)))return;const e=pick([['토끼',10,15,'토끼가죽',1],['여우',20,25,'여우가죽',1],['사슴',25,40,'사슴가죽',1],['멧돼지',45,70,'멧돼지가죽',1],['곰',70,120,'곰가죽',1],['범',85,3000,'범가죽',10]]);
  await say(`산속에서 ${jo(e[0],'을')} 만났다!`);const ok=await fight(e[1],e[0]);
  if(ok){const pay=Math.round(e[2]*(hasProf('tiger')?2:1));G.p.money+=pay;if(e[4])G.p.goods[e[3]]=(G.p.goods[e[3]]||0)+e[4];grow('hp');await say(`${jo(e[0],'을')} 잡았다! ${pay}냥어치 고기와 ${jo(e[3],'을')} 얻었다.`);if(e[0]==='범'){G.p.fame+=5;const c=G.cities[G.p.city];const t=c.issues.find(i=>i.type==='tiger');if(t){c.issues.splice(c.issues.indexOf(t),1);G.p.solved++;await say('마을을 괴롭히던 범이었다! 사람들이 환호한다. 명성 +10');G.p.fame+=10;}}}
  await spend(1,15);}
async function steal(diff,lo,hi,label){if(!(await useDay()))return;const p=G.p;const me=eff('str')*0.4+eff('int')*0.45+R(0,50)+(hasProf('conman','thug')?15:0);const ok=me>diff+R(0,30);p.stolen++;
  if(ok){const g=R(lo,hi);p.money+=g;p.notor+=3;grow(Math.random()<0.5?'str':'int');await say(`${label}: 아무도 눈치채지 못했다. ${fmt(g)}냥을 챙겼다. (악명 +3)`);}
  else{voice('thief');sfx('hurt');const fine=Math.round(p.money*0.3);p.money-=fine;p.notor+=15;p.fame=Math.max(0,p.fame-10);await say(`${label}: "도둑이야!" 포졸에게 붙잡혔다. 곤장을 맞고 옥에 갇혔다... (${fmt(fine)}냥 몰수, 악명 +15, 열흘 옥살이)`,npcOf('포졸'));p.sta=Math.max(0,p.sta-30);await passDays(10);}
  await spend(1,10);}
async function extort(c){if(!(await useDay()))return;const ok=eff('str')+R(0,40)>60;if(ok){const g=R(30,150);G.p.money+=g;G.p.notor+=8;c.safe=clamp(c.safe-2,0,100);await say(`상인들이 벌벌 떨며 ${g}냥을 내밀었다. (악명 +8)`);}else{await say('상인들이 몽둥이를 들고 몰려왔다! 줄행랑을 쳤다.');G.p.sta=Math.max(0,G.p.sta-20);}await spend(1,10);}
async function con(c){if(!(await useDay()))return;const ok=eff('spe')+R(0,40)>65;if(ok){const g=R(50,300);G.p.money+=g;G.p.notor+=5;grow('spe');await say(`"이 인삼으로 말할 것 같으면..." 어수룩한 선비가 ${g}냥을 내놓았다. (악명 +5)`);}else{G.p.notor+=8;G.p.fame=Math.max(0,G.p.fame-5);await say('수작이 들통나 망신만 당했다. (악명 +8)');}await spend(1,10);}

/* 대화와 소문 */
// 직업을 먼저 고르게 뽑고(모든 고을 · 모든 직업 같은 확률), 성별은 그 직업에 맞춰 정한다
const JOB_M=['포졸','선비','유생','아전','훈장','백정'],JOB_F=['주모','기생','과부','무당'];
function makeNpc(c){const job0=pick(NPC_JOBS);const sex=JOB_M.includes(job0)?'m':JOB_F.includes(job0)?'f':(Math.random()<0.6?'m':'f');const foreign=c.nation==='japan'?'jp':c.nation==='china'||c.nation==='jurchen'?'cn':'';
  const n=foreign==='jp'?pick(JP_SURN)+' '+pick(JP_GIV):foreign==='cn'?pick(CN_SURN)+pick(CN_GIV)+pick(CN_GIV):pick(SURN)+pick(sex==='m'?GIVEN_M:GIVEN_F);
  const job=job0;
  const st={};STAT.forEach(s=>st[s.k]=R(10,60));const boost={포졸:'str',사냥꾼:'str',백정:'str',머슴:'hp',선비:'int',유생:'int',훈장:'int',의원:'int',역관:'spe',상인:'biz',보부상:'biz',대장장이:'cra',도공:'cra',목수:'cra',기생:'cha',광대:'spe',무당:'cha',아전:'biz',농부:'hp',어부:'hp',뱃사공:'tac'}[job];
  if(boost)st[boost]=R(55,95);if(Math.random()<0.12){const k=pick(STAT).k;st[k]=R(80,99);}
  return{id:G.seq++,n,job,sex,age:R(18,60),seed:R(1,1e9),st,pride:R(30,90),city:c.id};}
function rumor(c,npc){
  const lines=[];const cs=Object.values(G.cities);
  const near=cs.filter(x=>x.issues.length&&(x.id===c.id||adj(c.id).some(([id])=>id===x.id)||Math.random()<0.15));
  if(near.length){const x=pick(near),is=pick(x.issues);lines.push([issueText(x,is),'issue',is]);}
  const g=pick(Object.keys(GOODS));const prices=cs.filter(x=>x.owner!=='japan'||G.y<1600||true).map(x=>[x,price(x,g)]).sort((a,b)=>a[1]-b[1]);
  const lo=prices[0],hi=prices[prices.length-1];lines.push([`${lo[0].name}에선 ${jo(g,'이')} 헐값(${fmt(lo[1])}냥)인데 ${hi[0].name}에선 ${fmt(hi[1])}냥이나 받는다더군. 등짐 지고 갈 힘만 있으면...`,'money']);
  const fam=pick(familiesNow());lines.push([pick([`요즘 한양에선 ${fam[0]} ${fam[1]} 대감 댁에 줄을 대야 벼슬길이 열린다오. 빈손으론 대문도 못 들어가지.`,`${fam[1]} 대감이 ${fam[0]} 집안 사람들을 요직에 앉힌다는 소문이오.`,`벼슬을 하려면 명성이 있어야 하고, 대감들 눈에도 들어야 하오. 한양 관아에 과거 방이 붙었다더군.`]),'power']);
  const kt=KING_TALK[kingAt(G.y)[1]];if(kt&&!G.king)lines.push([pick(kt),'king']);
  lines.push([pick(['부잣집 담장이 낮아서 도둑 들기 딱 좋다는 소리가 있지. 흐흐.','범 가죽 한 장이면 300냥은 받는다오. 사냥터에 범이 나온다던데.','무술도장 사범이 쓸 만한 제자를 찾는다더군.','장터에 점포 하나 있으면 앉아서 돈을 번다지만 밑천이 있어야지...','공방에서 새 물건을 만들어 팔면 큰돈이 된다던데, 다들 하던 것만 하니 원.','놀이판에서 하룻밤에 기와집 한 채를 날린 사람도 있소.','관아 민원이 산더미인데 사또는 꿈쩍도 안 해. 누가 대신 해결해 주면 사례하겠다는 사람도 많소.']),'tip']);
  if(G.y>=1588&&G.y<1592&&c.lat<36.5)lines.push(['쓰시마 배들이 요즘 수상하오. 왜인들이 무기를 잔뜩 사들인다지 뭐요.','war']);
  if(G.y>=1860)lines.push([pick(['서양 오랑캐 배에는 연기 뿜는 기계가 달렸다더군.','청나라가 영국과 싸워 졌다는 소문이 있소. 큰일이야.']),'war']);
  if(G.ret.length===0&&Math.random()<0.4)lines.push([`나 같은 사람도 쓸모가 있을 텐데... 누가 거둬 줄 사람 없나.`,'self']);
  return pick(lines);
}
async function talk(c){if(!(await useDay(0)))return;if(window.NpcChatCount&&!NpcChatCount.tryChat())return;sfx('crowd');const npc=makeNpc(c);const[t,kind,is]=rumor(c,npc);
  await say(t,{n:`${npc.n} (${npc.job})`,seed:npc.seed,sex:npc.sex,age:npc.age});
  if(kind==='issue'){const d=ISSUES[is.type];const hints=(d.hint||[]).filter(h=>G.p.known.includes(h)||G.p.techs.includes(h));if(hints.length)await say(`(현대 지식이 번뜩인다. ${hints.map(h=>TECH[h].n).join('이나 ')}${hints.length>1?'':''} 기술이라면 해결할 수 있어! ${G.p.techs.includes(hints[0])?'나는 이미 알고 있다.':'서원에서 연구해 보자.'})`);}
  if(kind==='self'||Math.random()<0.35){if(G.met.length>=30)G.met.shift();G.met.push(npc);G.news.push(`${jo(npc.n,'과')} 안면을 텄다`);}
  grow('spe',1);grow('cha',0.3);await spend(1,5);}

/* 의뢰 */
function issuesWin(c){
  if(!c.issues.length){openWin('민원',`<p class="sub">${c.name}에는 지금 처리할 민원이 없다.</p>`);return;}
  openWin(`${c.name} 민원`,`<p class="sub">해결하면 백성의 사례와 명성을 얻는다. 시도할 때마다 하루가 지난다.</p>${c.issues.map(is=>{const d=ISSUES[is.type];return`<div class="issue"><div><b>${d.n}</b> <span class="sev">${'●'.repeat(is.sev)}${'○'.repeat(3-is.sev)}</span><p>${esc(issueText(c,is))}</p></div><div class="opts">${d.o.filter(o=>!o.prof||o.prof.includes(G.p.prof)).map((o,k)=>{const can=optOk(o,c);return`<button class="opt" data-is="${is.id}" data-k="${d.o.indexOf(o)}"${can.ok?'':' disabled'}>${o.l}${o.money?` (${o.money*is.sev}냥)`:''}<small>${can.note}</small></button>`;}).join('')}</div></div>`;}).join('')}`,w=>{
    w.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{await solve(c,+b.dataset.is,+b.dataset.k);}finally{UI.busy=false;refresh();}}));});
}
function optOk(o,c){const p=G.p;if(o.corps){c=c||G.cities[p.city];const u=Math.floor(corpsIn(o.corps,c.id)/CORPS_UNIT);return u>0?{ok:1,note:`이 고을 ${CORPS_K[o.corps].n} ${u}개 · 내 체력은 안 든다`}:{ok:0,note:`이 고을에 ${jo(CORPS_K[o.corps].n,'이')} 있어야 한다 (「부대」에서 꾸린다)`};}if(o.tech)return p.techs.includes(o.tech)?{ok:1,note:'기술 보유 · 재료비 100냥'}:{ok:0,note:`${TECH[o.tech].n} 필요`};if(o.item)return p.items.includes(o.item)?{ok:1,note:'소지품 사용'}:{ok:0,note:'물건 없음'};if(o.money)return{ok:1,note:''};if(o.st)return{ok:1,note:`${SN[o.st]} ${eff(o.st)}`};if(o.combat)return{ok:1,note:`무력 ${eff('str')} · 전술 ${eff('tac')}`};return{ok:1,note:''};}
async function solve(c,isId,k){
  const is=c.issues.find(i=>i.id===isId);if(!is)return;const d=ISSUES[is.type];const o=d.o[k];const p=G.p;
  if(o.corps)return solveByCorps(c,is,o);
  if(!(await useDay()))return;let ok=false;
  if(o.money){const cost=o.money*is.sev;if(p.money<cost){await say(`${fmt(cost)}냥이 필요하다.`);return;}p.money-=cost;ok=true;}
  else if(o.tech){if(p.money<100){await say('재료비 100냥이 필요하다.');return;}p.money-=100;ok=true;await say(`${TECH[o.tech].n}! 현대의 지식이 조선 땅에서 빛을 발한다. 사람들이 신기한 듯 몰려든다.`);}
  else if(o.item){p.items.splice(p.items.indexOf(o.item),1);ok=true;await say('현대에서 가져온 약을 썼다. 기적처럼 사람들이 낫는다!');}
  else if(o.st){const v=eff(o.st)+R(-15,30);ok=v>=o.df+(is.sev-1)*10;grow(o.st,1.2);await say(ok?`(${SN[o.st]} 판정 성공) 일이 술술 풀렸다.`:`(${SN[o.st]} 판정 실패) 뜻대로 되지 않았다. 다시 해 보자.`);}
  else if(o.combat){ok=await fight((d.cb||40)*(0.7+0.3*is.sev),is.type==='tiger'?'범':is.type==='raider'?raiderName(c):d.n);}
  if(ok){sfx('coins');if(Math.random()<0.5)voice('solve');c.issues.splice(c.issues.indexOf(is),1);for(const[kk,v]of Object.entries(d.fx||{})){if(kk==='pop')c.pop=Math.round(c.pop*1.03);else c[kk]=clamp(c[kk]+v*is.sev*0.6,0,100);}
    const pay=c.owner==='player'?0:(o.money||o.tech?20:70)*is.sev*c.size;p.money+=pay;const fm=4+is.sev*4;p.fame+=fm;p.solved++;
    if(o.fam&&G.favor[is.fam]!=null){G.favor[is.fam]=Math.max(0,G.favor[is.fam]-15);}
    await say(`${c.name}의 ${d.n} 문제를 해결했다! ${pay?`사례금 ${fmt(pay)}냥, `:''}명성 +${fm}${o.fam?` (${is.fam} 집안의 눈총을 샀다)`:''}`,npcOf(c.name+' 백성'));}
  await spend(1,10);
}
function boardWin(c){const list=[];for(const x of Object.values(G.cities))for(const is of x.issues){const pth=findPath(c.id,x.id);if(pth&&pth.days<=40)list.push([x,is,pth.days]);}
  list.sort((a,b)=>a[2]-b[2]);openWin('의뢰 게시판',`<p class="sub">가까운 고을에서 들어온 의뢰. 그곳 관아에서 해결할 수 있다.</p><table class="tbl"><tr><th>고을</th><th>의뢰</th><th>위험</th><th>거리</th></tr>${list.slice(0,14).map(([x,is,d])=>`<tr><td>${x.name}</td><td>${ISSUES[is.type].n}</td><td>${'●'.repeat(is.sev)}</td><td>${d}일</td></tr>`).join('')||'<tr><td colspan="4">의뢰가 없다</td></tr>'}</table>`);}

/* 교역 */
function stockBase(c,g){const ci=CITY_DEF.findIndex(d=>d[0]===c.id),gi=Object.keys(GOODS).indexOf(g);const h=hash2(ci*17+gi*5+3,gi*29+ci*7);const sz=0.75+0.1*(c.size||1);
  const v=c.goods.includes(g)?600+h*400:c.demand.includes(g)?100+h*200:200+h*600;return Math.max(100,Math.min(1000,Math.round(v*sz)));}
function ensureStock(c){if(!c.stock)c.stock={};for(const g of Object.keys(GOODS))if(c.stock[g]==null)c.stock[g]=stockBase(c,g);if(!c.stockRef)c.stockRef={...c.stock};return c.stock;}
function stockMult(c,g){ensureStock(c);const b=stockBase(c,g),st=Math.max(1,c.stockRef[g]!=null?c.stockRef[g]:c.stock[g]);return Math.max(0.8,Math.min(1.5,Math.pow(b/st,0.3)));}
function monthlyStock(){for(const c of Object.values(G.cities)){if(c.press){for(const k in c.press){c.press[k]=Math.trunc(c.press[k]*0.5);if(!c.press[k])delete c.press[k];}}if(!c.stock)continue;for(const g in c.stock){const b=stockBase(c,g);c.stock[g]=Math.round(c.stock[g]+(b-c.stock[g])*0.25);}c.stockRef={...c.stock};}}
// 시장 압력: 팔면 +, 사면 −. 10개 단위로만 값이 움직여서 1개씩 나눠 팔아도 똑같다
function press(c,k){if(!c.press)c.press={};return c.press[k]||0;}
function pressBase(c,k){return k[0]==='#'?120+(c.size||1)*80:k[0]==='@'?150:stockBase(c,k);}
function pressMult(c,k){const q=Math.trunc(press(c,k)/10)*10;return Math.max(0.75,Math.min(1.25,1-0.2*q/pressBase(c,k)));}
function addPress(c,k,n){if(!c.press)c.press={};c.press[k]=(c.press[k]||0)+n;}
function prodPrice(c,t){return Math.max(1,Math.round(t.prod.price*(0.75+c.size*0.1)*sellMult()*pressMult(c,'#'+t.prod.n)));}
function price(c,g){const base=GOODS[g]*stockMult(c,g)*pressMult(c,g);let m=1;if(c.goods.includes(g))m=0.6;else if(c.demand.includes(g))m=1.6;const ci=CITY_DEF.findIndex(d=>d[0]===c.id),gi=Object.keys(GOODS).indexOf(g);const fl=0.85+hash2(ci*31+gi,G.y*12+G.m)*0.3;return Math.max(1,Math.round(base*m*fl));}
function sellMult(){let m=0.9*(1+eff('biz')/300)*(1+techBonus().trade);if(hasProf('peddler'))m*=1.15;if(G.p.techs.includes('abacus'))m*=1.1;return m;}
/* 1203 추가오류: 같은 10개 묶음은 살 때·팔 때 같은 값 — 사고팔기 되풀이로 돈이 불지 않게 */
function tradeSegPrice1203(c,g,mid){const P=c.press||(c.press={});const o=P[g];P[g]=mid;try{return price(c,g);}finally{if(o===undefined)delete P[g];else P[g]=o;}}
function tradeSellUnit1203(c,g,mid){const pr=tradeSegPrice1203(c,g,mid);return Math.min(Math.round(pr*Math.min(0.95,sellMult())),Math.round(pr*(hasProf('housewife')?0.92:1)));}
function tradeWin(c){if(UI.busy&&false)return;let traded=false;
  const draw=()=>{const p=G.p;const goods=Object.keys(GOODS).sort((a,b)=>(p.goods[b]?1:0)-(p.goods[a]?1:0));const prods=Object.keys(p.prods).filter(k=>p.prods[k]>0&&TECHS.some(x=>x.prod&&x.prod.n===k));
   openWin(`${c.name} 장터`,`<p class="sub">소지금 <b>${fmt(p.money)}냥</b> · 짐 ${load()}/${capacity()} · 상업 ${eff('biz')} (교역을 하면 하루가 지나고 상업이 오른다)<br><small>한꺼번에 많이 사면 값이 오르고 많이 팔면 내린다 (10개 단위 · 장터 재고가 적을수록 크게, 최대 ±25%). 다음 달부터 절반씩 회복된다. 살 때·팔 때 실제 평균 값을 알려 준다.</small></p>
   <div class="tscroll"><table class="tbl trade"><tr><th>물품</th><th>살 값</th><th>팔 값</th><th>장터 재고</th><th>내 짐</th><th></th></tr>${goods.map(g=>{const stk=ensureStock(c)[g];const pr=price(c,g);const buy=Math.round(pr*(hasProf('housewife')?0.92:1));const sell=Math.min(Math.round(pr*Math.min(0.95,sellMult())),buy);const tag=c.goods.includes(g)?'<i class="tag lo">특산</i>':c.demand.includes(g)?'<i class="tag hi">수요</i>':'';return`<tr><td>${g}${tag}</td><td>${fmt(buy)}</td><td>${fmt(sell)}</td><td>${fmt(stk)}</td><td>${p.goods[g]||0}</td><td class="tb"><div class="tb-row"><button data-b="${g}" data-n="1"${stk?'':' disabled'}>사기 1</button><button data-b="${g}" data-n="10"${stk?'':' disabled'}>사기 10</button><button data-b="${g}" data-n="999999"${stk?'':' disabled'}>전부 사기</button></div><div class="tb-row"><button data-s="${g}" data-n="1"${p.goods[g]?'':' disabled'}>팔기 1</button><button data-s="${g}" data-n="10"${p.goods[g]?'':' disabled'}>팔기 10</button><button data-s="${g}" data-n="999999"${p.goods[g]?'':' disabled'}>전부 팔기</button></div></td></tr>`;}).join('')}
   ${Object.keys(PELTS).filter(g=>p.goods[g]).map(g=>`<tr class="prod"><td>${g}<i class="tag new">사냥</i></td><td>-</td><td>${fmt(peltPrice(c,g))}</td><td>-</td><td>${p.goods[g]}</td><td class="tb"><div class="tb-row"><button data-pl="${g}" data-n="1">팔기 1</button><button data-pl="${g}" data-n="10">팔기 10</button><button data-pl="${g}" data-n="999999">전부 팔기</button></div></td></tr>`).join('')}
   ${prods.map(n=>{const t=TECHS.find(x=>x.prod&&x.prod.n===n);const sp=prodPrice(c,t);return`<tr class="prod"><td>${n}<i class="tag new">신상품</i></td><td>-</td><td>${fmt(sp)}</td><td>-</td><td>${p.prods[n]}</td><td class="tb"><div class="tb-row"><button data-ps="${n}" data-n="1">팔기 1</button><button data-ps="${n}" data-n="10">팔기 10</button><button data-ps="${n}" data-n="999999">전부 팔기</button></div></td></tr>`;}).join('')}
   ${p.items.filter(i=>['lighter','watch'].includes(i)).map(i=>`<tr class="prod"><td>${MODERN.find(m=>m.id===i).n}<i class="tag new">현대</i></td><td>-</td><td>${i==='lighter'?500:800}</td><td>-</td><td>1</td><td class="tb"><button data-ms="${i}">팔기</button></td></tr>`).join('')}
   </table></div>`,w=>{
    w.querySelectorAll('[data-b]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.b;const m0=p.money;let want=Math.min(+b.dataset.n,capacity()-load(),ensureStock(c)[g]);let n=0;while(want>0){const room=10-((-press(c,g))%10+10)%10;const pr=Math.round(tradeSegPrice1203(c,g,press(c,g)-(room||10)/2)*(hasProf('housewife')?0.92:1));const k=Math.min(want,room||10,Math.floor(p.money/pr));if(k<=0)break;p.money-=pr*k;p.goods[g]=(p.goods[g]||0)+k;c.stock[g]-=k;addPress(c,g,-k);want-=k;n+=k;}if(n<=0)return toast(ensureStock(c)[g]?'돈이나 짐 칸이 모자란다':'장터에 물건이 다 떨어졌다');traded=true;toast(`${g} ${fmt(n)}개를 샀다 · 모두 ${fmt(m0-p.money)}냥 (평균 ${fmt(Math.round((m0-p.money)/n))}냥)`);draw();refresh();}));
    w.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.s;let left=Math.min(+b.dataset.n,p.goods[g]||0);if(!left)return;const m1=p.money,sold0=left;ensureStock(c);while(left>0){const room=10-(press(c,g)%10+10)%10;const k=Math.min(left,room||10);p.money+=tradeSellUnit1203(c,g,press(c,g)+(room||10)/2)*k;p.goods[g]-=k;c.stock[g]+=k;addPress(c,g,k);left-=k;}if(!p.goods[g])delete p.goods[g];traded=true;{const n=+b.dataset.n>=999999?sold0:Math.min(+b.dataset.n,sold0);toast(`${g} ${fmt(n)}개를 팔았다 · 모두 ${fmt(p.money-m1)}냥 (평균 ${fmt(Math.round((p.money-m1)/Math.max(1,n)))}냥)`);}draw();refresh();}));
    w.querySelectorAll('[data-pl]').forEach(b=>b.addEventListener('click',()=>{sellPelt(c,b.dataset.pl,+b.dataset.n,false);traded=true;draw();refresh();}));
    w.querySelectorAll('[data-ps]').forEach(b=>b.addEventListener('click',()=>{const nm=b.dataset.ps;const t=TECHS.find(x=>x.prod&&x.prod.n===nm);const n=Math.min(+b.dataset.n,p.prods[nm]);let left=n;while(left>0){const room=10-(press(c,'#'+nm)%10+10)%10;const k=Math.min(left,room||10);p.money+=prodPrice(c,t)*k;p.prods[nm]-=k;addPress(c,'#'+nm,k);left-=k;}traded=true;G.p.fame+=Math.min(5,n);draw();refresh();}));
    w.querySelectorAll('[data-ms]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.ms;p.items.splice(p.items.indexOf(id),1);p.money+=id==='lighter'?500:800;traded=true;toast('현대 물건을 비싸게 팔았다');draw();refresh();}));
    w._onclose=async()=>{if(traded){UI.busy=true;sfx('coins');UI.act='교역';grow('biz',1.3);UI.act=null;try{await spend(1,3);}catch(e){}UI.busy=false;refresh();}};});};
  draw();}

/* 상점·약·장비 */
function shopWin(shop){const EP=e=>typeof eqPrice==='function'?eqPrice(e):e.p;const draw=()=>{const p=G.p;const list=EQUIPS.filter(e=>e.shop===shop&&(!e.req||p.techs.includes(e.req)));openWin(shop==='smith'?'공방 · 무기·갑옷':'포목점',`<p class="sub">소지금 ${fmt(p.money)}냥 · 사면 바로 착용된다</p><table class="tbl">${list.map(e=>`<tr><td><b>${e.n}</b><small> ${EQUIP_SLOTS.find(s=>s[0]===e.s)[1]}</small></td><td>${['cha','str','tac','int','biz','spe','cra'].filter(k=>e[k]).map(k=>`${SN[k]}+${e[k]}`).join(' ')}${e.cls?`<small> · ${CLS[e.cls]} 싸움에 유리</small>`:e.s==='shield'?'<small> · 무기와 함께 든다 · 모든 싸움에서 방어, 검방이면 더 유리</small>':''}</td><td>${fmt(EP(e))}냥${EP(e)<e.p?`<small> (투자 할인)</small>`:''}</td><td style="white-space:nowrap">${(()=>{const n=p.ownEq.filter(x=>x===e.id).length;return`${p.equip[e.s]===e.id?'<i class="tag lo">착용</i> ':n?`<button data-w="${e.id}">입기</button> `:''}<button data-buy="${e.id}"${p.money<EP(e)?' disabled':''}>${n?'하나 더 사기':'사기'}</button>${n>1||(n&&p.equip[e.s]!==e.id)?`<small> 가진 것 ${n}개</small>`:''}`;})()}</td></tr>`).join('')}</table>`,w=>{
  w.querySelectorAll('[data-buy]').forEach(b=>b.addEventListener('click',()=>{const e=EQ[b.dataset.buy];if(p.money<EP(e))return;p.money-=EP(e);const had=p.ownEq.includes(e.id);p.ownEq.push(e.id);if(!had||!p.equip[e.s])p.equip[e.s]=e.id;else toast(`${jo(e.n,'을')} 하나 더 샀다 (가신에게 줄 수 있다)`);sfx('coins');draw();refresh();}));
  w.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>{const e=EQ[b.dataset.w];p.equip[e.s]=e.id;draw();refresh();}));});};draw();}
function medWin(){const draw=()=>{const p=G.p;openWin('약방',`<p class="sub">소지금 ${fmt(p.money)}냥 · 약은 소지품에서 언제든 먹을 수 있다(하루 소모 없음)</p><table class="tbl">${MEDS.map(m=>`<tr><td><b>${m.n}</b></td><td>체력 +${m.hp}${m.max?` · 체력 +${m.max}`:''}</td><td>${m.p}냥</td><td>보유 ${p.meds[m.id]||0}</td><td><button data-m="${m.id}"${p.money<m.p?' disabled':''}>사기</button></td></tr>`).join('')}</table>`,w=>{w.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{const m=MEDS.find(x=>x.id===b.dataset.m);if(p.money<m.p)return;p.money-=m.p;p.meds[m.id]=(p.meds[m.id]||0)+1;draw();refresh();}));});};draw();}
const MED_HP_CAP_1203=120;/* 1203 설계2 DEMO-08: 경옥고처럼 max 가 있는 약은 최대 체력(st.hp)을 올린다, 상한 */function useMed(id){const p=G.p;if(id==='aspirin'){if(p.aspirin<=0)return;p.aspirin--;p.sta=Math.min(+p.st.hp||100,p.sta+40);sfx('gulp');toast('아스피린을 먹었다. 체력 +40');}else{const m=MEDS.find(x=>x.id===id);if(!p.meds[id])return;p.meds[id]--;if(m.max)p.st.hp=Math.min(MED_HP_CAP_1203,(+p.st.hp||0)+m.max);p.sta=Math.min(+p.st.hp||100,p.sta+m.hp);/*1207 A-N35: 최대체력을 먼저 올린 뒤 그 상한으로 */sfx('gulp');toast(`${jo(m.n,'을')} 먹었다. 체력 ${p.sta}/${p.st.hp}`);}refresh();invWin();}

/* 도박 */
function gambleWin(){let played=false;const draw=(res)=>{const p=G.p;openWin('놀이판',`<p class="sub">소지금 ${fmt(p.money)}냥 · 홀이냐 짝이냐.</p>${res?`<div class="dice">${res}</div>`:''}<div class="acts">${[10,50,100,500].map(b=>`<div class="bet"><span>${b}냥</span><button data-bet="${b}" data-o="1"${p.money<b?' disabled':''}>홀</button><button data-bet="${b}" data-o="0"${p.money<b?' disabled':''}>짝</button></div>`).join('')}</div>`,w=>{
  w.querySelectorAll('[data-bet]').forEach(b=>b.addEventListener('click',()=>{const bet=+b.dataset.bet,o=+b.dataset.o;if(p.money<bet)return;played=true;const a=R(1,6);let c=R(1,6);let odd=(a+c)%2;const edge=hasProf('gambler')?0.12:hasProf('conman')?0.07:0;if(odd!==o&&Math.random()<edge){odd=o;c=c<6?c+1:c-1;}const win=odd===o;p.money+=win?bet:-bet;refresh();draw(`<b>${a}</b> · <b>${c}</b> — ${odd?'홀':'짝'}! ${win?`<span class="win">+${bet}냥</span>`:`<span class="lose">-${bet}냥</span>`}`);}));
  w._onclose=async()=>{if(played){UI.busy=true;sfx('dice');UI.act='홀짝';grow('biz',0.3);UI.act=null;G.p.sta=Math.max(0,G.p.sta-5);if(typeof addMinutes==='function')addMinutes(20);UI.busy=false;refresh();}};});};draw();}

/* 연구·제조 */
function techBonus(){const p=G.p;if(UI._tbv===p.techs.length&&UI._tb)return UI._tb;const b={mil:0,rs:0,trade:0,tax:0,sea:0};for(const id of p.techs){const t=TECH[id];if(!t)continue;for(const k in b)if(t[k])b[k]+=t[k];}UI._tb=b;UI._tbv=p.techs.length;return b;}
function researchRate(t){const p=G.p;const pf=profById(p.prof);let aff=pf.fields.includes('all')?1.6:t.f.some(f=>pf.fields.includes(f))?2:1;let r=eff('int')/6*aff*KNOW[p.know][1];if(p.items.includes('phone'))r*=1.25;if(p.items.includes('encyclo'))r*=1.3;const c=G.cities[p.city];r*=1+(c.edu||0)/200;r+=topRet('int')/30;return r*(1+techBonus().rs);}
function techCost(t){return Math.round(techCost2(t)*(G.p.known.includes(t.id)?0.3:1));}
function nationalResearch(){let s=0;for(const c of owned()){s+=c.edu/10*Math.sqrt(c.pop/POPK/2000)*3;if(c.bld.includes('academy'))s+=6;if(c.bld.includes('school'))s+=14;if(c.bld.includes('factory'))s+=5;}s+=G.ret.reduce((a,r)=>a+r.st.int,0)/40;return Math.round(s*(1+techBonus().rs)*(G.king?1.5:1));}
let RTAB='agri';
function finishTech(t,quiet){const p=G.p;if(p.techs.includes(t.id))return;p.techs.push(t.id);delete p.research[t.id];p.fame+=t.sp?5*t.t:Math.ceil(t.t/2);owned().forEach(applyTech);if(quiet)sfx('discover');
  if(!quiet){voice('discover');const k=t.prod?2+Math.floor(eff('cra')/30)+R(0,1):0;if(k)p.prods[t.prod.n]=(p.prods[t.prod.n]||0)+k;return say(`깨달음이 왔다! 「${t.n}」${pp(t.n,'을')} 완성했다. ${t.d}${t.prod?` 발명품 「${t.prod.n}」 ${k}개를 만들었다! (시세 약 ${t.prod.price}냥) 장터에서 팔거나 공방에서 더 만들 수 있다.`:''}${t.sci&&!t.prod?` 발명품은 없지만 서원 과학치가 ${t.sci} 올랐다.`:''}`);}
  G.news.push(`연구 완료: ${t.n}`);}
function researchWin(){const p=G.p;const c=G.cities[p.city];const canSelf=c.bld.includes('academy')||p.home.includes(c.id);
  const tabs=[...TFIELDS.map(f=>[f[0],f[1]]),['sp','핵심 기술']];const list=RTAB==='sp'?TECHS.filter(t=>t.sp):CHAINS[RTAB].map(id=>TECH[id]);
  const done=p.techs.length,total=TECHS.length;const tgt=G.rt&&TECH[G.rt];const np=nationalResearch();
  const st=t=>p.techs.includes(t.id)?'done':techAvailable(p,t)?'av':'lock';
  openWin('연구',`<p class="sub">연구 완료 <b>${done}</b> / ${total} · 국가 연구력 월 <b>${np}</b> (영지의 교육·서원·학당에서 나온다)${canSelf?' · 목표를 고르고 「연구하기」를 누르면 열흘 안팎으로 완성되고 발명품이 바로 나온다 (지력이 높을수록 빠르다)':' · 직접 연구는 서원에서'}</p>
   <div class="rt-target">${tgt?`현재 목표: <b>${tgt.n}</b> <span class="bar"><i style="width:${Math.min(100,(p.research[tgt.id]||0)/techCost(tgt)*100)}%"></i></span> ${Math.round(p.research[tgt.id]||0)}/${techCost(tgt)} ${canSelf?`<button class="mini-btn" id="rt-self">연구하기 (약 ${estDays(tgt)}일)</button>`:''}`:'연구 목표가 없다. 아래에서 기술을 골라 목표로 정하자.'}</div>
   <div class="rtabs">${tabs.map(([id,n])=>{const ch=id==='sp'?TECHS.filter(t=>t.sp):CHAINS[id].map(x=>TECH[x]);const d=ch.filter(t=>p.techs.includes(t.id)).length;return`<button class="rtab${RTAB===id?' on':''}" data-tab="${id}">${n}<small>${d}/${ch.length}</small></button>`;}).join('')}</div>
   <div class="rgrid">${list.map(t=>{const s=st(t);const pr=p.research[t.id]||0;return`<button class="rchip ${s}${G.rt===t.id?' tgt':''}" data-t="${t.id}"${s==='lock'?' disabled':''} title="${esc(t.d)}"><span>${p.known.includes(t.id)?'★ ':''}${t.n}</span><small>${ERA_N[t.t]}${s==='av'?` · 약 ${estDays(t)}일`:s==='done'?' · 완료':''}</small></button>`;}).join('')}</div>
   <p class="note">★ 기억 속 지식은 연구 기간이 절반이다. 연구를 마치면 그 기술의 발명품이 바로 몇 개 만들어진다. 기술마다 영지의 농업·위생·상업·교육·민심, 군사력, 세수, 연구력이 조금씩 오른다. 목표를 끝내면 같은 분야 다음 기술이 자동으로 목표가 된다.</p>`,w=>{
   w.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{RTAB=b.dataset.tab;sfx('click');researchWin();}));
   w.querySelectorAll('.rchip.av').forEach(b=>b.addEventListener('click',()=>{G.rt=b.dataset.t;sfx('click');toast(`연구 목표: ${TECH[G.rt].n}`);researchWin();}));
   const s=$('#rt-self');s&&s.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{await doResearch(TECH[G.rt]);}finally{UI.busy=false;refresh();}});});}
function estDays(t){const p=G.p;const pf=profById(p.prof);let d=10*(1.5-Math.min(100,eff('int'))/100);if(pf.fields.includes('all')||t.f.some(f=>pf.fields.includes(f)))d*=0.8;if(p.known.includes(t.id))d*=0.5;if(p.items.includes('encyclo'))d*=0.85;d*=1/(1+techBonus().rs);const left=1-Math.min(0.9,(p.research[t.id]||0)/techCost(t));return Math.max(2,Math.round(d*left));}
async function doResearch(t){const p=G.p;const est=estDays(t);const days=Math.max(2,Math.round(est*(0.75+Math.random()*0.5)));const sta=Math.min(60,days*3);if(!(await useDay(sta)))return;sfx('pages');
  await say(`서책을 펴고 「${t.n}」 연구에 매달린다... (${days}일)`);grow('int',days*0.25);await spend(days,sta);await finishTech(t);nextTarget(t);}
function nextTarget(t){const p=G.p;const f=t.f.find(x=>CHAINS[x])||t.f[0];const nx=(CHAINS[f]||[]).map(id=>TECH[id]).find(x=>techAvailable(p,x));G.rt=nx?nx.id:null;}
function monthlyResearch(){const p=G.p;let pts=nationalResearch();let guard=0;while(pts>0&&guard++<20){let t=G.rt&&TECH[G.rt];if(!t||!techAvailable(p,t)){if(!t)return;nextTarget(t);t=G.rt&&TECH[G.rt];if(!t)return;}const need=techCost(t)-(p.research[t.id]||0);const use=Math.min(need,pts);p.research[t.id]=(p.research[t.id]||0)+use;pts-=use;if(p.research[t.id]>=techCost(t)){finishTech(t,true);nextTarget(t);}}}
function applyTech(c){for(const id of G.p.techs){if(c.tapplied.includes(id))continue;c.tapplied.push(id);const t=TECH[id];if(t.city)for(const[k,v]of Object.entries(t.city))c[k]=clamp(c[k]+v,0,100);}}
function craftN(home){const n=1+Math.floor(eff('cra')/20);return home?Math.max(1,Math.ceil(n/2)):n;}
// 발명품마다 만들기 쉬운 정도가 다르다: 재료비가 쌀수록(간단할수록) 많이, 수레(60냥)급은 기준, 더 비싼 것은 적게
function prodMult(t){const c=Math.max(1,t&&t.prod?t.prod.cost:60);return Math.max(0.4,Math.min(8,Math.pow(60/c,0.7)));}
function craftK(t,n){return Math.max(1,Math.round(n*prodMult(t)));}
function craftWin(c,home){const p=G.p;const av=p.techs.map(id=>TECH[id]).filter(t=>t.prod&&!(typeof FACTORY_ONLY!=='undefined'&&FACTORY_ONLY.has(t.prod.n))).reverse();const n=craftN(home);
  openWin(home?'자택 · 소규모 제작':'공방 · 제조',`<p class="sub">제조 ${eff('cra')} · 하루 작업으로 기본 ${n}개를 만든다 (잿물·비누처럼 간단한 것은 더 많이, 수레처럼 큰 것은 적게)${home?' (집이라 공방의 절반)':''}. 만든 물건은 장터에서 판다.</p>${av.length?`<table class="tbl">${av.map(t=>{const k=craftK(t,n);return`<tr><td><b>${t.prod.n}</b></td><td>개당 재료 ${t.prod.cost}냥</td><td>시세 ~${t.prod.price}냥</td><td>보유 ${t.id==='cart'?(p.carts||0):(p.prods[t.prod.n]||0)}</td><td><button data-c="${t.id}"${p.money<t.prod.cost*k?' disabled':''}>${k}개 만들기</button></td></tr>`;}).join('')}</table>`:'<p>만들 수 있는 발명품이 없다. 서원에서 기술을 연구하자.</p>'}
  ${home?'':'<p class="note">공방에서는 가신에게 제작을 의뢰하거나, 제작부대를 고용해 대량생산할 수 있다.</p>'}`,w=>{
   w.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const t=TECH[b.dataset.c];const n2=craftK(t,n);if(p.money<t.prod.cost*n2){await say('재료비가 모자란다.');return;}if(typeof matsShort==='function'){const sh=matsShort(t,n2);if(sh){await say(`자원이 모자란다: ${sh}. 「자원 창고 · 상단 조달」에서 구해 오자.`);return;}}if(!(await useDay()))return;p.money-=t.prod.cost*n2;p.prods[t.prod.n]=(p.prods[t.prod.n]||0)+n2;if(typeof matsUseT==='function')matsUseT(t,n2);if(typeof jobCraftBonus==='function'){const _gb=jobCraftBonus(n2,t);if(_gb)p.prods[t.prod.n]+=_gb;}sfx('craft');grow('cra',home?0.8:1.2);G.news.push(`${t.prod.n} ${n2}개를 만들었다`);await spend(1,10);}finally{UI.busy=false;refresh();try{const _w=$('#win');if(_w&&!_w.hidden&&_w.querySelector('[data-c]'))craftWin(c,home);}catch(e){}}}));});}
/* 가신 제작 의뢰 · 제작부대 */
function invList(){return G.p.techs.map(id=>TECH[id]).filter(t=>t.prod&&!(typeof FACTORY_ONLY!=='undefined'&&FACTORY_ONLY.has(t.prod.n))).reverse();}
function retOut(r,t){return Math.max(1,Math.round((4+Math.floor(r.st.cra/8))*prodMult(t)));}
async function pickInv(q,ex){const av=invList().filter(t=>!ex||!ex.has(t.id));if(!av.length){await say(ex?'새로 만들 발명품이 없다. 더 연구하자.':'만들 발명품이 없다. 먼저 연구를 하자.');return null;}const PG=15;let pg=0;
  for(;;){const show=av.slice(pg*PG,pg*PG+PG);const more=av.length>(pg+1)*PG;const pages=Math.ceil(av.length/PG);const k=await ask(pages>1?`${q} (${pg+1}/${pages}쪽)`:q,[...show.map(t=>`${t.prod.n} (재료 ${t.prod.cost} · 시세 ${t.prod.price} · 생산량 ×${prodMult(t).toFixed(1)})`),...(pages>1?[more?'다음 쪽 ▶':'처음 쪽으로 ◀']:[]),'그만둔다']);
    if(k<show.length)return show[k];if(pages>1&&k===show.length){pg=more?pg+1:0;continue;}return null;}}
function commissionWin(c){const p=G.p;if(!p.jobs)p.jobs=[];const draw=()=>{openWin('공방 · 제작 의뢰',`<p class="sub">가신에게 발명품 제작을 맡기면 매달 만들어 짐에 넣어 준다. 만드는 양은 가신의 제조 능력에 따라 다르고, 재료비는 매달 내 돈에서 나간다.</p>
  ${G.ret.length?`<table class="tbl">${G.ret.map(r=>{const j=p.jobs.find(x=>x.rid===r.id);const t=j&&TECH[j.tid];return`<tr><td><b>${r.n}</b><small> ${r.job}</small></td><td>제조 ${r.st.cra} · 월 ${retOut(r,t)}개${t?'':' (물건에 따라 다름)'}</td><td>${t?`「${t.prod.n}」 제작 중`:'쉬는 중'}</td><td class="tb"><button data-a="${r.id}">${t?'바꾸기':'맡기기'}</button>${t?`<button data-s="${r.id}">그만</button>`:''}</td></tr>`;}).join('')}</table>`:'<p>가신이 없다. 주막에서 인재를 등용하자.</p>'}`,w=>{
  w.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const r=G.ret.find(x=>String(x.id)===b.dataset.a);const t=await pickInv(`${r.n}에게 무엇을 만들게 할까?`);if(t){p.jobs=p.jobs.filter(x=>x.rid!==r.id);p.jobs.push({rid:r.id,tid:t.id});sfx('anvil');toast(`${r.n}: 「${t.prod.n}」 제작을 맡았다`);}}finally{UI.busy=false;}draw();}));
  w.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{p.jobs=p.jobs.filter(x=>x.rid!==+b.dataset.s);draw();}));});};draw();}
const CREW_HIRE=40,CREW_WAGE=3;
const CREW_LINES=100,CREW_LINE_MAX=100;
function crewLines(cid){const p=G.p;if(!p.crews)p.crews={};let v=p.crews[cid];if(v&&!Array.isArray(v)){v=v.n?[{n:Math.min(CREW_LINE_MAX,v.n),tid:v.tid}]:[];p.crews[cid]=v;}if(!v)v=p.crews[cid]=[];return v;}
function crewOut(cr){return Math.max(1,Math.round(cr.n*(1.5+eff('cra')/80)*prodMult(cr.tid&&TECH[cr.tid])));}
// 재료비 선불: 다음 달 만들 몫의 재료를 미리 사 둔다. 사 둔 만큼은 그달에 꼭 만든다
function crewPay(cr){const p=G.p;const t=cr.tid&&TECH[cr.tid];if(cr.paid==null)cr.paid=0;if(!t){cr.paid=0;return 0;}const want=crewOut(cr);const diff=want-cr.paid;
  if(diff>0){const k=Math.min(diff,Math.floor(p.money/Math.max(1,t.prod.cost)));if(k>0){p.money-=k*t.prod.cost;cr.paid+=k;}return k;}
  if(diff<0){p.money+=(-diff)*t.prod.cost;cr.paid=want;}return 0;}
function crewRefund(cr){const t=cr.tid&&TECH[cr.tid];if(t&&cr.paid>0)G.p.money+=cr.paid*t.prod.cost;cr.paid=0;}
function crewWin(c){const p=G.p;let _f1=1;const draw=()=>{if(!_f1)return crewWin(c);_f1=0;/*S4FIX*/const L=crewLines(c.id);const tot=L.reduce((a,x)=>a+x.n,0);
  openWin(`${c.name} 공방 · 제작부대`,`<p class="sub">품목마다 일꾼을 최대 ${CREW_LINE_MAX}명까지, 한 공방에서 최대 ${CREW_LINES}개 품목을 대량생산한다. <b>재료비는 편성·증원할 때 미리 내고, 매달 생산이 끝나면 다음 달 재료비를 미리 낸다.</b> 돈이 모자라 재료를 다 못 산 라인은 「재료 +10 / +100 / 최대 채우기」로 형편을 봐 가며 채운다 (창을 열기만 해서는 돈이 나가지 않는다). 미리 낸 만큼은 표시된 수량대로 꼭 만든다. 일꾼 1명당 고용비 ${CREW_HIRE}냥, 매달 품삯 ${CREW_WAGE}냥. 소지금 ${fmt(p.money)}냥 · 일꾼 합계 ${fmt(tot)}명 (월 품삯 ${fmt(tot*CREW_WAGE)}냥)</p>
   ${L.length?`<table class="tbl"><tr><th>품목</th><th>일꾼</th><th>월 생산</th><th>재료비 (선불)</th><th></th></tr>${L.map((x,i)=>{const t=TECH[x.tid];const o=t?crewOut(x):0;return`<tr><td><b>${t?t.prod.n:'미정'}</b></td><td>${x.n}/${CREW_LINE_MAX}명</td><td>${t?`${fmt(o)}개`:'-'}${t&&(x.paid||0)<o?`<br><small style="color:#a33">재료 모자람: ${fmt(x.paid||0)}개만 만든다</small>`:''}</td><td>${t?`${fmt(o*t.prod.cost)}냥<br><small>${fmt(x.paid||0)}개분 치름</small>${(x.paid||0)<o?`<div class="tb-row" style="margin-top:3px">${[10,100].filter(k=>k<o-(x.paid||0)).map(k=>`<button data-pm="${i}" data-k="${k}"${p.money<k*t.prod.cost?' disabled':''}>재료 +${k}</button>`).join('')}<button data-pm="${i}" data-k="max"${p.money<t.prod.cost?' disabled':''}>최대 채우기 (${fmt((o-(x.paid||0))*t.prod.cost)}냥)</button></div>`:''}`:'-'}</td><td class="tb"><div class="tb-row">${[10,50].map(k=>`<button data-h="${i}" data-k="${k}"${p.money<CREW_HIRE*Math.min(k,CREW_LINE_MAX-x.n)||x.n>=CREW_LINE_MAX?' disabled':''}>+${k}</button>`).join('')}<button data-h="${i}" data-k="100"${x.n>=CREW_LINE_MAX||p.money<CREW_HIRE?' disabled':''}>최대</button></div><div class="tb-row"><button data-c="${i}">품목 바꾸기</button><button data-f="${i}"${x.n>=10?'':' disabled'}>-10</button><button data-x="${i}">해산</button></div></td></tr>`;}).join('')}</table>`:'<p>아직 제작부대가 없다.</p>'}
   <div class="acts"><button class="act" id="cr-new"${L.length>=CREW_LINES||p.money<10*CREW_HIRE?' disabled':''}><span>새 품목 생산라인 (${L.length}/${CREW_LINES})</span><small>만들 발명품을 고르고 일꾼 10명으로 시작 (고용비 ${fmt(10*CREW_HIRE)}냥 + 첫 달 재료비 선불)</small></button></div>`,w=>{
   w.querySelectorAll('[data-h]').forEach(b=>b.addEventListener('click',()=>{const x=L[+b.dataset.h];const k=Math.min(+b.dataset.k,CREW_LINE_MAX-x.n,Math.floor(p.money/CREW_HIRE));if(k<=0)return;p.money-=k*CREW_HIRE;x.n+=k;crewPay(x);sfx('march');refresh();draw();}));
   w.querySelectorAll('[data-pm]').forEach(b=>b.addEventListener('click',()=>{const x=L[+b.dataset.pm];const t=TECH[x.tid];if(!t)return;const o=crewOut(x);const need=o-(x.paid||0);const k=Math.min(b.dataset.k==='max'?need:+b.dataset.k,need,Math.floor(p.money/Math.max(1,t.prod.cost)));if(k<=0)return toast('돈이 모자란다');p.money-=k*t.prod.cost;x.paid=(x.paid||0)+k;sfx('coins');toast(`${t.prod.n} 재료 ${fmt(k)}개분을 샀다 (${fmt(k*t.prod.cost)}냥)`);refresh();draw();}));
   w.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',()=>{const x=L[+b.dataset.f];x.n=Math.max(0,x.n-10);if(!x.n){crewRefund(x);L.splice(L.indexOf(x),1);}else crewPay(x);draw();refresh();}));
   w.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{const x=L[+b.dataset.x];crewRefund(x);L.splice(+b.dataset.x,1);toast('해산했다. 쓰지 않은 재료비는 돌려받았다');draw();refresh();}));
   w.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const t=await pickInv('이 생산라인에서 무엇을 만들까?',new Set(L.filter((y,j)=>j!==+b.dataset.c).map(y=>y.tid)));if(t&&!L.some((y,j)=>j!==+b.dataset.c&&y.tid===t.id)){const x=L[+b.dataset.c];crewRefund(x);x.tid=t.id;crewPay(x);}/*S4FIX*/}finally{UI.busy=false;}draw();}));
   const nb=$('#cr-new');nb&&nb.addEventListener('click',async()=>{if(UI.busy||L.length>=CREW_LINES||p.money<10*CREW_HIRE)return;UI.busy=true;try{const used=new Set(L.map(x=>x.tid));const t=await pickInv('새 생산라인에서 무엇을 만들까?',used);if(t){if(used.has(t.id)){toast('이미 그 품목을 만드는 라인이 있다');}else{const ln={n:10,tid:t.id,paid:0};const mat=crewOut(ln)*t.prod.cost;if(p.money<10*CREW_HIRE+mat){toast(`고용비 ${fmt(10*CREW_HIRE)}냥과 첫 달 재료비 ${fmt(mat)}냥이 필요하다`);}else{p.money-=10*CREW_HIRE;L.push(ln);crewPay(ln);sfx('march');toast(`${t.prod.n} 생산라인을 열었다 (재료비 ${fmt(mat)}냥 선불)`);}}}}finally{UI.busy=false;}refresh();draw();});});};draw();}
function monthlyCraft(){const p=G.p;let wage=0;const lines=[];const make=(t,n,who)=>{if(!t||!t.prod||n<=0)return;const can=Math.min(n,Math.floor(p.money/Math.max(1,t.prod.cost)),typeof matsCapT==='function'?matsCapT(t):Infinity);if(can<=0){lines.push(`${who}: 재료비나 자원이 없어 쉬었다`);return;}p.money-=can*t.prod.cost;p.prods[t.prod.n]=(p.prods[t.prod.n]||0)+can;if(typeof matsUseT==='function')matsUseT(t,can);lines.push(`${who} ${t.prod.n} ${can}개`);};
  for(const j of (p.jobs||[]).slice()){const r=G.ret.find(x=>x.id===j.rid);if(!r){p.jobs.splice(p.jobs.indexOf(j),1);continue;}make(TECH[j.tid],retOut(r,TECH[j.tid]),r.n);}
  for(const cid of Object.keys(p.crews||{})){const c=G.cities[cid];if(!c)continue;for(const cr of crewLines(cid)){wage+=cr.n*CREW_WAGE;const t=cr.tid&&TECH[cr.tid];if(!t)continue;
      if(cr.paid==null){make(t,crewOut(cr),`${c.name} 제작부대`);}
      else if(cr.paid>0){p.prods[t.prod.n]=(p.prods[t.prod.n]||0)+cr.paid;lines.push(`${c.name} 제작부대 ${t.prod.n} ${fmt(cr.paid)}개`);}
      else lines.push(`${c.name} 제작부대 ${t.prod.n}: 재료비를 못 내 쉬었다`);
      cr.paid=0;crewPay(cr);const o=crewOut(cr);if(cr.paid<o)lines.push(`${c.name} ${t.prod.n} 다음 달 재료비가 모자라 ${fmt(cr.paid)}/${fmt(o)}개분만 치렀다`);else lines.push(`${t.prod.n} 다음 달 재료비 ${fmt(o*t.prod.cost)}냥 선불`);}}
  if(wage){p.money=Math.max(0,p.money-wage);}if(lines.length)G.news.push(`제작: ${lines.join(' · ')}${wage?` (품삯 ${fmt(wage)}냥)`:''}`);}
async function buyWorks(c){const p=G.p;closeWin();const av=p.techs.map(id=>TECH[id]).filter(t=>t.prod&&!(typeof FACTORY_ONLY!=='undefined'&&FACTORY_ONLY.has(t.prod.n)));if(!av.length){await say('공방에서 만들 신상품 기술이 없다.');return;}if(p.money<2000){await say('2000냥이 필요하다.');return;}
  const k=await ask('공방에서 무엇을 만들게 할까?',[...av.map(t=>t.prod.n),'그만둔다']);if(k>=av.length)return;p.money-=2000;p.works[c.id]=av[k].id;await say(`${c.name} 공방이 매달 「${av[k].prod.n}」${pp(av[k].prod.n,'을')} 만들어 판다.`);}
async function buyShop(c){const p=G.p;const lv=p.shops[c.id]||0;const cost=1500*(lv+1);closeWin();if(p.money<cost){await say(`${fmt(cost)}냥이 필요하다.`);return;}p.money-=cost;p.shops[c.id]=lv+1;grow('biz',1);await say(`${c.name} 장터에 점포를 ${lv?'늘렸다':'열었다'}! 매달 수익이 들어온다. (점포 ${lv+1}단계)`);}
async function buyHome(c){const p=G.p;const cost=300*c.size;closeWin();if(p.money<cost){await say(`${fmt(cost)}냥이 필요하다.`);return;}p.money-=cost;p.home.push(c.id);if(!c.bld.includes('home'))c.bld.push('home');UI.layout=null;await say(`${c.name}에 집을 마련했다. 공짜로 쉴 수 있고, 이 고을에 있는 동안 오른쪽 명령 「개발 › 연구」 또는 자택 안의 「연구」로 혼자 연구할 수 있다.`);}

/* 관직 */
async function gwageo(){if(!(await useDay()))return;const p=G.p;p.gwageo=G.y;if(p.sex==='f')await say('(갓을 눌러쓰고 남장을 한 채 과거장에 들어섰다...)');
  const v=eff('int')+eff('spe')/4+R(0,30);if(v>=95){p.flags_gw=1;G.flags.gwPass=1;p.fame+=30;await say(`급제! 방에 ${p.name}의 이름이 붙었다. 명성 +30`,npcOf('시관'));}else await say('낙방이다. 내년에 다시 보자.');grow('int',1);await spend(1,10);}
async function promote(){closeWin();const p=G.p;if(G.king){await say('나는 이미 이 나라의 임금이다.');return;}const nx=RANKS[p.rank+1];if(!nx||p.rank>=7){await say('더 오를 벼슬이 없다. 이제 남은 것은 옥좌뿐... (한양 관아)');return;}
  const fav=Math.max(0,...Object.values(G.favor));const top=Object.entries(G.favor).sort((a,b)=>b[1]-a[1])[0];
  const need=[`명성 ${p.fame}/${nx.fame}`,nx.fav?`세도가 호감 ${fav}/${nx.fav}`:'',p.rank===1?`과거 급제 또는 호감 30 (${G.flags.gwPass?'급제':'미급제'})`:'',`악명 ${p.notor} (50 미만)`].filter(Boolean).join(' · ');
  const ok=p.fame>=nx.fame&&(!nx.fav||fav>=nx.fav)&&(p.rank!==1||G.flags.gwPass||fav>=30)&&p.notor<50;
  if(!ok){await say(`「${nx.n}」에 오르려면: ${need}. 세도가 대감 댁(대갓집)에 선물을 바치고 민원을 해결해 명성을 쌓자.`,npcOf('이방'));return;}
  p.rank++;sfx('gong');voice('royal');await say(`어명이오! ${jo(p.name,'을')} ${nx.n}에 제수한다.${top?` (${top[0]} 대감의 천거)`:''}`,npcOf('승지'));
  if(nx.cities){const cand=Object.values(G.cities).filter(c=>c.owner==='joseon'&&c.size<=nx.maxSize&&c.id!=='hanyang').map(c=>[c,findPath(p.city,c.id)]).filter(x=>x[1]).sort((a,b)=>a[1].days-b[1].days).slice(0,6);
    for(let i=0;i<nx.cities&&cand.length;i++){const k=await ask('다스릴 고을을 고르시오.',cand.map(([c,pt])=>`${c.name} (${c.prov}, 인구 ${fmt(c.pop)}, ${pt.days}일)`));const[c]=cand.splice(k,1)[0];c.owner='player';applyTech(c);await say(`${c.name}의 수령이 되었다. 관아에서 도시를 개발하고 세금을 거둘 수 있다.`);}}
  refresh();}
async function claimThrone(){if(!(await useDay()))return;const p=G.p;const mine=owned();const sold=mine.reduce((a,c)=>a+c.soldiers,0);
  const k=await ask(`옥좌가 눈앞이다. (명성 ${p.fame}/1500, 영지 ${mine.length}/5, 병력 ${fmt(sold)})`,[{l:'선위를 청한다',note:'덕망(매력+화술)과 명성 필요',dis:p.fame<1500||mine.length<5},{l:'반정을 일으킨다',note:'병력 6000 이상, 실패하면 역적',dis:sold<6000},'아직 때가 아니다']);
  if(k===0){const v=eff('cha')+eff('spe')+R(0,60)+(Object.values(G.favor).reduce((a,b)=>a+b,0)/8);if(v>170)await becomeKing('선위');else{await say('대신들이 거세게 반대했다. 지금은 물러설 수밖에.');p.fame-=50;}}
  else if(k===1){const h=G.cities.hanyang;const atk=sold*0.6*milMult()*(1+eff('tac')/100),def=h.soldiers*2.2;if(atk>def){mine.forEach(c=>c.soldiers=Math.round(c.soldiers*0.6));await becomeKing('반정');}else{mine.forEach(c=>c.soldiers=Math.round(c.soldiers*0.5));p.notor+=50;p.rank=Math.max(0,p.rank-3);G.rebel=true;G.wars.joseon=true;await say('반정은 실패했다! 역적으로 몰려 관직을 잃었다. 이제 조정과의 전쟁이다.');}}
  await spend(1,10);}
async function becomeKing(how){voice('king');sfx('victory');G.king=true;G.kingYear=G.y;G.p.rank=8;G.wars.joseon=false;G.rebel=false;for(const c of Object.values(G.cities))if(c.owner==='joseon'){c.owner='player';applyTech(c);}
  await say(how==='반정'?`반정이 성공했다! 백관이 엎드린다. "${G.p.name} 전하, 천세! 천세! 천천세!"`:`선위 교서가 내려졌다. ${jo(G.p.name,'이')} 조선의 새 임금이 되었다!`,null,'ending');
  await say('이제 조선 전체가 나의 영지다. 내정을 다지고 기술을 퍼뜨려 동아시아로, 세계로 나아가자. 영지 창에서 각 고을을 살필 수 있다.');}

/* 세도가 */
function familyWin(){const draw=()=>{const p=G.p;const fs=familiesNow();openWin('세도가',`<p class="sub">선물을 바치면 호감이 오른다. 호감은 승진에 필요하다. 매달 조금씩 식는다. 소지금 ${fmt(p.money)}냥</p><table class="tbl">${fs.map(([f,h])=>`<tr><td><b>${f}</b><small> ${h} 대감</small></td><td><span class="bar"><i style="width:${G.favor[f]||0}%"></i></span> ${G.favor[f]||0}</td><td class="tb">${[100,500,2000].map(g=>`<button data-f="${f}" data-g="${g}"${p.money<g?' disabled':''}>${g}</button>`).join('')}</td></tr>`).join('')}</table>`,w=>{
  w.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const g=+b.dataset.g,f=b.dataset.f;if(p.money<g)return;if(!(await useDay(0)))return;p.money-=g;const inc=Math.round(g/20*(1+eff('cha')/120)*(g>=2000?0.9:1));G.favor[f]=clamp((G.favor[f]||0)+inc,0,100);grow('spe',0.6);const h=fs.find(x=>x[0]===f)[1];await say(`"허허, 기특하구먼. 자네 이름은 기억해 두지." (${f} 호감 +${inc})`,{n:`${h} 대감`,seed:h.length*9973+f.length,sex:'m',age:58,coat:'c3',hat:'h3'});await spend(1,0);}finally{UI.busy=false;refresh();}}));});};draw();}

/* 가신 */
function recruitWin(c){const p=G.p;const here=G.met;openWin('인재 등용',`<p class="sub">대화로 안면을 튼 사람을 가신으로 들인다. 매력·화술로 설득한다. (가신 ${G.ret.length}명)</p>${here.length?`<table class="tbl">${here.map(n=>`<tr><td><b>${n.n}</b><small> ${n.job}</small></td><td class="mini-st">${ABIL.map(s=>`${s.n[0]}${n.st[s.k]}`).join(' ')}</td><td><button data-r="${n.id}">등용</button></td></tr>`).join('')}</table>`:'<p>아직 아는 사람이 없다. 주막과 장터에서 대화를 나눠 보자.</p>'}`,w=>{
  w.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const n=G.met.find(x=>x.id===+b.dataset.r);if(!(await useDay(0)))return;const v=(eff('cha')+eff('spe'))/2+R(0,40)+p.rank*5;
   if(v>n.pride){G.met.splice(G.met.indexOf(n),1);const sum=Object.values(n.st).reduce((a,b)=>a+b,0);G.ret.push({id:n.id,rid:n.rid,pt:n.pt,n:n.n,job:n.job,st:n.st,genius:!!n.genius,loy:R(55,75),sal:Math.round(10+sum/25),seed:n.seed,sex:n.sex,age:n.age});await say(`"좋소, 당신을 따르겠소!" ${jo(n.n,'이')} 가신이 되었다. (녹봉 월 ${Math.round(10+sum/25)}냥)`,{n:n.n,seed:n.seed,sex:n.sex,age:n.age});}
   else await say('"글쎄요, 아직은 당신을 잘 모르겠소."',{n:n.n,seed:n.seed,sex:n.sex,age:n.age});grow('spe',0.8);await spend(1,5);}finally{UI.busy=false;refresh();}}));});}
function retWin(){const draw=()=>{openWin('가신',`<p class="sub">녹봉을 못 주면 충성이 떨어지고, 충성 20 미만이면 떠날 수 있다. 무력은 전투, 지력은 연구를 돕는다.</p>${G.ret.length?`<table class="tbl">${G.ret.map(r=>`<tr><td><b>${r.n}</b><small> ${r.job}</small></td><td class="mini-st">${ABIL.map(s=>{const t=typeof rS==='function'?rS(r,s.k):r.st[s.k];const d=t-(r.st[s.k]||0);return`${s.n[0]}${r.st[s.k]}${d>0?`<b style="color:#2e6b2e">+${d}</b>`:''}`;}).join(' ')}</td><td>충성 <span class="bar sm ${r.loy<30?'warn':''}"><i style="width:${r.loy}%"></i></span>${r.loy}</td><td>녹봉 ${r.sal}${typeof retBusy==='function'&&retBusy(r.id)?`<br><small>${retBusy(r.id)}</small>`:''}</td><td class="tb"><button data-eqr="${r.id}">장비${Object.keys(r.eq||{}).length?` (${Object.values(r.eq).map(id=>EQ[id]?EQ[id].n:'').join('·')})`:''}</button><button data-g="${r.id}"${G.p.money<100?' disabled':''}>선물 100</button><button data-x="${r.id}">해고</button></td></tr>`).join('')}</table>`:'<p>가신이 없다. 주막에서 인재를 등용하자.</p>'}`,w=>{
  w.querySelectorAll('[data-eqr]').forEach(b=>b.addEventListener('click',()=>{const r=G.ret.find(x=>String(x.id)===b.dataset.eqr);if(r&&typeof retEqWin==='function')retEqWin(r);}));
  w.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>{const r=G.ret.find(x=>String(x.id)===b.dataset.g);if(!r||G.p.money<100)return;G.p.money-=100;r.loy=clamp(r.loy+12,0,100);draw();refresh();}));
  w.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{const r=G.ret.find(x=>String(x.id)===b.dataset.x);if(!r)return;if(typeof retUnequipAll==='function')retUnequipAll(r);G.ret.splice(G.ret.indexOf(r),1);owned().forEach(c=>{if(c.gov===r.id)c.gov=null;});draw();refresh();}));});};draw();}
function govWin(c){openWin(`${c.name} 대관`,`<p class="sub">가신을 대관으로 두면 매달 도시가 저절로 발전한다.</p><div class="acts">${G.ret.map(r=>`<button class="act" data-r="${r.id}"><span>${r.n} (${r.job})</span><small>지${r.st.int} 상${r.st.biz} 무${r.st.str} 제${r.st.cra}${c.gov===r.id?' · 현 대관':''}</small></button>`).join('')||'<p>가신이 없다.</p>'}</div>`,w=>{w.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>{c.gov=(G.ret.find(x=>String(x.id)===b.dataset.r)||{id:null}).id;toast('대관을 임명했다');closeWin();}));});}

/* 영지 경영 */
const DEV=[['agri','농업','int'],['biz','상업','biz'],['san','위생','int'],['road','도로','cra'],['safe','치안','str'],['wall','성벽','cra'],['edu','교육','int'],['mind','민심','cha']];
function devWin(c){let did=false;const draw=()=>{const p=G.p;openWin(`${c.name} 개발`,`<p class="sub">한 번에 300냥을 투자한다. 관련 능력치가 높을수록 효과가 크다. 소지금 ${fmt(p.money)}냥 · 인구 ${fmt(c.pop)} · 병력 ${fmt(c.soldiers)}</p><table class="tbl">${DEV.map(([k,n,s])=>`<tr><td><b>${n}</b></td><td><span class="bar"><i style="width:${c[k]}%"></i></span> ${Math.round(c[k])}</td><td><small>${SN[s]} ${eff(s)}</small></td><td><button data-d="${k}"${p.money<300||c[k]>=100?' disabled':''}>투자</button></td></tr>`).join('')}</table>`,w=>{
  w.querySelectorAll('[data-d]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.d;const s=DEV.find(x=>x[0]===k)[2];if(p.money<300)return;p.money-=300;const r=c.gov!=null?G.ret.find(x=>x.id===c.gov):null;const inc=Math.round(3+eff(s)/20+(r?r.st[s]/30:0));c[k]=clamp(c[k]+inc,0,100);did=true;grow(s,0.4);draw();refresh();}));
  w._onclose=async()=>{if(did){UI.busy=true;p.fame+=1;await spend(1,10);UI.busy=false;refresh();}};});};draw();}
function buildWin(c){const draw=()=>{const p=G.p;const can=Object.keys(BUILD_COST).filter(b=>!c.bld.includes(b)&&(b!=='port'||c.port)&&(typeof BUILD_REQ==='undefined'||!BUILD_REQ[b]||p.techs.includes(BUILD_REQ[b])));openWin(`${c.name} 건설`,`<p class="sub">소지금 ${fmt(p.money)}냥. 새 건물이 마을에 세워진다.</p><table class="tbl">${can.map(b=>{const req=BUILD[b].req;const ok=!req||p.techs.includes(req);return`<tr><td><b>${BUILD[b].n}</b></td><td>${fmt(BUILD_COST[b])}냥</td><td><small>${req?`${TECH[req].n} 필요`:''}${BUILD_FX[b]?' '+Object.entries(BUILD_FX[b]).map(([k,v])=>`${(DEV.find(d=>d[0]===k)||[k,{mind:'민심',edu:'교육',biz:'상업'}[k]||k])[1]}+${v}`).join(' '):''}</small></td><td><button data-b="${b}"${!ok||p.money<BUILD_COST[b]?' disabled':''}>짓기</button></td></tr>`;}).join('')||'<tr><td>지을 건물이 없다</td></tr>'}</table>`,w=>{
  w.querySelectorAll('[data-b]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.b;if(p.money<BUILD_COST[id])return;p.money-=BUILD_COST[id];c.bld.push(id);for(const[k,v]of Object.entries(BUILD_FX[id]||{}))c[k]=clamp(c[k]+v,0,100);UI.layout=null;toast(`${jo(BUILD[id].n,'을')} 지었다`);draw();refresh();}));});};draw();}
function draftWin(c){const draw=()=>{const p=G.p;const md=n=>Math.round(n/250*10)/10;openWin(`${c.name} 징병`,`<p class="sub">병사 1명당 1냥, 인구가 줄고 민심이 떨어진다 (250명당 민심 -1). 병사 100명당 매달 2냥 유지비. 현재 병력 ${fmt(c.soldiers)} · 인구 ${fmt(Math.round(c.pop/POPK))} · 민심 <b style="color:${c.mind<30?'#b3261e':'inherit'}">${Math.round(c.mind)}</b>${c.mind<30?' (민심이 15 아래로 떨어지면 민란이 날 수 있다)':''}</p><div class="acts">${[100,500,2000].map(n=>`<button class="act" data-n="${n}"${p.money<n||c.pop<n*3?' disabled':''}><span>${n}명 징병</span><em>${n}냥</em><small>민심 ${Math.round(c.mind)} → ${Math.round(Math.max(0,c.mind-md(n))*10)/10} (-${md(n)})</small></button>`).join('')}</div>`,w=>{
  w.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>{const n=+b.dataset.n;if(p.money<n)return;const m0=c.mind;p.money-=n;c.soldiers+=n;c.pop-=n;c.mind=clamp(c.mind-n/250,0,100);grow('tac',0.3);toast(`${c.name}에서 ${fmt(n)}명을 징병했다 · 민심 ${Math.round(m0*10)/10} → ${Math.round(c.mind*10)/10}`);draw();refresh();}));});};draw();}
function attackWin(c){const tg=adj(c.id).map(([id])=>G.cities[id]).filter(x=>x.owner!=='player');
  openWin(`${c.name}에서 출병`,`<p class="sub">이웃 고을만 칠 수 있다. <b>내 군인부대 ${fmt(armyTotal())}명이 나가 싸우고, 수비군 ${fmt(c.soldiers)}명은 고을에 남는다.</b> 군사력 배율 ×${milMult().toFixed(2)} · 전술 ${eff('tac')}</p>${tg.length?`<table class="tbl">${tg.map(x=>`<tr><td><b>${x.name}</b><small> ${nationName(x.owner)}</small></td><td>수비 ${fmt(x.soldiers)}</td><td>성벽 ${x.wall}</td><td><button data-t="${x.id}">진군</button></td></tr>`).join('')}</table>`:'<p>이웃한 적지가 없다.</p>'}`,w=>{
   w.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{closeWin();await seize(G.cities[b.dataset.t]);}finally{UI.busy=false;refresh();}}));});}
function canAttack(t){if(t.owner==='joseon')return{ok:1,warn:G.king?'':'조선 조정을 치면 역적이 된다.'};const inv=INVASIONS.some(iv=>G.inv[iv.id]&&!G.inv[iv.id].done&&iv.nation===t.owner);if(G.king||G.p.rank>=5||inv||G.wars[t.owner])return{ok:1};return{ok:0,warn:'관찰사 이상이거나 왕이어야 외국과 전쟁할 수 있다.'};}
async function battle(src,dst){
  const ca=canAttack(dst);if(!ca.ok){await say(ca.warn);return;}
  if(ca.warn){const k=await ask(ca.warn+' 그래도 진군하겠는가?',['진군한다','그만둔다']);if(k)return;}
  const tactics=[{l:'정면 돌파',m:1},{l:'기습',m:0.8+eff('tac')/200,note:'전술이 높을수록 유리'},{l:'화공',m:1.35,dis:!(G.p.items.includes('lighter')||G.p.techs.includes('gunpowder')||G.p.techs.includes('match')),note:'라이터·성냥·화약 필요'},{l:'포격',m:1.6,dis:!G.p.techs.includes('rifle'),note:'강선 소총 필요'}];
  const sendOpts=[0.5,0.8,1].map(f=>Math.round(src.soldiers*f));const s=await ask(`몇 명을 보낼까? (${src.name} 병력 ${fmt(src.soldiers)})`,[...sendOpts.map(n=>`${fmt(n)}명`),'그만둔다']);if(s>2)return;const send=sendOpts[s];if(send<100){await say('병력이 너무 적다.');return;}
  const tk=await ask('어떤 전술로 싸울까?',tactics);const tc=tactics[tk];closeWin();
  const atk=send*milMult()*(typeof garPM==='function'?garPM(src):1)*(1+eff('tac')/100)*tc.m*(0.85+Math.random()*0.3)*(hasProf('captain','martial','sword')?1.1:1);
  const def=dst.soldiers*nationMil(dst.owner)*(1+dst.wall/80)*(0.85+Math.random()*0.3)+200;
  src.soldiers-=send;const win=atk>def;
  AUD.bgm('battle');sfx('battle');await battleAnim(src,dst,send,dst.soldiers,win,tc.l);AUD.bgm(UI.mode==='map'?'map':'town');
  G.p.battles++;grow('tac',1.5);grow('str',0.5);
  if(dst.owner!=='joseon'&&dst.owner!=='player')G.wars[dst.owner]=true;else if(dst.owner==='joseon'&&!G.king){G.rebel=true;G.wars.joseon=true;G.p.notor+=20;}
  if(win){const surv=Math.round(send*(1-0.6*def/atk));const prev=dst.owner;dst.owner='player';dst.soldiers=Math.max(50,surv);dst.mind=clamp(dst.mind-15,0,100);applyTech(dst);G.p.fame+=10+dst.size*5;
    sfx('victory');voice('win');await say(`${dst.name} 함락! 성문에 나의 깃발이 올랐다. (명성 +${10+dst.size*5})`);if(dst.id==='hanyang'&&!G.king)await becomeKing('반정');
    if(prev==='china'&&dst.id==='beijing')await say('북경이 떨어졌다! 대륙이 술렁인다.');}
  else{src.soldiers+=Math.round(send*0.3);dst.soldiers=Math.max(0,Math.round(dst.soldiers-atk*0.5));voice('lose');await say(`패전... ${dst.name}의 수비가 단단했다. 살아남은 병사 ${fmt(Math.round(send*0.3))}명이 돌아왔다.`);}
  await spend(R(5,10),20);
  if(!G.hegemony&&Object.values(G.cities).every(c=>c.owner==='player')){G.hegemony=true;G.flags.endHeg=1;await checkEnd();}
}
function battleAnim(src,dst,a,d,win,tac){return new Promise(res=>{const ov=$('#battle');ov.hidden=false;
  ov.innerHTML=`<div class="bt-card"><h3>${src.name} → ${dst.name} · ${tac}</h3><canvas id="bt-cv" width="560" height="315"></canvas><div class="bt-bars"><div><span>아군 ${fmt(a)}</span><span class="bar"><i id="bt-a" style="width:100%"></i></span></div><div><span>${nationName(dst.owner)} ${fmt(d)}</span><span class="bar enemy"><i id="bt-d" style="width:100%"></i></span></div></div><p id="bt-res"></p></div>`;
  const cv=$('#bt-cv'),g=cv.getContext('2d');const t0=performance.now();const dur=UI.reduce?300:2600;const parts=[];
  const fr=()=>{const t=Math.min(1,(performance.now()-t0)/dur);const im=IMG.sc_battle;const z=1+t*0.12;
    if(im&&im.complete&&im.naturalWidth){const w=560*z,h=w*im.naturalHeight/im.naturalWidth;g.drawImage(im,(560-w)/2-(win?-20:20)*t,(315-h)/2,w,h);}else{g.fillStyle='#8a9a62';g.fillRect(0,0,560,315);}
    const ar=win?1-t*0.45:1-t*0.85,dr=win?1-t*0.9:1-t*0.4;
    if(!UI.reduce&&Math.random()<0.6)parts.push({x:120+Math.random()*320,y:120+Math.random()*160,r:3,l:1,f:Math.random()<0.6});
    for(const p of parts){p.l-=0.025;p.y-=p.f?0.9:0.4;if(p.f){p.r=1.2;g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,${150+R(0,80)},60,${p.l*0.8})`;}else{p.r+=0.3;g.fillStyle=`rgba(50,45,40,${p.l*0.18})`;}g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill();g.globalCompositeOperation='source-over';}
    for(let k=parts.length-1;k>=0;k--)if(parts[k].l<=0)parts.splice(k,1);
    if(t>0.25&&t<0.9&&Math.random()<0.05){g.fillStyle='rgba(255,230,180,0.12)';g.fillRect(0,0,560,315);}
    $('#bt-a').style.width=ar*100+'%';$('#bt-d').style.width=dr*100+'%';
    if(t<1)requestAnimationFrame(fr);else{$('#bt-res').innerHTML=`<b class="${win?'win':'lose'}">${win?'승리!':'패배...'}</b> 화면을 누르면 계속`;ov.onclick=()=>{ov.hidden=true;ov.onclick=null;res();};}};fr();});}

/* 지도에서 도시 건설 */
async function foundCity(lon,lat){const p=G.p;const near=Object.values(G.cities).some(c=>Math.hypot(c.lon-lon,c.lat-lat)<0.35);
  if(!isLand(lon,lat)){toast('바다 위에는 지을 수 없다');return;}
  if(near){toast('다른 고을과 너무 가깝다');return;}
  UI.busy=true;try{
  if(p.money<3000){await say('새 고을을 세우려면 3000냥이 필요하다.');return;}
  const k=await ask('이곳에 새 고을을 세울까? (3000냥, 15일)',['세운다','그만둔다']);if(k)return;
  const names=['신평','개척','새말','희망','동방','태평','만세','부강','신흥','풍년','온누리','금빛'];const nm=(await askName())||pick(names)+'촌';
  p.money-=3000;const id='f'+G.seq++;const c=makeCity([id,nm,lat,lon,'개척지',1,0,['목재'],['소금','쌀'],'player'],G.y);
  c.port=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].some(([dx,dy])=>!rawLand(lon+dx*0.15,lat+dy*0.15));if(c.port)c.bld.push('port');
  c.pop=600*POPK;c.soldiers=100;c.founded=true;c.issues=[];c.mind=70;G.cities[id]=c;applyTech(c);
  const near2=Object.values(G.cities).filter(x=>x.id!==id).map(x=>[x,Math.hypot(x.lon-lon,x.lat-lat)]).sort((a,b)=>a[1]-b[1]).slice(0,2);for(const[x,d]of near2)G.routes.push({a:id,b:x.id,sea:false,d});
  UI.foundMode=false;UI.found=null;await passDays(15);await say(`황무지에 ${jo(nm,'이')}라는 고을을 세웠다! 관아에서 건물을 짓고 키워 나가자.`);G.p.fame+=20;}finally{UI.busy=false;refresh();}}
function askName(){return new Promise(res=>{openWin('고을 이름',`<p class="sub">새 고을의 이름을 지어 주자.</p><input id="fname" maxlength="6" placeholder="예: 신평"><div class="acts"><button class="act" id="fok"><span>정하기</span></button></div>`,w=>{const f=()=>{const v=$('#fname').value.trim();res(v);closeWin();};$('#fok').addEventListener('click',f);$('#fname').addEventListener('keydown',e=>{if(e.key==='Enter')f();});$('#fname').focus();w._onclose=()=>res('');});});}

/* 세계 원정 */
function worldWin(){const p=G.p;const power=owned().reduce((a,c)=>a+c.soldiers,0)*milMult();openWin('세계 원정',`<p class="sub">총 전력 ${fmt(power)} (병력×군사력). 원정은 두 달이 걸리고 병력 일부를 잃는다.</p><table class="tbl">${WORLD.map(w=>{const done=G.world.includes(w.id);const shipOk=!w.ship||p.techs.includes('steamship');return`<tr><td><b>${w.n}</b></td><td>필요 전력 ${fmt(w.need)}</td><td><small>${w.ship?'증기선 필요':''}</small></td><td>${done?'<i class="tag lo">정복</i>':`<button data-w="${w.id}"${shipOk?'':' disabled'}>원정</button>`}</td></tr>`;}).join('')}</table>`,w=>{
  w.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{closeWin();const wd=WORLD.find(x=>x.id===b.dataset.w);const pw=owned().reduce((a,c)=>a+c.soldiers,0)*milMult()*(1+eff('tac')/200);const ok=pw*(0.8+Math.random()*0.4)>=wd.need;
   owned().forEach(c=>c.soldiers=Math.round(c.soldiers*(ok?0.85:0.65)));if(ok){G.world.push(wd.id);G.p.fame+=200;await say(`${wd.n} 원정 성공! 조선의 깃발이 ${wd.n}에 나부낀다.`);}else await say(`${wd.n} 원정은 실패했다. 더 강한 군대가 필요하다.`);await passDays(60);}finally{UI.busy=false;refresh();}}));});}

/* ---------- 정보 창 ---------- */
function invWin(){const p=G.p;openWin('소지품',`<h4>약</h4><div class="acts">${MEDS.map(m=>`<button class="act" data-m="${m.id}"${p.meds[m.id]?'':' disabled'}><span>${m.n} ×${p.meds[m.id]||0}</span><small>체력 +${m.hp}</small></button>`).join('')}${p.aspirin?`<button class="act" data-m="aspirin"><span>아스피린 ×${p.aspirin}</span><small>체력 +40</small></button>`:''}</div>
  <h4>현대 물건</h4>${p.items.length?`<table class="tbl">${p.items.map(i=>MODERN.find(m=>m.id===i)).filter(Boolean).map(m=>`<tr><td><b>${m.n}</b></td><td><small>${esc(m.d)}</small></td></tr>`).join('')}</table>`:'<p>없음</p>'}
  <h4>짐 (${fmt(load())}/${fmt(capacity())}) · 수레 ${p.carts||0}대 · 호위 무사 ${p.guards||0}명</h4><p>${Object.entries(p.goods).map(([g,n])=>`<span class="pill">${g} ${n}</span>`).join(' ')||'없음'}</p>
  <h4>신상품 (발명품)</h4>${Object.entries(p.prods).filter(x=>x[1]>0).length?`<div class="tscroll" style="max-height:240px"><table class="tbl">${Object.entries(p.prods).filter(x=>x[1]>0).map(([g,n])=>`<tr><td><b>${g}</b> <small>×${fmt(n)}</small></td><td><small>${typeof prodUseText==='function'?prodUseText(g):''}</small></td></tr>`).join('')}</table></div>`:'<p>없음</p>'}
  <h4>장비</h4><table class="tbl">${EQUIP_SLOTS.map(([s,n])=>{const e=EQ[p.equip[s]];const opts=[...new Set(p.ownEq.filter(id=>EQ[id].s===s))];return`<tr><td>${n}</td><td>${e?e.n:'-'}${e?`<br><small>${['str','tac','cha','int','biz','cra'].filter(k=>e[k]).map(k=>`${SN[k]} ${e[k]>0?'+':''}${e[k]}`).join(' · ')}${e.cls?` · ${CLS[e.cls]} 싸움에 유리`:e.s==='shield'?' · 싸움에서 방어 +15%':''}</small>`:''}</td><td>${opts.length>1||e?`<select data-slot="${s}"><option value="">벗기</option>${opts.map(id=>`<option value="${id}"${p.equip[s]===id?' selected':''}>${EQ[id].n}</option>`).join('')}</select>`:''}</td></tr>`;}).join('')}</table>
  <h4>재산</h4><p>점포: ${Object.entries(p.shops).map(([c,l])=>`${G.cities[c].name}(${l})`).join(', ')||'없음'} · 공방: ${Object.keys(p.works).map(c=>G.cities[c].name).join(', ')||'없음'} · 집: ${p.home.map(c=>G.cities[c].name).join(', ')||'없음'}</p>`,w=>{
  w.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>useMed(b.dataset.m)));
  w.querySelectorAll('[data-slot]').forEach(s=>s.addEventListener('change',()=>{if(s.value)p.equip[s.dataset.slot]=s.value;else delete p.equip[s.dataset.slot];refresh();}));});}
function statusWin(){const p=G.p;const pf=profById(p.prof);openWin('인물',`<div class="stwin"><canvas id="st-face" width="132" height="160"></canvas><div><h3>${esc(p.name)}</h3><p>${pf.n} · ${p.sex==='m'?'남':'여'} · ${p.age}세 (수명 ${p.life}) · 키 ${p.height}cm · ${p.weight}kg</p><p>신분 <b>${RANKS[p.rank].n}</b> · 명성 ${p.fame} · 악명 ${p.notor}</p><p>해결 ${p.solved} · 전투 ${p.battles} · 도둑질 ${p.stolen} · 조선에서 ${p.days}일</p><p class="note">${pf.d}</p><button class="mini-btn" id="st-rep">한달 결산 보고${(p.reports||[]).length?` (${p.reports[p.reports.length-1].t})`:''}</button></div></div>
  <table class="tbl"><tr><th>체력</th><td><span class="bar ${p.sta<20?'warn':''}"><i style="width:${Math.min(100,Math.round(p.sta/Math.max(1,+p.st.hp||100)*100))}%"></i></span></td><td>${p.sta}/${+p.st.hp||100}</td></tr>${ABIL.map(s=>`<tr><th>${s.n}</th><td><span class="bar"><i style="width:${Math.min(100,eff(s.k))}%"></i></span></td><td>${p.st[s.k]}${eff(s.k)!==p.st[s.k]?` <small>(${eff(s.k)})</small>`:''}</td></tr>`).join('')}</table>
  <h4>장비</h4><table class="tbl">${EQUIP_SLOTS.map(([sl,n])=>{const e=EQ[p.equip[sl]];const fx=e?['str','tac','cha','int','biz','cra','spe'].filter(k=>e[k]).map(k=>`${(ABIL.find(x=>x.k===k)||{n:k}).n} ${e[k]>0?'+':''}${e[k]}`).join(' · '):'';return`<tr><th>${n}</th><td>${e?`<b>${e.n}</b>`:'<small style="color:#888">없음</small>'}</td><td><small>${fx}</small></td></tr>`;}).join('')}</table>
  ${(()=>{const sp=[...new Set(p.ownEq)].filter(id=>EQ[id]&&id!=='modern').map(id=>{const n=p.ownEq.filter(x=>x===id).length-(p.equip[EQ[id].s]===id?1:0);return n>0?`${EQ[id].n}${n>1?` ×${n}`:''}`:null;}).filter(Boolean);return sp.length?`<p class="note">입지 않은 장비 (가신에게 줄 수 있다): ${sp.join(', ')}</p>`:'';})()}
  ${(p.gear||[]).length?`<p class="note">몸에 지닌 발명품: ${p.gear.join(', ')}</p>`:''}
  <p class="note">체력은 100에서 시작해 일할 때마다 줄고, 쉬거나 약을 먹으면 다시 찬다. 능력치는 행동으로 자란다 — 연구·독서는 지력, 수련·사냥은 무력, 대화는 화술, 전투는 전술, 교역은 상업, 제조와 풀무질은 제조. 매력은 옷과 장신구로 오른다.</p>`,w=>{drawPortrait($('#st-face'),p);const b=w.querySelector('#st-rep');if(b)b.addEventListener('click',()=>reportWin());});}
function realmWin(){const list=owned();const fs=familiesNow();openWin('영지 · 정세',`<p class="sub">${reignLabel()} · 임금 ${kingName()} · 영지 ${list.length}곳${G.rebel?' · <b class="lose">역적</b>':''}</p>
  <table class="tbl"><tr><th>고을</th><th>인구</th><th>병력</th><th>농/상/위</th><th>민심</th><th>민원</th></tr>${list.map(c=>`<tr><td><b>${c.name}</b></td><td>${fmt(Math.round(c.pop/POPK))}</td><td>${fmt(c.soldiers)}</td><td>${Math.round(c.agri)}/${Math.round(c.biz)}/${Math.round(c.san)}</td><td>${Math.round(c.mind)}</td><td>${c.issues.length}</td></tr>`).join('')||'<tr><td colspan="6">영지가 없다. 관직에 올라 현감이 되거나, 지도에서 새 고을을 세우거나, 무력으로 빼앗자.</td></tr>'}</table>
  <h4>세력</h4><p>${Object.keys(NATIONS).filter(n=>n!=='player').map(n=>{const k=Object.values(G.cities).filter(c=>c.owner===n).length;return k?`<span class="pill" style="border-color:${nationColor(n)}">${nationName(n)} ${k}${G.wars[n]?' · 전쟁':''}</span>`:'';}).join(' ')}</p>
  <h4>세도가</h4><p>${fs.map(([f,h])=>`<span class="pill">${f}(${h}) ${G.favor[f]||0}</span>`).join(' ')}</p>
  ${G.hegemony?'<div class="acts"><button class="act" id="go-world"><span>세계 원정</span></button></div>':''}`,w=>{const b=$('#go-world');b&&b.addEventListener('click',worldWin);});}

/* ---------- 저장 ---------- */
const SKEY='joseon-ipjijeon-';
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
function slotInfo(i){const s=lsGet(SKEY+i);if(!s)return null;try{const d=JSON.parse(s);const t=d.savedAt?new Date(d.savedAt):null;const real=t?`${t.getFullYear()}.${String(t.getMonth()+1).padStart(2,'0')}.${String(t.getDate()).padStart(2,'0')} ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')} 저장`:'저장 시각 기록 없음';return`${d.p.name} · ${d.y}년 ${d.m}월 ${d.d||1}일 · ${RANKS[d.p.rank].n} · ${fmt(d.p.money)}냥 — ${real}`;}catch(e){return null;}}
function slotsHtml(mode){return`<div class="slots">${Array.from({length:24},(_,k)=>k+1).map(i=>{const inf=slotInfo(i);return mode==='save'?`<div class="slot"><button class="act" data-s="${i}"><span>${i}번</span><small>${inf||'비어 있음'}</small></button></div>`:inf?`<div class="slot"><button class="act" data-l="${i}"><span>${i}번</span><small>${esc(inf)}</small></button></div>`:'';}).join('')}</div>`;}
function settingsWin(){openWin('설정',`<div class="menu-list"><button class="act" data-m="save"><span>저장</span><small>지금까지의 진행을 칸에 저장한다</small></button><button class="act" data-m="load"><span>불러오기</span><small>저장해 둔 진행을 연다</small></button><button class="act" data-m="new"><span>새로 시작</span><small>처음부터 새 인물을 만든다</small></button><button class="act danger" data-m="reset"><span>초기화</span><small>저장된 모든 진행을 지우고 처음부터 새 게임을 한다</small></button></div><div class="vol-box">${[['bgm','배경음악'],['sfx','효과음'],['vo','목소리']].map(([k,n])=>`<label class="vol-row"><span>${n}</span><input type="range" min="0" max="100" step="1" value="${Math.round(SND.vol[k]*100)}" data-v="${k}"><b>${Math.round(SND.vol[k]*100)}</b></label>`).join('')}<button class="mini-btn" id="bgm-next">다음 곡 ▶</button></div>`,w=>{
  w.querySelector('[data-m="save"]').addEventListener('click',saveWin);w.querySelector('[data-m="load"]').addEventListener('click',loadWin);w.querySelector('[data-m="new"]').addEventListener('click',newGameWin);
  w.querySelectorAll('[data-v]').forEach(r=>r.addEventListener('input',()=>{AUD.setVol(r.dataset.v,r.value/100);r.nextElementSibling.textContent=r.value;}));w.querySelectorAll('[data-v="sfx"]').forEach(r=>r.addEventListener('change',()=>sfx('coins')));w.querySelectorAll('[data-v="vo"]').forEach(r=>r.addEventListener('change',()=>voice('jumo')));$('#bgm-next').addEventListener('click',()=>{if(AUD.group==='list')AUD.next();});
  w.querySelector('[data-m="reset"]').addEventListener('click',resetWin);});}
function saveKeys(){const ks=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(SKEY))ks.push(k);}}catch(e){}return ks;}
function resetWin(){UI.cmd='save';const n=saveKeys().length;openWin('설정 · 초기화',`<p><b>저장된 진행 ${n}개를 모두 지운다.</b> 지운 저장은 되살릴 수 없다.</p><div class="menu-list"><button class="act danger" id="rs-yes"><span>모두 지우고 새 게임</span><small>인물 만들기 화면으로 간다</small></button><button class="act" id="rs-no"><span>취소</span></button></div>`,w=>{$('#rs-no').addEventListener('click',settingsWin);$('#rs-yes').addEventListener('click',()=>{for(const k of saveKeys()){try{localStorage.removeItem(k);}catch(e){}}closeWin();UI.busy=false;if(typeof hideStill==='function')hideStill();if(AUD.voiceEl)AUD.voiceEl.pause();if(typeof renderTitle==='function')renderTitle();toast(`저장 ${n}개를 지웠다. 새 인물을 만들자`);AUD.bgm('map');showScreen('create');});});}
function saveWin(){UI.cmd='save';openWin('설정 · 저장',`<p class="sub">칸을 누르면 그 칸에 저장한다. 이 브라우저에 저장된다.</p>${slotsHtml('save')}<button class="mini-btn" id="w-back">← 설정으로</button>`,w=>{w.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{const ok=lsSet(SKEY+b.dataset.s,(G.savedAt=Date.now(),JSON.stringify(G)));toast(ok?`${b.dataset.s}번 칸에 저장했다`:'저장할 수 없는 환경이다');closeWin();}));$('#w-back').addEventListener('click',settingsWin);});}
function loadWin(){UI.cmd='save';const h=slotsHtml('load');openWin('설정 · 불러오기',`<p class="sub">불러올 칸을 고른다. 지금 진행 중인 내용은 저장하지 않으면 사라진다.</p>${h.includes('data-l')?h:'<p>저장된 진행이 없다.</p>'}<button class="mini-btn" id="w-back">← 설정으로</button>`,w=>{w.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{closeWin();loadSlot(+b.dataset.l);}));$('#w-back').addEventListener('click',settingsWin);});}
function newGameWin(){UI.cmd='save';openWin('설정 · 새로 시작',`<p>정말 처음부터 새로 시작할까? 저장하지 않은 진행은 사라진다.</p><div class="menu-list"><button class="act" id="ng-save"><span>먼저 저장하기</span></button><button class="act" id="ng-yes"><span>새로 시작</span><small>인물 만들기 화면으로 간다</small></button><button class="act" id="ng-no"><span>취소</span></button></div>`,w=>{$('#ng-save').addEventListener('click',saveWin);$('#ng-no').addEventListener('click',settingsWin);$('#ng-yes').addEventListener('click',()=>{closeWin();UI.busy=false;if(typeof hideStill==='function')hideStill();if(AUD.voiceEl)AUD.voiceEl.pause();AUD.bgm('map');showScreen('create');});});}
function closeWinSafe(){const w=$('#win');w._onclose=null;w.hidden=true;UI.cmd=null;}
function migrateBld(){for(const c of Object.values(G.cities)){if(c.bld&&c.bld.includes('smith')){c.bld=c.bld.filter(b=>b!=='smith');if(!c.bld.includes('workshop'))c.bld.push('workshop');}}}
function loadSlot(i){
  const raw=lsGet(SKEY+i);
  if(!raw)return false;
  const previous=G;
  try {
    const candidate=JSON.parse(raw);
    try{if(window.SaveVer1207)SaveVer1207.beforeLoad(i,raw,candidate);}catch(e){console.error(e);}/*1207 시스템 10: 원본 백업(<칸>_bak) → schemaVersion 이주*/
    if(!candidate?.p?.st || !candidate.cities || !Object.prototype.hasOwnProperty.call(candidate.cities,candidate.p.city) || !candidate.cities[candidate.p.city]){
      toast('예전 버전 저장이라 불러올 수 없다');
      return false;
    }
    // Existing migrations operate on G. Keep the running game until all succeed.
    G=candidate;
    migrateBld();
    if(typeof migrateTechs==='function')migrateTechs();
    if(typeof popMigrate==='function')popMigrate();
    if(!TERRAIN)TERRAIN=buildTerrain();
    if(!(G.p.st.hp>0))G.p.st.hp=100;
    G.p.sta=Math.min(+G.p.st.hp||100,G.p.sta);/*1207 A-N35*/
    if(!G.p.rpts)G.p.rpts=0;
    /* 1207 결정3: 옛 조선국왕전 저장은 G.king=false 로 남았을 수 있다. 판별이 확실할 때만 왕으로 고친다 —
       벼슬 최고 승진은 7(promote)이라 rank>=8 은 becomeKing 으로만 가능하고, kingYear 는 becomeKing 만 쓴다. 둘 다 있으면 왕 루트 저장이다. */
    if(!G.king&&G.p.rank>=8&&typeof G.kingYear==='number'&&Number.isFinite(G.kingYear))G.king=true;
  } catch(e) {
    G=previous;
    toast('예전 버전 저장이라 불러올 수 없다');
    return false;
  }
  abortRun1207();showScreen('game');UI.mode='town';UI.layout=null;resizeCanvas();refresh();
  return true;
}

/* ---------- 화면 ---------- */
function showScreen(s){$('#title').hidden=s!=='title';$('#create').hidden=s!=='create';$('#game').hidden=s!=='game';if(s==='title')renderTitle();if(s==='create')renderCreate();}
function renderTitle(){const el=$('#title-slots');el.innerHTML=Array.from({length:24},(_,k)=>k+1).map(i=>{const inf=slotInfo(i);return inf?`<button class="btn" data-load="${i}">이어하기 ${i} · ${esc(inf)}</button>`:'';}).join('');el.querySelectorAll('[data-load]').forEach(b=>b.addEventListener('click',()=>loadSlot(+b.dataset.load)));}
function setMode(m){UI.mode=m;closeWin();AUD.bgm(m==='map'?'map':'town');if(m==='map'){const[x,y]=cityXY(G.cities[G.p.city]);CAM.x=x;CAM.y=y;if(!UI.mapZ){CAM.z=6;UI.mapZ=1;}}UI.foundMode=false;refresh();}
function refresh(){if(!G||$('#game').hidden)return;const p=G.p;const c=G.cities[p.city];
  $('#tb-date').textContent=`${reignLabel()} · ${G.y}년 ${G.m}월 ${G.d}일`;$('#tb-season').textContent=['봄','여름','가을','겨울'][seasonIdx(G.m)];
  $('#tb-place').textContent=`${c.name} (${c.prov} · ${nationName(c.owner)})`;$('#tb-money').textContent=fmt(p.money)+'냥';
  $('#tb-sta').innerHTML=`<span>체력</span><span class="bar ${p.sta<20?'warn':''}"><i style="width:${p.sta}%"></i></span><b>${p.sta}</b>`;
  if(UI.faceKey!==playerPt(p)+p.pt){UI.faceKey=playerPt(p)+p.pt;drawPortrait($('#tb-face'),p);}
  document.querySelectorAll('#cmd [data-mode]').forEach(b=>b.classList.toggle('on',!UI.cmd&&b.dataset.mode===UI.mode));
  document.querySelectorAll('#cmd [data-cmd]').forEach(b=>b.classList.toggle('on',UI.cmd===b.dataset.cmd));
  $('#snd-btn').textContent=AUD.on?'소리 켬':'소리 끔';
  $('#map-tools').hidden=UI.mode!=='map';$('#btn-world').hidden=!G.hegemony;
  $('#viewlabel').textContent=UI.mode==='map'?(UI.foundMode?'새 고을을 세울 빈 땅을 누르세요':'고을을 눌러 정보를 보고 이동하세요'):`${c.name} — 건물을 눌러 들어가세요`;
}
function cityWin(ct){const p=G.p;const here=ct.id===p.city;const pth=here?null:findPath(p.city,ct.id);UI.path=pth?pth.path:null;sfx('click');
  openWin(ct.name,`<p class="sub">${ct.prov} · ${nationName(ct.owner)}${ct.owner==='player'?' (나의 영지)':''} · 인구 ${fmt(ct.pop)} · 병력 ${fmt(ct.soldiers)}</p>
  <div class="cgrid">${DEV.map(([k,n])=>`<div><span>${n} <b style="color:var(--ink)">${Math.round(ct[k]||0)}</b></span><span class="bar sm"><i style="display:block;height:100%;background:var(--green);width:${Math.max(0,Math.min(100,ct[k]||0))}%"></i></span></div>`).join('')}</div>
  <p>특산: ${ct.goods.join(', ')} · 수요: ${ct.demand.join(', ')}${ct.port?' · 항구':''}</p>
  <p>민원: ${ct.issues.map(i=>ISSUES[i.type].n).join(', ')||'없음'}</p>
  <div class="acts">${here?'<button class="act" id="cw-town"><span>마을로 들어가기</span></button>':pth?`<button class="act" id="cw-go"><span>이동</span><em>${typeof travelDays==='function'?travelDays(pth.days):pth.days}일${typeof bestVeh==='function'&&bestVeh()?` · ${bestVeh()}`:''}</em><small>${pth.path.map(id=>G.cities[id].name).join(' → ')}</small></button>`:'<p>길이 없다</p>'}</div>`,w=>{
   const go=$('#cw-go');go&&go.addEventListener('click',()=>{if(!UI.busy)travel(ct.id);});const tw=$('#cw-town');tw&&tw.addEventListener('click',()=>setMode('town'));w._onclose=()=>{UI.path=null;};});}

/* ---------- 캔버스 ---------- */
let CV=null;
function resizeCanvas(){CV=$('#view');const r=CV.parentElement.getBoundingClientRect();const dpr=Math.min(2,window.devicePixelRatio||1);CV._dpr=dpr;CV.width=Math.max(300,r.width*dpr);CV.height=Math.max(240,r.height*dpr);CV.style.width=r.width+'px';CV.style.height=r.height+'px';}
function loop(t){if(G&&!$('#game').hidden&&CV){if(UI.mode==='town')drawTown(CV,G,UI,t);else drawMap(CV,G,UI);}requestAnimationFrame(loop);}
function bindCanvas(){const cv=$('#view');let drag=null,moved=false;
  const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
  cv.addEventListener('pointerdown',e=>{drag=pos(e);moved=false;cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{const[x,y]=pos(e);if(drag&&UI.mode==='map'){const dx=x-drag[0],dy=y-drag[1];if(Math.abs(dx)+Math.abs(dy)>3)moved=true;if(moved){CAM.x-=dx/CAM.z;CAM.y-=dy/CAM.z;drag=[x,y];}}
    if(UI.mode==='town'&&UI.hits){const d=cv._dpr;const h=UI.hits.slice().reverse().find(h=>x*d>=h.x0&&x*d<=h.x1&&y*d>=h.y0&&y*d<=h.y1);UI.hover=h?h.id:null;cv.style.cursor=h?'pointer':'default';}});
  cv.addEventListener('pointerup',e=>{const[x,y]=pos(e);const was=drag;drag=null;if(moved||!was||UI.busy||!$('#msg').hidden)return;
    if(UI.mode==='town'){const d=cv._dpr;const h=(UI.hits||[]).slice().reverse().find(h=>x*d>=h.x0&&x*d<=h.x1&&y*d>=h.y0&&y*d<=h.y1);if(h)openBuilding(h.id);}
    else{const[wx,wy]=screenToWorld(cv,x,y);if(UI.foundMode){const[lon,lat]=xyToLonLat(wx,wy+elevAt(...xyToLonLat(wx,wy))*MAP.EH);UI.found=[wx,wy];foundCity(lon,lat);return;}
      if(typeof threatAt==='function'){const th=threatAt(wx,wy);if(th){threatWin(th);return;}}
      let best=null;for(const c of Object.values(G.cities)){const[cx,cy]=cityXY(c);const d=Math.hypot(cx-wx,cy-wy);if(d<22/CAM.z&&(!best||d<best[1]))best=[c,d];}if(best)cityWin(best[0]);else if(typeof tileWin==='function'&&typeof HEX!=='undefined'&&HEX){const j=hexIdx(...hexAt(wx,wy));if(j>=0){sfx('click');tileWin(j);}}}});
  cv.addEventListener('wheel',e=>{if(UI.mode!=='map')return;e.preventDefault();CAM.z=clamp(CAM.z*(e.deltaY<0?1.12:0.89),0.25,16);},{passive:false});
}

/* ---------- 부팅 ---------- */
function boot(){
  initCC();
  $('#t-new').addEventListener('click',()=>showScreen('create'));
  $('#msg').addEventListener('click',msgClick);
  document.querySelectorAll('#cmd [data-mode]').forEach(b=>b.addEventListener('click',()=>{if(!UI.busy){sfx('click');UI.cmd=null;setMode(b.dataset.mode);}}));
  const C=(id,fn)=>$('#btn-'+id).addEventListener('click',()=>{if(UI.busy)return;sfx('click');closeWinSafe();UI.cmd=id;fn();refresh();});
  C('status',()=>statusWin());C('inv',()=>invWin());C('research',()=>researchWin());C('ret',()=>retWin());C('realm',()=>realmWin());C('save',()=>settingsWin());C('world',()=>worldWin());
  $('#tb-face').addEventListener('click',()=>{if(UI.busy)return;closeWinSafe();UI.cmd='status';statusWin();refresh();});
  $('#snd-btn').addEventListener('click',()=>{AUD.toggle();refresh();});
  document.addEventListener('pointerdown',()=>AUD.unlock(),{once:false});
  $('#btn-rest').addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{const c=G.cities[G.p.city];await rest(G.p.home.includes(c.id)?'home':'tavern');}finally{UI.busy=false;refresh();}});
  $('#mt-in').addEventListener('click',()=>CAM.z=clamp(CAM.z*1.3,0.25,16));$('#mt-out').addEventListener('click',()=>CAM.z=clamp(CAM.z/1.3,0.25,16));
  $('#mt-here').addEventListener('click',()=>{const[x,y]=cityXY(G.cities[G.p.city]);CAM.x=x;CAM.y=y;});
  $('#mt-found').addEventListener('click',()=>{UI.foundMode=!UI.foundMode;UI.found=null;$('#mt-found').classList.toggle('on',UI.foundMode);refresh();});
  bindCanvas();window.addEventListener('resize',()=>{if(!$('#game').hidden)resizeCanvas();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeWin();if((e.key===' '||e.key==='Enter')&&!$('#msg').hidden&&!$('#msg')._options){e.preventDefault();msgClick();}});
  titleBg();AUD.bgm('map');showScreen('title');requestAnimationFrame(loop);
  window.claude?.hot?.snapshot?.(()=>({G}));
}
function titleBg(){const cv=$('#title-bg');const draw=()=>{if(!$('#title').hidden){const r=cv.getBoundingClientRect();if(cv.width!==Math.round(r.width))cv.width=r.width;if(cv.height!==Math.round(r.height))cv.height=r.height;const g=cv.getContext('2d');const im=IMG.sc_title;
  if(im&&im.complete&&im.naturalWidth){const t=performance.now()/1000;const z=1.06+Math.sin(t/14)*0.04;const s=Math.max(r.width/im.naturalWidth,r.height/im.naturalHeight)*z;const w=im.naturalWidth*s,h=im.naturalHeight*s;g.drawImage(im,(r.width-w)/2+Math.sin(t/11)*r.width*0.015,(r.height-h)/2,w,h);}
  else{g.fillStyle='#24160f';g.fillRect(0,0,r.width,r.height);}}if(!UI.reduce)requestAnimationFrame(draw);else setTimeout(draw,500);};draw();}
function start(data){boot();if(data&&data.G){G=data.G;if(!TERRAIN)TERRAIN=buildTerrain();showScreen('game');resizeCanvas();refresh();}}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
