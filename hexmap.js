/* 조선입지전 — 육각(헥스) 전략 지도 (문명5·휴먼카인드식 지형 타일 · 영역 경계 · 타일 단위 이동) */
'use strict';
MAP.EH=0; // 평평한 육각 지도
MAP.PPD=80; // 지도를 두 배로 넓혀 고을 사이에 칸이 넉넉하게
const HX={R:4.2};HX.W=Math.sqrt(3)*HX.R;HX.V=1.5*HX.R;
// 지형: 0 깊은 바다 1 바다 2 얕은 바다 | 10 초원 11 평야 12 사막 13 툰드라 14 설원 15 밀림 16 언덕 17 산
const TER={0:{n:'깊은 바다',c:[30,72,112],mv:1},1:{n:'바다',c:[38,92,135],mv:1},2:{n:'얕은 바다',c:[62,128,160],mv:1},
 10:{n:'초원',c:[104,148,64],mv:1},11:{n:'평야',c:[164,156,86],mv:1},12:{n:'사막',c:[214,192,128],mv:1.4},13:{n:'툰드라',c:[132,146,122],mv:1.3},14:{n:'설원',c:[226,232,236],mv:1.7},15:{n:'밀림',c:[62,122,58],mv:1.8},16:{n:'언덕',c:[138,140,80],mv:1.8},17:{n:'산',c:[128,118,104],mv:3.2}};
const RES_GLYPH={쌀:'米',소금:'鹽',인삼:'蔘',비단:'絲',면포:'綿',한지:'紙',철:'鐵',목재:'木',건어물:'魚',모피:'皮',도자기:'瓷',차:'茶',은:'銀',구리:'銅',약재:'藥',말:'馬'};
let HEX=null;
function hexCenter(c,r){return[HX.W*(c+0.5*(r&1)),HX.V*r];}
function hexAt(x,y){const q=(Math.sqrt(3)/3*x-y/3)/HX.R,rr=(2/3*y)/HX.R;let cx=q,cz=rr,cy=-cx-cz;let rx=Math.round(cx),ry=Math.round(cy),rz=Math.round(cz);
  const dx=Math.abs(rx-cx),dy=Math.abs(ry-cy),dz=Math.abs(rz-cz);if(dx>dy&&dx>dz)rx=-ry-rz;else if(dy>dz)ry=-rx-rz;else rz=-rx-ry;return[rx+(rz-(rz&1))/2,rz];}
const HDIR=[[[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]],[[1,0],[1,1],[0,1],[-1,0],[0,-1],[1,-1]]]; // 동 남동 남서 서 북서 북동
function hexNb(c,r,k){const d=HDIR[r&1][k];return[c+d[0],r+d[1]];}
function buildHex(){if(!TERRAIN)TERRAIN=buildTerrain();const cols=Math.ceil(((MAP.LON1-MAP.LON0)*MAP.PPD)/HX.W)+1,rows=Math.ceil(((MAP.LAT1-MAP.LAT0)*MAP.PPD*MAP.YS+MAP.TOP+12)/HX.V)+1;
  const N=cols*rows,land=new Uint8Array(N),ter=new Uint8Array(N),forest=new Uint8Array(N),res=new Array(N);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const[x,y]=hexCenter(c,r);const[lon,lat]=xyToLonLat(x,y);const i=r*cols+c;if(isLand(lon,lat))land[i]=1;}
  const city={};for(const d of CITY_DEF){const[c,r]=hexAt(wx(d[3]),wy(d[2]));if(c>=0&&r>=0&&c<cols&&r<rows){land[r*cols+c]=1;city[r*cols+c]=d[0];}}
  // 바다는 육지에서 멀수록 깊다
  const dist=new Int16Array(N).fill(-1);const q=[];for(let i=0;i<N;i++)if(land[i]){dist[i]=0;q.push(i);}
  for(let h=0;h<q.length;h++){const i=q[h],c=i%cols,r=(i/cols)|0;if(dist[i]>=4)continue;for(let k=0;k<6;k++){const[nc,nr]=hexNb(c,r,k);if(nc<0||nr<0||nc>=cols||nr>=rows)continue;const j=nr*cols+nc;if(dist[j]<0){dist[j]=dist[i]+1;q.push(j);}}}
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c;const[x,y]=hexCenter(c,r);const[lon,lat]=xyToLonLat(x,y);
    if(!land[i]){ter[i]=dist[i]===1?2:dist[i]>0&&dist[i]<=3?1:0;continue;}
    const e=elevAt(lon,lat),n1=vnoise(lon*1.7+3,lat*1.7+9),n2=vnoise(lon*4.1+11,lat*4.1+2),n3=vnoise(lon*0.9+21,lat*0.9+5);let t;
    const la=lat+(n1-0.25)*3.2,lo=lon+(n3-0.25)*9;
    if(e>=3.4)t=17;else if(e>=2.0)t=16;
    else if(la>=46.6)t=14;else if(la>=44.9&&lon>123)t=13;
    else if(lo<112.5&&lat>38.5&&lat<46&&n1>0.18)t=12;else if(lo<105.5&&lat>35)t=12;
    else if(la<24.6&&n2>0.2)t=15;
    else t=n1>0.31||(lo<119.5&&la>41.2)?11:10;
    if(city[i]&&t===17)t=16;ter[i]=t;
    const fz=(lat>39&&lon>124)?0.25:(lat>33&&lon>124.5&&lon<131)?0.28:(lon>129.5&&lat>30)?0.27:0.33;if((t===10||t===11||t===16||t===13)&&n2>fz&&!city[i])forest[i]=1;}
  // 고을 둘레에 특산 자원을 놓는다
  for(const d of CITY_DEF){const[c0,r0]=hexAt(wx(d[3]),wy(d[2]));(d[7]||[]).forEach((g,gi)=>{for(let tries=0;tries<12;tries++){const k=Math.floor(hash2(c0*7+gi,r0*3+tries)*6);let[c,r]=hexNb(c0,r0,k);if(tries>5){const k2=Math.floor(hash2(c0+tries,r0+gi)*6);[c,r]=hexNb(c,r,k2);}if(c<0||r<0||c>=cols||r>=rows)continue;const i=r*cols+c;if(city[i]||res[i]||(!land[i]&&g!=='건어물'&&g!=='소금'))continue;res[i]=g;break;}});}
  // 고을이 없는 땅에도 원자재를 흩어 놓는다 (새 고을을 세울 까닭이 생긴다)
  const near=(i,r0)=>{const c=i%cols,r=(i/cols)|0;for(let dr=-r0;dr<=r0;dr++)for(let dc=-r0;dc<=r0;dc++){const j=(r+dr)*cols+(c+dc);if(j>=0&&j<N&&(res[j]||city[j]))return true;}return false;};
  for(let i=0;i<N;i++){if(res[i]||city[i])continue;const c=i%cols,r=(i/cols)|0;const h=hash2(c*17+3,r*29+11);if(h>0.055)continue;const h2=h/0.055;if((ter[i]===17||ter[i]===16)&&(h2*7)%1<0.7)continue;
    const[x,y]=hexCenter(c,r);const[lon,lat]=xyToLonLat(x,y);const t=ter[i];let g=null;
    if(!land[i]){if(t===2&&h2<0.6)g='건어물';}
    else if(t===17)g=h2<0.6?'철':h2<0.88?'구리':'은';
    else if(t===16)g=forest[i]?(h2<0.4?'인삼':h2<0.7?'약재':'목재'):(h2<0.3?'철':h2<0.45?'구리':h2<0.7?'차':h2<0.92?'약재':'은');
    else if(forest[i])g=lat>40?(h2<0.45?'모피':h2<0.7?'인삼':'목재'):(h2<0.35?'목재':h2<0.6?'약재':h2<0.8?'한지':'모피');
    else if(t===12)g=h2<0.5?'말':'소금';
    else if(t===13||t===14)g='모피';
    else if(t===15)g=h2<0.5?'차':'약재';
    else{const coast=(()=>{for(let k=0;k<6;k++){const[nc,nr]=hexNb(c,r,k);const j=nr*cols+nc;if(nc>=0&&nr>=0&&nc<cols&&nr<rows&&!land[j])return true;}return false;})();
      if(coast&&h2<0.5)g='소금';else if(lat>40&&lon<127&&h2<0.5)g='말';else g=h2<0.35?'쌀':h2<0.55?'면포':h2<0.7?'비단':h2<0.85?'도자기':'말';}
    if(g&&!near(i,2))res[i]=g;}
  HEX={cols,rows,land,ter,forest,res,city,own:new Int16Array(N).fill(-1),sig:''};hexOwners(true);}
function hexIdx(c,r){return c<0||r<0||c>=HEX.cols||r>=HEX.rows?-1:r*HEX.cols+c;}
function cityHex(ct){const[c,r]=hexAt(wx(ct.lon),wy(ct.lat));return[c,r];}
// 영역: 고을마다 크기에 따라 1~4칸까지 땅을 거느린다
let HEX_CITIES=[];
function hexOwners(force){if(!G||!G.cities)return;const cs=Object.values(G.cities);const sig=cs.map(c=>c.owner+':'+c.size+':'+(c.terr||0)).join(',');if(!force&&HEX.sig===sig&&HEX_CITIES.length===cs.length)return false;
  HEX.sig=sig;HEX_CITIES=cs;const own=HEX.own.fill(-1);const d=new Int16Array(own.length).fill(99);const q=[];
  cs.forEach((ct,ci)=>{const[c,r]=cityHex(ct);const i=hexIdx(c,r);if(i<0)return;if(own[i]>=0)return;own[i]=ci;d[i]=0;q.push(i);});
  for(let h=0;h<q.length;h++){const i=q[h];const ci=own[i];const lim=2+Math.min(2,Math.floor(cs[ci].size/2))+(cs[ci].terr||0);if(d[i]>=lim)continue;const c=i%HEX.cols,r=(i/HEX.cols)|0;
    for(let k=0;k<6;k++){const[nc,nr]=hexNb(c,r,k);const j=hexIdx(nc,nr);if(j<0||!HEX.land[j]&&d[i]>=1)continue;if(d[j]>d[i]+1&&own[j]<0){own[j]=ci;d[j]=d[i]+1;q.push(j);}}}
  // 고을마다 특수 건물을 지을 땅이 적어도 8칸은 되게 넓힌다
  const landN=new Int16Array(cs.length);const cells=cs.map(()=>[]);for(let i=0;i<own.length;i++)if(own[i]>=0){cells[own[i]].push(i);if(HEX.land[i]&&d[i]>0)landN[own[i]]++;}
  for(let round=0;round<6;round++){let need=false;for(let ci=0;ci<cs.length;ci++){if(landN[ci]>=8)continue;need=true;const front=[];for(const i of cells[ci]){const c=i%HEX.cols,r=(i/HEX.cols)|0;for(let k=0;k<6;k++){const j=hexIdx(...hexNb(c,r,k));if(j>=0&&own[j]<0&&HEX.land[j])front.push(j);}}
      for(const j of front){if(landN[ci]>=8)break;if(own[j]>=0)continue;own[j]=ci;d[j]=round+3;landN[ci]++;cells[ci].push(j);}}if(!need)break;}
  HEX.cells=cells;HEX.landN=landN;
  HEX.dist=d;return true;}
cityXY=function(city){if(!HEX){if(typeof G==='undefined'||!G||!G.cities)return[wx(city.lon),wy(city.lat)];buildHex();}const[c,r]=cityHex(city);return hexCenter(c,r);};
function seasonTint(col,t,season,lat){let[r,g,b]=col;if(t>=10&&t<=11||t===16||t===15){if(season===2&&t!==15){r*=1.18;g*=0.98;b*=0.72;}if(season===3&&lat>36&&t!==15){const s=lat>40?0.75:0.45;r=r+(236-r)*s;g=g+(240-g)*s;b=b+(244-b)*s;}if(season===0){g*=1.05;}}
  if(t===13&&season===3){r=226;g=232;b=236;}return[r|0,g|0,b|0];}
function hexPath(g,x,y,R){g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/180*(60*k-30);const px=x+R*Math.cos(a),py=y+R*Math.sin(a);k?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();}
function hexCorner(x,y,R,k){const a=Math.PI/180*(60*k-30);return[x+R*Math.cos(a),y+R*Math.sin(a)];}
// 멀리서 볼 때 쓰는 그림 (영역이 바뀌거나 계절이 바뀌면 다시 그린다)
let HEXCACHE=null;
function renderHexCache(season){const S=0.8;const cv=document.createElement('canvas');cv.width=Math.ceil(HEX.cols*HX.W*S)+8;cv.height=Math.ceil(HEX.rows*HX.V*S)+8;const g=cv.getContext('2d');g.scale(S,S);
  g.fillStyle='rgb(30,72,112)';g.fillRect(0,0,cv.width,cv.height);
  for(let r=0;r<HEX.rows;r++)for(let c=0;c<HEX.cols;c++){const i=r*HEX.cols+c;const t=HEX.ter[i];if(t===0)continue;const[x,y]=hexCenter(c,r);const lat=xyToLonLat(x,y)[1];let col=seasonTint(TER[t].c,t,season,lat);if(HEX.forest[i])col=col.map(v=>v*0.72);
    const v=0.94+hash2(c,r)*0.1;g.fillStyle=`rgb(${col.map(z=>Math.min(255,z*v|0)).join(',')})`;hexPath(g,x,y,HX.R+0.25);g.fill();
    if(t===17){g.fillStyle='rgba(70,60,50,.65)';g.beginPath();g.moveTo(x-2.4,y+1.6);g.lineTo(x,y-2.6);g.lineTo(x+2.4,y+1.6);g.fill();}}
  if(typeof ccBgDraw==='function')ccBgDraw(g,season);/*1122j*/hexDrawTerritory(g,0,0,HEX.cols,HEX.rows,1/S*1.2,true);HEXCACHE={cv,S,season,sig:HEX.sig};}
function hexDrawTerritory(g,c0,r0,c1,r1,lw,cache){const cs=HEX_CITIES;
  for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const i=hexIdx(c,r);if(i<0)continue;const o=HEX.own[i];if(o<0)continue;const ct=cs[o];if(!ct)continue;const col=nationColor(ct.owner);const[x,y]=hexCenter(c,r);
    g.fillStyle=hexA(col,ct.owner==='player'?0.26:0.16);hexPath(g,x,y,HX.R+0.05);g.fill();
    for(let k=0;k<6;k++){const[nc,nr]=hexNb(c,r,k);const j=hexIdx(nc,nr);const oo=j<0?-1:HEX.own[j];if(oo>=0&&cs[oo]&&cs[oo].owner===ct.owner)continue;
      const[ax,ay]=hexCorner(x,y,HX.R*0.9,k),[bx,by]=hexCorner(x,y,HX.R*0.9,k+1);g.strokeStyle=hexA(col,0.95);g.lineWidth=lw*(ct.owner==='player'?2.4:1.8);g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();}}}
// 가까이서 볼 때: 칸마다 지형 장식을 그린다
function hexDecor(g,i,c,r,x,y,t,season,lat,k){const R=HX.R;const h=hash2(c*13+5,r*7+3);
  if(t<=2){if(h<0.3){g.strokeStyle='rgba(220,240,255,.35)';g.lineWidth=0.25;g.beginPath();g.moveTo(x-1.4,y+h*2);g.quadraticCurveTo(x-0.7,y-0.6+h*2,x,y+h*2);g.quadraticCurveTo(x+0.7,y+0.6+h*2,x+1.4,y+h*2);g.stroke();}return;}
  if(t===17){const snow=season===3||lat>37.5||h>0.5;for(const[dx,s]of[[-1.1,1],[1.2,0.8]]){const px=x+dx,base=y+1.9,top=base-3.6*s;g.fillStyle='#7d7262';g.beginPath();g.moveTo(px-2*s,base);g.lineTo(px,top);g.lineTo(px+2*s,base);g.fill();g.fillStyle='#5e5446';g.beginPath();g.moveTo(px,top);g.lineTo(px+2*s,base);g.lineTo(px+0.4*s,base);g.fill();
      if(snow){g.fillStyle='#f2f4f6';g.beginPath();g.moveTo(px-0.75*s,top+1.35*s);g.lineTo(px,top);g.lineTo(px+0.75*s,top+1.35*s);g.lineTo(px+0.2*s,top+1.1*s);g.fill();}}}
  if(t===16){g.fillStyle='rgba(90,84,50,.55)';for(const[dx,dy,s]of[[-1.3,0.8,1.2],[1.1,1.3,1]]){g.beginPath();g.ellipse(x+dx,y+dy,1.7*s,1.0*s,0,Math.PI,0);g.fill();}g.fillStyle='rgba(255,250,210,.25)';g.beginPath();g.ellipse(x-1.6,y+0.5,0.8,0.45,0,Math.PI,0);g.fill();}
  if(t===12){g.strokeStyle='rgba(150,120,70,.55)';g.lineWidth=0.25;for(const dy of[-0.8,1.1]){g.beginPath();g.moveTo(x-2,y+dy);g.quadraticCurveTo(x,y+dy-1,x+2,y+dy);g.stroke();}}
  if(HEX.forest[i]||t===15){const pal=t===15?['#2f6a32','#3f8a3c']:season===2?['#9a5a24','#c2782e']:season===3&&lat>36?['#3d5a46','#e8eef0']:['#2c5a30','#3b7238'];
    const pts=[[-1.6,-0.4],[1.4,-0.9],[0,1.2],[-0.2,-1.9],[1.9,1.1]];for(let n=0;n<(t===15?4:5);n++){const[dx,dy]=pts[n];const px=x+dx*0.95,py=y+dy*0.95+1;
      if(t===15){g.fillStyle=pal[n%2];g.beginPath();g.arc(px,py-0.6,0.95,0,7);g.fill();}else{g.fillStyle='#4a3524';g.fillRect(px-0.12,py-0.2,0.24,0.6);g.fillStyle=pal[0];g.beginPath();g.moveTo(px-0.95,py);g.lineTo(px,py-2.1);g.lineTo(px+0.95,py);g.fill();g.fillStyle=pal[1];g.beginPath();g.moveTo(px,py-2.1);g.lineTo(px+0.95,py);g.lineTo(px+0.15,py);g.fill();}}}
  if(t===10&&!HEX.forest[i]&&h>0.72){g.fillStyle='rgba(60,100,40,.4)';for(let n=0;n<3;n++)g.fillRect(x-1.5+n*1.3,y+0.6-(n%2)*0.5,0.25,0.7);}
  if(t===11&&!HEX.forest[i]&&h>0.6&&season<3){g.strokeStyle='rgba(120,100,40,.5)';g.lineWidth=0.22;for(let n=0;n<3;n++){g.beginPath();g.moveTo(x-1.8,y-0.6+n*0.8);g.lineTo(x+1.8,y-0.6+n*0.8);g.stroke();}}}
function hexResIcon(g,x,y,res,k){const gl=RES_GLYPH[res];if(!gl)return;const rr=Math.max(1.15,7*k),px=x+HX.R*0.42,py=y+HX.R*0.38;
  const art=mapResourceArt[gl];if(art){paintMapResource(g,px,py,rr,art);return;}
  g.fillStyle='rgba(40,26,14,.85)';g.beginPath();g.arc(px,py,rr,0,7);g.fill();g.strokeStyle="#e8c45a";g.lineWidth=Math.max(0.22,1.2*k);g.stroke();
  g.fillStyle='#f6e7b8';g.font=`700 ${rr*1.35}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(gl,px,py+0.05);}
// 경로: 고을 사이 길을 육각 칸으로 찾는다 (지형마다 걸음이 다르다)
const ROUTE_HEX={};
function routeKey(r){return r.a<r.b?r.a+'|'+r.b:r.b+'|'+r.a;}
function hexRoute(r){const key=routeKey(r);if(ROUTE_HEX[key])return ROUTE_HEX[key];if(!HEX)buildHex();const A=G.cities[r.a],B=G.cities[r.b];if(!A||!B)return null;
  const[sc,sr]=cityHex(A),[tc,tr]=cityHex(B);const s=hexIdx(sc,sr),t=hexIdx(tc,tr);if(s<0||t<0)return null;const N=HEX.land.length;const dist=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1);
  const ok=j=>{if(j===t||j===s)return true;return r.sea?(!HEX.land[j]||HEX.city[j]):!!HEX.land[j];};const cost=j=>{if(!HEX.land[j])return 1;let m=TER[HEX.ter[j]].mv;if(HEX.forest[j])m+=0.5;return m;};
  const[tx,ty]=hexCenter(tc,tr);const hh=j=>{const[x,y]=hexCenter(j%HEX.cols,(j/HEX.cols)|0);return Math.hypot(x-tx,y-ty)/HX.W;};
  const hk=[],hv=[];const push=(key,v)=>{hk.push(key);hv.push(v);let n=hk.length-1;while(n>0){const p=(n-1)>>1;if(hk[p]<=hk[n])break;[hk[p],hk[n]]=[hk[n],hk[p]];[hv[p],hv[n]]=[hv[n],hv[p]];n=p;}};
  const pop=()=>{const v=hv[0];const lk=hk.pop(),lv=hv.pop();if(hk.length){hk[0]=lk;hv[0]=lv;let n=0;for(;;){const l=2*n+1,r2=l+1;let m=n;if(l<hk.length&&hk[l]<hk[m])m=l;if(r2<hk.length&&hk[r2]<hk[m])m=r2;if(m===n)break;[hk[m],hk[n]]=[hk[n],hk[m]];[hv[m],hv[n]]=[hv[n],hv[m]];n=m;}}return v;};
  push(hh(s),s);dist[s]=0;const closed=new Uint8Array(N);let found=false,guard=0;
  while(hk.length&&guard++<80000){const i=pop();if(closed[i])continue;closed[i]=1;if(i===t){found=true;break;}
    const c=i%HEX.cols,rr=(i/HEX.cols)|0;for(let k=0;k<6;k++){const[nc,nr]=hexNb(c,rr,k);const j=hexIdx(nc,nr);if(j<0||closed[j]||!ok(j))continue;const nd=dist[i]+cost(j);if(nd<dist[j]){dist[j]=nd;prev[j]=i;push(nd+hh(j)*0.95,j);}}}
  if(!found){ROUTE_HEX[key]={path:null,deg:r.d,a:r.a};return ROUTE_HEX[key];}
  const cells=[];for(let i=t;;i=prev[i]){cells.push(i);if(i===s||prev[i]<0)break;}cells.reverse();
  const deg=dist[t]*HX.W/MAP.PPD*0.8;ROUTE_HEX[key]={path:cells,deg:Math.max(r.d*0.85,deg),steps:cells.length-1,a:r.a};return ROUTE_HEX[key];}
function routeDeg(r){const h=hexRoute(r);return h?h.deg:r.d;}
// 고을 경로(여러 고을)를 칸 목록으로 잇는다
function hexChain(ids){const out=[];for(let i=0;i<ids.length-1;i++){const e=adj(ids[i]).find(([v])=>v===ids[i+1]);if(!e)continue;const h=hexRoute(e[1]);if(!h||!h.path){const a=cityHex(G.cities[ids[i]]),b=cityHex(G.cities[ids[i+1]]);out.push(hexIdx(...a),hexIdx(...b));continue;}
  let p=h.path;if(h.a!==ids[i])p=p.slice().reverse();for(const j of p)if(out[out.length-1]!==j)out.push(j);}return out;}
function hexXY(j){return hexCenter(j%HEX.cols,(j/HEX.cols)|0);}
// 내 이동 수단 그림: 걸어서 → 수레 → 자전거 → 증기 수레 → 오토바이 → 자동차 → 트럭, 바닷길은 배
const TOKENS={tk_walk:58,tk_cart:34,tk_bike:46,tk_boat:40,tk_steam:46,tk_moto:46,tk_car:30,tk_truck:36};
function travelToken(){const p=G.p;if(UI.moverSea||(UI.forceBoat&&UI.mover))return'tk_boat';const v=typeof bestVeh==='function'?bestVeh():null;
  if(v){if(/자전거/.test(v))return'tk_bike';if(/증기/.test(v))return'tk_steam';if(/오토바이/.test(v))return'tk_moto';if(/트럭/.test(v))return'tk_truck';if(/자동차|전기차/.test(v))return'tk_car';}
  if((p.carts||0)>0)return'tk_cart';/* 1121i 지도 위 내 말 = 내 인물 전신 그림 (유니티와 같게) */const f='tk_fig_'+(typeof playerPt==='function'?playerPt(p):(p.sex==='f'?'f_modern':'m_modern'));if(!IMG[f]&&typeof loadImg==='function')loadImg(f,'img/'+f+'.webp');const im=IMG[f];return im&&im.complete&&im.naturalWidth?f:'tk_walk';}
function drawToken(g,x,y,k){if(!IMG.tk_walk&&typeof loadImg==='function')for(const n of Object.keys(TOKENS))loadImg(n,'img/'+n+'.webp');
  const key=travelToken();const im=IMG[key];const moving=!!UI.mover;const t=performance.now();const bob=moving?Math.abs(Math.sin(t/(key==='tk_walk'||key.startsWith('tk_fig_')?110:160)))*2.2*k:Math.sin(t/420)*1*k;
  g.fillStyle='rgba(20,12,6,.35)';g.beginPath();g.ellipse(x,y,13*k,4*k,0,0,7);g.fill();g.strokeStyle='rgba(244,211,107,.9)';g.lineWidth=1.5*k;g.beginPath();g.ellipse(x,y,15*k,5*k,0,0,7);g.stroke();
  if(im&&im.complete&&im.naturalWidth){const h=(TOKENS[key]||96)*k*(key==='tk_boat'?1:1),w=h*im.naturalWidth/im.naturalHeight;g.save();g.translate(x,y-bob);if((UI.moverDir||1)<0)g.scale(-1,1);g.drawImage(im,-w/2,-h+2*k,w,h);g.restore();}
  else{g.fillStyle='#f4d36b';g.strokeStyle='#2a1a10';g.lineWidth=1.2*k;g.beginPath();g.moveTo(x,y-14*k+bob);g.lineTo(x-7*k,y-28*k+bob);g.lineTo(x+7*k,y-28*k+bob);g.closePath();g.fill();g.stroke();}}
// 이동할 때 지도에서 말이 칸을 따라 움직인다
async function animTravel(ids){if(UI.mode!=='map'||!HEX)return;const cells=hexChain(ids);if(cells.length<2)return;const dur=Math.min(2600,500+cells.length*70);const t0=performance.now();
  await new Promise(res=>{const st=()=>{const k=Math.min(1,(performance.now()-t0)/dur);const f=k*(cells.length-1);const a=Math.floor(f),b=Math.min(cells.length-1,a+1);const[ax,ay]=hexXY(cells[a]),[bx,by]=hexXY(cells[b]);const u=f-a;UI.mover=[ax+(bx-ax)*u,ay+(by-ay)*u];if(Math.abs(bx-ax)>0.01)UI.moverDir=bx>ax?1:-1;UI.moverSea=!HEX.land[cells[a]]&&!HEX.land[cells[b]];CAM.x+=(UI.mover[0]-CAM.x)*0.12;CAM.y+=(UI.mover[1]-CAM.y)*0.12;if(k<1)requestAnimationFrame(st);else{UI.mover=null;UI.moverSea=false;res();}};st();});}
function drawBanner(g,ct,x,y,k){const col=nationColor(ct.owner);const fs=12*k;g.font=`700 ${fs}px "Gowun Batang",serif`;const tw=g.measureText(ct.name).width;const h=fs+6*k,w=tw+h+12*k;const bx=x-w/2,by=y+HX.R*0.55;
  g.fillStyle='rgba(20,14,10,.55)';g.fillRect(bx+1.2*k,by+1.2*k,w,h);g.fillStyle=hexA(col,0.95);g.fillRect(bx,by,w,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(bx,by+h-2*k,w,2*k);
  g.fillStyle='#1d140d';g.beginPath();g.arc(bx+h/2,by+h/2,h/2-1.5*k,0,7);g.fill();g.fillStyle='#f6e7b8';g.font=`700 ${fs*0.85}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(ct.size,bx+h/2,by+h/2+0.5*k);
  g.font=`700 ${fs}px "Gowun Batang",serif`;g.fillStyle=ct.owner==='player'?'#fff2b0':'#fbf3e0';g.textAlign='left';g.fillText(ct.name,bx+h+4*k,by+h/2+0.5*k);
  if(ct.owner==='player'){g.strokeStyle='#f4d36b';g.lineWidth=1.4*k;g.strokeRect(bx,by,w,h);}
  if(ct.issues&&ct.issues.length){g.fillStyle='#d9472f';g.beginPath();g.arc(bx+w-1*k,by,3.4*k,0,7);g.fill();g.fillStyle='#fff';g.font=`700 ${5*k}px sans-serif`;g.textAlign='center';g.fillText('!',bx+w-1*k,by+0.3*k);}}
drawMap=function(cv,G,UIST){
  if(!HEX)buildHex();hexOwners();const season=seasonIdx(G.m);if(!HEXCACHE||HEXCACHE.season!==season||HEXCACHE.sig!==HEX.sig)renderHexCache(season);
  const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;g.setTransform(1,0,0,1,0,0);g.fillStyle='rgb(30,72,112)';g.fillRect(0,0,W,H);
  const z=CAM.z*dpr;g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);g.imageSmoothingEnabled=true;const k=1/CAM.z;const scr=HX.R*z;
  const vx0=CAM.x-W/2/z,vx1=CAM.x+W/2/z,vy0=CAM.y-H/2/z,vy1=CAM.y+H/2/z;
  if(scr<9){g.drawImage(HEXCACHE.cv,0,0,HEXCACHE.cv.width/HEXCACHE.S,HEXCACHE.cv.height/HEXCACHE.S);}
  else{const c0=Math.max(0,Math.floor(vx0/HX.W)-1),c1=Math.min(HEX.cols,Math.ceil(vx1/HX.W)+2),r0=Math.max(0,Math.floor(vy0/HX.V)-1),r1=Math.min(HEX.rows,Math.ceil(vy1/HX.V)+2);
    for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const i=r*HEX.cols+c;const t=HEX.ter[i];const[x,y]=hexCenter(c,r);const lat=xyToLonLat(x,y)[1];let col=seasonTint(TER[t].c,t,season,lat);if(HEX.forest[i])col=col.map(v=>v*0.86);
      const v=0.95+hash2(c,r)*0.08;g.fillStyle=`rgb(${col.map(q=>Math.min(255,q*v|0)).join(',')})`;hexPath(g,x,y,HX.R+0.06);g.fill();}
    if(typeof ccBgDraw==='function')ccBgDraw(g,season);/*1122j*/if(scr>=14){g.strokeStyle='rgba(20,20,10,.16)';g.lineWidth=0.7*k;for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const i=r*HEX.cols+c;if(HEX.ter[i]<2)continue;const[x,y]=hexCenter(c,r);hexPath(g,x,y,HX.R);g.stroke();}}
    if(scr>=13)for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const i=r*HEX.cols+c;const[x,y]=hexCenter(c,r);hexDecor(g,i,c,r,x,y,HEX.ter[i],season,xyToLonLat(x,y)[1],k);if(typeof drawImp==='function'&&G.imps)drawImp(g,i,x,y,k);}
    hexDrawTerritory(g,c0,r0,c1,r1,1.2*k,false);
    if(scr>=10)for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const i=r*HEX.cols+c;if(HEX.res[i]){const[x,y]=hexCenter(c,r);hexResIcon(g,x,y,HEX.res[i],k);}}}
  // 강
  g.strokeStyle=season===3?'rgba(190,215,232,0.9)':'rgba(70,130,180,0.9)';g.lineCap='round';g.lineJoin='round';
  for(const rv of RIVERS){g.lineWidth=Math.max(0.35,2.2*k);g.beginPath();rv.forEach(([lo,la],i)=>{const x=wx(lo),y=wy(la);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();}
  // 고른 고을까지의 길 (칸을 따라 점선과 발자국)
  if(UIST.path&&UIST.path.length>1){const cells=hexChain(UIST.path);g.strokeStyle='rgba(255,236,160,.95)';g.lineWidth=2.2*k;g.setLineDash([5*k,4*k]);g.beginPath();cells.forEach((j,n)=>{const[x,y]=hexXY(j);n?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();g.setLineDash([]);
    g.fillStyle='rgba(255,236,160,.9)';cells.forEach((j,n)=>{if(n%3)return;const[x,y]=hexXY(j);g.beginPath();g.arc(x,y,1.6*k,0,7);g.fill();});}
  // 고을
  const list=Object.values(G.cities).sort((a,b)=>b.lat-a.lat);const pad=60*k;
  for(const ct of list){const[x,y]=cityXY(ct);if(x<vx0-pad||x>vx1+pad||y<vy0-pad||y>vy1+pad)continue;const col=nationColor(ct.owner);
    const big=scr>=9;const sw=big?HX.R*(1.35+ct.size*0.12):Math.max(HX.R*1.2,(14+ct.size*4)*k);
    if(big){g.fillStyle=hexA(col,0.35);hexPath(g,x,y,HX.R*0.92);g.fill();g.strokeStyle=hexA(col,1);g.lineWidth=1.3*k;g.stroke();}
    else{g.fillStyle=hexA(col,0.5);g.beginPath();g.arc(x,y,sw*0.3,0,7);g.fill();}
    if(!(typeof drawCityIcon==='function'&&drawCityIcon(g,ct,x,y+HX.R*0.2,0,sw))){g.fillStyle='#d9ccb0';g.fillRect(x-sw*0.3,y-sw*0.3,sw*0.6,sw*0.3);}
    if(CAM.z>1.4)drawBanner(g,ct,x,y,k);}
  const pc=G.cities[G.p.city];if(pc){const fj=G.p.field&&G.p.field.j>=0?G.p.field.j:-1;let[x,y]=UI.mover||(fj>=0?hexXY(fj):cityXY(pc));if(!UI.mover&&fj<0){x+=HX.R*0.38;y+=HX.R*0.55;}/* 1122 주인공 발이 고을 칸 안에 (유니티와 같게) */if(!UI.mover&&fj>=0){g.strokeStyle='rgba(244,211,107,.95)';g.lineWidth=1.6*k;hexPath(g,x,y,HX.R*0.95);g.stroke();}drawToken(g,x,y,k);}
  if(UIST.found){const[lx,ly]=UIST.found;g.strokeStyle='#f4d36b';g.lineWidth=2*k;g.setLineDash([4*k,4*k]);hexPath(g,...hexCenter(...hexAt(lx,ly)),HX.R*0.95);g.stroke();g.setLineDash([]);}
  // 마우스를 올린 칸 이름
  if(UIST.hoverHex!=null&&scr>=9){const j=UIST.hoverHex;const[x,y]=hexXY(j);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.2*k;hexPath(g,x,y,HX.R*0.96);g.stroke();}
  g.setTransform(1,0,0,1,0,0);
  if(UIST.hoverHex!=null&&scr>=9){const j=UIST.hoverHex;const t=HEX.ter[j];const lab=`${TER[t].n}${HEX.forest[j]?' · 숲':''}${HEX.res[j]?' · '+HEX.res[j]:''}${HEX.own[j]>=0&&HEX_CITIES[HEX.own[j]]?' · '+HEX_CITIES[HEX.own[j]].name+' 땅':''}${HEX.land[j]?` · 걸음 ×${(TER[t].mv+(HEX.forest[j]?0.5:0)).toFixed(1)}`:''}`;
    g.font=`${13*dpr}px "Gowun Batang",serif`;const tw=g.measureText(lab).width;g.fillStyle='rgba(28,18,10,.85)';g.fillRect(10*dpr,H-34*dpr,tw+16*dpr,24*dpr);g.fillStyle='#f3e6c4';g.textAlign='left';g.textBaseline='middle';g.fillText(lab,18*dpr,H-22*dpr);}
};
// 마우스가 올라간 칸을 기억한다
window.addEventListener('mousemove',e=>{if(typeof G==='undefined'||!G||UI.mode!=='map'||!HEX||typeof CV==='undefined'||!CV)return;const rc=CV.getBoundingClientRect();if(e.clientX<rc.left||e.clientX>rc.right||e.clientY<rc.top||e.clientY>rc.bottom){UI.hoverHex=null;return;}
  const[x,y]=screenToWorld(CV,e.clientX-rc.left,e.clientY-rc.top);const[c,r]=hexAt(x,y);const j=hexIdx(c,r);UI.hoverHex=j>=0?j:null;});
