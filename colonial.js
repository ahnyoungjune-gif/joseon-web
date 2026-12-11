/* 조선입지전 — 일제강점기 (1910~1945): 시작 시대 · 총독부와 독립운동 · 큰 사건 · 지도 변화 · 광복 */
'use strict';
ERAS.push({id:'colonial',n:'일제강점기',y:1910,m:9,desc:'1910년 경술국치. 나라가 일본에 넘어갔다. 장사로 살아남을지, 독립운동에 몸을 던질지 — 1945년 광복까지 살아남자.'});
function colonial(){return G&&(G.era==='colonial'||G.colonial)&&!G.liberated&&(G.y>1910||(G.y===1910&&G.m>=8));}
/* ---------- 이름: 소련군 · 경성 · 봉천 ---------- */
try{const T=THREATS.russia;if(T){const n0=T.n;Object.defineProperty(T,'n',{get(){return G&&G.y>=1922?'소련군':n0;},configurable:true});Object.defineProperty(T,'sym',{get(){return G&&G.y>=1922?'蘇':'露';},configurable:true});}}catch(e){}
const KK_RENAME={hanyang:'경성',gyeongseong:'나남',shenyang:'봉천',haesamwi:'블라디보스토크',edo:'도쿄',lushun:'뤼순'};
function kkRename(){if(!G||!G.cities)return;if(!G.oldNames){G.oldNames={};for(const[id,n]of Object.entries(KK_RENAME))if(G.cities[id]){G.oldNames[id]=G.cities[id].name;G.cities[id].name=n;}}}
function kkRestore(){if(!G||!G.oldNames)return;for(const[id,n]of Object.entries(G.oldNames))if(G.cities[id])G.cities[id].name=id==='hanyang'?'서울':n;G.oldNames=null;}
/* ---------- 총독과 독립운동 인물 ---------- */
OFFICIAL_ERAS.push(
 {from:1910.66,p:{조선총독:'데라우치 마사타케',정무총감:'야마가타 이사부로','임시정부 수반':'(아직 없음)','대한독립군 사령관':'홍범도'},cab:1},
 {from:1916.8,p:{조선총독:'하세가와 요시미치'}},
 {from:1919.25,p:{'임시정부 수반':'이승만 (대통령)','임시정부 내무총장':'안창호','북로군정서 총사령관':'김좌진'}},
 {from:1919.66,p:{조선총독:'사이토 마코토',정무총감:'미즈노 렌타로'}},
 {from:1925.25,p:{'임시정부 수반':'박은식 (대통령)'}},
 {from:1926.9,p:{'임시정부 수반':'김구 (국무령)'}},
 {from:1927.3,p:{조선총독:'야마나시 한조'}},{from:1929.66,p:{조선총독:'사이토 마코토'}},
 {from:1931.5,p:{조선총독:'우가키 가즈시게','한인애국단 단장':'김구'}},
 {from:1936.66,p:{조선총독:'미나미 지로'}},
 {from:1940.7,p:{'임시정부 수반':'김구 (주석)','한국광복군 총사령관':'지청천'}},
 {from:1942.4,p:{조선총독:'고이소 구니아키','조선의용대·광복군 부사령관':'김원봉'}},
 {from:1944.6,p:{조선총독:'아베 노부유키'}});
const KK_POST_YRS={'임시정부 수반':[1919.25,1945.7],'임시정부 내무총장':[1919.25,1921],'북로군정서 총사령관':[1919.6,1921.5],'대한독립군 사령관':[1919.5,1921.5],'한인애국단 단장':[1931.5,1945.7],'한국광복군 총사령관':[1940.7,1945.9],'조선의용대·광복군 부사령관':[1942.4,1945.9]};
function kkPosts(){const y=eraYear();return[['조선총독부',['조선총독','정무총감']],['독립운동',Object.keys(KK_POST_YRS).filter(k=>y>=KK_POST_YRS[k][0]&&y<KK_POST_YRS[k][1])]];}
// 일제강점기에는 대한제국 내각 자리를 지운다
{const _on=officialsNow;officialsNow=function(){const r=_on();if(colonial()){const keep=new Set(kkPosts().flatMap(x=>x[1]));for(const k of Object.keys(r.p))if(!keep.has(k))delete r.p[k];}return r;};}
// 고을이 누구 땅인지: 강점기엔 조선총독부, 광복 뒤엔 해방 조선
{const _nn=nationName;nationName=function(id){if(G&&G.liberated&&id==='joseon')return'해방 조선';if(G&&G.y>=1910&&id==='japan')return'일본 제국';if(G&&G.y>=1912&&id==='china')return'중화민국';return _nn(id);};}
// 시대에 맞는 위협 이름: 여진족 → 후금군 → 마적, 왜구 → 해적
try{const J=THREATS.jurchen;Object.defineProperty(J,'n',{get(){const y=G?G.y:1500;return y<1616?'여진족':y<1680?'후금 기병':'마적';},configurable:true});Object.defineProperty(J,'sym',{get(){const y=G?G.y:1500;return y<1616?'女':y<1680?'金':'馬';},configurable:true});
  const W=THREATS.wako;Object.defineProperty(W,'n',{get(){return G&&G.y>=1640?'해적':'왜구';},configurable:true});Object.defineProperty(W,'sym',{get(){return G&&G.y>=1640?'海':'倭';},configurable:true});}catch(e){}
{const _pw=politicsWin;politicsWin=function(tab){if(!colonial())return _pw(tab);const save=POSTS_NEW.splice(0,POSTS_NEW.length,...kkPosts());try{_pw(tab);}finally{POSTS_NEW.splice(0,POSTS_NEW.length,...save);}
  try{const w=$('#win');const top=w&&w.querySelector('.rt-target');if(top){const I=indep();top.innerHTML=`통치: <b>조선총독부</b> · ${reignLabel()} · 내 독립운동 공로 <b>${I.pts}</b> (${IND_RANKS[I.r]||'없음'})${G.p.collab?` · <span style="color:#a33">친일 행적 ${G.p.collab}</span>`:''}`;}}catch(e){}};}
{const _kn=kingNow;kingNow=function(){if(colonial()){const{p}=officialsNow();return{n:p.조선총독||'조선총독',t:'조선총독'};}return _kn();};}
{const _rl=reignLabel;reignLabel=function(){if(colonial()&&!G.king)return`일제강점 ${G.y-1909}년`;if(G&&G.liberated&&!G.king)return`광복 ${G.y-1944}년`;return _rl();};}
// 1910년 '국권 상실' 끝맺음은 일제강점기에서 시작한 게임에는 오지 않는다 (광복까지 이어진다)
{const _y=yearly;yearly=function(){_y();if(G&&(G.era==='colonial'||G.colonial))G.flags.endLost=0;};}
/* ---------- 독립운동 공로 ---------- */
const IND_RANKS=['','독립운동 동조자','연락원','지부장','독립군 장교','임시정부 요인'];
function indep(){const p=G.p;if(!p.ind)p.ind={pts:0,r:0};return p.ind;}
function indUp(pts,msg){const I=indep();I.pts+=pts;const need=[0,5,20,45,80,130];let r=I.r;while(r<5&&I.pts>=need[r+1])r++;if(r>I.r){I.r=r;G.news.push(`!독립운동 안에서 「${IND_RANKS[r]}」이 되었다`);}if(msg)G.news.push(msg);}
/* ---------- 시작: 나라 잃은 지도 ---------- */
{const _sg=startGame;startGame=function(...a){const r=_sg.apply(this,a);try{if(G.era==='colonial'){G.colonial=1;G.flags.noGwageo=1;for(const c of Object.values(G.cities))if(c.nation==='joseon'){c.owner='japan';c.mind=clamp((c.mind||50)-15,0,100);}kkRename();if(HEX)hexOwners(true);
    kkGarrison();G.p.rank=0;}}catch(e){console.error(e);}return r;};}
// 조선 주둔 일본군: 용산(경성) 20사단 · 나남 19사단 — 광복까지 늘 그 자리에 있다
Object.assign(CJ_SITE,{yongsan:[126.97,37.53,'용산'],nanam:[129.67,41.72,'나남'],bongo:[130.05,42.95,'봉오동'],cheongsan:[128.95,42.55,'청산리'],gando:[129.45,42.85,'간도 용정'],sh_park:[121.48,31.27,'상하이'],p38s:[126.98,37.52,'서울'],p38n:[125.76,39.03,'평양']});
function kkGarrison(){cjPut('jparmy','kk_yongsan','yongsan',9000);cjPut('jparmy','kk_nanam','nanam',9000);}
// 임시정부 자리: 해마다 옮겨 다닌 길을 지도에 표시
const KK_GOV=[[1919.3,121.47,31.23,'상하이'],[1932.4,120.16,30.27,'항저우'],[1937.9,112.94,28.23,'창사'],[1938.6,113.26,23.13,'광저우'],[1938.9,109.41,24.33,'류저우'],[1939.4,106.67,29.03,'치장'],[1940.7,106.55,29.56,'충칭']];
function kkGovAt(){const y=eraYear();let g=null;for(const x of KK_GOV)if(y>=x[0])g=x;return g;}
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(!G||!G.p||UI.mode==='world')return r;const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;const k=1/CAM.z;
   g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);
   // 대한민국 임시정부
   const gv=(G.colonial||G.era==='colonial')&&!G.liberated?kkGovAt():null;if(gv){const x=wx(gv[1]),y=wy(gv[2]);const s=Math.max(7,12*k*CAM.z/3)*k*3;g.fillStyle='rgba(20,14,10,.6)';g.beginPath();g.ellipse(x,y+1*k,6*k,2*k,0,0,7);g.fill();
     g.strokeStyle='#3a2a1a';g.lineWidth=1*k;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-16*k);g.stroke();g.fillStyle='#fff';g.fillRect(x,y-16*k,11*k,7.5*k);g.strokeStyle='#555';g.lineWidth=0.3*k;g.strokeRect(x,y-16*k,11*k,7.5*k);
     g.fillStyle='#c8102e';g.beginPath();g.arc(x+5.5*k,y-12.25*k,2*k,Math.PI,0);g.fill();g.fillStyle='#003478';g.beginPath();g.arc(x+5.5*k,y-12.25*k,2*k,0,Math.PI);g.fill();
     g.font=`700 ${10*k}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='top';const t=`대한민국 임시정부 (${gv[3]})`;const tw=g.measureText(t).width;g.fillStyle='rgba(30,20,14,.85)';g.fillRect(x-tw/2-3*k,y+3*k,tw+6*k,12*k);g.fillStyle='#ffe2a0';g.fillText(t,x,y+4.5*k);}
   // 3·1 운동: 고을마다 만세 물결 (1919년 3~4월)
   const y=eraYear();if(G.flags.kk31&&y>=1919.15&&y<1919.4){const t=performance.now()/1000;for(const c of Object.values(G.cities)){if(c.nation!=='joseon')continue;const[x,yy]=cityXY(c);const b=Math.abs(Math.sin(t*3+x))*3*k;
       g.strokeStyle='#3a2a1a';g.lineWidth=0.7*k;for(const o of[-6,6]){g.beginPath();g.moveTo(x+o*k,yy-4*k);g.lineTo(x+o*k,yy-14*k-b);g.stroke();g.fillStyle='#fff';g.fillRect(x+o*k,yy-14*k-b,6*k,4*k);g.fillStyle='#c8102e';g.beginPath();g.arc(x+o*k+3*k,yy-12*k-b,1.2*k,Math.PI,0);g.fill();g.fillStyle='#003478';g.beginPath();g.arc(x+o*k+3*k,yy-12*k-b,1.2*k,0,Math.PI);g.fill();}
       if(CAM.z>2.5){g.font=`700 ${8*k}px "Gowun Batang",serif`;g.fillStyle='#fff3c0';g.textAlign='center';g.fillText('만세!',x,yy-18*k-b);}}}
   // 38선 (1945년 8월 이후)
   if(G.liberated&&y<1950){g.strokeStyle='rgba(200,30,30,.85)';g.lineWidth=1.6*k;g.setLineDash([5*k,3*k]);g.beginPath();g.moveTo(wx(124.4),wy(38));g.lineTo(wx(129.2),wy(38));g.stroke();g.setLineDash([]);g.font=`700 ${10*k}px "Gowun Batang",serif`;g.fillStyle='#ffd0d0';g.textAlign='left';g.fillText('북위 38도선',wx(124.5),wy(38)-10*k);}
   g.restore();}catch(e){console.error(e);}return r;};}
/* ---------- 큰 사건 (1910~1945) ---------- */
function kc(){return Object.values(G.cities).filter(c=>c.nation==='joseon');}
function kfx(fx){cityFx(kc().map(c=>c.id),fx);}
function kkTake(ids,owner){for(const id of ids){const c=G.cities[id];if(c&&c.owner!=='player')c.owner=owner;}if(HEX)hexOwners(true);}
async function kkChoice(text,opts){return ask(text,opts);}
async function jailRisk(p){if(Math.random()<p){G.p.sta=Math.max(5,G.p.sta-40);await say('헌병에게 붙잡혀 서대문 형무소에 갇혔다... 한 달 뒤 풀려났지만 몸이 상했다. (체력 -40)');await passDays(30);return true;}return false;}
const KK_EVENTS=[
 {id:'kk_hoesa',y:1910,m:12,reg:null,n:'회사령',brief:'조선인이 회사를 세우려면 조선총독의 허가를 받아야 한다.',hint:'총독부가 회사를 차리려면 허가를 받으라는 영을 낸다는구먼. 장사 길이 막히겠소.',
  fx:async()=>{kfx({biz:-4});if(G.p.collab){G.p.money+=300;}G.news.push('!회사령: 조선인 회사 설립은 총독 허가제가 되었다 (조선 고을 상업 -4)');}},
 {id:'kk_105',y:1911,m:10,reg:['평안','경기'],n:'105인 사건',brief:'총독 암살 모의를 꾸며 내 신민회 사람들을 잡아들인다.',hint:'평안도 학교 선생들이 줄줄이 잡혀간다는 소문이오. 신민회가 위험하다더군.',
  fx:async()=>{kfx({mind:-3});G.news.push('!105인 사건: 신민회 회원 600여 명이 잡혀가고 105명이 기소되었다. 신민회가 무너졌다');if(indep().r>=1){await jailRisk(0.3);}}},
 {id:'kk_land',y:1912,m:8,reg:null,n:'토지 조사 사업',brief:'토지 조사령. 기한 안에 신고하지 않은 땅은 총독부와 동양척식주식회사로 넘어간다.',hint:'땅을 신고하라는데, 글 모르는 농민들은 어찌하란 말이오.',
  fx:async()=>{kfx({mind:-5,agri:-2});G.news.push('!토지 조사 사업 시작: 신고하지 않은 땅이 총독부 차지가 된다 (민심 -5)');}},
 {id:'kk_31',y:1919,m:3,d:1,reg:null,n:'3·1 운동',brief:'민족 대표 33인이 독립 선언서를 낭독하고, 온 나라에서 "대한 독립 만세"가 울려 퍼진다.',hint:'고종 황제 인산일(장례)에 맞춰 무슨 일이 있을 거라는 말이 돈다오. 태극기를 몰래 만든다더군.',
  fx:async()=>{G.flags.kk31=1;kfx({mind:12});const k=await kkChoice('파고다 공원에서 독립 선언서가 낭독되고, 거리마다 태극기를 든 사람들이 "대한 독립 만세!"를 외친다. 어떻게 할까?',['만세 행렬에 함께한다','몰래 태극기와 선언서를 찍어 나른다','멀리서 지켜본다',...(G.p.collab?['헌병대에 협조한다']:[])]);
   if(k===0){indUp(15);G.p.fame+=40;await say('목이 터져라 만세를 불렀다. 앞줄의 학생이 쓰러졌다... (독립운동 공로 +15 · 명성 +40)');await jailRisk(0.35);}
   else if(k===1){indUp(12);const m=Math.min(G.p.money,200);G.p.money-=m;await say(`밤새 등사기를 돌려 선언서를 찍어 고을마다 날랐다. (${m}냥 씀 · 공로 +12)`);await jailRisk(0.15);}
   else if(k===3){G.p.collab=(G.p.collab||0)+20;G.p.notor+=30;G.p.money+=800;await say('헌병대에 이름을 넘겼다. 800냥을 받았다. 사람들의 눈빛이 달라졌다... (악명 +30)');}
   G.news.push('!3·1 운동: 서울과 온 나라에서 만세 시위가 일어났다. 일제는 총칼로 짓눌렀다 (제암리 학살 · 유관순 순국)');}},
 {id:'kk_imsi',y:1919,m:4,d:11,reg:null,n:'대한민국 임시정부 수립',brief:'상하이 프랑스 조계에서 대한민국 임시정부가 세워진다. 국호 대한민국, 민주 공화제.',hint:'상하이에서 나라를 다시 세운다는 소식이 있소. 연통제로 국내와 연락한다더군.',
  fx:async()=>{kfx({mind:4});G.news.push('!대한민국 임시정부가 상하이에서 세워졌다 (지도에 표시)');if(indep().r>=1){const m=Math.min(G.p.money,500);if(m>0){const k=await kkChoice(`임시정부에 독립 자금을 보낼까? (${m}냥)`,['보낸다','그만둔다']);if(k===0){G.p.money-=m;indUp(Math.ceil(m/50));await say('연통제 비밀 통로로 자금을 보냈다.');}}}}},
 {id:'kk_munhwa',y:1919,m:9,reg:['경기'],n:'강우규 의거 · 문화 통치',brief:'새 총독 사이토가 서울역에 내리자 65세 강우규가 폭탄을 던진다. 일제는 "문화 통치"로 바꾼다고 내세운다.',hint:'새 총독이 온다는데 서울역에 경비가 삼엄하오.',
  fx:async()=>{kfx({safe:-2,edu:3});G.news.push('!강우규 의거 뒤 사이토 총독이 문화 통치를 내세웠다. 헌병 경찰이 보통 경찰로 바뀌었으나 경찰 수는 오히려 늘었다 (이듬해 한글 신문 창간)');}},
 {id:'kk_bongo',y:1920,m:6,d:7,reg:['함경'],n:'봉오동 전투',brief:'홍범도의 대한독립군이 만주 봉오동 골짜기로 일본군을 끌어들여 크게 무찌른다.',hint:'두만강 건너 독립군이 국경 헌병대를 친다더군. 일본군이 쫓아 들어간다오.',
  fx:async()=>{cjPut('indep','kk_ind1','bongo',1400,mIdx(1920,9));await kkFight('bongo','봉오동 전투',900,1400);kfx({mind:5});G.news.push('!봉오동 전투: 홍범도·최진동의 독립군이 일본군을 크게 이겼다');}},
 {id:'kk_cheongsan',y:1920,m:10,d:21,reg:['함경'],n:'청산리 대첩',brief:'김좌진의 북로군정서와 홍범도 부대가 청산리 백운평·어랑촌에서 엿새 동안 일본군을 무찌른다.',hint:'일본군 대부대가 간도로 들어간다는구먼. 독립군이 백두산 쪽 숲으로 옮겨 간다오.',
  fx:async()=>{cjPut('indep','kk_ind2','cheongsan',2500,mIdx(1921,1));cjPut('jparmy','kk_gando','gando',6000,mIdx(1921,3));await kkFight('cheongsan','청산리 전투',4000,2500);kfx({mind:6});G.news.push('!청산리 대첩: 독립군이 엿새 동안 10여 차례 싸워 일본군을 크게 이겼다');}},
 {id:'kk_gyeongsin',y:1920,m:11,reg:['함경'],n:'경신참변',brief:'독립군에게 진 일본군이 보복으로 간도의 조선인 마을을 불태우고 수많은 사람을 죽인다.',hint:'',
  fx:async()=>{kfx({mind:-4});G.news.push('!경신참변: 일본군이 간도의 조선인 마을을 짓밟았다. 독립군은 북쪽 밀산으로 옮겨 간다');}},
 {id:'kk_sanmi',y:1920,m:12,reg:['전라','경상','충청'],n:'산미 증식 계획',brief:'쌀을 더 거두어 일본으로 실어 간다. 쌀 생산은 늘지만 조선 사람이 먹을 쌀은 줄어든다.',hint:'군산·목포 부두에 쌀가마가 산더미요. 그런데 우리 밥상엔 조밥뿐이오.',
  fx:async()=>{kfx({agri:4,mind:-4});G.news.push('!산미 증식 계획: 쌀이 일본으로 실려 나간다 (조선 고을 농업 +4 · 민심 -4)');}},
 {id:'kk_kanto',y:1923,m:9,reg:null,n:'관동 대지진 · 조선인 학살',brief:'도쿄 일대에 큰 지진이 나자 "조선인이 우물에 독을 탔다"는 헛소문이 퍼지고 수많은 조선인이 학살된다.',hint:'',
  fx:async()=>{kfx({mind:-6});G.news.push('!관동 대지진: 헛소문 속에 일본 자경단이 조선인 수천 명을 학살했다');}},
 {id:'kk_610',y:1926,m:6,d:10,reg:['경기'],n:'순종 인산일 · 6·10 만세 운동',brief:'마지막 황제 순종의 장례 날, 학생들이 격문을 뿌리며 만세를 부른다.',hint:'순종 황제께서 승하하셨소. 인산일에 학생들이 뭔가 준비한다더군.',
  fx:async()=>{kfx({mind:4});G.news.push('!6·10 만세 운동: 순종 인산일에 학생들이 만세를 불렀다');if(indep().r>=1){indUp(4);}}},
 {id:'kk_singan',y:1927,m:2,reg:null,n:'신간회 창립',brief:'민족주의자와 사회주의자가 손잡고 가장 큰 민족 운동 단체 신간회를 세운다.',hint:'좌우가 손을 잡는다는 이야기가 있소. 이상재 선생이 앞장선다더군.',
  fx:async()=>{kfx({mind:3,edu:2});G.news.push('!신간회가 세워졌다. 전국에 지회 140여 곳');}},
 {id:'kk_gwangju',y:1929,m:11,d:3,reg:['전라'],n:'광주 학생 항일 운동',brief:'통학 열차 안 일본인 학생의 희롱에서 시작된 싸움이 전국 학생 시위로 번진다.',hint:'광주 통학 열차에서 조선 학생과 일본 학생이 자주 부딪친다오.',
  fx:async()=>{const c=G.cities.gwangju;if(c)c.mind=clamp(c.mind+8,0,100);kfx({mind:2});G.news.push('!광주 학생 항일 운동이 전국으로 번졌다. 3·1 운동 뒤 가장 큰 민족 운동이다');}},
 {id:'kk_manchu',y:1931,m:9,d:18,reg:['평안','함경'],n:'만주 사변',brief:'일본 관동군이 류타오후 철길을 스스로 폭파하고 만주를 침략한다. 이듬해 괴뢰 만주국을 세운다.',hint:'봉천 쪽에 일본 관동군이 몰려든다는구먼.',
  fx:async()=>{kkTake(['shenyang','liaoyang','kaiyuan','jilin','jinzhou','hetuala','ningguta','lushun'],'japan');G.news.push('!만주 사변: 일본이 만주를 차지했다 (지도에서 만주가 일본 색으로 바뀐다)');}},
 {id:'kk_bongchang',y:1932,m:1,d:8,reg:null,n:'이봉창 의거',brief:'한인 애국단 이봉창이 도쿄 사쿠라다몬 앞에서 일왕의 마차에 수류탄을 던진다.',hint:'',
  fx:async()=>{G.news.push('!이봉창 의거: 일왕 암살은 실패했지만 일본 본토를 뒤흔들었다');}},
 {id:'kk_yoon',y:1932,m:4,d:29,reg:null,n:'윤봉길 의거',brief:'한인 애국단 윤봉길이 상하이 훙커우 공원의 일본군 전승 기념식장에 폭탄을 던진다. 중국이 임시정부를 돕기 시작한다.',hint:'',
  fx:async()=>{kfx({mind:6});G.news.push('!윤봉길 의거: 훙커우 공원에서 일본군 수뇌부가 쓰러졌다. 임시정부는 항저우로 옮긴다');if(indep().r>=2)indUp(6);}},
 {id:'kk_son',y:1936,m:8,d:9,reg:null,n:'손기정 마라톤 우승 · 일장기 말소 사건',brief:'베를린 올림픽 마라톤에서 손기정이 우승한다. 신문이 사진 속 가슴의 일장기를 지워 정간당한다.',hint:'',
  fx:async()=>{kfx({mind:5});G.news.push('!손기정이 베를린 올림픽 마라톤에서 우승했다. 일장기 말소 사건으로 신문이 정간되었다');}},
 {id:'kk_sino',y:1937,m:7,d:7,reg:null,n:'중일 전쟁',brief:'루거우차오 사건을 구실로 일본이 중국 본토를 침략한다. 조선은 전쟁 물자를 대는 병참 기지가 된다.',hint:'',
  fx:async()=>{kkTake(['beijing','tianjin','shanhai','baoding','datong','taiyuan','jinan','laizhou','dengzhou','nanjing','suzhou','hangzhou','yangzhoufu'],'japan');kfx({mind:-3});G.news.push('!중일 전쟁: 일본군이 베이징·상하이·난징을 차지했다 (난징 대학살)');}},
 {id:'kk_mobil',y:1938,m:4,reg:null,n:'국가 총동원법 · 조선어 교육 폐지',brief:'사람과 물자를 전쟁에 끌어간다. 학교에서 조선어를 가르치지 못하게 한다.',hint:'',
  fx:async()=>{kfx({mind:-5,edu:-4});kkTake(['xuzhou','wuchang','guangdong','kaifeng','anqing'],'japan');G.news.push('!국가 총동원법: 공출과 징용이 시작된다. 학교에서 조선어 수업이 사라졌다');}},
 {id:'kk_changssi',y:1940,m:2,reg:null,n:'창씨개명',brief:'조선 사람에게 일본식 성과 이름을 쓰라고 강요한다. 따르지 않으면 학교·관청에서 불이익을 준다.',hint:'',
  fx:async()=>{kfx({mind:-6});const k=await kkChoice('면사무소에서 일본식 이름을 지어 내라고 한다. 어떻게 할까?',['끝까지 버틴다 (불이익을 감수한다)','이름을 바꾸어 낸다']);if(k===0){indUp(3);G.p.money=Math.max(0,G.p.money-200);await say('창씨를 거부했다. 배급표가 끊기고 벌금을 물었다. (200냥 · 공로 +3)');}else{G.p.collab=(G.p.collab||0)+2;await say('어쩔 수 없이 이름을 고쳐 냈다. 가슴 한쪽이 무겁다.');}
   G.news.push('!창씨개명: 조선 사람의 성과 이름을 일본식으로 바꾸게 했다');}},
 {id:'kk_gbk',y:1940,m:9,d:17,reg:null,n:'한국광복군 창설',brief:'충칭의 임시정부가 정규군인 한국광복군을 세운다. 총사령관 지청천.',hint:'',
  fx:async()=>{G.news.push('!한국광복군이 충칭에서 창설되었다');if(indep().r>=3){const k=await kkChoice('임시정부가 광복군 장교로 와 달라고 한다. 갈까?',['광복군에 들어간다','지금 하는 일을 계속한다']);if(k===0){indUp(20);G.p.fame+=60;G.wars.japan=true;await say('광복군 장교가 되었다! 이제 일본군과 싸울 수 있다. (지도에서 일본군 고을을 칠 수 있다)');}}}},
 {id:'kk_pacific',y:1941,m:12,d:8,reg:null,n:'태평양 전쟁 · 임시정부 대일 선전 포고',brief:'일본이 진주만을 기습해 미국과 전쟁을 벌인다. 임시정부는 일본에 선전 포고를 한다.',hint:'',
  fx:async()=>{kfx({mind:-3});G.news.push('!태평양 전쟁이 일어났다. 대한민국 임시정부가 일본에 선전 포고를 했다');}},
 {id:'kk_hangeul',y:1942,m:10,reg:['함경','경기'],n:'조선어 학회 사건',brief:'우리말 큰사전을 만들던 조선어 학회 학자들을 잡아들인다.',hint:'',
  fx:async()=>{kfx({edu:-3,mind:-3});G.news.push('!조선어 학회 사건: 우리말 사전을 만들던 학자 33명이 잡혀갔다');}},
 {id:'kk_draft',y:1944,m:4,reg:null,n:'징병제 · 징용 · 공출',brief:'조선 청년을 일본군에 끌고 가고, 노동자를 탄광·공장으로 끌고 가며, 놋그릇과 쌀까지 빼앗는다.',hint:'',
  fx:async()=>{kfx({mind:-8,agri:-4});const a=army();const lost=Math.round((a.raw||0)*0.3);a.raw=Math.max(0,(a.raw||0)-lost);G.news.push(`!징병제가 실시되었다. 젊은이들이 전쟁터로 끌려간다${lost?` (내 장정 ${fmt(lost)}명이 끌려갔다)`:''}`);}},
 {id:'kk_liberation',y:1945,m:8,d:15,reg:null,n:'8·15 광복',brief:'일왕이 무조건 항복을 발표한다. 35년 만에 나라를 되찾았다. 그러나 북위 38도선 남북에 미군과 소련군이 들어온다.',hint:'일본이 신형 폭탄을 맞았다는 소문이 돌아요. 전쟁이 곧 끝난다는구먼.',
  fx:async()=>{G.liberated=1;G.wars.japan=false;for(const c of Object.values(G.cities)){if(c.nation==='joseon'&&c.owner==='japan')c.owner='joseon';if(c.nation==='china'&&c.owner==='japan')c.owner='china';}kkRestore();if(HEX)hexOwners(true);
   const T=threats();for(const t of T.slice())if(t.k==='jparmy')T.splice(T.indexOf(t),1);cjPut('russia','kk_soviet','p38n',8000);cjPut('usarmy','kk_us','p38s',7000);kfx({mind:25});
   G.news.push('!8·15 광복! 거리마다 태극기와 만세 소리. 38도선 북쪽엔 소련군, 남쪽엔 미군이 들어왔다');
   const I=indep();await say(`1945년 8월 15일. ${jo(G.p.name,'은')} 해방의 날을 맞았다.${I.pts>=80?' 독립운동에 바친 세월이 헛되지 않았다.':I.pts>=20?' 작은 힘이나마 보탠 보람이 있다.':G.p.collab>=20?' 그러나 친일의 이름표가 그를 따라다닌다.':''} 이제 새 나라를 세울 차례다. (이야기는 계속된다)`);}}];
// 사건 그림·효과음·설명 (그림이 없는 사건은 「호외」 신문 카드로 나온다)
Object.assign(EV_INFO,{
 kk_hoesa:['court','허가 없이 세운 회사는 해산당했다. 1920년에 신고제로 바뀌기 전까지 조선인 자본은 크게 자라지 못했다.'],
 kk_105:['tragic','데라우치 총독 암살 모의 사건을 조작해 안창호·양기탁·이승훈 등이 이끌던 비밀 결사 신민회를 무너뜨렸다. 모진 고문 끝에 105명이 유죄 판결을 받았다.'],
 kk_land:['court','1910년부터 1918년까지 진행된 토지 조사로 근대적 토지 소유가 정리되었으나, 신고 절차를 몰랐던 농민과 공동 소유지의 땅이 대거 총독부와 동양척식주식회사로 넘어갔다.'],
 kk_31:['revolt','1919년 3월 1일, 민족 대표 33인이 태화관에서 독립 선언서를 발표하고 탑골 공원에서 학생들이 선언서를 낭독했다. 석 달 동안 200만 명이 넘게 참여했고, 7,500여 명이 목숨을 잃었다.'],
 kk_imsi:['court','3·1 운동의 정신을 이어 국내외 여러 임시정부가 상하이에서 하나로 합쳐졌다. 「대한민국」이라는 나라 이름과 민주 공화제가 이때 정해졌다.'],
 kk_munhwa:['modern','1919년 9월 2일 강우규 의사가 남대문역(서울역)에서 사이토 총독에게 폭탄을 던졌다. 이후 일제는 한글 신문(동아일보·조선일보)을 허가하는 등 겉으로는 부드러운 문화 통치를 펼쳤다.'],
 kk_bongo:['war','1920년 6월, 홍범도의 대한독립군과 최진동의 군무도독부가 연합해 봉오동 골짜기에 일본군을 끌어들여 큰 승리를 거두었다. 독립군의 첫 대규모 승리다.'],
 kk_cheongsan:['war','1920년 10월 21일부터 엿새 동안 김좌진의 북로군정서와 홍범도의 연합 부대가 백운평·완루구·어랑촌 등에서 일본군과 싸워 크게 이겼다.'],
 kk_gyeongsin:['tragic','봉오동·청산리에서 진 일본군은 간도의 조선인 마을을 습격해 집과 학교, 교회를 불태우고 수천 명을 학살했다 (간도 참변).'],
 kk_sanmi:['court','1920년부터 일본의 쌀 부족을 메우려고 수리 시설과 품종을 늘렸다. 늘어난 양보다 더 많은 쌀이 일본으로 실려 나가 조선 사람들은 만주에서 들여온 잡곡으로 끼니를 이었다.'],
 kk_kanto:['tragic','1923년 9월 1일 관동 대지진 뒤 "조선인이 폭동을 일으킨다"는 헛소문 속에 일본 군경과 자경단이 조선인 6,000여 명을 학살한 것으로 알려진다.'],
 kk_610:['revolt','1926년 6월 10일 순종의 인산일에 학생들이 격문을 뿌리며 만세를 불렀다. 사회주의 계열의 계획은 사전에 발각되었지만 학생들이 시위를 이어 갔다.'],
 kk_singan:['court','1927년 2월, 비타협적 민족주의자와 사회주의자가 함께 세운 단체. 회장은 이상재. 1931년 해소될 때까지 광주 학생 항일 운동을 돕는 등 활발히 활동했다.'],
 kk_gwangju:['revolt','1929년 10월 나주역에서 일본인 학생이 조선인 여학생을 희롱한 일로 충돌이 일어났다. 11월 3일 광주에서 시작된 시위는 전국 194개 학교로 번졌다.'],
 kk_manchu:['modern','1931년 9월 18일 일본 관동군은 류타오후 철도 폭파 사건을 일으켜 만주를 점령하고, 1932년 3월 청의 마지막 황제 푸이를 앞세운 만주국을 세웠다.'],
 kk_bongchang:['modern','1932년 1월 8일, 김구가 이끄는 한인 애국단의 이봉창이 도쿄에서 일왕 히로히토가 탄 마차 행렬에 수류탄을 던졌다. 의거는 실패했으나 침체된 독립운동에 불을 붙였다.'],
 kk_yoon:['modern','1932년 4월 29일 상하이 훙커우 공원의 일왕 생일 겸 전승 축하식에서 윤봉길이 폭탄을 던져 일본군 사령관 등을 쓰러뜨렸다. 중국 국민당 정부가 임시정부를 적극 돕는 계기가 되었다.'],
 kk_son:['culture','1936년 8월 9일 베를린 올림픽 마라톤에서 손기정이 금메달, 남승룡이 동메달을 땄다. 동아일보와 조선중앙일보가 시상대 사진의 일장기를 지워 실어 정간되었다.'],
 kk_sino:['modern','1937년 7월 7일 루거우차오 사건으로 시작된 전쟁. 일본군은 그해 12월 난징을 점령하고 수많은 민간인을 학살했다. 조선은 대륙 침략의 병참 기지가 되었다.'],
 kk_mobil:['tragic','1938년 국가 총동원법과 제3차 조선 교육령으로 조선어가 선택 과목이 되었다가 사실상 사라졌다. 황국 신민 서사 암송과 신사 참배가 강요되었다.'],
 kk_changssi:['tragic','1940년 2월부터 6개월 안에 일본식 성(씨)을 정해 신고하게 했다. 신고하지 않은 사람은 자녀 입학 거부, 배급 제외 등 불이익을 받았다.'],
 kk_gbk:['war','1940년 9월 17일 충칭에서 창설된 임시정부의 정규군. 1942년 김원봉의 조선의용대 일부가 합류했고, 미국 OSS와 함께 국내 진공 작전을 준비하던 중 광복을 맞았다.'],
 kk_pacific:['modern','1941년 12월 7일(현지 시각) 일본이 하와이 진주만을 기습했다. 임시정부는 12월 10일 대일 선전 포고를 하고 광복군을 연합군과 함께 싸우게 했다.'],
 kk_hangeul:['tragic','1942년 10월 함흥 영생여고 학생의 일기를 빌미로, 「우리말 큰사전」을 만들던 조선어 학회 회원들이 잡혀갔다. 이윤재·한징이 옥중에서 숨졌다.'],
 kk_draft:['tragic','1944년부터 조선 청년을 징병했고, 국민 징용령으로 수십만 명을 탄광·공장·전쟁터로 끌고 갔다. 금속 공출로 놋그릇과 숟가락까지 빼앗았다.'],
 kk_liberation:['culture','1945년 8월 15일 정오, 일왕의 항복 방송이 나왔다. 감옥 문이 열리고 거리마다 태극기가 물결쳤다. 그러나 북위 38도선을 경계로 소련군과 미군이 들어와 나라는 남북으로 갈리게 된다.']});
const KK_PICS=new Set(['kk_31','kk_cheongsan','kk_yoon','kk_liberation']);
{const iEnd=HEV.length;for(const e of KK_EVENTS){HEV.push(e);HEVI[e.id]=e;}}
// 그림 없는 사건은 신문 「호외」로
{const _eo=evOf;evOf=function(e){const o=_eo(e);if(e.id&&e.id.startsWith('kk_')){if(!KK_PICS.has(e.id)){o.img=null;o.hoe=true;}o.tag=KK_PICS.has(e.id)?'역사의 큰 사건':'號外 · 호외';}return o;};}
// 독립군 (지도 위 주둔군)
THREATS.indep={n:'독립군',sym:'獨',col:'#b0302a',str:[300,1500],mix:{bow:.6,spear:.25,cav:.15},pow:1.3,speed:0.08};
{const _ei=enemyImg;enemyImg=function(T,cls){if(T&&T.key==='indep')return'e_garrison';return _ei(T,cls);};}
async function kkFight(site,title,jp,ind){const S=CJ_SITE[site];if(!cjPlayerNear(S[0],S[1])||cjMen()<50)return null;const k=await ask(`${S[2]}에서 독립군 ${fmt(ind)}명과 일본군 ${fmt(jp)}명이 맞붙는다! 내 군대가 가까이 있다.`,['독립군과 함께 싸운다','멀리서 지켜본다']);if(k!==0)return null;
  const ours=ourSquads();ours.push({key:'ally_ind',n:'독립군',cls:'bow',men:ind,pow:1.3,img:'u_gun'});const r=await hrBattle({title,kind:'일본군',bg:'field',ours,theirs:enemySquads({n:'일본군',mix:{bow:.7,shield:.15,cav:.15},pow:1.8,key:'jparmy'},jp)});applyOurLosses(r.ours);
  if(r.win){indUp(15);G.p.fame+=50;await say('독립군과 함께 일본군을 무찔렀다! (공로 +15 · 명성 +50)');}else{indUp(5);await say('일본군의 반격에 밀려났지만, 독립군은 숲으로 무사히 빠져나갔다. (공로 +5)');}return r;}
/* ---------- 시대의 흐름: 통치 방식에 따라 매달 조금씩 ---------- */
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{if(!colonial())return;const y=G.y;const cs=kc();for(const c of cs){if(c.owner!=='japan')continue;if(y<1920){c.safe=clamp(c.safe+0.3,0,100);c.mind=clamp(c.mind-0.4,0,100);}else if(y<1931){c.edu=clamp(c.edu+0.15,0,100);c.mind=clamp(c.mind-0.15,0,100);}else if(y>=1937){c.mind=clamp(c.mind-0.5,0,100);c.agri=clamp(c.agri-0.2,0,100);}}
   if(G.p.ind&&G.p.ind.r>=2&&Math.random()<0.08&&!G.p.collab){G.news.push('!일본 고등계 형사가 내 뒤를 캐고 다닌다는 말을 들었다. 조심해야 한다');}}catch(e){console.error(e);}};}
// 통치 시기 이름 (나라정보 위쪽)
function kkPeriod(){const y=eraYear();return y<1919.6?'무단 통치 (헌병 경찰)':y<1931.7?'문화 통치 (민족 분열 통치)':'민족 말살 통치 (전시 동원)';}
{const _er=eraBriefing;eraBriefing=function(){_er();try{if(!colonial())return;const s=document.querySelector('#win .sub');if(s)s.innerHTML=`${G.y}년 ${G.m}월 · ${reignLabel()} · <b>${kkPeriod()}</b>. 조선총독부가 다스린다. 독립운동에 힘을 보태면 「독립운동 공로」가 쌓이고, 일제에 협조하면 돈은 생기지만 친일의 이름이 남는다. 1945년 8월 15일 광복까지 살아남자.`;}catch(e){}};}
// 주막 소문
const KK_RUMORS=[[1910,['헌병이 칼을 차고 다니며 아무나 잡아간다오. 말조심하시오.','서간도에 신흥 강습소라는 학교가 생겼다지. 독립군을 기른다더군.','이회영 대감 형제가 전 재산을 팔아 만주로 떠났다는구먼.']],
 [1919,['상하이에 우리 정부가 섰다오! 연통제로 소식이 온다더군.','독립군이 두만강을 넘나든다는 소문이오.']],
 [1921,['신문에 한글이 다시 실린다오. 동아일보, 조선일보라던가.','쌀값이 올라 쌀은 일본 가고 우린 만주 조를 먹소.']],
 [1931,['만주에서 전쟁이 났소. 철도로 군인들이 끝없이 올라간다오.','상하이 공원에서 조선 청년이 일본 대장을 쓰러뜨렸다지 뭐요!']],
 [1937,['쇠붙이란 쇠붙이는 다 바치라니, 숟가락까지 내놓으라오.','학교에서 조선말을 쓰면 벌을 받는다지.','이름까지 바꾸라니... 조상 볼 낯이 없소.']],
 [1944,['청년들은 징병, 장정들은 징용, 처녀들까지... 세상이 어찌 되려는지.','일본이 전쟁에서 밀린다는 단파 방송을 들은 사람이 있다오. 쉿!']]];
{const _ru=rumor;rumor=function(c,npc){if(colonial()){let L=KK_RUMORS[0][1];for(const[y,l]of KK_RUMORS)if(G.y>=y)L=l;if(Math.random()<0.6)return[pick(L),'event'];}return _ru(c,npc);};}
// 불러온 저장: 이름 바꾸기 다시 맞추기
{const _lo=loadSlot;loadSlot=function(i){const r=_lo.apply(this,arguments);try{if(r&&G&&G.colonial&&!G.liberated&&!G.oldNames)kkRename();}catch(e){}return r;};}
// 일제강점기 사건은 나라를 잃은 게임에서만 일어난다 (다른 시대에서 왕이 되었거나 아직 1910년 전이면 건너뛴다)
{const _hm=hevMonthly;hevMonthly=function(){if(G&&!(G.colonial||G.era==='colonial'))for(const e of KK_EVENTS)hevDone()[e.id]=1;return _hm.apply(this,arguments);};}
{const _sg=startGame;startGame=function(...a){const r=_sg.apply(this,a);try{if(!(G.colonial||G.era==='colonial'))for(const e of KK_EVENTS)hevDone()[e.id]=1;}catch(e){}return r;};}
{const _en=ending;ending=function(title,text,cont){const p=_en.apply(this,arguments);try{if(title==='광복'){const b=document.getElementById('end-cont');if(b)b.textContent='새 나라에서 계속한다';}}catch(e){}return p;};}

{const _rf=refresh;refresh=function(){_rf();try{if(!colonial())return;const c=G.cities[G.p.city];if(c&&c.nation==='joseon'&&c.owner==='japan')$('#tb-place').textContent=`${c.name} (${c.prov} · 조선총독부 통치)`;}catch(e){}};}
