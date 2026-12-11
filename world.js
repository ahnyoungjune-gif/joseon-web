/* 조선입지전 — 세계 지도: 동아시아는 상세 지도 그대로, 그 바깥 세계는 넓은 칸 (1칸 ≈ 경도 1도) */
'use strict';
// 세계 물건
Object.assign(GOODS,{향신료:160,커피:80,설탕:50,모직:90,상아:350,보석:800,포도주:120});
{const _sb=stockBase;stockBase=function(c,g){const v=_sb(c,g);return['향신료','커피','설탕','모직','상아','보석','포도주'].includes(g)?Math.round(v*0.12):v;};}
const WN={
 eng:{n:y=>y>=1707?'영국':'잉글랜드',c:'#c8323c'},fra:{n:()=>'프랑스',c:'#3a5fc8'},spa:{n:y=>y<1479?'카스티야':'스페인',c:'#e0a020'},por:{n:()=>'포르투갈',c:'#2e8b57'},
 ned:{n:()=>'네덜란드',c:'#f07818'},ven:{n:()=>'베네치아',c:'#a0306a'},pap:{n:y=>y<1871?'교황령':'이탈리아',c:'#d8c890'},aus:{n:y=>y<1804?'신성로마제국':'오스트리아',c:'#c8c8c8'},
 pru:{n:y=>y<1701?'브란덴부르크':y<1871?'프로이센':'독일 제국',c:'#505868'},rus:{n:y=>y<1547?'모스크바 대공국':'러시아',c:'#606878'},swe:{n:()=>'스웨덴',c:'#4a90d0'},
 byz:{n:()=>'동로마',c:'#8a50a0'},ott:{n:()=>'오스만 제국',c:'#b03030'},mam:{n:()=>'맘루크 왕조',c:'#c08040'},per:{n:y=>y<1501?'티무르계':y<1736?'사파비 페르시아':'페르시아',c:'#2a9a8a'},
 tim:{n:y=>y<1507?'티무르 제국':'부하라 칸국',c:'#6a8a3a'},del:{n:y=>y<1526?'델리 술탄국':'무굴 제국',c:'#2a8a3a'},vij:{n:()=>'남인도 왕국',c:'#8aa040'},
 mal:{n:y=>y<1591?'송가이 제국':'말리 지역',c:'#a07030'},eth:{n:()=>'에티오피아',c:'#3a7a3a'},afr:{n:()=>'아프리카 왕국',c:'#7a6a40'},swa:{n:()=>'스와힐리 해안',c:'#5a8a8a'},
 sia:{n:()=>'시암 (아유타야)',c:'#d0a030'},mlk:{n:()=>'말라카 왕국',c:'#3a8ab0'},jav:{n:()=>'자와 왕국',c:'#5a7a3a'},bur:{n:()=>'버마',c:'#8a6aa0'},dvt:{n:()=>'대월',c:'#c86040'},
 azt:{n:()=>'아스테카',c:'#2aa080'},inc:{n:()=>'잉카',c:'#c0a020'},usa:{n:()=>'미국',c:'#3060b0'},mex:{n:()=>'멕시코',c:'#2a8a5a'},bra:{n:()=>'브라질',c:'#40a040'},arg:{n:()=>'아르헨티나',c:'#70b0e0'},
 haw:{n:()=>'하와이 왕국',c:'#e07080'},nat:{n:()=>'원주민',c:'#9a7a5a'},chg:{n:()=>'차가타이·카슈가르',c:'#8a7a3a'},qing:{n:()=>'청',c:'#7a4fa0'},kar:{n:()=>'토착 부족',c:'#9a8a6a'}};
// o: [연도, 주인] · f: 세워진 해 · g: 내놓는 물건 · dm: 많이 찾는 물건
const WCITIES=[
 {id:'london',n:'런던',lon:-0.1,lat:51.5,pop:60,port:1,rg:'europe',o:[[0,'eng']],g:['모직','포도주'],dm:['차','비단','도자기']},
 {id:'paris',n:'파리',lon:2.35,lat:48.85,pop:200,rg:'europe',o:[[0,'fra']],g:['포도주','모직'],dm:['비단','도자기','차']},
 {id:'lisbon',n:'리스본',lon:-9.14,lat:38.7,pop:60,port:1,rg:'europe',o:[[0,'por']],g:['포도주','설탕'],dm:['향신료','비단','도자기']},
 {id:'madrid',n:'마드리드',lon:-3.7,lat:40.4,pop:30,rg:'europe',o:[[0,'spa']],g:['포도주','은'],dm:['비단','도자기']},
 {id:'seville',n:'세비야',lon:-6,lat:37.4,pop:60,port:1,rg:'europe',o:[[0,'spa']],g:['은','포도주'],dm:['비단','향신료']},
 {id:'amsterdam',n:'암스테르담',lon:4.9,lat:52.37,pop:30,port:1,rg:'europe',o:[[0,'aus'],[1581,'ned']],g:['모직','보석'],dm:['차','도자기','향신료']},
 {id:'venice',n:'베네치아',lon:12.33,lat:45.44,pop:110,port:1,rg:'europe',o:[[0,'ven'],[1797,'aus'],[1866,'pap']],g:['보석','포도주'],dm:['향신료','비단']},
 {id:'rome',n:'로마',lon:12.5,lat:41.9,pop:50,rg:'europe',o:[[0,'pap']],g:['포도주'],dm:['비단']},
 {id:'vienna',n:'빈',lon:16.37,lat:48.2,pop:40,rg:'europe',o:[[0,'aus']],g:['모직'],dm:['커피','도자기']},
 {id:'berlin',n:'베를린',lon:13.4,lat:52.5,pop:10,rg:'europe',o:[[0,'pru']],g:['철','모직'],dm:['커피','차']},
 {id:'stockholm',n:'스톡홀름',lon:18.07,lat:59.33,pop:10,port:1,rg:'europe',o:[[0,'swe']],g:['철','구리','목재'],dm:['설탕','향신료']},
 {id:'moscow',n:'모스크바',lon:37.6,lat:55.75,pop:80,rg:'russia',o:[[0,'rus']],g:['모피','목재'],dm:['차','비단','설탕']},
 {id:'stpete',n:'상트페테르부르크',lon:30.3,lat:59.9,pop:40,port:1,f:1703,rg:'russia',o:[[0,'rus']],g:['모피','철'],dm:['차','도자기']},
 {id:'irkutsk',n:'이르쿠츠크',lon:104.3,lat:52.3,pop:5,f:1661,rg:'russia',o:[[0,'rus']],g:['모피'],dm:['차','쌀']},
 {id:'yakutsk',n:'야쿠츠크',lon:129.7,lat:62,pop:2,f:1632,rg:'russia',o:[[0,'rus']],g:['모피','금'],dm:['쌀','면포']},
 {id:'okhotsk',n:'오호츠크',lon:143.2,lat:59.4,pop:2,port:1,f:1647,rg:'russia',o:[[0,'rus']],g:['모피','건어물'],dm:['쌀','소금']},
 {id:'istanbul',n:'이스탄불',lon:28.97,lat:41.0,pop:200,port:1,rg:'mideast',o:[[0,'byz'],[1453,'ott']],g:['커피','보석'],dm:['비단','도자기','향신료']},
 {id:'cairo',n:'카이로',lon:31.2,lat:30.05,pop:300,rg:'africa',o:[[0,'mam'],[1517,'ott'],[1882,'eng']],g:['면포','설탕'],dm:['향신료','비단']},
 {id:'baghdad',n:'바그다드',lon:44.4,lat:33.3,pop:60,rg:'mideast',o:[[0,'tim'],[1508,'per'],[1534,'ott']],g:['보석','커피'],dm:['비단','차']},
 {id:'isfahan',n:'이스파한',lon:51.7,lat:32.65,pop:80,rg:'mideast',o:[[0,'per']],g:['보석','비단'],dm:['도자기','차']},
 {id:'aden',n:'아덴',lon:45.0,lat:12.8,pop:20,port:1,rg:'mideast',o:[[0,'afr'],[1538,'ott'],[1839,'eng']],g:['커피','향신료'],dm:['면포','쌀']},
 {id:'samarkand',n:'사마르칸트',lon:66.96,lat:39.65,pop:80,rg:'central',o:[[0,'tim'],[1868,'rus']],g:['비단','말'],dm:['차','도자기']},
 {id:'kabul',n:'카불',lon:69.2,lat:34.5,pop:30,rg:'central',o:[[0,'tim'],[1504,'del'],[1747,'per']],g:['말','보석'],dm:['차','소금']},
 {id:'kashgar',n:'카슈가르',lon:75.99,lat:39.47,pop:30,rg:'central',o:[[0,'chg'],[1759,'qing']],g:['말','보석'],dm:['차','비단']},
 {id:'delhi',n:'델리',lon:77.2,lat:28.6,pop:250,rg:'india',o:[[0,'del'],[1857,'eng']],g:['면포','보석','향신료'],dm:['은','말','차']},
 {id:'calicut',n:'캘리컷',lon:75.8,lat:11.25,pop:40,port:1,rg:'india',o:[[0,'vij'],[1792,'eng']],g:['향신료','면포'],dm:['은','도자기']},
 {id:'goa',n:'고아',lon:73.83,lat:15.5,pop:30,port:1,rg:'india',o:[[0,'vij'],[1510,'por']],g:['향신료','보석'],dm:['은','비단']},
 {id:'calcutta',n:'콜카타',lon:88.36,lat:22.57,pop:50,port:1,f:1690,rg:'india',o:[[0,'eng']],g:['면포','설탕','차'],dm:['은','모직']},
 {id:'colombo',n:'콜롬보',lon:79.86,lat:6.93,pop:20,port:1,rg:'india',o:[[0,'vij'],[1517,'por'],[1656,'ned'],[1796,'eng']],g:['향신료','보석','상아'],dm:['쌀','은']},
 {id:'ayutthaya',n:'아유타야',lon:100.5,lat:14.35,pop:150,port:1,rg:'sea',o:[[0,'sia']],g:['설탕','상아','목재'],dm:['도자기','비단']},
 {id:'hue',n:'후에',lon:107.6,lat:16.46,pop:30,port:1,rg:'sea',o:[[0,'dvt']],g:['설탕','쌀'],dm:['비단','인삼']},
 {id:'yangon',n:'양곤',lon:96.15,lat:16.8,pop:20,port:1,rg:'sea',o:[[0,'bur'],[1852,'eng']],g:['보석','목재','쌀'],dm:['면포','소금']},
 {id:'malacca',n:'말라카',lon:102.25,lat:2.2,pop:100,port:1,rg:'sea',o:[[0,'mlk'],[1511,'por'],[1641,'ned'],[1824,'eng']],g:['향신료','설탕'],dm:['도자기','비단','면포']},
 {id:'singapore',n:'싱가포르',lon:103.85,lat:1.29,pop:10,port:1,f:1819,rg:'sea',o:[[0,'eng']],g:['향신료','설탕'],dm:['차','비단']},
 {id:'batavia',n:'바타비아',lon:106.8,lat:-6.2,pop:40,port:1,rg:'sea',o:[[0,'jav'],[1619,'ned']],g:['향신료','커피','설탕'],dm:['도자기','은','차']},
 {id:'manila',n:'마닐라',lon:120.98,lat:14.6,pop:30,port:1,rg:'sea',o:[[0,'kar'],[1571,'spa'],[1898,'usa']],g:['설탕','은','담배'],dm:['비단','도자기']},
 {id:'timbuktu',n:'팀북투',lon:-3.0,lat:16.77,pop:50,rg:'africa',o:[[0,'mal']],g:['금','소금'],dm:['면포','말']},
 {id:'gondar',n:'곤다르',lon:37.47,lat:12.6,pop:30,rg:'africa',o:[[0,'eth']],g:['커피','금'],dm:['면포','소금']},
 {id:'zanzibar',n:'잔지바르',lon:39.2,lat:-6.16,pop:20,port:1,rg:'africa',o:[[0,'swa'],[1503,'por'],[1698,'swa'],[1890,'eng']],g:['상아','향신료'],dm:['면포','도자기']},
 {id:'luanda',n:'루안다',lon:13.2,lat:-8.8,pop:10,port:1,f:1576,rg:'africa',o:[[0,'por']],g:['상아','설탕'],dm:['면포','철']},
 {id:'capetown',n:'케이프타운',lon:18.4,lat:-33.9,pop:5,port:1,f:1652,rg:'africa',o:[[0,'ned'],[1806,'eng']],g:['포도주','상아'],dm:['쌀','차']},
 {id:'mexico',n:'테노치티틀란·멕시코',lon:-99.13,lat:19.43,pop:200,rg:'america',o:[[0,'azt'],[1521,'spa'],[1821,'mex']],g:['은','설탕'],dm:['비단','도자기']},
 {id:'cusco',n:'쿠스코',lon:-71.97,lat:-13.53,pop:100,rg:'america',o:[[0,'inc'],[1533,'spa'],[1821,'kar']],g:['은','금'],dm:['비단','철']},
 {id:'lima',n:'리마',lon:-77.04,lat:-12.05,pop:25,port:1,f:1535,rg:'america',o:[[0,'spa'],[1821,'kar']],g:['은'],dm:['비단','도자기']},
 {id:'havana',n:'아바나',lon:-82.38,lat:23.13,pop:30,port:1,f:1519,rg:'america',o:[[0,'spa']],g:['설탕','담배'],dm:['면포','쌀']},
 {id:'boston',n:'보스턴',lon:-71.06,lat:42.36,pop:15,port:1,f:1630,rg:'america',o:[[0,'eng'],[1776,'usa']],g:['목재','건어물'],dm:['차','설탕']},
 {id:'newyork',n:'뉴욕',lon:-74,lat:40.7,pop:20,port:1,f:1624,rg:'america',o:[[0,'ned'],[1664,'eng'],[1776,'usa']],g:['모피','목재'],dm:['차','비단','도자기']},
 {id:'quebec',n:'퀘벡',lon:-71.2,lat:46.8,pop:8,port:1,f:1608,rg:'america',o:[[0,'fra'],[1763,'eng']],g:['모피'],dm:['포도주','면포']},
 {id:'neworleans',n:'뉴올리언스',lon:-90.07,lat:29.95,pop:10,port:1,f:1718,rg:'america',o:[[0,'fra'],[1763,'spa'],[1803,'usa']],g:['면포','설탕'],dm:['차','소금']},
 {id:'sanfran',n:'샌프란시스코',lon:-122.42,lat:37.77,pop:5,port:1,f:1776,rg:'america',o:[[0,'spa'],[1821,'mex'],[1848,'usa']],g:['금','목재'],dm:['차','쌀']},
 {id:'rio',n:'리우데자네이루',lon:-43.2,lat:-22.9,pop:20,port:1,f:1565,rg:'america',o:[[0,'por'],[1822,'bra']],g:['설탕','커피','금'],dm:['면포','철']},
 {id:'buenosaires',n:'부에노스아이레스',lon:-58.38,lat:-34.6,pop:10,port:1,f:1580,rg:'america',o:[[0,'spa'],[1816,'arg']],g:['모피','말'],dm:['면포','차']},
 {id:'sydney',n:'시드니',lon:151.2,lat:-33.87,pop:5,port:1,f:1788,rg:'sea',o:[[0,'eng']],g:['모직','금'],dm:['차','설탕']},
 {id:'honolulu',n:'호놀룰루',lon:-157.86,lat:21.3,pop:10,port:1,rg:'america',o:[[0,'haw'],[1898,'usa']],g:['설탕','목재'],dm:['쌀','면포']}];
const WC=Object.fromEntries(WCITIES.map(c=>[c.id,c]));
const WRG={sea:'동남아시아',india:'인도',central:'중앙아시아',mideast:'중동',russia:'시베리아·러시아',europe:'유럽',africa:'아프리카',america:'아메리카'};
function wcs(){if(!G.wc)G.wc={};return G.wc;}
function wcState(id){const S=wcs();if(!S[id])S[id]={};return S[id];}
function wExists(c){return !c.f||G.y>=c.f;}
function wOwner(c){const s=wcState(c.id);if(s.owner)return s.owner;if(G.world&&G.world.includes(c.rg))return'player';let o=c.o[0][1];for(const[y,n]of c.o)if(G.y>=y)o=n;return o;}
function wOwnerName(c){const o=wOwner(c);if(o==='player')return nationName('player');const N=WN[o];return N?N.n(G.y):o;}
function wOwnerColor(c){const o=wOwner(c);return o==='player'?nationColor('player'):(WN[o]||{c:'#888'}).c;}
function wVisible(c){const s=wcState(c.id);if(s.vis||wOwner(c)==='player')return true;const v=s.seen;return v!=null&&v>=G.y*12+G.m;}
function wPop(c){return Math.round(c.pop*1000*(1+Math.max(0,G.y-1600)/250));}
function wGar(c){const o=wOwner(c);const west=['eng','fra','spa','por','ned','pru','rus','aus','swe','usa'].includes(o);return Math.round(c.pop*(west?60:35)*(1+Math.max(0,G.y-1650)/(west?90:200)));}

/* ---------- 세계 칸 ---------- */
const WM={PP:8,LON0:-180,LAT1:80};WM.R=WM.PP/Math.sqrt(3);WM.W=WM.PP;WM.V=1.5*WM.R;WM.cols=360;WM.rows=160;
let WHEX=null,WCACHE=null;const WCAM={x:0,y:0,z:0.5,init:false};
function wx2(lon){let l=lon;if(l<WM.LON0)l+=360;return(l-WM.LON0)*WM.PP;}function wy2(lat){return(WM.LAT1-lat)*WM.PP;}
function wxyToLonLat(x,y){return[WM.LON0+x/WM.PP,WM.LAT1-y/WM.PP];}
function whexCenter(c,r){return[WM.W*(c+0.5*(r&1)),WM.V*r];}
function buildWHex(){const N=WM.cols*WM.rows;const raw=atob(WLAND_B64);const land=new Uint8Array(N);for(let i=0;i<N;i++)land[i]=(raw.charCodeAt(i>>3)>>(i&7))&1;
  const nb=(c,r,k)=>{const d=HDIR[r&1][k];return[(c+d[0]+WM.cols)%WM.cols,r+d[1]];};
  const dist=new Int8Array(N).fill(-1);const q=[];for(let i=0;i<N;i++)if(land[i]){dist[i]=0;q.push(i);}
  for(let h=0;h<q.length;h++){const i=q[h];if(dist[i]>=3)continue;const c=i%WM.cols,r=(i/WM.cols)|0;for(let k=0;k<6;k++){const[nc,nr]=nb(c,r,k);if(nr<0||nr>=WM.rows)continue;const j=nr*WM.cols+nc;if(dist[j]<0){dist[j]=dist[i]+1;q.push(j);}}}
  const ter=new Uint8Array(N);
  const box=(lon,lat,a,b,c2,d)=>lon>=a&&lon<=b&&lat>=c2&&lat<=d;
  for(let r=0;r<WM.rows;r++)for(let c=0;c<WM.cols;c++){const i=r*WM.cols+c;const[x,y]=whexCenter(c,r);const[lon,lat]=wxyToLonLat(x,y);
    if(!land[i]){ter[i]=dist[i]===1?2:dist[i]===2||dist[i]===3?1:0;continue;}
    const n=vnoise(lon*0.35+5,lat*0.35+3),n2=vnoise(lon*0.9+11,lat*0.9+7);const al=Math.abs(lat)+(n-0.25)*6;let t;
    if(al>=70)t=14;else if(al>=58)t=13;
    else if(box(lon,lat,-17,35,15,32)||box(lon,lat,35,60,14,32)||box(lon,lat,50,66,25,37)||box(lon,lat,68,75,24,30)||box(lon,lat,75,112,36,46)||box(lon,lat,118,145,-32,-19)||box(lon,lat,-118,-103,27,38)||box(lon,lat,-72,-68,-28,-17)||box(lon,lat,14,26,-28,-19))t=n2>0.42?11:12;
    else if(Math.abs(lat)<12&&(box(lon,lat,-80,-45,-15,8)||box(lon,lat,8,32,-8,8)||box(lon,lat,95,150,-10,12)))t=15;
    else if(n2>0.4)t=16;else t=n>0.3?11:10;
    if(t!==14&&t!==12&&n2>0.52&&Math.abs(lat)>40&&Math.abs(lat)<62)t=17;ter[i]=t;}
  WHEX={land,ter,dist};}
function renderWCache(){if(!WHEX)buildWHex();const S=1;const cv=document.createElement('canvas');cv.width=Math.ceil(WM.cols*WM.W+WM.W);cv.height=Math.ceil(WM.rows*WM.V+WM.V);const g=cv.getContext('2d');
  g.fillStyle='rgb(30,72,112)';g.fillRect(0,0,cv.width,cv.height);const season=seasonIdx(G?G.m:4);
  for(let r=0;r<WM.rows;r++)for(let c=0;c<WM.cols;c++){const i=r*WM.cols+c;const t=WHEX.ter[i];if(t===0)continue;const[x,y]=whexCenter(c,r);const lat=WM.LAT1-y/WM.PP;
    let col=typeof seasonTint==='function'?seasonTint(TER[t].c,t,season,lat):TER[t].c;const v=0.93+hash2(c*3+1,r*7+2)%1*0.12;g.fillStyle=`rgb(${col.map(z=>Math.min(255,z*v|0)).join(',')})`;hexPath(g,x,y,WM.R+0.35);g.fill();
    if(t===17){g.fillStyle='rgba(70,60,50,.6)';g.beginPath();g.moveTo(x-2.6,y+1.8);g.lineTo(x,y-2.8);g.lineTo(x+2.6,y+1.8);g.fill();}}
  g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=0.4;for(let r=0;r<WM.rows;r+=1)for(let c=0;c<WM.cols;c+=1){if(!WHEX.land[r*WM.cols+c])continue;const[x,y]=whexCenter(c,r);hexPath(g,x,y,WM.R);g.stroke();}
  WCACHE={cv,season};}
// 동아시아 상세 지도 범위
const EA={lon0:MAP.LON0,lon1:MAP.LON1,lat0:MAP.LAT0,lat1:MAP.LAT1};
function drawWorld(cv){const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;if(!WCACHE||WCACHE.season!==seasonIdx(G.m))renderWCache();
  if(!WCAM.init){WCAM.init=true;WCAM.z=Math.max(0.35,W/dpr/(WM.cols*WM.W)*1.6);const c=G.cities[G.p.city];WCAM.x=wx2(c?c.lon:127);WCAM.y=wy2(c?c.lat:37);}
  const z=WCAM.z*dpr;g.setTransform(1,0,0,1,0,0);g.fillStyle='rgb(30,72,112)';g.fillRect(0,0,W,H);
  const totW=WM.cols*WM.W;WCAM.x=((WCAM.x%totW)+totW)%totW;{const hh=H/2/z,mh=WM.rows*WM.V;WCAM.y=mh>2*hh?clamp(WCAM.y,hh,mh-hh):mh/2;}
  for(const sh of[-totW,0,totW]){g.setTransform(z,0,0,z,W/2-(WCAM.x-sh)*z,H/2-WCAM.y*z);g.imageSmoothingEnabled=true;g.drawImage(WCACHE.cv,0,0);drawWorldOver(g,1/WCAM.z);}
  g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(20,12,6,.75)';g.fillRect(10*dpr,H-30*dpr,330*dpr,22*dpr);g.fillStyle='#f3e6c4';g.font=`${12*dpr}px "Gowun Batang",serif`;g.textAlign='left';g.textBaseline='middle';
  g.fillText('세계 지도 · 금테 상자 = 동아시아 상세 지도 (누르면 들어간다) · 끌어서 이동 · 휠 확대',16*dpr,H-19*dpr);}
function drawWorldOver(g,k){
  // 동아시아 상자
  const x0=wx2(EA.lon0),x1=wx2(EA.lon1),y0=wy2(EA.lat1),y1=wy2(EA.lat0);g.fillStyle='rgba(255,220,120,.06)';g.fillRect(x0,y0,x1-x0,y1-y0);g.strokeStyle='#f4d36b';g.lineWidth=2.2*k;g.setLineDash([8*k,5*k]);g.strokeRect(x0,y0,x1-x0,y1-y0);g.setLineDash([]);
  g.font=`700 ${13*k}px "Gowun Batang",serif`;g.textAlign='left';g.textBaseline='top';const lab='동아시아 (지역지도)';const tw=g.measureText(lab).width;g.fillStyle='rgba(60,36,10,.85)';g.fillRect(x0+4*k,y0+4*k,tw+10*k,18*k);g.fillStyle='#ffe7a8';g.fillText(lab,x0+9*k,y0+6.5*k);
  // 동아시아 고을 (작은 점)
  for(const c of Object.values(G.cities)){const x=wx2(c.lon),y=wy2(c.lat);g.fillStyle=nationColor(c.owner);g.beginPath();g.arc(x,y,Math.max(0.9,(1.2+c.size*0.25))*Math.min(1,k*2.2),0,7);g.fill();}
  const pc=G.cities[G.p.city];if(pc){const x=wx2(pc.lon),y=wy2(pc.lat);g.strokeStyle='#ffe066';g.lineWidth=2*k;g.beginPath();g.arc(x,y,7*k,0,7);g.stroke();}
  // 세계 고을
  for(const c of WCITIES){if(!wExists(c))continue;if(c.sm&&WCAM.z<0.6&&wOwner(c)!=='player')continue;/*1123 작은 새 도시는 가까이 볼 때만*/const x=wx2(c.lon),y=wy2(c.lat);const col=wOwnerColor(c);const mine=wOwner(c)==='player';const r=(4+Math.min(5,Math.sqrt(c.pop)/3))*k;
    g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+1*k,y+1*k,r,0,7);g.fill();g.fillStyle=col;g.strokeStyle=mine?'#ffe066':'#f6ecd0';g.lineWidth=(mine?2.4:1.4)*k;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
    if(c.port){g.fillStyle='#bfe6ff';g.beginPath();g.arc(x+r*0.8,y-r*0.8,1.8*k,0,7);g.fill();}
    if(WCAM.z>0.55||mine){g.font=`700 ${11*k}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='top';const t=c.n;const tw=g.measureText(t).width;g.fillStyle='rgba(20,12,6,.72)';g.fillRect(x-tw/2-3*k,y+r+1.5*k,tw+6*k,14*k);g.fillStyle=mine?'#fff2b0':'#fbf3e0';g.fillText(t,x,y+r+3*k);}
    UI.wHits.push({c,x,y,r:r+5*k});}}
function wDist(a,b){const toR=Math.PI/180;const[l1,p1,l2,p2]=[a.lon*toR,a.lat*toR,b.lon*toR,b.lat*toR];return Math.acos(Math.min(1,Math.sin(p1)*Math.sin(p2)+Math.cos(p1)*Math.cos(p2)*Math.cos(l2-l1)))/toR;}
function shipLevel(){const p=G.p;const F=typeof fleet==='function'?fleet():{};if(p.techs.includes('steamship')||F.steam||F.iron)return 2;if(p.techs.includes('sea_3_0')||F.carrack||F.galleon||F.frigate)return 1;return 0;}
function voyageDays(c){const home=G.cities[G.p.city];const d=wDist(home,c)*1.25;return Math.max(10,Math.round(d*(shipLevel()===2?0.4:0.95)));}
function wPrice(c,g,sell){let m=1;const lux=['비단','도자기','차','인삼'];const far=['europe','america','mideast','africa','russia'].includes(window.M23P?M23P(c.rg):c.rg);
  if(sell){if(c.dm.includes(g))m*=2;if(lux.includes(g))m*=far?2.0:1.4;else m*=1.15;m*=1+Math.min(0.4,wDist(G.cities[G.p.city],c)/250);}else{m=c.g.includes(g)?0.45:1.1;}
  return Math.max(1,Math.round(GOODS[g]*m));}
function wcWin(c){const p=G.p;const s=wcState(c.id);const vis=wVisible(c);const home=G.cities[p.city];const port=coastPort(home);const lv=shipLevel();const days=voyageDays(c);const mine=wOwner(c)==='player';
  const why=!port?`지금 고을(${home.name})은 바닷가 항구가 아니다. 항구 고을로 가서 떠나자.`:lv===0?'먼바다를 건널 배가 없다. 「카락」 등 원양 범선 연구(대항해) 또는 「증기선」이 필요하다.':'';
  openWin(`세계 · ${c.n}`,`<p class="sub">${WRG[c.rg]} · <b style="color:${wOwnerColor(c)}">${wOwnerName(c)}</b>${c.port?' · 항구':''} · 인구 ${vis?fmt(wPop(c)):'?'} · 수비군 ${vis?fmt(wGar(c)):'?'}${vis?'':' <b style="color:#a33">(안개 — 정보부대(온 세상)나 직접 다녀와야 자세히 안다)</b>'}</p>
   <p>내놓는 물건: ${c.g.join(', ')} · 비싸게 사 가는 물건: ${c.dm.join(', ')}${s.trips?` · 교역 ${s.trips}번`:''}</p>
   <div class="acts"><button class="act" id="wc-trade"${why?' disabled':''}><span>원양 교역 항해 (왕복 약 ${days*2}일)</span><small>${why||`가진 짐을 이곳 값으로 팔고 이곳 물건을 사 온다 · 배 ${lv===2?'증기선':'원양 범선'} · 짐 한도 ${fmt(cargoCap())}`}</small></button>
   ${mine?`<button class="act" disabled><span>내 해외 영지</span><small>매달 조공·세금이 들어온다</small></button>`:`<button class="act" id="wc-war"${why?' disabled':''}><span>원정 점령 (편도 약 ${days}일)</span><small>${why||`내 군대 ${fmt(armyTotal())}명 · 배로 실을 수 있는 병사 ${fmt(typeof fleetCap==='function'?fleetCap():0)}명 · 적 수비 ${vis?fmt(wGar(c)):'?'}`}</small></button>`}</div>
   <p class="note">세계 지도는 동아시아 바깥을 넓은 칸으로 보여 준다. 먼 나라는 원양 범선(대항해)이나 증기선으로 오간다. 증기선이면 뱃길이 절반 이하로 줄어든다.</p>`,w=>{
    const t=w.querySelector('#wc-trade');t&&t.addEventListener('click',()=>tradeVoyage(c));const a=w.querySelector('#wc-war');a&&a.addEventListener('click',()=>warVoyage(c));});}
function cargoCap(){return capacity()+(typeof fleetN==='function'?fleetN()*400:0);}
async function tradeVoyage(c){const p=G.p;if(UI.busy)return;const days=voyageDays(c);const sellable=Object.entries(p.goods).filter(([g,n])=>n>0&&GOODS[g]);
  const est=sellable.reduce((a,[g,n])=>a+wPrice(c,g,true)*n,0);const k=await ask(`${c.n}까지 왕복 약 ${days*2}일 항해. 지금 짐을 팔면 약 ${fmt(est)}냥 · 돌아올 때 ${c.g.join('·')}를 싣고 온다. 떠날까?`,['떠난다','그만둔다']);if(k!==0)return;
  UI.busy=true;closeWin();try{sfx('amb_port');await passDays(days);const s=wcState(c.id);s.vis=true;s.trips=(s.trips||0)+1;const lines=[];
    if(Math.random()<0.1){const lost=Math.round(load()*0.2);dropGoods(0.2);lines.push(`큰 폭풍을 만나 짐 일부(${fmt(lost)}개)를 잃었다`);}
    if(Math.random()<0.08){await say('먼바다에서 해적선이 다가온다!',npcOf('해적 두목'));UI.busy=false;await skirmish('해적',1.5);UI.busy=true;}
    let got=0;const sold=[];for(const[g,n]of Object.entries(p.goods)){if(!(n>0)||!GOODS[g])continue;const v=wPrice(c,g,true)*n;got+=v;sold.push(`${g} ${fmt(n)}`);delete p.goods[g];}p.money+=got;
    const cap=cargoCap();let budget=Math.round(p.money*0.6);const bought=[];const per=Math.floor(cap/c.g.length);for(const g of c.g){const pr=wPrice(c,g,false);const n=Math.max(0,Math.min(per,Math.floor(budget/c.g.length/pr)));if(n>0){p.money-=n*pr;p.goods[g]=(p.goods[g]||0)+n;bought.push(`${g} ${fmt(n)}`);}}
    // 유럽에서는 신기한 물건도 사 온다
    if(['europe','america'].includes(window.M23P?M23P(c.rg):c.rg)&&p.money>2000){const it=pick(['망원경','회중시계','안경','지도','해도']);p.money-=1500;p.prods[it]=(p.prods[it]||0)+1;bought.push(it+' 1');}
    p.fame+=5+Math.round(wDist(G.cities[p.city],c)/20);await passDays(days);
    await say(`${c.n} 원양 교역을 마치고 돌아왔다! ${lines.join(' · ')}${lines.length?' · ':''}판 것: ${sold.join(', ')||'없음'} → ${fmt(got)}냥 · 사 온 것: ${bought.join(', ')||'없음'}. 동아시아 장터에서 비싸게 팔 수 있다.`);}
  finally{UI.busy=false;refresh();}}
async function warVoyage(c){const p=G.p;if(UI.busy)return;const men=armyTotal();if(men<100){await say('원정 보낼 군대가 없다. 부대에서 군인을 모으자.');return;}const cap=typeof fleetCap==='function'?fleetCap():0;const lv=shipLevel();
  const carry=lv===2?men:Math.min(men,cap||Math.round(men*0.3));const days=voyageDays(c);const atk=carry*(typeof armyMult==='function'?armyMult():1)*(typeof bestWeapon==='function'?bestWeapon().pow:1)*(1+eff('tac')/200);const def=wGar(c)*(G.y>1750?1.6:1.1);
  const k=await ask(`${c.n} 원정: 배에 ${fmt(carry)}명을 싣고 약 ${days}일 항해한다. 우리 힘 ${fmt(Math.round(atk))} 대 적 수비 ${fmt(Math.round(def))}. 떠날까?`,['출정한다','그만둔다']);if(k!==0)return;
  UI.busy=true;closeWin();try{sfx('march');await passDays(days);const s=wcState(c.id);s.vis=true;const win=atk*(0.75+Math.random()*0.5)>def;const a=army();const f=carry/Math.max(1,men);const lossF=win?0.12+Math.random()*0.1:0.35+Math.random()*0.2;
    for(const u of UNITS)a[u.k]=Math.round(a[u.k]*(1-f*lossF));a.raw=Math.round(a.raw*(1-f*lossF));
    if(win){s.owner='player';p.fame+=60+Math.round(c.pop/2);const rg=c.rg;if(WCITIES.filter(x=>x.rg===rg&&wExists(x)&&!x.sm).every(x=>wOwner(x)==='player')&&G.world&&!G.world.includes(rg)){G.world.push(rg);}
      await say(`${jo(c.n,'을')} 점령했다! 우리 깃발이 ${WRG[c.rg]}에 나부낀다. 매달 조공이 들어온다.`);}
    else await say(`${c.n} 원정은 실패했다. 살아남은 군사를 이끌고 돌아온다.`);await passDays(Math.round(days*0.8));}
  finally{UI.busy=false;refresh();}}
// 매달: 해외 영지 조공 · 정보부대(온 세상)가 세계 고을을 정탐
{const _ms=monthlyStock;monthlyStock=function(){_ms();try{if(!G||!G.p)return;let inc=0;const L=[];for(const c of WCITIES){if(!wExists(c)||wOwner(c)!=='player')continue;const v=Math.round(c.pop*12*(1+Math.max(0,G.y-1600)/300));inc+=v;L.push(c.n);}if(inc){G.p.money+=inc;G.news.push(`해외 영지 ${L.length}곳 조공 +${fmt(inc)}냥`);}
  if(typeof intelScopes==='function'&&intelScopes().has('world')){const men=corpsMen('intel');const n=Math.min(WCITIES.length,Math.round(men/100*2));const L2=WCITIES.filter(wExists).sort(()=>Math.random()-0.5).slice(0,n);for(const c of L2)wcState(c.id).seen=G.y*12+G.m+3;if(L2.length)G.news.push(`정보부대가 세계 고을 ${L2.length}곳을 정탐했다 (${L2.slice(0,3).map(c=>c.n).join('·')}${L2.length>3?' 외':''})`);}}catch(e){console.error(e);}};}

/* ---------- 모드 · 입력 ---------- */
{const _dm=drawMap;drawMap=function(cv,G2,UIST){if(UI.mode==='world'){UI.wHits=[];try{drawWorld(cv);}catch(e){console.error(e);}return;}return _dm(cv,G2,UIST);};}
(function(){const cv=document.getElementById('view');if(!cv)return;let drag=null,moved=false;const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
  const toW=(sx,sy)=>{const dpr=cv._dpr||1;const z=WCAM.z*dpr;return[(sx*dpr-cv.width/2)/z+WCAM.x,(sy*dpr-cv.height/2)/z+WCAM.y];};
  cv.addEventListener('pointerdown',e=>{if(UI.mode!=='world')return;drag=pos(e);moved=false;e.stopImmediatePropagation();},true);
  cv.addEventListener('pointermove',e=>{if(UI.mode!=='world')return;e.stopImmediatePropagation();if(!drag)return;const[x,y]=pos(e);const dx=x-drag[0],dy=y-drag[1];if(Math.abs(dx)+Math.abs(dy)>3)moved=true;if(moved){WCAM.x-=dx/WCAM.z;WCAM.y-=dy/WCAM.z;drag=[x,y];}},true);
  cv.addEventListener('pointerup',e=>{if(UI.mode!=='world')return;e.stopImmediatePropagation();const was=drag;drag=null;if(moved||!was||UI.busy||!document.getElementById('msg').hidden)return;const[x,y]=pos(e);let[wxv,wyv]=toW(x,y);const totW=WM.cols*WM.W;wxv=((wxv%totW)+totW)%totW;
    const h=(UI.wHits||[]).find(h=>Math.hypot(((h.x%totW)+totW)%totW-wxv,h.y-wyv)<h.r);if(h){sfx('click');wcWin(h.c);return;}
    const[lon,lat]=wxyToLonLat(wxv,wyv);if(lon>=EA.lon0&&lon<=EA.lon1&&lat>=EA.lat0&&lat<=EA.lat1){sfx('click');setMode('map');CAM.x=wx(lon);CAM.y=wy(lat);CAM.z=Math.max(CAM.z,1.2);refresh();}},true);
  cv.addEventListener('wheel',e=>{if(UI.mode==='world'){e.preventDefault();e.stopImmediatePropagation();const zin=e.deltaY<0;WCAM.z=clamp(WCAM.z*(zin?1.15:0.87),0.18,8);
      // 동아시아 상자 안에서 많이 확대하면 상세 지도로
      if(zin&&WCAM.z>3.2){const r=cv.getBoundingClientRect();const[wxv,wyv]=toW(e.clientX-r.left,e.clientY-r.top);const[lon,lat]=wxyToLonLat(wxv,wyv);if(lon>=EA.lon0&&lon<=EA.lon1&&lat>=EA.lat0&&lat<=EA.lat1){setMode('map');CAM.x=wx(lon);CAM.y=wy(lat);CAM.z=0.6;refresh();}}return;}
    if(UI.mode==='map'&&e.deltaY>0&&CAM.z<=0.26){e.preventDefault();e.stopImmediatePropagation();const[lon,lat]=xyToLonLat(CAM.x,CAM.y);setMode('world');WCAM.init=true;WCAM.x=wx2(lon);WCAM.y=wy2(lat);WCAM.z=2.4;refresh();}},{capture:true,passive:false});})();
{const _rf=refresh;refresh=function(){_rf();try{if(UI.mode==='world'){const el=document.getElementById('viewlabel');if(el)el.textContent='세계 지도 — 나라·고을을 눌러 원양 교역·원정을 하세요';const mt=document.getElementById('map-tools');if(mt)mt.hidden=true;}}catch(e){}};}
// 「세계」 단추
(function(){const nav=document.getElementById('cmd');if(!nav||document.querySelector('#cmd [data-mode="world"]'))return;const mapB=nav.querySelector('[data-mode="map"]');const b=document.createElement('button');b.dataset.mode='world';b.textContent='세계지도';b.addEventListener('click',()=>{if(!UI.busy){sfx('click');UI.cmd=null;setMode('world');}});if(mapB)mapB.after(b);else nav.prepend(b);})();

/* ---------- 세계 지도 다시 그리기: 0.25도 고운 육각 · 실제 해안선 · 산맥 · 확대하면 선명한 칸과 지형 장식 · 동아시아 상자에는 지역지도를 그대로 ---------- */
const WF={FW:2,cols:1440,rows:640,T:48};WF.R=WF.FW/Math.sqrt(3);WF.V=1.5*WF.R;
function wfCenter(c,r){return[WF.FW*(c+0.5*(r&1)),WF.V*r];}
let WFD=null;const WFT=new Map();
const WF_MTN=[
 [[73,35],[78,32],[81,30],[85,28],[88,27.8],[92,27.8],[95,28.5],[97,28]],[[69,35],[72,36],[76,36]],[[70,41],[76,42],[80,42.5],[86,43],[92,43.5]],[[76,36],[82,36],[90,36],[96,35.5]],
 [[85,50],[89,49],[92,48],[96,47]],[[94,25],[94,20],[94.5,17]],[[103,23],[104,21],[105,19],[107,16],[108.5,13]],
 [[6,44.5],[7,46],[10,46.5],[13,47],[15,47]],[[-1.5,43],[2.5,42.5]],[[18,49.5],[22,49],[25,47.5],[25,45.5],[22,45]],[[38,44],[43,42.8],[48,41]],[[13,42.5],[15,41],[16,39]],
 [[45,36],[48,33],[52,30],[56,27.5]],[[50,36.5],[54,36.5],[57,37.5]],[[30,37.5],[34,37],[38,38],[42,39]],
 [[-9,30.5],[-5,32.5],[0,34],[5,35.5],[9,36]],[[37,14],[38.5,11],[39,8],[38,6]],[[59,51],[59,56],[60,61],[61,66]],[[6,59],[9,62],[14,66],[18,68.5]],
 [[-106,32],[-106,37],[-108,41],[-111,45],[-115,49],[-120,53],[-125,57],[-133,60],[-140,61],[-148,63]],[[-118,36],[-120,39],[-121.5,44],[-121.5,48]],
 [[-84,34],[-81,36.5],[-78,39],[-75,41.5],[-72,44]],[[-108,28],[-104,24],[-100,20],[-97,17.5]],
 [[-75,10],[-77,5],[-78,0],[-78,-5],[-76,-10],[-72,-15],[-69,-18],[-68,-23],[-69,-28],[-70,-33],[-71,-38],[-72,-44],[-73,-50]],
 [[145,-15],[147,-20],[150,-26],[151,-31],[148,-36]],[[27,-31],[29.5,-29],[31,-26]],[[137,-4],[141,-5],[145,-6]],[[114,1],[116,4],[117,6]],[[96,4],[100,0],[103,-3]],
 [[29.5,-1],[30,-4],[33,-9],[35,-12]],[[36.5,-1],[37.3,-3]],[[-3,12],[-1,10]],[[10,6],[12,7]]];
const WF_SEG=[];for(const L of WF_MTN)for(let i=0;i<L.length-1;i++){const[a,b]=[L[i],L[i+1]];WF_SEG.push([a[0],a[1],b[0],b[1],Math.min(a[0],b[0])-3,Math.max(a[0],b[0])+3,Math.min(a[1],b[1])-3,Math.max(a[1],b[1])+3]);}
function wfMtnDist(lon,lat){let best=9;for(const s of WF_SEG){if(lon<s[4]||lon>s[5]||lat<s[6]||lat>s[7])continue;const k=Math.cos(lat*Math.PI/180);const ax=s[0]*k,ay=s[1],bx=s[2]*k,by=s[3],px=lon*k,py=lat;const dx=bx-ax,dy=by-ay;const t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));const d=Math.hypot(px-ax-t*dx,py-ay-t*dy);if(d<best)best=d;}return best;}
const WF_BOX={
 desert:[[-17,10,15,30],[10,35,15,31],[35,60,14,31],[50,66,25,36],[68,75,24,30],[75,112,37,45],[118,145,-32,-19],[-118,-103,27,37],[-72,-68,-28,-17],[13,22,-28,-17],[40,51,2,11],[52,68,38,45]],
 plain:[[45,90,43,52],[-105,-96,30,50],[-65,-57,-38,-30],[-17,40,11,15.5],[113,153,-38,-12],[30,42,-20,5],[-72,-64,-50,-38],[25,45,45,52],[-104,-97,20,27],[-50,-40,-20,-5],[18,35,-25,-15],[70,88,15,25]],
 jungle:[[-80,-45,-15,8],[8,32,-6,6],[95,152,-10,12],[-15,8,4,10],[-92,-77,7,18],[73,77,8,15],[48,51,-25,-12]]};
function wfIn(list,lon,lat){for(const b of list)if(lon>=b[0]&&lon<=b[1]&&lat>=b[2]&&lat<=b[3])return true;return false;}
function buildWF(){const{cols,rows}=WF;const N=cols*rows;const raw=atob(WLAND4_B64);const land=new Uint8Array(N);for(let i=0;i<N;i++)land[i]=(raw.charCodeAt(i>>3)>>(i&7))&1;
  const nb=(c,r,k)=>{const d=HDIR[r&1][k];return[(c+d[0]+cols)%cols,r+d[1]];};
  const dist=new Int8Array(N).fill(-1);const q=[];for(let i=0;i<N;i++)if(land[i]){dist[i]=0;q.push(i);}
  for(let h=0;h<q.length;h++){const i=q[h];if(dist[i]>=8)continue;const c=i%cols,r=(i/cols)|0;for(let k=0;k<6;k++){const[nc,nr]=nb(c,r,k);if(nr<0||nr>=rows)continue;const j=nr*cols+nc;if(dist[j]<0){dist[j]=dist[i]+1;q.push(j);}}}
  const ter=new Uint8Array(N),forest=new Uint8Array(N);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c;const[x,y]=wfCenter(c,r);const lon=WM.LON0+x/WM.PP,lat=WM.LAT1-y/WM.PP;
    if(!land[i]){const d=dist[i];ter[i]=d===1||d===2?2:d>2&&d<=7?1:0;continue;}
    const n=vnoise(lon*0.35+5,lat*0.35+3),n2=vnoise(lon*0.9+11,lat*0.9+7),n3=vnoise(lon*2.6+1,lat*2.6+4),n4=vnoise(lon*0.22+31,lat*0.22+17),n5=vnoise(lon*0.22+3,lat*0.22+41);const jl=lon+(n4-0.5)*9+(n3-0.5)*2.5,jt=lat+(n5-0.5)*7+(n2-0.5)*2;
    const al=Math.abs(lat)+(n-0.25)*6;const md=wfMtnDist(lon,lat)+(n3-0.5)*0.9;let t;
    const mw=vnoise(lon*1.3+7,lat*1.3+13);if(al>=71)t=14;else if(md<0.18+0.5*mw*mw)t=17;else if(al>=59)t=13;else if(md<0.55+1.1*mw&&n3>0.28)t=16;
    else if(wfIn(WF_BOX.desert,jl,jt))t=12;else if(wfIn(WF_BOX.jungle,jl,jt))t=15;else if(wfIn(WF_BOX.plain,jl,jt))t=n3>0.72?10:11;
    else if(lon>80&&lon<100&&lat>29&&lat<36)t=n3>0.45?16:13;else t=n2>0.62?16:n>0.3?11:10;
    ter[i]=t;if((t===10&&n2>0.42)||(t===13&&Math.abs(lat)<66&&n3>0.35)||(t===16&&n3>0.6))forest[i]=1;}
  WFD={land,ter,forest};}
function wfColor(i,c,r,season,lat){const t=WFD.ter[i];let col=typeof seasonTint==='function'?seasonTint(TER[t].c,t,season,lat):TER[t].c;if(WFD.forest[i])col=col.map(v=>v*0.76);const v=0.93+hash2(c*3+1,r*7+2)*0.12;return col.map(z=>Math.min(255,z*v|0));}
// 멀리서 볼 때: 칸 하나 = 화소 하나인 바탕 그림
function renderWCache(){if(!WFD)buildWF();const season=seasonIdx(G?G.m:4);const{cols,rows}=WF;const cv=document.createElement('canvas');cv.width=cols;cv.height=rows;const g=cv.getContext('2d');const im=g.createImageData(cols,rows);
  for(let r=0;r<rows;r++){const lat=WM.LAT1-WF.V*r/WM.PP;for(let c=0;c<cols;c++){const i=r*cols+c;const col=wfColor(i,c,r,season,lat);const o=i*4;im.data[o]=col[0];im.data[o+1]=col[1];im.data[o+2]=col[2];im.data[o+3]=255;}}
  g.putImageData(im,0,0);WCACHE={cv,season};WFT.clear();}
// 가까이서 볼 때: 48×48칸 조각을 확대 배율마다 선명하게 그려 둔다
function wfDecor(g,t,x,y,R,h,forest,season,lat){
  if(t===17){const snow=season===3||Math.abs(lat)>40||h>0.55;const s=R*0.62;g.fillStyle='#7d7262';g.beginPath();g.moveTo(x-1.6*s,y+0.9*s);g.lineTo(x,y-1.5*s);g.lineTo(x+1.6*s,y+0.9*s);g.fill();g.fillStyle='#5e5446';g.beginPath();g.moveTo(x,y-1.5*s);g.lineTo(x+1.6*s,y+0.9*s);g.lineTo(x+0.3*s,y+0.9*s);g.fill();
    if(snow){g.fillStyle='#f2f4f6';g.beginPath();g.moveTo(x-0.55*s,y-0.55*s);g.lineTo(x,y-1.5*s);g.lineTo(x+0.55*s,y-0.55*s);g.fill();}return;}
  if(t===16){g.fillStyle='rgba(90,84,50,.55)';g.beginPath();g.ellipse(x-0.2*R,y+0.35*R,0.62*R,0.36*R,0,Math.PI,0);g.fill();return;}
  if(forest||t===15){const pal=t===15?['#2f6a32','#3f8a3c']:season===2&&lat>30?['#9a5a24','#c2782e']:t===13?['#2f5038','#3d6646']:['#2c5a30','#3b7238'];
    for(const[dx,dy,k]of[[-0.38,0.1,0],[0.36,-0.12,1],[0.02,0.42,0]]){const px=x+dx*R,py=y+dy*R;g.fillStyle=pal[k];if(t===15){g.beginPath();g.arc(px,py,0.24*R,0,7);g.fill();}else{g.beginPath();g.moveTo(px-0.22*R,py+0.2*R);g.lineTo(px,py-0.36*R);g.lineTo(px+0.22*R,py+0.2*R);g.fill();}}return;}
  if(t===12&&h>0.55){g.strokeStyle='rgba(170,130,70,.55)';g.lineWidth=R*0.07;g.beginPath();g.moveTo(x-0.5*R,y+0.1*R);g.quadraticCurveTo(x,y-0.25*R,x+0.5*R,y+0.1*R);g.stroke();return;}
  if(t<=2&&h<0.18){g.strokeStyle='rgba(220,240,255,.3)';g.lineWidth=R*0.06;g.beginPath();g.moveTo(x-0.4*R,y);g.quadraticCurveTo(x-0.2*R,y-0.15*R,x,y);g.quadraticCurveTo(x+0.2*R,y+0.15*R,x+0.4*R,y);g.stroke();}}
function wfTile(tx,ty,s,season){const k=tx+','+ty+','+s+','+season;let t=WFT.get(k);if(t){WFT.delete(k);WFT.set(k,t);return t;}return null;}
function wfMakeTile(tx,ty,s,season){const T=WF.T;const ox=tx*T*WF.FW,oy=ty*T*WF.V;const cv=document.createElement('canvas');cv.width=Math.ceil((T*WF.FW+WF.FW)*s);cv.height=Math.ceil((T*WF.V+WF.V)*s);const g=cv.getContext('2d');g.scale(s,s);g.translate(-ox+WF.FW*0.5,-oy+WF.R);
  const c0=tx*T-1,c1=tx*T+T+1,r0=Math.max(0,ty*T-1),r1=Math.min(WF.rows,ty*T+T+1);
  for(let r=r0;r<r1;r++){const lat=WM.LAT1-WF.V*r/WM.PP;for(let cc=c0;cc<c1;cc++){const c=(cc+WF.cols)%WF.cols;const i=r*WF.cols+c;const col=wfColor(i,c,r,season,lat);const x=WF.FW*(cc+0.5*(r&1)),y=WF.V*r;g.fillStyle=`rgb(${col.join(',')})`;hexPath(g,x,y,WF.R+0.06);g.fill();}}
  if(s>=3){for(let r=r0;r<r1;r++){const lat=WM.LAT1-WF.V*r/WM.PP;for(let cc=c0;cc<c1;cc++){const c=(cc+WF.cols)%WF.cols;const i=r*WF.cols+c;const t=WFD.ter[i];const x=WF.FW*(cc+0.5*(r&1)),y=WF.V*r;
    if(t>2){let coast=false;for(let kk=0;kk<6;kk++){const d=HDIR[r&1][kk];const nr=r+d[1];if(nr<0||nr>=WF.rows)continue;const j=nr*WF.cols+((c+d[0]+WF.cols)%WF.cols);if(!WFD.land[j]){coast=true;const a1=Math.PI/180*(60*kk-30),a2=Math.PI/180*(60*kk+30);g.strokeStyle='rgba(240,230,190,.55)';g.lineWidth=0.16;g.beginPath();g.moveTo(x+WF.R*Math.cos(a1),y+WF.R*Math.sin(a1));g.lineTo(x+WF.R*Math.cos(a2),y+WF.R*Math.sin(a2));g.stroke();}}}
    wfDecor(g,t,x,y,WF.R,hash2(c*13+5,r*7+3),WFD.forest[i],season,lat);}}
    g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=0.06;for(let r=r0;r<r1;r++)for(let cc=c0;cc<c1;cc++){const c=(cc+WF.cols)%WF.cols;if(!WFD.land[r*WF.cols+c])continue;hexPath(g,WF.FW*(cc+0.5*(r&1)),WF.V*r,WF.R);g.stroke();}}
  const t={cv,ox:ox-WF.FW*0.5,oy:oy-WF.R,s};WFT.set(tx+','+ty+','+s+','+season,t);while(WFT.size>70)WFT.delete(WFT.keys().next().value);return t;}
function wfDrawLand(g,vx0,vx1,vy0,vy1,zpx){const season=WCACHE.season;g.imageSmoothingEnabled=true;g.drawImage(WCACHE.cv,0,0,WF.cols,WF.rows,-WF.FW*0.25,-WF.V*0.5,WF.cols*WF.FW,WF.rows*WF.V);
  if(zpx<1.6)return;const s=zpx<3?2:zpx<6?4:8;const T=WF.T;const tw=T*WF.FW,th=T*WF.V;let budget=UI._wfBudget==null?3:UI._wfBudget;
  for(let ty=Math.max(0,Math.floor(vy0/th));ty<=Math.min(Math.ceil(WF.rows/T)-1,Math.floor(vy1/th));ty++)for(let tx=Math.floor(vx0/tw);tx<=Math.floor(vx1/tw);tx++){
    const txm=((tx%(WF.cols/T))+WF.cols/T)%(WF.cols/T);let t=wfTile(txm,ty,s,season);if(!t){if(budget<=0)continue;budget--;t=wfMakeTile(txm,ty,s,season);}
    const shift=(tx-txm)*tw;g.drawImage(t.cv,t.ox+shift,t.oy,t.cv.width/s,t.cv.height/s);}
  UI._wfBudget=budget;}
// 동아시아 상자: 지역지도(상세 지도) 그림을 그대로 얹는다
function wfDrawEA(g){try{if(!HEX||typeof renderHexCache!=='function')return;const season=seasonIdx(G.m);if(!HEXCACHE||HEXCACHE.season!==season||HEXCACHE.sig!==HEX.sig)renderHexCache(season);const H=HEXCACHE;
  const kx=WM.PP/MAP.PPD,ky=WM.PP/(MAP.PPD*MAP.YS);const dx=wx2(MAP.LON0),dy=wy2(MAP.LAT1)-MAP.TOP*ky;
  g.save();g.beginPath();g.rect(wx2(EA.lon0),wy2(EA.lat1),wx2(EA.lon1)-wx2(EA.lon0),wy2(EA.lat0)-wy2(EA.lat1));g.clip();g.imageSmoothingEnabled=true;g.drawImage(H.cv,dx,dy,H.cv.width/H.S*kx,H.cv.height/H.S*ky);g.restore();}catch(e){console.error(e);}}
function drawWorld(cv){const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;if(!WCACHE||WCACHE.season!==seasonIdx(G.m))renderWCache();
  if(!WCAM.init){WCAM.init=true;WCAM.z=Math.max(0.35,W/dpr/(WM.cols*WM.W)*1.6);const c=G.cities[G.p.city];WCAM.x=wx2(c?c.lon:127);WCAM.y=wy2(c?c.lat:37);}
  const z=WCAM.z*dpr;g.setTransform(1,0,0,1,0,0);g.fillStyle='rgb(30,72,112)';g.fillRect(0,0,W,H);
  const totW=WM.cols*WM.W;WCAM.x=((WCAM.x%totW)+totW)%totW;{const hh=H/2/z,mh=WM.rows*WM.V;WCAM.y=mh>2*hh?clamp(WCAM.y,hh,mh-hh):mh/2;}
  UI._wfBudget=3;
  for(const sh of[-totW,0,totW]){const left=WCAM.x-sh-W/2/z,right=WCAM.x-sh+W/2/z;if(right<-20||left>totW+20)continue;g.setTransform(z,0,0,z,W/2-(WCAM.x-sh)*z,H/2-WCAM.y*z);
    wfDrawLand(g,Math.max(-WF.FW,left),Math.min(totW,right),WCAM.y-H/2/z,WCAM.y+H/2/z,z);wfDrawEA(g);drawWorldOver(g,1/WCAM.z);}
  g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(20,12,6,.75)';g.fillRect(10*dpr,H-30*dpr,360*dpr,22*dpr);g.fillStyle='#f3e6c4';g.font=`${12*dpr}px "Gowun Batang",serif`;g.textAlign='left';g.textBaseline='middle';
  g.fillText('세계지도 · 금테 상자 = 동아시아 지역지도 (누르면 들어간다) · 끌어서 이동 · 휠 확대',16*dpr,H-19*dpr);}
