/* 조선입지전 — 시대별 역사 사건 · 조짐(주막·시장 소문) · 정보부대 한 달 전 보고 · 반란 · 동학농민운동(조선 관직 / 동학 관직 두 갈래) */
'use strict';
// 조선 말기는 1894년(갑오년)에서 시작한다
{const e=ERAS.find(x=>x.id==='end');if(e){e.y=1894;e.m=1;e.desc='고종 31년 갑오년. 고부에서 동학 농민들이 들고일어나기 직전이다. 청·일 군대가 조선을 노리고, 1910년까지 왕이 되지 못하면 나라를 잃는다.';}}
if(typeof TIMED!=='undefined')TIMED.length=0; // 예전의 짧은 알림은 아래 사건들로 대신한다
const mIdx=(y,m)=>y*12+m;
THREATS.dharmy={n:'동학 농민군',sym:'東',col:'#c8861e',str:[800,2000],mix:{spear:.6,shield:.2,bow:.2},pow:0.6,speed:0.1};
{const _mn=myNations;myNations=function(){const s=_mn();if(G&&G.p&&G.p.dh&&G.p.dh.r)s.add('donghak');return s;};}const nowIdx=()=>mIdx(G.y,G.m);
function hevDone(){if(!G.hev)G.hev={};return G.hev;}
function cityN(id){return(G.cities[id]||{}).name||id;}
function joseonCities(prov){return Object.values(G.cities).filter(c=>(c.owner==='joseon')&&(!prov||[].concat(prov).includes(c.prov)));}
function spawnAt(k,cid,mult){const c=G.cities[cid];if(!c||!THREATS[k])return null;spawnThreat(k);const th=threats()[threats().length-1];if(!th||th.k!==k)return null;th.to=cid;const T=THREATS[k];th.lon0=c.lon+(T.sea?(c.lon>128?0.9:-0.9):(Math.random()-0.5)*1.2);th.lat0=c.lat+(T.sea?-0.5:(Math.random()-0.5)*1);th.t0=G.p.days;th.str=Math.round(th.str*(mult||1));return th;}
function cityFx(ids,fx){for(const id of ids){const c=G.cities[id];if(!c)continue;for(const[k,v]of Object.entries(fx))c[k]=clamp((c[k]||0)+v,0,100);}}
function allJoseon(fx){cityFx(joseonCities().map(c=>c.id),fx);}
/* ---------- 반란: 고을을 빼앗았다가 몇 달 뒤 진압된다 ---------- */
function revolts(){if(!G.revolts)G.revolts=[];return G.revolts;}
async function revolt(o){const caps=[];const prev={};for(const id of o.cities){const c=G.cities[id];if(!c||c.owner==='player')continue;prev[id]=c.owner;c.owner=o.nat||'rebel';c.mind=clamp(c.mind-10,0,100);caps.push(c.name);}
  const R0={id:o.id,n:o.n,nat:o.nat||'rebel',cities:o.cities.filter(id=>prev[id]),prev,end:nowIdx()+(o.months||3),over:false,str:o.str||600};revolts().push(R0);G.wars[R0.nat]=true;if(HEX)hexOwners(true);
  G.news.push(`!${o.n}! ${jo(caps.join('·'),'이')} 반군 손에 넘어갔다`);
  const opts=['토벌군에 나선다 (전투 · 명성·관직)',o.join?`${o.n}에 가담한다 (악명 · 반군 장수)`:null,'지켜본다'].filter(Boolean);
  const k=await ask(`${o.text||jo(o.n,'이')+' 일어났다!'} 어떻게 할까?`,opts);const pick0=opts[k]||'';
  if(pick0.startsWith('토벌')){const r=await hrBattle({title:`${o.n} 토벌`,kind:o.n,bg:'field',ours:ourSquads(),theirs:enemySquads({n:o.n,mix:{spear:.4,shield:.3,bow:.3},pow:0.85,key:'bandit'},Math.round(R0.str*(0.6+Math.random()*0.4)))});applyOurLosses(r.ours);
    if(r.win){G.p.fame+=25;addRel('joseon',8);R0.end=Math.min(R0.end,nowIdx()+1);const fam=familiesNow()[0];if(fam)G.favor[fam[0]]=(G.favor[fam[0]]||0)+10;await say(`${o.n}의 주력을 깨뜨렸다! 조정에서 공을 높이 산다. (명성 +25 · 대감 호감 +10) 반군은 곧 무너질 것이다.`);}
    else await say(`토벌에 실패했다. 반군의 기세가 사납다...`);}
  else if(pick0.includes('가담')){G.p.notor+=20;G.p.rebelOf=o.id;addRel('joseon',-25);G.p.money+=R(300,900);await say(`${o.n}에 가담했다. 반군 장수로 이름이 올랐다. (악명 +20 · 군자금을 나눠 받았다) 반란이 실패하면 쫓기는 몸이 된다.`);}}
function revoltMonthly(){for(const R0 of revolts()){if(R0.over||nowIdx()<R0.end)continue;R0.over=true;const back=[];for(const id of R0.cities){const c=G.cities[id];if(c&&c.owner===R0.nat){c.owner=R0.prev[id]||'joseon';back.push(c.name);}}
  if(!revolts().some(x=>!x.over&&x.nat===R0.nat))G.wars[R0.nat]=false;if(HEX)hexOwners(true);G.news.push(`!${jo(R0.n,'이')} 진압되었다${back.length?` (${back.join('·')} 되찾음)`:''}`);
  if(G.p.rebelOf===R0.id){G.p.notor+=15;G.p.fame=Math.max(0,G.p.fame-20);G.p.rebelOf=null;G.news.push('!반란이 실패해 내 이름이 수배 명단에 올랐다 (악명 +15 · 명성 -20)');}}}
/* ---------- 동학농민운동 (1894) ---------- */
function dhUp(r,pts,msg){const d=dh();d.pts+=pts||0;if(r>d.r){d.r=r;G.news.push(`!동학 안에서 ${DH_RANKS[r]}의 자리에 올랐다`);}}
function dhCities(){return Object.values(G.cities).filter(c=>c.owner==='donghak');}
function dhTake(ids){const got=[];for(const id of ids){const c=G.cities[id];if(!c||c.owner==='player')continue;c.owner='donghak';c.soldiers=Math.max(c.soldiers,R(800,1600));got.push(c.name);}if(HEX)hexOwners(true);return got;}
async function dhBattle(title,enemy,str,pow,ourBonus){const ours=ourSquads();if(dh().r)ours.push({key:'dh_army',n:'동학 농민군',cls:'spear',men:Math.round(1500+dh().r*800+(ourBonus||0)),pow:0.55,img:'u_raw'});
  const r=await hrBattle({title,historical:true,kind:enemy.n,bg:'field',ours,theirs:enemySquads(enemy,str)});applyOurLosses(r.ours);return r.win;}
const GOVARMY={n:'관군',mix:{bow:.5,spear:.3,shield:.2},pow:1.1,key:'garrison',owner:'joseon'};
const JPARMY1894={n:'일본군',mix:{bow:.75,shield:.15,spear:.1},pow:2.3,key:'jparmy'};
const PEASANT={n:'동학 농민군',mix:{spear:.6,shield:.2,bow:.2},pow:0.6,key:'bandit'};
const DONGHAK_EVENTS=[
 {id:'dh_gobu',y:1894,m:2,reg:['전라','충청'],n:'고부 농민 봉기',brief:'고부 군수 조병갑의 수탈에 맞서 전봉준이 농민을 이끌고 고부 관아를 친다.',hint:'고부 군수 조병갑이 만석보 물세를 억지로 뜯는다오. 사발통문이 돈다는 소문이 있소...',
  fx:async()=>{const got=dhTake(['gobu']);G.news.push(`!고부 농민 봉기! 전봉준이 이끄는 농민들이 ${got.join('·')||'고부'} 관아를 점령했다`);
   const k=await ask('고부에서 전봉준이 이끄는 농민 천여 명이 관아를 습격하고 곳간을 열어 백성에게 나눴다! 이 일에 어떻게 얽힐까?',[dh().r?'동학 교도로서 봉기에 함께한다 (동학 관직)':'동학에 들어가 봉기에 함께한다 (동학 관직 루트)','조정 편에 서서 민란을 진압할 방도를 찾는다 (조선 관직 루트)','지켜본다']);
   if(k!==0)G.wars.donghak=true;if(k===0){dhUp(2,15);G.p.notor+=5;addRel('joseon',-10);addRel('donghak',30);await say('전봉준이 손을 맞잡았다. "백성을 구하고 나라를 바로잡읍시다!" 고부 일대 농민들을 맡는 접주가 되었다.');}
   else if(k===1){G.p.officialSide=true;G.p.fame+=5;addRel('donghak',-20);await say('관아에 줄을 댔다. 조정은 안핵사 이용태를 내려보낸다고 한다. 민란을 진압하면 벼슬길이 열릴 것이다.');}}},
 {id:'dh_hwangto',y:1894,m:4,reg:['전라'],n:'무장 기포 · 황토현 전투',brief:'동학 농민군이 무장에서 다시 일어나 황토현에서 관군을 크게 무찌른다.',hint:'안핵사 이용태가 동학도를 마구 잡아들인다더군. 농민들이 이를 갈고 있소. 곧 큰일이 날 거요.',
  fx:async()=>{const got=dhTake(['yeonggwang','gwangju']);G.news.push(`!동학 농민군이 무장에서 다시 일어났다! ${got.join('·')} 장악`);
   if(dh().r){const win=await dhBattle('황토현 전투',GOVARMY,900,1.1);if(win){dhUp(3,20);G.p.fame+=15;await say('황토현에서 관군을 크게 무찔렀다! 농민군의 사기가 하늘을 찌른다. 여러 접을 거느리는 대접주가 되었다.');}else await say('황토현에서 밀려났다. 그래도 농민군은 흩어지지 않았다.');}
   else if(G.p.officialSide||G.p.rank>=1){const k=await ask('전라 감영에서 관군을 모아 동학 농민군을 치려 한다. 함께 나설까?',['관군과 함께 출전한다','물러선다']);if(k===0){const win=await dhBattle('황토현 전투 (관군)',PEASANT,1500,0.6);if(win){G.p.fame+=30;const fam=familiesNow()[0];if(fam)G.favor[fam[0]]=(G.favor[fam[0]]||0)+12;await say('농민군을 물리쳤다. 조정이 공을 기억할 것이다. (명성 +30 · 대감 호감 +12)');}else{await say('관군이 황토현에서 크게 졌다! 농민군의 기세가 무섭다.');}}}}},
 {id:'dh_jeonju',y:1894,m:5,reg:['전라'],n:'전주성 점령',brief:'농민군이 전라도의 심장 전주성에 들어간다.',hint:'농민군이 북쪽으로 올라온다던데, 전주 감영이 위태롭다는 소문이오.',
  fx:async()=>{const got=dhTake(['jeonju','naju','namwon']);G.news.push(`!동학 농민군이 전주성에 들어갔다! (${got.join('·')})`);if(dh().r>=2){dhUp(3,15);await say('전주성 남문이 열렸다. 감사가 달아난 감영에 농민군 깃발이 올랐다!');}}},
 {id:'dh_hwayak',y:1894,m:6,reg:['전라','충청','경기'],n:'전주화약 · 집강소 · 청일 출병',brief:'조정이 청에 원병을 청하자 일본도 군대를 보낸다. 농민군은 화약을 맺고 고을마다 집강소를 세운다.',hint:'조정이 청나라에 군사를 빌렸다는데, 그러면 왜놈들도 가만있지 않을 거요.',
  fx:async()=>{G.wars.donghak=false;spawnAt('cnarmy','gongju',0.7);spawnAt('jparmy','hanyang',1);addRel('japan',-10);G.news.push('!전주화약: 농민군이 폐정개혁을 약속받고 물러났다. 전라도 고을마다 집강소가 들어선다. 청군은 아산, 일본군은 제물포에 내렸다');
   if(dh().r>=3){const c=dhCities()[0];if(c){c.owner='player';c.soldiers=Math.max(c.soldiers,800);if(HEX)hexOwners(true);await say(`집강소 체제가 섰다. ${c.name}의 집강을 맡았다! 이제 이 고을은 내가 다스린다.`);}}}},
 {id:'dh_war',y:1894,m:7,reg:null,n:'청일전쟁 · 갑오개혁',brief:'일본군이 경복궁을 점령하고 청과 전쟁을 벌인다. 갑오개혁으로 과거제가 없어진다.',hint:'왜군이 한양 성문 앞에 진을 쳤다는구먼. 청나라와 한판 붙을 기세요.',
  fx:async()=>{G.wars.japan=G.wars.japan||false;spawnAt('jparmy','pyeongyang',1.2);spawnAt('cnarmy','pyeongyang',1);allJoseon({mind:-5});G.flags.noGwageo=1;G.news.push('!일본군이 경복궁을 점령했다. 청일전쟁이 일어났다! 군국기무처가 갑오개혁을 시작한다 (과거제 폐지 · 신분제 폐지)');}},
 {id:'dh_second',y:1894,m:10,reg:['전라','충청'],n:'동학 농민군 2차 봉기',brief:'일본의 내정 간섭에 맞서 남접과 북접이 함께 다시 일어나 공주로 향한다.',hint:'일본군이 궁궐을 차지했다고 농민들이 다시 들썩이오. 이번엔 북접까지 함께 일어난다는구먼.',
  fx:async()=>{G.wars.donghak=!dh().r;const got=dhTake(['jeonju','gobu']);for(let i=0;i<3;i++)spawnAt('dharmy','gongju',1);G.news.push('!동학 농민군이 다시 일어났다! 남접과 북접이 손잡고 공주로 진격한다');
   if(dh().r){dhUp(4,15);await say('삼례에 모인 농민군 수만 명. 한 지방 농민군을 지휘하는 도접주가 되었다. 목표는 공주, 그리고 한양이다!');}}},
 {id:'dh_ugeumchi',y:1894,m:11,reg:['충청'],n:'우금치 전투',brief:'공주 우금치 고개에서 농민군과 일본군·관군이 맞붙는다. 역사에서는 농민군이 크게 진다.',hint:'공주 우금치 고개에 일본군이 기관총을 걸었다는 소문이오. 농민군이 저기로 가면...',
  fx:async()=>{if(dh().r>=2){await say('공주 우금치. 고개 위에 일본군의 신식 총이 줄지어 있다. 농민군 수만 명이 고개를 올려다본다. 역사를 바꿀 수 있을까?');const win=await dhBattle('우금치 전투',JPARMY1894,2600,2.3,4000);
     if(win){G.flags.dhWin=1;dhUp(5,40);G.p.fame+=120;addRel('japan',-40);addRel('donghak',40);dhTake(['gongju']);await say('우금치를 넘었다! 역사가 바뀌었다. 농민군 전체를 이끄는 대장으로 추대되었다. (명성 +120) 동학 농민군은 이제 한 세력이 되었다.');}
     else{await say('우금치에서 수많은 농민군이 쓰러졌다... 농민군이 무너진다.');}}
   else{G.news.push('!공주 우금치 전투: 농민군이 일본군의 신식 무기 앞에 크게 졌다');if(G.p.officialSide)G.p.fame+=10;}}},
 {id:'dh_end',y:1894,m:12,reg:['전라','충청'],n:'전봉준 체포',brief:'농민군이 흩어지고 전봉준이 순창에서 붙잡힌다.',hint:'순창 쪽으로 농민군 지도자가 숨어들었다는 말이 있소.',
  fx:async()=>{if(G.flags.dhWin){G.news.push('!동학 농민군이 전라·충청 일대를 지키고 있다. 전봉준은 무사하다');return;}const back=[];for(const c of dhCities()){c.owner='joseon';back.push(c.name);}G.wars.donghak=false;if(HEX)hexOwners(true);
   G.news.push(`!전봉준이 순창에서 붙잡혔다. 동학농민운동이 막을 내렸다${back.length?` (${back.join('·')} 관군이 되찾음)`:''}`);if(dh().r){G.p.notor+=15;await say('동학 지도자들이 잡혀간다. 나도 수배 명단에 올랐다... (악명 +15) 동학 안의 자리는 남았지만, 이제 숨어 지내야 한다.');}
   else if(G.p.officialSide){G.p.fame+=20;await say('민란이 진압되었다. 조정이 동학 토벌에 공을 세운 이들을 치하한다. (명성 +20)');}}}];
/* ---------- 시대별 사건 ---------- */
const HEV=[
 // 조선 초기
 {id:'4gun',y:1433,m:4,reg:['평안','함경'],n:'4군 개척',brief:'최윤덕이 압록강 여진을 몰아내고 4군을 둔다.',hint:'압록강 쪽 여진이 또 국경을 넘었다는데, 조정이 큰 군사를 보낸다더군.',fx:async()=>{addRel('jurchen',-10);cityFx(joseonCities(['평안']).map(c=>c.id),{safe:5});G.news.push('!최윤덕이 여진을 물리치고 압록강 일대에 4군을 두었다 (평안도 치안 +5)');}},
 {id:'jagyeok',y:1434,m:7,reg:null,n:'자격루 · 앙부일구',brief:'장영실이 저절로 시각을 알리는 물시계 자격루를 만든다.',hint:'장영실이라는 이가 사람 없이 종을 치는 물시계를 만든다더군.',fx:async()=>{allJoseon({edu:2});G.news.push('!장영실의 자격루가 완성되었다. 종로 거리에 앙부일구가 놓였다 (교육 +2)');}},
 {id:'hangeul',y:1443,m:12,reg:null,n:'훈민정음 창제',brief:'세종이 백성을 위한 새 글자 훈민정음을 만든다.',hint:'전하께서 집현전 학사들과 무슨 새 글자를 만드신다는 소문이 자자하오.',fx:async()=>{allJoseon({edu:3,mind:2});G.p.fame+=3;G.news.push('!세종대왕이 훈민정음 28자를 만들었다! (모든 조선 고을 교육 +3)');}},
 {id:'hangeul2',y:1446,m:10,reg:null,n:'훈민정음 반포',brief:'훈민정음이 세상에 널리 펴진다.',hint:'새 글자를 백성에게 널리 편다는 방이 곧 붙을 거라오.',fx:async()=>{allJoseon({edu:2});G.news.push('!훈민정음이 반포되었다');}},
 {id:'gyeyu',y:1453,m:10,reg:['경기'],n:'계유정난',brief:'수양대군이 김종서를 죽이고 권력을 잡는다.',hint:'수양대군 댁에 무사들이 드나든다오. 김종서 대감이 위태롭다는 말이...',fx:async()=>{cityFx(['hanyang'],{mind:-8,safe:-5});G.news.push('!계유정난: 수양대군이 김종서·황보인을 죽이고 권력을 잡았다');}},
 {id:'isiae',y:1467,m:5,reg:['함경'],n:'이시애의 난',brief:'함길도 호족 이시애가 북방 차별에 맞서 반란을 일으킨다.',hint:'함길도 사람들이 한양에서 내려온 수령들에 불만이 많소. 이시애란 자가 군사를 모은다더군.',fx:async()=>revolt({id:'isiae',n:'이시애의 난',cities:['hamheung','bukcheong','gilju'],months:3,str:900,join:true,text:'함길도에서 이시애가 반란을 일으켜 수령들을 죽였다!'})},
 {id:'daejeon',y:1485,m:1,reg:null,n:'경국대전 시행',brief:'나라의 기본 법전 경국대전이 시행된다.',hint:'나라 법을 한데 모은 큰 법전이 곧 나온다더군.',fx:async()=>{allJoseon({safe:3});G.news.push('!경국대전이 시행되었다 (치안 +3)');}},
 {id:'muo',y:1498,m:7,reg:['경상','경기'],n:'무오사화',brief:'연산군이 사림을 크게 벌한다.',hint:'김종직 문하 선비들이 훈구 대신들 눈 밖에 났다더군. 피바람이 불까 걱정이오.',fx:async()=>{allJoseon({edu:-2,mind:-2});G.news.push('!무오사화: 사림 선비들이 화를 입었다');}},
 {id:'gapja',y:1504,m:3,reg:['경기'],n:'갑자사화',brief:'연산군이 폐비 윤씨 일로 대신들을 죽인다.',hint:'임금께서 어머니 일을 알게 되셨다는 소문이오... 쉿.',fx:async()=>{cityFx(['hanyang'],{mind:-10});G.news.push('!갑자사화가 일어났다');}},
 {id:'jungjong',y:1506,m:9,reg:['경기'],n:'중종반정',brief:'신하들이 연산군을 몰아내고 중종을 세운다.',hint:'대신들이 은밀히 모인다는 말이 있소. 임금이 바뀔지도...',fx:async()=>{allJoseon({mind:5});G.news.push('!중종반정: 연산군이 쫓겨나고 중종이 왕위에 올랐다 (민심 +5)');}},
 {id:'sampo',y:1510,m:4,reg:['경상'],n:'삼포왜란',brief:'삼포에 살던 왜인들이 들고일어난다.',hint:'부산포 왜관 왜인들이 무기를 모은다더군.',fx:async()=>{for(const id of['dongnae','gimhae','ulsan'])spawnAt('wako',id,1.5);G.news.push('!삼포왜란: 왜인들이 부산포·내이포·염포에서 들고일어났다');}},
 {id:'gimyo',y:1519,m:11,reg:['경기'],n:'기묘사화',brief:'조광조와 개혁 사림이 쫓겨난다.',hint:'조광조 대감의 개혁에 훈구 대신들이 이를 간다오. 나뭇잎에 주초위왕이라 쓰였다나...',fx:async()=>{allJoseon({edu:-1});G.news.push('!기묘사화: 조광조가 사약을 받았다');}},
 {id:'eulmyo',y:1555,m:5,reg:['전라'],n:'을묘왜변',brief:'왜구 70여 척이 전라도 해안을 휩쓴다.',hint:'남해 바다에 왜선이 부쩍 늘었다는구먼.',fx:async()=>{for(const id of['yeonggwang','naju','suncheon'])spawnAt('wako',id,2);G.news.push('!을묘왜변: 왜선 70여 척이 전라도를 쳤다');}},
 {id:'imkk',y:1559,m:3,reg:['황해','경기'],n:'임꺽정의 난',brief:'백정 임꺽정이 황해도에서 도적 떼를 이끌고 관아를 친다.',hint:'황해도에 의적이라 불리는 도적 떼가 있다더군.',fx:async()=>revolt({id:'imkk',n:'임꺽정의 무리',cities:['haeju'],months:6,str:500,join:true,text:'황해도에서 임꺽정 무리가 관아를 털고 곳간을 나눴다!'})},
 // 조선 중기
 {id:'tongsin',y:1591,m:3,reg:['경상','경기'],n:'통신사 귀국',brief:'일본에 다녀온 통신사의 보고가 엇갈린다. 전쟁이 다가온다.',hint:'통신사 황윤길은 왜가 쳐들어온다 하고, 김성일은 아니라 한다지 뭐요.',fx:async()=>{G.news.push('!통신사가 돌아왔다. 정사 황윤길은 "반드시 침략한다", 부사 김성일은 "그럴 일 없다" 하였다');}},
 {id:'imjin_h',y:1592,m:4,reg:['경상'],n:'임진왜란',brief:'왜군 15만이 부산포에 상륙한다. (이 게임의 큰 침략 사건)',hint:'쓰시마 배들이 수상하오. 왜인들이 조총을 잔뜩 사들인다지 뭐요.',fx:async()=>{}},
 {id:'hansan',y:1592,m:7,reg:['경상','전라'],n:'한산도 대첩',brief:'이순신이 학익진으로 왜 수군을 크게 무찌른다.',hint:'전라좌수영 이순신 장군이 큰 싸움을 준비한다더군.',fx:async()=>{addRel('japan',-10);for(const t of threats().filter(t=>t.k==='wako'))t.str=Math.round(t.str*0.6);G.news.push('!한산도 대첩! 이순신이 학익진으로 왜 수군을 크게 무찔렀다 (왜구 힘 -40%)');}},
 {id:'jeongyu',y:1597,m:1,reg:['경상','전라'],n:'정유재란',brief:'화의가 깨지고 왜군이 다시 쳐들어온다.',hint:'명과 왜의 화의가 깨졌다는 소문이오. 또 전쟁이오.',fx:async()=>{for(const id of['dongnae','jinju','namwon','suncheon'])spawnAt('wako',id,3);G.news.push('!정유재란: 왜군이 다시 쳐들어왔다');}},
 {id:'noryang',y:1598,m:11,reg:['경상','전라'],n:'노량해전',brief:'이순신이 물러가는 왜군을 쫓다 전사한다. 7년 전쟁이 끝난다.',hint:'왜군이 물러갈 채비를 한다는구먼.',fx:async()=>{for(const t of threats().filter(t=>t.k==='wako'))t.str=Math.round(t.str*0.3);G.news.push('!노량해전: 왜군이 물러갔다. 이순신 장군이 전사했다. 7년 전쟁이 끝났다');}},
 {id:'daedong',y:1608,m:5,reg:['경기'],n:'대동법 (경기)',brief:'공납을 쌀로 내는 대동법이 경기도부터 시행된다.',hint:'공물 대신 쌀로 세금을 낸다는 새 법이 나온다더군.',fx:async()=>{cityFx(joseonCities(['경기']).map(c=>c.id),{mind:5,biz:2});G.news.push('!대동법이 경기도에서 시행되었다 (경기 민심 +5)');}},
 {id:'injo',y:1623,m:3,reg:['경기'],n:'인조반정',brief:'서인이 광해군을 몰아내고 인조를 세운다.',hint:'서인 대신들이 밤마다 모인다오. 큰일이 날 것 같소.',fx:async()=>{addRel('jurchen',-15);G.news.push('!인조반정: 광해군이 쫓겨났다. 새 조정은 후금을 멀리한다');}},
 {id:'igwal',y:1624,m:1,reg:['평안','경기'],n:'이괄의 난',brief:'반정 공신 이괄이 평안도에서 군사를 일으켜 한양을 잠시 차지한다.',hint:'반정 공신 이괄 장군이 상을 적게 받아 앙심을 품었다는구먼.',fx:async()=>revolt({id:'igwal',n:'이괄의 난',cities:['anju','hanyang'],months:2,str:1500,join:true,text:'이괄이 평안도 군사를 이끌고 내려와 한양까지 차지했다! 임금이 공주로 피했다.'})},
 {id:'jeongmyo',y:1627,m:1,reg:['평안'],n:'정묘호란',brief:'후금이 쳐들어와 형제의 맹약을 맺는다.',hint:'압록강 건너 후금 군사가 얼음이 얼기만 기다린다더군.',fx:async()=>{for(const id of['uiju','anju','pyeongyang'])spawnAt('jurchen',id,3);addRel('jurchen',-20);G.news.push('!정묘호란: 후금 군사가 압록강을 건넜다');}},
 {id:'byeongja_h',y:1636,m:12,reg:['평안','경기'],n:'병자호란',brief:'청 태종이 대군을 이끌고 쳐들어온다. (이 게임의 큰 침략 사건)',hint:'후금이 나라 이름을 청으로 바꾸고 황제를 칭했다오. 우리 조정이 이를 거절했으니...',fx:async()=>{}},
 {id:'hamel',y:1653,m:8,reg:['전라'],n:'하멜 표류',brief:'네덜란드 사람 하멜 일행이 제주에 표류한다.',hint:'제주 앞바다에 이상한 배가 떠다닌다더군.',fx:async()=>{G.news.push('!네덜란드 상선이 제주에 표류했다. 하멜 일행이 붙잡혔다');}},
 {id:'gyeongsin',y:1680,m:4,reg:['경기'],n:'경신환국',brief:'남인이 쫓겨나고 서인이 조정을 잡는다.',hint:'남인 허적 대감 집 잔치에 기름 먹인 천막이 말썽이라더군.',fx:async()=>{G.news.push('!경신환국: 남인이 몰락하고 서인이 득세했다');}},
 {id:'daedong2',y:1708,m:1,reg:null,n:'대동법 전국 시행',brief:'100년 만에 대동법이 온 나라에서 시행된다.',hint:'대동법이 황해도까지 다 퍼진다는구먼.',fx:async()=>{allJoseon({mind:4,biz:2});G.news.push('!대동법이 온 나라에 시행되었다 (민심 +4)');}},
 {id:'iinjwa',y:1728,m:3,reg:['충청','경상'],n:'이인좌의 난',brief:'소론 강경파 이인좌가 청주성을 점령한다.',hint:'청주 쪽 소론 선비들이 수상하오. 상여에 무기를 싣고 다닌다나.',fx:async()=>revolt({id:'iinjwa',n:'이인좌의 난',cities:['cheongju'],months:2,str:1200,join:true,text:'이인좌가 상여로 위장해 청주성을 점령했다!'})},
 {id:'gyunyeok',y:1750,m:7,reg:null,n:'균역법',brief:'영조가 군포를 2필에서 1필로 줄인다.',hint:'군포를 반으로 줄인다는 말이 있소. 상민들이 반기는구먼.',fx:async()=>{allJoseon({mind:6});G.news.push('!균역법 시행: 군포가 반으로 줄었다 (민심 +6)');}},
 {id:'imo1762',y:1762,m:5,reg:['경기'],n:'임오화변',brief:'사도세자가 뒤주에 갇혀 숨진다.',hint:'세자 저하와 전하 사이가 몹시 나쁘다는구먼...',fx:async()=>{cityFx(['hanyang'],{mind:-6});G.news.push('!사도세자가 뒤주에 갇혀 숨졌다');}},
 // 조선 후기
 {id:'jeongyu1777',y:1777,m:7,reg:['경기'],n:'정유역변',brief:'자객이 정조의 침전 지붕까지 숨어든다.',hint:'궐 안에 수상한 자들이 드나든다는 말이 있소.',fx:async()=>{cityFx(['hanyang'],{safe:-5});G.news.push('!정유역변: 자객이 경희궁 존현각 지붕까지 숨어들었다가 붙잡혔다');}},
 {id:'sinhae',y:1791,m:1,reg:null,n:'신해통공',brief:'시전 상인의 독점권(금난전권)을 없앤다.',hint:'난전 장사꾼도 마음껏 장사하게 해 준다는 소문이오.',fx:async()=>{allJoseon({biz:4});G.news.push('!신해통공: 금난전권이 폐지되었다 (상업 +4)');}},
 {id:'hwaseong',y:1794,m:1,reg:['경기'],n:'수원 화성 축조',brief:'정조가 수원에 화성을 쌓기 시작한다. 거중기가 쓰인다.',hint:'수원에 새 성을 쌓는데 정약용 나리가 만든 기계를 쓴다더군.',fx:async()=>{cityFx(['suwon'],{wall:15,biz:5});G.news.push('!수원 화성 축조가 시작되었다 (수원 성벽 +15)');}},
 {id:'jeongjo_d',y:1800,m:6,reg:['경기'],n:'정조 승하',brief:'개혁 군주 정조가 세상을 떠나고 세도정치가 시작된다.',hint:'전하의 종기가 심하시다는구먼...',fx:async()=>{allJoseon({mind:-3});G.news.push('!정조가 승하했다. 어린 순조가 즉위하고 외척 세도정치가 시작된다');}},
 {id:'sinyu',y:1801,m:1,reg:null,n:'신유박해',brief:'천주교 신자들이 크게 박해받는다.',hint:'서학 믿는 사람들을 잡아들인다는 소문이 있소.',fx:async()=>{G.news.push('!신유박해: 천주교도들이 크게 박해받았다. 정약용이 유배되었다');}},
 {id:'hgr',y:1811,m:12,reg:['평안'],n:'홍경래의 난',brief:'평안도 차별에 맞서 홍경래가 가산에서 일어나 청천강 이북을 휩쓴다.',hint:'평안도 사람 차별이 심해 홍경래란 자가 광산 일꾼들을 모은다더군.',fx:async()=>revolt({id:'hgr',n:'홍경래의 난',cities:['jeongju','anju','uiju'],months:4,str:1400,join:true,text:'홍경래가 평안도 가산에서 일어나 청천강 북쪽 고을들을 휩쓸었다!'})},
 {id:'imsul',y:1862,m:2,reg:['경상'],n:'임술 농민 봉기',brief:'진주에서 시작된 농민 봉기가 삼남 일대로 번진다.',hint:'진주 우병사 백낙신의 수탈이 지독해 농민들이 들고일어날 판이오.',fx:async()=>revolt({id:'imsul',n:'임술 농민 봉기',cities:['jinju'],months:2,str:700,join:true,text:'진주 농민들이 백낙신의 수탈에 맞서 들고일어났다!'})},
 {id:'byeongin',y:1866,m:10,reg:['경기'],n:'병인양요',brief:'프랑스 함대가 강화도를 친다.',hint:'프랑스 신부들이 처형된 일로 서양 배가 온다는구먼.',fx:async()=>{spawnAt('france','ganghwa',1.5);addRel('france',-20);G.news.push('!병인양요: 프랑스 함대가 강화도를 쳤다');}},
 {id:'sinmi',y:1871,m:6,reg:['경기'],n:'신미양요',brief:'미국 함대가 강화도 광성보를 친다.',hint:'제너럴 셔먼호 일로 미국 배가 온다는구먼.',fx:async()=>{spawnAt('usarmy','ganghwa',1.5);addRel('usa',-20);G.news.push('!신미양요: 미국 함대가 강화도에 쳐들어왔다');}},
 {id:'ganghwa',y:1876,m:2,reg:['경상','경기','함경'],n:'강화도 조약',brief:'일본과 강화도 조약을 맺고 부산·원산·인천을 연다.',hint:'운요호 일 뒤로 왜국 배들이 강화도 앞에 버티고 있소.',fx:async()=>{if(!G.trade)G.trade={};G.trade.japan=true;cityFx(['dongnae'],{biz:8});G.news.push('!강화도 조약: 부산·원산·인천이 개항되었다 (일본과 무역)');}},
 {id:'imo1882',y:1882,m:7,reg:['경기'],n:'임오군란',brief:'봉급을 못 받은 구식 군인들이 들고일어난다. 청군이 들어온다.',hint:'구식 군인들 봉급 쌀에 모래가 섞였다고 군영이 들끓소.',fx:async()=>{cityFx(['hanyang'],{mind:-12,safe:-10});spawnAt('cnarmy','hanyang',0.6);G.news.push('!임오군란: 구식 군인들이 궁궐을 습격했다. 청군이 한양에 들어왔다');}},
 {id:'gapsin',y:1884,m:12,reg:['경기'],n:'갑신정변',brief:'김옥균 등 개화파가 우정국 낙성식에서 정변을 일으킨다. 3일 만에 실패한다.',hint:'우정국 낙성식 날 개화당이 무슨 일을 꾸민다는구먼.',fx:async()=>{cityFx(['hanyang'],{mind:-8});G.news.push('!갑신정변: 개화파의 정변이 3일 만에 실패했다');}},
 // 조선 말기 (동학 사건은 위에서)
 {id:'shimonoseki',y:1895,m:4,reg:null,n:'시모노세키 조약',brief:'청이 일본에 지고 조선에서 손을 뗀다.',hint:'청군이 평양에서 크게 졌다는구먼.',fx:async()=>{addRel('china',10);G.news.push('!시모노세키 조약: 청일전쟁이 일본의 승리로 끝났다');}},
 {id:'eulmi',y:1895,m:10,reg:['경기'],n:'을미사변 · 단발령',brief:'일본 낭인들이 명성황후를 시해하고, 단발령에 맞서 의병이 일어난다.',hint:'일본 공사 미우라가 궁궐 일에 깊이 끼어든다는구먼. 왕비마마가 위태롭소.',fx:async()=>{addRel('japan',-30);allJoseon({mind:-8});await revolt({id:'eulmi_ui',n:'을미의병',cities:['chuncheon','andong'],months:4,str:800,join:true,text:'명성황후 시해와 단발령에 분노한 선비들이 의병을 일으켰다!'});}},
 {id:'agwan',y:1896,m:2,reg:['경기'],n:'아관파천',brief:'고종이 러시아 공사관으로 옮겨 간다.',hint:'전하께서 궁을 몰래 떠나실지도 모른다는 소문이오.',fx:async()=>{addRel('russia',15);G.news.push('!아관파천: 고종이 러시아 공사관으로 옮겼다');}},
 {id:'daehan',y:1897,m:10,reg:null,n:'대한제국 선포',brief:'고종이 황제에 올라 나라 이름을 대한제국으로 바꾼다.',hint:'전하께서 황제를 칭하신다는 말이 있소.',fx:async()=>{allJoseon({mind:6});G.news.push('!대한제국 선포! 고종이 광무 황제에 올랐다 (민심 +6)');}},
 {id:'ruso',y:1904,m:2,reg:['평안','경기'],n:'러일전쟁',brief:'러시아와 일본이 조선을 두고 전쟁을 벌인다.',hint:'러시아와 일본이 압록강 숲을 두고 으르렁댄다는구먼.',fx:async()=>{spawnAt('russia','uiju',1.2);spawnAt('jparmy','pyeongyang',1.5);G.news.push('!러일전쟁이 일어났다');}},
 {id:'eulsa',y:1905,m:11,reg:null,n:'을사늑약',brief:'일본이 대한제국의 외교권을 빼앗는다. 전국에서 의병이 일어난다.',hint:'이토 히로부미가 군대를 끌고 궁궐에 드나든다는구먼. 나라가 위태롭소.',fx:async()=>{addRel('japan',-40);allJoseon({mind:-15});await revolt({id:'eulsa_ui',n:'을사의병',cities:['hongju','gyeongju','jeongju'],months:5,str:1200,join:true,text:'외교권을 빼앗긴 데 분노해 민종식·최익현·신돌석이 의병을 일으켰다!'});}},
 {id:'haeijeok',y:1907,m:7,reg:null,n:'고종 퇴위 · 군대 해산',brief:'헤이그 특사 사건으로 고종이 물러나고 군대가 해산된다.',hint:'헤이그에 밀사를 보냈다는 일로 일본이 전하를 몰아붙인다는구먼.',fx:async()=>{allJoseon({mind:-10});await revolt({id:'jeongmi_ui',n:'정미의병',cities:['wonju','yangju','gangneung'],months:6,str:1500,join:true,text:'해산된 군인들이 의병에 합류해 13도 창의군이 일어났다!'});}},
 {id:'harbin',y:1909,m:10,reg:null,n:'하얼빈 의거',brief:'안중근이 하얼빈역에서 이토 히로부미를 쏜다.',hint:'이토가 만주로 간다는구먼. 연해주 의병들이 벼른다던데...',fx:async()=>{G.news.push('!안중근 의사가 하얼빈역에서 이토 히로부미를 처단했다');}},
 ...DONGHAK_EVENTS];
const HEVI=Object.fromEntries(HEV.map(e=>[e.id,e]));
function upcoming(c,maxAhead){const now=nowIdx();return HEV.filter(e=>!hevDone()[e.id]&&mIdx(e.y,e.m)>now&&mIdx(e.y,e.m)-now<=(maxAhead||6)).filter(e=>!c||!e.reg||e.reg.includes(c.prov)||Math.random()<0.35);}
function upcomingEventHint(c){const L=upcoming(c,7);if(!L.length)return null;const e=L.sort((a,b)=>mIdx(a.y,a.m)-mIdx(b.y,b.m))[0];return e.hint;}
// 주막·시장 대화에 조짐이 섞인다
{const _ru=rumor;rumor=function(c,npc){const h=upcomingEventHint(c);if(h&&Math.random()<0.5)return[h,'event'];return _ru(c,npc);};}
// 매달: 사건 줄 세우기 · 정보부대 한 달 전 보고 · 반란 진압
const HEV_Q=[];
function hevMonthly(){const now=nowIdx();for(const e of HEV){const i=mIdx(e.y,e.m);if(hevDone()[e.id])continue;if(i<=now&&now-i<=2){hevDone()[e.id]=1;HEV_Q.push(e);}else if(i<now-2)hevDone()[e.id]=1;
    if(i-now===1&&typeof corpsMen==='function'&&corpsMen('intel')>0)G.news.push(`!정보부대 보고: 다음 달 「${e.n}」의 조짐이 뚜렷합니다. ${e.brief}`);}
  revoltMonthly();}
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{if(G&&G.p)hevMonthly();}catch(e){console.error(e);}};}
// 1207 설계3 C-023: 회차(epoch) 표 — 엔딩 뒤 「처음으로」·새 게임·불러오기에서 올리면 이전 회차의 줄선 사건이 더는 실행되지 않는다
let HEV_EPOCH=0;
function hevAbort(){HEV_EPOCH++;HEV_Q.length=0;try{if(UI)UI._evBusy=false;}catch(e){}}
window.hevAbort=hevAbort;
async function runEvents(){const ep=HEV_EPOCH;while(HEV_Q.length&&ep===HEV_EPOCH){const e=HEV_Q.shift();window.HEV_CUR1207=e;/*1207 C-024*/try{sfx('gong');await say(`【${e.y}년 ${e.m}월 · ${e.n}】 ${e.brief}`);if(ep!==HEV_EPOCH)return;await e.fx();}catch(err){console.error(err);}}}
{const _pd=passDays;passDays=async function(d){const ep=HEV_EPOCH;await _pd(d);if(ep!==HEV_EPOCH)return;if(HEV_Q.length&&!UI._evBusy){UI._evBusy=true;try{await runEvents();}finally{if(ep===HEV_EPOCH)UI._evBusy=false;}}};}
{const _ss=showScreen;showScreen=function(s){if(s==='title')hevAbort();return _ss.apply(this,arguments);};}
{const _ls=loadSlot;loadSlot=function(){hevAbort();return _ls.apply(this,arguments);};}
// 게임을 시작할 때: 지난 사건은 넘기고, 앞으로 올 큰 사건을 간단히 알려 준다
function eraBriefing(){const now=nowIdx();const L=HEV.filter(e=>mIdx(e.y,e.m)>=now).sort((a,b)=>mIdx(a.y,a.m)-mIdx(b.y,b.m)).slice(0,10);
  openWin('이 시대에 일어날 큰 사건',`<p class="sub">${G.y}년 ${G.m}월 · ${reignLabel()}. 앞으로 이런 일들이 일어난다. 사건이 다가오면 주막·시장 사람들의 이야기에서 조짐을 들을 수 있고, 정보부대가 있으면 한 달 전에 보고가 올라온다. 사건마다 어느 편에 설지 고를 수 있다.</p>
   <table class="tbl">${L.map(e=>`<tr><td style="white-space:nowrap"><b>${e.y}년 ${e.m}월</b></td><td><b>${e.n}</b><br><small>${e.brief}</small></td></tr>`).join('')}</table>
   ${G.y>=1890&&G.y<1895?'<p class="note">동학농민운동: 「조선 관직」 편(토벌로 벼슬)과 「동학 관직」 편(교도 → 접주 → 대접주 → 도접주 → 농민군 대장) 중 하나를 골라 오를 수 있다. 전라·충청 고을의 동학 접주를 만나 입도할 수도 있다.</p>':''}`);}
{const _sg=startGame;startGame=function(...a){hevAbort();const r=_sg.apply(this,a);try{const now=nowIdx();for(const e of HEV)if(mIdx(e.y,e.m)<now)hevDone()[e.id]=1;}catch(e){}return r;};}
{const _in=intro;intro=async function(){await _in();try{eraBriefing();}catch(e){console.error(e);}};}
// 나라정보에서 다시 볼 수 있게
{const _pm=peopleMenu;peopleMenu=function(){_pm();const nat=COMMAND_DOM.nation;if(nat&&!nat.querySelector('.ev-btn')){const b=commandButton('시대의 큰 사건',()=>eraBriefing());b.classList.add('ev-btn');const pol=nat.querySelector('.pol-btn');pol?pol.after(b):nat.prepend(b);}};}
// 동학 농민군은 동학 편이면 적이 아니다
{const _ca=canAttack;canAttack=function(t){if(t.owner==='donghak'||t.owner==='rebel'){if(t.owner==='donghak'&&dh().r)return{ok:0,warn:'같은 동학 농민군의 고을이다.'};return{ok:1};}return _ca(t);};}
