/* 조선입지전 — 인물 정보 (태합입지전4식 인물 카드) · 조선 정치제도 · 관직 루트 · 도시 내 인물 */
'use strict';
// 고부 (동학농민운동이 시작된 고을)
if(!CITY_DEF.some(d=>d[0]==='gobu'))CITY_DEF.push(['gobu','고부',35.60,126.82,'전라',2,0,['쌀','면포'],['소금','철'],'joseon']);
NATIONS.donghak={n:'동학 농민군',c:'#c8861e'};NATIONS.rebel={n:'반란군',c:'#5c5c5c'};
{const _nn=nationName;nationName=function(id){if(id==='donghak')return'동학 농민군';if(id==='rebel'){const r=(G&&G.revolts||[]).filter(x=>!x.over).slice(-1)[0];return r?r.n:'반란군';}return _nn(id);};}
/* ---------- 이름 ---------- */
function shash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function srng(seed){let a=typeof seed==='string'?shash(seed):seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const YB_GIV=['정희','명원','상현','윤식','재선','병익','태호','진수','승원','익재','문규','홍석','성규','경수','희철','덕윤','우성','치원','석규','현묵','종훈','세영','필주','계상','인후','시중','응교','만영','학수','도연'];
const YB_GIV_F=['정순','숙희','덕혜','윤옥','연희','순덕','명화','영애','소현','혜경'];
function sname(rnd,c,kind){const s=SURN[Math.floor(rnd()*SURN.length)];const foreign=c&&(c.nation==='japan'||c.owner==='japan')?'jp':c&&(c.nation==='china'||c.nation==='jurchen'||c.owner==='china')?'cn':'';
  if(foreign==='jp')return JP_SURN[Math.floor(rnd()*JP_SURN.length)]+' '+JP_GIV[Math.floor(rnd()*JP_GIV.length)];if(foreign==='cn')return CN_SURN[Math.floor(rnd()*CN_SURN.length)]+CN_GIV[Math.floor(rnd()*CN_GIV.length)]+CN_GIV[Math.floor(rnd()*CN_GIV.length)];
  if(kind==='f'){const L=rnd()<0.6?YB_GIV_F:GIVEN_F;return s+L[Math.floor(rnd()*L.length)];}
  if(kind==='low')return s+GIVEN_M[Math.floor(rnd()*GIVEN_M.length)];return s+YB_GIV[Math.floor(rnd()*YB_GIV.length)];}
function mkStats(rnd,boost){const st={};STAT.forEach(s=>st[s.k]=Math.round(15+rnd()*45));for(const[k,v]of Object.entries(boost||{}))st[k]=Math.round(v[0]+rnd()*(v[1]-v[0]));return st;}

/* ---------- 조선 정치제도: 품계·관직 ---------- */
const PUMGYE=[['정1품','영의정·좌의정·우의정'],['종1품','좌찬성·우찬성'],['정2품','6조 판서·대제학·좌참찬'],['종2품','관찰사·참판·대사헌·부윤·훈련대장'],['정3품','도승지·대사간·목사·참의'],['종3품','부사·도호부사'],['종4품','군수'],['정5품','정랑'],['종5품','현령'],['정6품','좌랑'],['종6품','현감·찰방'],['정7품','박사'],['종7품','직장'],['정8품','저작'],['종8품','봉사'],['정9품','정자'],['종9품','참봉·훈도']];
const RANK_PUM=['평민 (품계 없음)','향리 (품계 없음 · 지방 아전)','종9품','종6품','정3품','종2품','정2품','정1품','국왕'];
// 그 무렵 실제 관료 (역사 참고 · 모르는 자리는 가상 인물로 채운다)
const OFFICIAL_ERAS=[
 {from:1392,p:{영의정:'조준',좌의정:'김사형'}},
 {from:1431,p:{영의정:'황희',좌의정:'맹사성',우의정:'권진',이조판서:'허조',병조판서:'최윤덕',함경도관찰사:'김종서'}},
 {from:1450,p:{영의정:'황보인',좌의정:'김종서',우의정:'정분'}},
 {from:1455,p:{영의정:'정인지',좌의정:'한확',우의정:'이사철',이조판서:'권람',병조판서:'신숙주',도승지:'한명회'}},
 {from:1466,p:{영의정:'한명회',좌의정:'신숙주'}},
 {from:1495,p:{영의정:'노사신'}},
 {from:1506,p:{영의정:'유순',좌의정:'박원종',우의정:'유순정'}},
 {from:1518,p:{영의정:'정광필',좌의정:'신용개',우의정:'안당',대사헌:'조광조'}},
 {from:1563,p:{영의정:'윤원형',좌의정:'심통원'}},
 {from:1567,p:{영의정:'이준경'}},
 {from:1589,p:{영의정:'이산해',좌의정:'정철',우의정:'류성룡',전라좌수사:'이순신'}},
 {from:1593,p:{영의정:'류성룡',좌의정:'윤두수',우의정:'유홍',도원수:'권율',삼도수군통제사:'이순신'}},
 {from:1599,p:{영의정:'이원익'}},
 {from:1608,p:{영의정:'이원익',좌의정:'이항복',우의정:'이덕형'}},
 {from:1623,p:{영의정:'이원익',좌의정:'윤방',우의정:'신흠',병조판서:'김류'}},
 {from:1636,p:{영의정:'김류',좌의정:'홍서봉',우의정:'이홍주',예조판서:'김상헌',이조판서:'최명길'}},
 {from:1659,p:{영의정:'정태화',이조판서:'송시열'}},
 {from:1680,p:{영의정:'김수항',좌의정:'민정중',병조판서:'김석주'}},
 {from:1694,p:{영의정:'남구만'}},
 {from:1727,p:{영의정:'이광좌',좌의정:'조태억'}},
 {from:1750,p:{영의정:'김재로',좌의정:'조현명'}},
 {from:1762,p:{영의정:'홍봉한'}},
 {from:1776,p:{영의정:'김상철',도승지:'홍국영'}},
 {from:1789,p:{영의정:'김익',좌의정:'이성원',우의정:'채제공'}},
 {from:1800,p:{영의정:'심환지',좌의정:'이시수',우의정:'서용보'}},
 {from:1811,p:{영의정:'김재찬'}},
 {from:1861,p:{영의정:'김좌근'}},
 {from:1864,p:{섭정:'흥선대원군 이하응',영의정:'김좌근',좌의정:'조두순'}},
 {from:1873,p:{영의정:'이유원'}},
 {from:1882,p:{영의정:'홍순목'}},
 {from:1884,p:{우정국총판:'홍영식'}},
 {from:1894,p:{영의정:'김병시',좌의정:'조병세',전라도관찰사:'김문현',고부군수:'조병갑',양호초토사:'홍계훈'}},
 {from:1894.6,p:{총리대신:'김홍집',외부대신:'김윤식',탁지부대신:'어윤중'},cab:1},
 {from:1894.95,p:{총리대신:'김홍집',내부대신:'박영효',외부대신:'김윤식',탁지부대신:'어윤중'},cab:1},
 {from:1896.1,p:{총리대신:'김병시',내부대신:'박정양',외부대신:'이완용'},cab:1},
 {from:1897.8,p:{의정:'심순택'},cab:1},
 {from:1905,p:{참정대신:'한규설',외부대신:'박제순',학부대신:'이완용',내부대신:'이지용',군부대신:'이근택',농상공부대신:'권중현'},cab:1},
 {from:1906,p:{통감:'이토 히로부미'},cab:1},
 {from:1907.5,p:{총리대신:'이완용',군부대신:'이병무',농상공부대신:'송병준'},cab:1},
 {from:1909.5,p:{통감:'소네 아라스케',총리대신:'이완용'},cab:1},
 {from:1910.4,p:{통감:'데라우치 마사타케',총리대신:'이완용'},cab:1}];
const POSTS_OLD=[['의정부',['영의정','좌의정','우의정']],['6조',['이조판서','호조판서','예조판서','병조판서','형조판서','공조판서']],['삼사·승정원',['대제학','대사헌','대사간','도승지']],['군영',['훈련대장','도원수','삼도수군통제사']]];
const POSTS_NEW=[['내각',['총리대신','내부대신','외부대신','탁지부대신','군부대신','법부대신','학부대신','농상공부대신']],['통감부',['통감']]];
const PROVS=['경기','충청','전라','경상','강원','황해','평안','함경'];
function eraYear(){return G.y+(G.m-1)/12;}
function officialsNow(){const y=eraYear();const p={};let cab=false;for(const e of OFFICIAL_ERAS){if(y>=e.from){if(e.cab&&!cab){for(const k of Object.keys(p))delete p[k];cab=true;}Object.assign(p,e.p);}}
  // 너무 오래된 이름은 은퇴한 것으로 본다 (30년)
  const last={};for(const e of OFFICIAL_ERAS)if(y>=e.from)for(const k of Object.keys(e.p))last[k]=e.from;for(const k of Object.keys(p))if(y-last[k]>30&&!['섭정'].includes(k))delete p[k];return{p,cab};}
function postHolder(post){const{p}=officialsNow();if(p[post])return{n:p[post],hist:true};const term=Math.floor((G.y-1392)/6);const rnd=srng('post:'+post+':'+term);return{n:sname(rnd,null),hist:false};}
function provGov(prov){const{p}=officialsNow();if(p[prov+'도관찰사'])return{n:p[prov+'도관찰사'],hist:true};const rnd=srng('gam:'+prov+':'+Math.floor((G.y-1392)/3));return{n:sname(rnd,null),hist:false};}
function cityPost(c){const s=c.size||1;return c.nation==='japan'||c.owner==='japan'?(s>=4?'다이묘':'부교'):c.nation==='china'||c.owner==='china'?(s>=4?'지부':'지현'):s>=5?'판윤':s>=4?'부윤':s>=3?'목사':s>=2?'군수':'현감';}
function cityGovernor(c){if(c.owner==='player'){if(c.gov!=null){const r=G.ret.find(x=>x.id===c.gov);if(r)return{n:r.n,post:'성주(대관)',hist:false,ret:r};}return{n:G.p.name,post:'성주',hist:false,me:true};}
  if(c.owner==='donghak')return{n:c.id==='gobu'?'전봉준':c.id==='jeonju'?'김개남':sname(srng('dh:'+c.id),c),post:'집강',hist:c.id==='gobu'||c.id==='jeonju'};if(c.owner==='rebel')return{n:sname(srng('rb:'+c.id+G.y),c),post:'반군 장수',hist:false};
  const{p}=officialsNow();if(c.id==='gobu'&&p.고부군수&&eraYear()<1894.15)return{n:p.고부군수,post:'군수',hist:true};
  const term=Math.floor((G.y-1392)/5);const rnd=srng('gov:'+c.id+':'+term);return{n:sname(rnd,c),post:cityPost(c),hist:false};}
function kingNow(){const k=kingAt(G.y);if(G.king)return{n:G.p.name+'(나)',t:'국왕'};const emp=G.y>=1897&&(G.y>1897||G.m>=10);return{n:k[1],t:emp?'황제 (대한제국)':'국왕',from:k[0]};}
// 동학 조직
const DH_RANKS=['동학과 상관없음','동학 교도','접주','대접주','도접주','농민군 대장'];
function donghakLeaders(){const y=eraYear();const L=[];if(y<1860)return L;L.push(['교주',y<1864.3?'최제우 (수운)':y<1898.4?'최시형 (해월)':'손병희 (의암)',true]);
  if(y>=1894&&y<1895.1){L.push(['동도대장 (남접)','전봉준',true],['총관령','손화중',true],['총관령','김개남',true],['통령 (북접)','손병희',true]);}else if(y>=1892)L.push(['남접 접주','전봉준',true]);return L;}
function dh(){const p=G.p;if(!p.dh)p.dh={r:0,pts:0};return p.dh;}
function politicsWin(tab){tab=tab||'gov';const{p,cab}=officialsNow();const k=kingNow();const me=G.p;const tabs=[['gov','중앙 관직'],['prov','팔도·수령'],['route','관직 루트'],['dh','동학 조직']];
  const row=(post,h)=>`<tr><td>${post}</td><td><b>${esc(h.n)}</b> ${h.hist?'<i class="tag hi">역사</i>':'<small style="color:#8a7b62">(가상)</small>'}</td></tr>`;
  let body='';
  if(tab==='gov'){body=`<div class="rt-target">${k.t}: <b>${esc(k.n)}</b>${k.from?` · 재위 ${k.from}년~`:''}${p.섭정?` · 섭정 <b>${p.섭정}</b>`:''} · ${reignLabel()}</div>`+(cab?POSTS_NEW:POSTS_OLD).map(([g,posts])=>{const ps=posts.filter(x=>!(x==='훈련대장'&&G.y<1594)&&!(x==='통감'&&G.y<1906)&&!(x==='삼도수군통제사'&&!p.삼도수군통제사)&&!(x==='도원수'&&!p.도원수));return ps.length?`<h4>${g}</h4><table class="tbl">${ps.map(x=>row(x,postHolder(x))).join('')}</table>`:'';}).join('');
    const extra=Object.entries(p).filter(([x])=>!(cab?POSTS_NEW:POSTS_OLD).some(([,ps])=>ps.includes(x))&&!/관찰사|섭정/.test(x));if(extra.length)body+=`<h4>그 밖의 자리</h4><table class="tbl">${extra.map(([x,n])=>row(x,{n,hist:true})).join('')}</table>`;}
  else if(tab==='prov'){body=`<h4>팔도 관찰사 (종2품)</h4><table class="tbl">${PROVS.map(pv=>row(pv+'도 관찰사',provGov(pv))).join('')}</table><h4>고을 수령</h4><table class="tbl">${Object.values(G.cities).filter(c=>c.nation==='joseon'||c.owner==='player'||c.owner==='donghak').sort((a,b)=>b.size-a.size).map(c=>{const g=cityGovernor(c);return`<tr><td>${c.name} <small>${c.prov}</small></td><td>${g.post}</td><td><b>${esc(g.n)}</b> ${g.hist?'<i class="tag hi">역사</i>':g.me?'<i class="tag lo">나</i>':''}</td><td><small>${nationName(c.owner)}</small></td></tr>`;}).join('')}</table>`;}
  else if(tab==='route'){body=`<p class="sub">조선의 벼슬은 정1품부터 종9품까지 18품계다. 명성을 쌓고 대감들의 눈에 들어 과거·천거로 오른다. 지금 내 자리: <b>${RANKS[me.rank].n}</b> (${RANK_PUM[me.rank]||''})</p><table class="tbl">${PUMGYE.map(([pm,posts])=>{const mine=RANK_PUM[me.rank]&&RANK_PUM[me.rank].startsWith(pm);return`<tr${mine?' style="background:#f4e3b0"':''}><td><b>${pm}</b>${mine?' ◀ 나':''}</td><td>${posts}</td></tr>`;}).join('')}</table>
    <h4>내가 오를 길</h4><table class="tbl">${RANKS.map((r,i)=>`<tr${i===me.rank?' style="background:#f4e3b0"':''}><td>${i+1}. ${r.n}</td><td><small>${RANK_PUM[i]||''}</small></td><td><small>${r.fame<99999?`명성 ${r.fame}`:'—'}${r.fav?` · 대감 호감 ${r.fav}`:''}${r.cities?` · 다스릴 고을 ${r.cities}곳`:''}</small></td></tr>`).join('')}</table>${G.y>=1894.5?'<p class="note">1894년 갑오개혁 뒤로는 과거제가 없어지고 근대 관제(칙임관·주임관·판임관)로 바뀐다.</p>':''}`;}
  else{const d=dh();body=`<p class="sub">동학은 1860년 최제우가 일으킨 가르침이다. 「사람이 곧 하늘(인내천)」을 내세워 농민들 사이에 널리 퍼졌고, 1894년 탐관오리에 맞서 들고일어난다. 내 동학 자리: <b>${DH_RANKS[d.r]}</b>${d.r?` · 공로 ${d.pts}`:''}</p>
    <table class="tbl">${donghakLeaders().map(([pp,n,h])=>row(pp,{n,hist:h})).join('')||'<tr><td>아직 동학이 생기지 않았다 (1860년부터)</td></tr>'}</table>
    <h4>동학 안의 자리 (동학 관직 루트)</h4><table class="tbl">${DH_RANKS.slice(1).map((r,i)=>`<tr${d.r===i+1?' style="background:#f4e3b0"':''}><td>${i+1}. ${r}${d.r===i+1?' ◀ 나':''}</td><td><small>${['입도해 교도가 된다','한 고을 포(包)를 이끈다','여러 접을 거느린다','한 지방 농민군을 지휘한다','농민군 전체를 이끈다'][i]}</small></td></tr>`).join('')}</table><p class="note">동학 관직은 동학농민운동 사건에서 동학 편을 들면 오른다. 조선 관직과 동학 관직은 서로 맞선다.</p>`;}
  openWin('조선 정치제도',`<div class="tt-top">${tabs.map(([id,n])=>`<button class="tt-cat${id===tab?' on':''}" data-pt="${id}">${n}</button>`).join('')}</div>${body}`,w=>{w.querySelectorAll('[data-pt]').forEach(b=>b.addEventListener('click',()=>politicsWin(b.dataset.pt)));});}

/* ---------- 도시 내 인물 (양반가·주막·시장 등에 흩어져 있는 사람들) ---------- */
const PLACE_PEOPLE=[
 ['gwana','관아',c=>[{role:'gov'},{job:'이방 (아전)',k:'yb',b:{biz:[50,85]}},{job:'형방 (아전)',k:'yb',b:{int:[40,70]}},{job:'포교',k:'low',b:{str:[55,85]}}]],
 ['mansion','양반가',c=>[{job:'양반 대감',k:'yb',b:{int:[55,90],cha:[40,80]}},{job:'대감 부인',k:'f',sex:'f',b:{cha:[50,85]}},{job:'도령',k:'yb',b:{int:[40,85]},age:[16,24]}]],
 ['tavern','주막',c=>[{job:'주모',k:'f',sex:'f',b:{cha:[50,80],spe:[50,85]}},{job:'나그네',k:'low'},{job:'보부상',k:'low',b:{biz:[50,80]}}]],
 ['market','시장',c=>[{job:'객주',k:'yb',b:{biz:[60,95]}},{job:'포목 상인',k:'low',b:{biz:[45,80]}},{job:'약재 상인',k:'low',b:{biz:[40,75]}}]],
 ['workshop','공방',c=>[{job:'대장장이',k:'low',b:{cra:[60,95]}}]],['smith','대장간',c=>[{job:'대장장이',k:'low',b:{cra:[60,95]}}]],
 ['pharmacy','약방',c=>[{job:'의원',k:'yb',b:{int:[55,90]}}]],['hospital','의원',c=>[{job:'의원',k:'yb',b:{int:[60,95]}}]],
 ['academy','서원',c=>[{job:'훈장',k:'yb',b:{int:[65,95]}},{job:'유생',k:'yb',b:{int:[45,80]},age:[18,30]}]],['school','서당',c=>[{job:'훈장',k:'yb',b:{int:[55,85]}}]],
 ['dojo','무술도장',c=>[{job:'사범',k:'low',b:{str:[70,95],tac:[50,85]}}]],['theater','놀이마당',c=>[{job:'광대',k:'low',b:{spe:[55,90]}},{job:'기생',k:'f',sex:'f',b:{cha:[60,95]}}]],
 ['port','나루',c=>[{job:'뱃사공',k:'low',b:{tac:[40,70],hp:[60,90]}}]],['hunt','사냥터',c=>[{job:'사냥꾼',k:'low',b:{str:[55,90]}}]]];
const HIST_PEOPLE=[ // 그 무렵 그 고을에 있던 역사 인물
 {c:'hanyang',from:1432,to:1450,n:'장영실',job:'대호군 (과학자)',st:{cra:98,int:90}},{c:'hanyang',from:1432,to:1455,n:'정인지',job:'집현전 학사',st:{int:95}},{c:'hanyang',from:1432,to:1460,n:'신숙주',job:'집현전 학사',st:{int:93,spe:85}},{c:'hanyang',from:1432,to:1470,n:'박팽년',job:'집현전 학사',st:{int:90}},{c:'hamheung',from:1433,to:1450,n:'김종서',job:'함길도 관찰사',st:{tac:92,str:80}},
 {c:'hanyang',from:1589,to:1600,n:'허준',job:'어의',st:{int:96}},{c:'suncheon',from:1591,to:1598,n:'이순신',job:'전라좌수사',st:{tac:99,str:85,int:85}},{c:'andong',from:1589,to:1592,n:'류성룡',job:'우의정',st:{int:95,tac:80}},{c:'gwangju',from:1590,to:1599,n:'권율',job:'광주 목사',st:{tac:90,str:80}},{c:'jinju',from:1590,to:1593,n:'김시민',job:'진주 판관',st:{tac:88,str:82}},{c:'gangneung',from:1590,to:1610,n:'허균',job:'선비',st:{int:92}},
 {c:'hanyang',from:1776,to:1800,n:'정약용',job:'규장각 초계문신',st:{int:98,cra:90}},{c:'hanyang',from:1776,to:1800,n:'박제가',job:'규장각 검서관',st:{int:90,biz:85}},{c:'hanyang',from:1776,to:1805,n:'박지원',job:'선비 (실학자)',st:{int:93}},{c:'hanyang',from:1776,to:1806,n:'김홍도',job:'도화서 화원',st:{cra:97,cha:80}},{c:'suwon',from:1794,to:1800,n:'채제공',job:'화성 축성 총리대신',st:{int:90,tac:75}},
 {c:'gobu',from:1892,to:1895,n:'전봉준',job:'동학 접주 (훈장)',st:{tac:88,cha:92,int:80},dh:1},{c:'jeonju',from:1893,to:1895,n:'김개남',job:'동학 대접주',st:{str:88,tac:80},dh:1},{c:'gwangju',from:1893,to:1895,n:'손화중',job:'동학 대접주',st:{tac:85,cha:85},dh:1},{c:'cheongju',from:1890,to:1898,n:'최시형',job:'동학 교주',st:{cha:95,int:85},dh:1},
 {c:'hanyang',from:1894,to:1896,n:'김홍집',job:'총리대신',st:{int:85}},{c:'hanyang',from:1894,to:1910,n:'이완용',job:'대신',st:{int:80,spe:85}}];
function residents(c){if(!c)return[];const L=[];const era=Math.floor(G.y/10);const blds=new Set(['gwana','tavern','market',...(c.bld||[])]);
  for(const[b,pn,fn]of PLACE_PEOPLE){if(!blds.has(b))continue;fn(c).forEach((spec,i)=>{const id=`r_${c.id}_${b}_${i}`;const rnd=srng(id+':'+era);
    if(spec.role==='gov'){const g=cityGovernor(c);if(g.me)return;L.push({id,n:g.n,job:`${g.post} (수령)`,place:pn,b,sex:'m',age:40+Math.floor(rnd()*25),seed:shash(id+g.n),st:mkStats(rnd,{int:[50,85],tac:[30,70],cha:[35,75]}),hist:g.hist,gov:1,city:c.id});return;}
    const sex=spec.sex||'m';const a=spec.age||[24,62];L.push({id,n:sname(rnd,c,spec.k),job:spec.job,place:pn,b,sex,age:Math.round(a[0]+rnd()*(a[1]-a[0])),seed:shash(id+era),st:mkStats(rnd,spec.b),city:c.id});});}
  for(const h of HIST_PEOPLE){if(h.c!==c.id||G.y<(h.from2||h.from)||G.y>h.to)continue;const id='h_'+h.n;const rnd=srng(id);const st=mkStats(rnd,{});for(const[k,v]of Object.entries(h.st))st[k]=v;L.push({id,n:h.n,job:h.job,place:h.dh?'동학 접':'고을',sex:'m',age:30+Math.floor(rnd()*20),seed:shash(id),st,hist:true,city:c.id,dh:h.dh});}
  if(G.y>=1890&&G.y<1895&&['전라','충청'].includes(c.prov)&&c.nation==='joseon'&&!L.some(x=>x.dh)){const id='r_'+c.id+'_dh';const rnd=srng(id);L.push({id,n:sname(rnd,c,'low'),job:'동학 접주',place:'동학 접',sex:'m',age:30+Math.floor(rnd()*20),seed:shash(id),st:mkStats(rnd,{cha:[55,85]}),city:c.id,dh:1});}
  return L;}
function pmet(){if(!G.pmet)G.pmet={};return G.pmet;}
async function meetResident(r){const c=G.cities[r.city];if(UI.busy)return;UI.busy=true;closeWin();try{if(!(await useDay(0)))return;const M=pmet();const m=M[r.id]||(M[r.id]={n:r.n,job:r.job,city:r.city,fr:0,times:0,seed:r.seed,sex:r.sex,age:r.age,st:r.st,hist:!!r.hist});m.times++;m.fr=Math.min(100,m.fr+R(3,8)+Math.round(eff('cha')/25));m.y=G.y;m.mo=G.m;m.n=r.n;m.job=r.job;
    let t;const ev=typeof upcomingEventHint==='function'?upcomingEventHint(c):null;
    if(ev&&Math.random()<0.6)t=ev;else{const rr=rumor(c,{n:r.n,job:r.job});t=rr[0];}
    await say(`${r.gov?'"무슨 일로 관아를 찾았는가?" ':''}${t}`,{n:`${r.n} (${r.job})`,seed:r.seed,sex:r.sex,age:r.age});
    if(r.dh&&dh().r===0&&G.y>=1890&&G.y<1895){const k=await ask(`${r.n}: "사람이 곧 하늘이오. 탐관오리를 몰아내고 보국안민하려는 우리 동학에 들어오시겠소?"`,['동학에 들어간다 (동학 관직 루트)','사양한다']);if(k===0){dh().r=1;dh().pts+=5;G.p.notor+=3;await say('입도식을 치르고 동학 교도가 되었다. 조정과 수령들은 동학을 곱게 보지 않는다. (동학 교도 · 악명 +3)');}}
    if(!r.gov&&!r.hist&&!G.met.some(x=>x.id===r.id||x.rid===r.id)&&!G.ret.some(x=>x.rid===r.id)&&Math.random()<0.6){const npc={id:shash(r.id),rid:r.id,n:r.n,job:r.job,sex:r.sex,age:r.age,seed:r.seed,st:r.st,pride:R(30,90),city:r.city};if(G.met.length>=40)G.met.shift();G.met.push(npc);G.news.push(`${jo(r.n,'과')} 안면을 텄다`);}
    grow('cha',0.3);grow('spe',0.5);await spend(1,4);}finally{UI.busy=false;refresh();}}
function cityPeopleWin(c){c=c||G.cities[G.p.city];const L=residents(c);const groups={};for(const r of L)(groups[r.place]=groups[r.place]||[]).push(r);
  openWin(`${c.name} · 도시 내 인물`,`<p class="sub">${c.name}의 관아·양반가·주막·시장 등에 흩어져 있는 사람들이다. 만나면 소문과 앞날의 조짐을 들을 수 있고, 인물정보에 쌓인다. (만나기 1번 = 하루)</p>${Object.entries(groups).map(([pl,rs])=>`<h4>${pl}</h4><div class="pp-grid">${rs.map(r=>personCard(r,true)).join('')}</div>`).join('')}`,w=>{
    w.classList.add('wide');drawCards(w,L);w.querySelectorAll('[data-meet]').forEach(b=>b.addEventListener('click',()=>{const r=L.find(x=>x.id===b.dataset.meet);if(r)meetResident(r);}));});document.getElementById('win').classList.add('wide');}
/* ---------- 인물 카드 (태합입지전4식) ---------- */
function personCard(r,meet){const m=pmet()[r.id];const st=r.st||{};const fr=m?m.fr:r.loy;return`<div class="pp-card${r.hist?' hist':''}"><canvas class="pp-face" width="64" height="64" data-face="${esc(r.id)}"></canvas><div class="pp-info"><b>${esc(r.n)}</b>${r.hist?' <i class="tag hi">역사</i>':''}<small>${esc(r.job||'')} · ${r.age?r.age+'세':''}${r.place?' · '+esc(r.place):''}</small>
  <small>${['str','int','tac','cha','biz','cra'].filter(k=>st[k]!=null).map(k=>`${SN[k]} ${st[k]}`).join(' · ')}</small>${fr!=null?`<small>${m?'친밀도':'충성'} <span class="pp-bar"><i style="width:${Math.max(0,Math.min(100,fr))}%"></i></span> ${Math.round(fr)}</small>`:''}${m&&m.times?`<small>만남 ${m.times}번 · 마지막 ${m.y}년 ${m.mo}월</small>`:''}
  ${meet?`<button data-meet="${esc(r.id)}">만나기</button>`:''}</div></div>`;}
function drawCards(w,L){w.querySelectorAll('[data-face]').forEach(cv=>{const r=L.find(x=>String(x.id)===cv.dataset.face);if(!r)return;try{drawPortrait(cv,{n:r.job?`${r.n} (${r.job})`:r.n,seed:r.seed||shash(String(r.id)),sex:r.sex||'m',age:r.age||40});}catch(e){}});}
(function(){const s=document.createElement('style');s.textContent=`.pp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:6px;margin-bottom:6px}
.pp-card{display:flex;gap:7px;border:1px solid #b9a57c;background:#ece2cb;padding:5px;align-items:flex-start}.pp-card.hist{border-color:#b8860b;box-shadow:inset 0 0 0 1px rgba(184,134,11,.4)}
.pp-face{width:64px;height:64px;flex:none;border:1px solid #8a7450;background:#d8c9a6}.pp-info{display:flex;flex-direction:column;gap:2px;min-width:0}.pp-info b{font-size:13.5px}.pp-info small{font-size:11px;color:var(--ink2);line-height:1.3}
.pp-info button{align-self:flex-start;font-size:11.5px;padding:2px 8px;margin-top:2px}.pp-bar{display:inline-block;width:60px;height:5px;background:#d0c3a3;vertical-align:middle}.pp-bar i{display:block;height:100%;background:#c0603a}`;document.head.appendChild(s);})();
function peopleWin(tab){tab=tab||'met';const met=Object.entries(pmet()).map(([id,m])=>({id,...m}));const talk=G.met.filter(n=>!pmet()[n.id]);const ret=G.ret.map(r=>({...r,job:(r.job||'')+' · 내 가신',age:r.age||35}));
  const sets={met:[...met,...talk.map(n=>({...n,place:G.cities[n.city]?G.cities[n.city].name:''}))],ret,hist:[...met.filter(m=>m.hist)]};const L=sets[tab]||[];
  openWin('인물정보',`<div class="tt-top">${[['met',`만난 사람 (${sets.met.length})`],['ret',`가신 (${ret.length})`],['hist',`역사 인물 (${sets.hist.length})`]].map(([id,n])=>`<button class="tt-cat${id===tab?' on':''}" data-pt="${id}">${n}</button>`).join('')}<button class="tt-cat" id="pp-pol">조선 정치제도 →</button></div>
   ${L.length?`<div class="pp-grid">${L.map(r=>personCard({...r,place:r.place||(G.cities[r.city]?G.cities[r.city].name:'')},false)).join('')}</div>`:'<p>아직 아무도 없다. 주막·시장·관아의 사람들을 만나 보자 (도시경영 → 도시 내 인물).</p>'}`,w=>{w.classList.add('wide');drawCards(w,L);w.querySelectorAll('[data-pt]').forEach(b=>b.addEventListener('click',()=>peopleWin(b.dataset.pt)));w.querySelector('#pp-pol').addEventListener('click',()=>politicsWin());});document.getElementById('win').classList.add('wide');}

/* ---------- 메뉴 ---------- */
function peopleMenu(){if(typeof COMMAND_DOM==='undefined'||!COMMAND_DOM.personal)return;const per=COMMAND_DOM.personal;const st=document.getElementById('btn-status');if(st&&st.textContent!=='주인공 인물·능력치')st.textContent='주인공 인물·능력치';
  if(!per.querySelector('.pp-btn')){const b=commandButton('인물정보',()=>peopleWin());b.classList.add('pp-btn');if(st)st.after(b);else per.prepend(b);}
  const nat=COMMAND_DOM.nation;if(nat&&!nat.querySelector('.pol-btn')){const b=commandButton('조선 정치제도',()=>politicsWin());b.classList.add('pol-btn');nat.prepend(b);}}
{const _mm=manageMenu;manageMenu=function(){_mm();try{const dyn=COMMAND_DOM.manage.querySelector('.dynamic-commands');if(dyn&&!dyn.querySelector('.cp-btn')){const c=G.cities[G.p.city];const b=commandButton('도시 내 인물 · '+c.name,()=>cityPeopleWin(G.cities[G.p.city]));b.classList.add('cp-btn');const first=dyn.children[1];first?first.after(b):dyn.appendChild(b);}}catch(e){}};}
{const _rf=refresh;refresh=function(){_rf();try{peopleMenu();}catch(e){}};}
setTimeout(()=>{try{peopleMenu();}catch(e){}},90);
// 인물 창에도 관직·동학 자리를 보인다
{const _sw=statusWin;statusWin=function(){_sw();try{const body=document.querySelector('#win .win-body');if(!body)return;const d=document.createElement('p');d.className='note';const g=G.cities[G.p.city];d.innerHTML=`관직: <b>${RANKS[G.p.rank].n}</b> (${RANK_PUM[G.p.rank]||''})${dh().r?` · 동학: <b>${DH_RANKS[dh().r]}</b>`:''} · 지금 계신 ${g.name}의 수령: ${cityGovernor(g).n} · 임금: ${kingNow().n}`;body.prepend(d);}catch(e){}};}
