/* 조선입지전 — 미래인의 가게와 관청: 분식집 · 24시간 편의점 · 공연장 · 정보부 · 경찰서 · 청소서 · 창고 */
'use strict';
// 마을 그림 img/<id>.webp · 안쪽 그림 img/in_<id>.webp (Firefly)
Object.assign(BUILD,{
 snack:{n:'분식집',d:'떡볶이·김밥 냄새가 골목에 퍼진다'},
 conv:{n:'24시간 편의점',d:'밤에도 불이 꺼지지 않는 가게'},
 theater:{n:'공연장',d:'노래와 연극이 열리는 큰 마당'},
 intel:{n:'정보부',d:'팔도의 소식과 적의 움직임을 모은다'},
 police:{n:'경찰서',d:'순검들이 고을을 돈다'},
 clean:{n:'청소서',d:'길과 개천을 치우는 일꾼들이 모인다'},
 store:{n:'창고',d:'영지에서 난 물건을 넉넉히 쌓아 둔다'}});
BUILD.hospital.n='병원(제중원)';
['snack','conv','theater','intel','police','clean','store'].forEach(n=>loadImg(n,'img/'+n+'.webp'));
Object.assign(BSPAN,{snack:2.2,conv:2.3,theater:2.6,intel:2.7,police:2.5,clean:2.4,store:2.5});
Object.assign(BUILD_COST,{snack:600,conv:1200,theater:1500,intel:2000,police:1500,clean:800,store:1000});
Object.assign(BUILD_FX,{snack:{agri:3},conv:{mind:10},theater:{mind:8},intel:{safe:3},police:{safe:15},clean:{san:12},store:{}});
const BUILD_REQ={snack:'snack',conv:'conv',theater:'cul_1_0',intel:'adm_1_0',police:'adm_1_1',clean:'med_1_0'};
for(const k of['snack','conv','theater','police','clean','intel','store'])SND.sfx['amb_'+k]='snd/amb_'+k+'.mp3';
// 들어갈 때 소리: 분식집 지글지글 · 편의점 딩동 · 공연장 박수 · 경찰서 호루라기 · 청소서 빗자루 · 정보부 붓 소리 · 창고 나무문
Object.assign(BLD_AMB,{snack:'amb_snack',conv:'amb_conv',theater:'amb_theater',intel:'amb_intel',police:'amb_police',clean:'amb_clean',store:'amb_store'});
// 하루 장사: 고을이 클수록, 상업·민심이 높을수록 많이 번다 (내 영지일 때)
const DAILY={snack:c=>8+c.size*4+c.biz/12,conv:c=>14+c.size*6+c.mind/10,theater:c=>(5+c.size*3)*(1+thBonus('inc')),hospital:c=>4+c.size*3};
// 내 영지이거나, 남의 고을이라도 내가 세운 가게면 돈이 들어온다
// 분식집·편의점·공연장·병원은 내가 세운 가게라, 어느 나라 고을이든 수입은 내 것이다
function myBiz(c,k){return c.bld.includes(k);}
function dailyIncome(c){let s=0;for(const[k,f]of Object.entries(DAILY))if(myBiz(c,k))s+=f(c);return s;}
let DAY_SUM=0;
function dailyTick(){if(!G||!G.p)return;let s=0;for(const c of Object.values(G.cities)){s+=dailyIncome(c);}if(s){G.p.money+=Math.round(s);DAY_SUM+=s;}if(G.d===30&&DAY_SUM){G.news.push(`가게 수입 (분식집·편의점·공연장·병원) 한 달 +${fmt(Math.round(DAY_SUM))}냥`);DAY_SUM=0;}}
// 민원: 분식집은 기아, 경찰서는 폭력배·시정잡배, 청소서는 위생을 막는다
const BLD_BLOCK={snack:['famine'],police:['gang','thug'],clean:['sanit','disease'],conv:['poverty']};
{const _si=spawnIssue;spawnIssue=function(c,type,sev){const n0=c&&c.issues?c.issues.length:0;const r=_si(c,type,sev);if(type==null&&c&&c.bld&&c.issues.length>n0){const last=c.issues[c.issues.length-1];const blocked=Object.entries(BLD_BLOCK).some(([b,ts])=>c.bld.includes(b)&&ts.includes(last.type));if(blocked&&Math.random()<0.75)c.issues.pop();}return r;};}
const THEATER_MIND=2;
// 공연 기술: 탈춤을 연구하면 공연장이 더 좋아진다
const THEATER_TECH={cul_1_1:{mind:1,inc:0.2}};
// 공연에 관련된 기술은 모두 주인공 명성을 올린다: 연구할 때 한 번 +5, 공연장이 있으면 매달 +1씩 더
const PERF_TECH_N=['판소리','탈춤','궁중 음악','연등회','신극','영화','대중 음악','한류'];
const PERF_TECHS=TECHS.filter(t=>t.lane==='cul'&&PERF_TECH_N.includes(t.n)).map(t=>t.id);
for(const id of PERF_TECHS){const b=THEATER_TECH[id]=THEATER_TECH[id]||{};b.fame=1;const t=TECH[id];if(t&&!/명성/.test(t.d))t.d+=' · 공연 기술: 연구하면 명성 +5, 공연장 정기 공연 때마다 명성 +1 더';}
function thBonus(k){let v=0;if(G&&G.p)for(const[id,b]of Object.entries(THEATER_TECH))if(G.p.techs.includes(id))v+=b[k]||0;return v;}
function thMind(){return THEATER_MIND+thBonus('mind');}
// 공연장은 매달 저절로 정기 공연을 연다: 그 고을 민심이 오르고 내 명성도 조금 오른다
function bldMonthly(){let thN=0;const thC=[];for(const c of Object.values(G.cities)){if(!c.bld)continue;
  for(const[b,ts]of Object.entries(BLD_BLOCK))if(c.bld.includes(b))for(const is of c.issues.slice())if(ts.includes(is.type)&&Math.random()<0.35){c.issues.splice(c.issues.indexOf(is),1);if(c.owner==='player')G.news.push(`${c.name}: ${BUILD[b].n} 덕분에 「${ISSUES[is.type].n}」 민원이 풀렸다`);}
  if(c.bld.includes('conv'))c.mind=clamp(c.mind+0.6,0,100);if(c.bld.includes('theater')){c.mind=clamp(c.mind+thMind(),0,100);thN++;thC.push(c.name);}if(c.bld.includes('police'))c.safe=clamp(c.safe+0.5,0,100);if(c.bld.includes('clean'))c.san=clamp(c.san+0.5,0,100);if(c.bld.includes('snack'))c.agri=clamp(c.agri+0.2,0,100);}
  if(thN&&G.p){const f=Math.min(3,thN)+thBonus('fame');G.p.fame+=f;G.news.push(`공연장 정기 공연: ${thC.slice(0,5).join('·')}${thC.length>5?` 외 ${thC.length-5}곳`:''} 민심 +${thMind()} · 명성 +${f}`);}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.cities)bldMonthly();};}
// 지을 때 바로 해당 민원을 푼다
{const _bw=buildWin;buildWin=function(c){_bw(c);const w=$('#win');w.querySelectorAll('[data-b]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.b;setTimeout(()=>{if(!c.bld.includes(id))return;const ts=BLD_BLOCK[id]||[];const before=c.issues.length;c.issues=c.issues.filter(i=>!ts.includes(i.type));if(c.issues.length<before)toast(`${jo(BUILD[id].n,'이')} 서자 민원 ${before-c.issues.length}건이 풀렸다`);},0);}));
  // 연구가 필요한 건물은 아래에 안내
  const body=w.querySelector('.win-body');const lock=Object.keys(BUILD_REQ).filter(b=>!c.bld.includes(b)&&!G.p.techs.includes(BUILD_REQ[b]));if(body&&lock.length){const n=document.createElement('p');n.className='note';n.innerHTML='연구하면 지을 수 있다: '+lock.map(b=>`${BUILD[b].n} (${TECH[BUILD_REQ[b]]?TECH[BUILD_REQ[b]].n:BUILD_REQ[b]})`).join(' · ');body.appendChild(n);}};}
// 건물 안에서 할 일
function intelReport(c){const near=(G.threats||[]).map(th=>{const t=G.cities[th.to];return t?`${(THREATS[th.k]||{}).n||'위협'} → ${t.name}`:null;}).filter(Boolean);const iss=Object.values(G.cities).filter(x=>x.owner==='player'&&x.issues.length).map(x=>`${x.name}: ${x.issues.map(i=>ISSUES[i.type].n).join(', ')}`);
  return say(`정보부 보고 — 지도 위 위협 ${near.length}건${near.length?': '+near.slice(0,8).join(' · '):''}. 내 영지 민원: ${iss.length?iss.slice(0,6).join(' / '):'없음'}.`);}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);const p=G.p;const add=(l,fn,o={})=>{const m=/^(.*?)\s*[(（]([^()（）]*)[)）]\s*(.*)$/.exec(String(l));if(m&&m[1].trim()){l=(m[1]+' '+m[3]).trim();o={...o,note:o.note?m[2]+' · '+o.note:m[2]};}A.push({l,fn,...o});};   /* 괄호 설명은 단추 글이 아니라 아래 설명줄(note)로 (12/09 설계6) */
  if(id==='snack'){add('분식 사 먹기 (10냥 · 체력 +15)',async()=>{if(p.money<10)return say('돈이 없다.');p.money-=10;p.sta=Math.min(p.st.hp,p.sta+15);sfx('gulp');await say('떡볶이와 김밥을 먹었다. 조선 사람들이 신기한 듯 줄을 선다.');});add(`오늘 장사 보기 (하루 약 ${fmt(Math.round(DAILY.snack(c)))}냥)`,()=>say(`${c.name} 분식집은 하루 약 ${fmt(Math.round(DAILY.snack(c)))}냥을 번다. 고을의 굶주림이 줄었다.`));}
  if(id==='conv'){add('간식 사기 (20냥 · 체력 +25)',async()=>{if(p.money<20)return say('돈이 없다.');p.money-=20;p.sta=Math.min(p.st.hp,p.sta+25);sfx('coins');await say('삼각김밥과 컵라면으로 배를 채웠다. 밤에도 불이 환하다.');});add(`오늘 장사 보기 (하루 약 ${fmt(Math.round(DAILY.conv(c)))}냥)`,()=>say(`${c.name} 편의점은 하루 약 ${fmt(Math.round(DAILY.conv(c)))}냥을 번다. 민심이 조금씩 오른다.`));}
  if(id==='theater')add(`정기 공연 보기 (자동 · 매달 민심 +${thMind()}, 명성 +${1+thBonus('fame')} · 하루 약 ${fmt(Math.round(DAILY.theater(c)))}냥)`,async()=>{sfx('crowd');await say(`${c.name} 공연장은 따로 열지 않아도 매달 정기 공연을 한다. 판소리와 탈춤에 사람들이 몰려 민심이 매달 ${thMind()}씩 오르고 명성도 오른다.${thBonus('mind')?' (탈춤 덕분에 더 흥겹다)':''} 하루 수입은 약 ${fmt(Math.round(DAILY.theater(c)))}냥.`);});
  if(id==='intel')add('정보 보고 듣기',()=>intelReport(c));
  if(id==='police')add('순찰 강화 (200냥 · 치안 +5)',async()=>{if(p.money<200)return say('돈이 모자란다.');p.money-=200;c.safe=clamp(c.safe+5,0,100);await say('순검을 더 풀었다. 치안 +5.');});
  if(id==='clean')add('대청소 (150냥 · 위생 +5)',async()=>{if(p.money<150)return say('돈이 모자란다.');p.money-=150;c.san=clamp(c.san+5,0,100);sfx('chop');await say('개천을 치우고 길을 쓸었다. 위생 +5.');});
  if(id==='store')add(`영지 창고 열기${typeof wareLoad==='function'?` (${fmt(wareLoad(c.id))}개)`:''}`,()=>wareWin(c));
  return A;};}
// 창고 건물이 있으면 영지 창고가 5000개 더 넓다 · 정보부가 있으면 정보부대처럼 위협을 잘 안다
{const _wc=wareCap;wareCap=function(cid){const c=G.cities[cid];return _wc(cid)+(c&&c.bld.includes('store')?5000:0);};}
{const _il=intelLv;intelLv=function(){return _il()+Object.values(G.cities).filter(c=>c.owner==='player'&&c.bld.includes('intel')).length*3;};}
// 발명품 투자·지니기에서 먹거리 분야
if(typeof INV_STAT!=='undefined'){INV_STAT.food=['agri','mind'];INV_ISSUE.food=['famine','poverty'];}
if(typeof GEAR_LANE!=='undefined')GEAR_LANE.food=['cha','spe'];

// 남의 고을에도 세울 수 있는 사업 건물 (값 1.5배 · 수입은 내 것, 좋아지는 것은 그 고을)
const BIZ_ANY=['snack','conv','theater','hospital'];
function bizReq(b){return BUILD_REQ[b]||BUILD[b].req;}
function bizWin(c){const p=G.p;const draw=()=>{const can=BIZ_ANY.filter(b=>!c.bld.includes(b));
  openWin(`${c.name} · 가게·시설 짓기`,`<p class="sub">${nationName(c.owner)}의 고을이지만 내 돈으로 가게와 병원을 세울 수 있다. 짓는 값은 1.5배. 매일 수입은 내 것이고, 민심·위생 같은 좋은 점은 이 고을이 누린다. 소지금 ${fmt(p.money)}냥</p>
   <div class="acts">${can.map(b=>{const cost=Math.round(BUILD_COST[b]*1.5);const rq=bizReq(b);const ok=!rq||p.techs.includes(rq);const fx=Object.entries(BUILD_FX[b]||{}).map(([k,v])=>`${(typeof STAT_N!=='undefined'&&STAT_N[k])||k} +${v}`).join(' ');
     return`<button class="act" data-b="${b}"${!ok||p.money<cost?' disabled':''}><span>${BUILD[b].n} · ${fmt(cost)}냥</span><small>${fx}${DAILY[b]?` · 하루 약 ${fmt(Math.round(DAILY[b](c)))}냥 수입`:''}${!ok?` · <b style="color:#a33">연구 필요: ${TECH[rq]?TECH[rq].n:rq}</b>`:''}</small></button>`;}).join('')||'<p>더 지을 것이 없다.</p>'}</div>
   ${(c.pown||[]).length?`<p class="note">내가 세운 것: ${c.pown.map(b=>BUILD[b].n).join(', ')}</p>`:''}`,w=>{
   w.querySelectorAll('[data-b]').forEach(x=>x.addEventListener('click',()=>{const b=x.dataset.b;const cost=Math.round(BUILD_COST[b]*1.5);if(p.money<cost||c.bld.includes(b))return;p.money-=cost;c.bld.push(b);(c.pown=c.pown||[]).push(b);
     for(const[k,v]of Object.entries(BUILD_FX[b]||{}))c[k]=clamp((c[k]||0)+v,0,100);const ts=BLD_BLOCK[b]||[];c.issues=c.issues.filter(i=>!ts.includes(i.type));p.fame+=2;UI.layout=null;sfx('anvil');toast(`${c.name}에 ${jo(BUILD[b].n,'을')} 세웠다`);refresh();draw();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='gwana'&&c.owner!=='player')A.push({l:'가게·시설 짓기',note:'편의점·공연장·병원',fn:()=>bizWin(c)});return A;};}

{const _ft=finishTech;finishTech=function(t,quiet){const had=G.p.techs.includes(t.id);const r=_ft.apply(this,arguments);if(!had&&PERF_TECHS.includes(t.id)&&G.p.techs.includes(t.id)){G.p.fame+=5;G.news.push(`공연 기술 「${t.n}」${pp(t.n,'을')} 익혀 이름이 널리 퍼졌다 · 명성 +5`);if(!quiet)toast(`「${t.n}」 · 명성 +5`);}return r;};}
