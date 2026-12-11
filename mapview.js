/* 조선입지전 — 2.5D 전략 지도 (저해상도 동아시아 + 고해상도 한반도) */
'use strict';
const MAP={LON0:99,LON1:146,LAT0:18,LAT1:47.5,PPD:40,YS:0.8,TOP:30,EH:1.4};
const HI={LON0:123.6,LON1:131.4,LAT0:32.9,LAT1:43.4,PPD:200,TD:0.025};
const LO={TD:0.1};
const POLYS=[
 [[99,47.5],[140,47.5],[138.5,46.5],[137.5,45.2],[135.5,43.8],[133,42.8],[132,43.2],[131.8,43.0],[131.2,42.6],[130.7,42.3],[130.2,42.0],[129.8,41.4],[129.7,40.8],[128.9,40.4],[128.0,39.9],[127.5,39.7],[127.6,39.2],[128.3,38.7],[128.6,38.3],[129.0,37.7],[129.4,36.9],[129.5,36.0],[129.45,35.5],[129.2,35.1],[128.6,34.9],[127.8,34.65],[127.3,34.5],[126.6,34.3],[126.3,34.5],[126.35,35.1],[126.5,35.6],[126.6,36.0],[126.2,36.6],[126.5,36.9],[126.8,37.2],[126.6,37.5],[126.2,37.7],[125.5,37.7],[125.0,37.9],[124.8,38.2],[125.2,38.6],[125.3,39.0],[125.0,39.5],[124.6,39.7],[124.2,39.9],[123.2,39.7],[122.2,39.3],[121.3,38.8],[121.4,39.4],[121.9,40.0],[122.3,40.6],[121.4,40.9],[120.5,40.3],[119.5,39.8],[118.6,39.1],[117.7,38.9],[117.8,38.3],[118.8,37.6],[119.1,37.2],[119.8,37.3],[120.6,37.75],[121.4,37.6],[122.5,37.4],[122.2,36.9],[121.0,36.6],[120.4,36.1],[119.4,35.2],[119.3,34.6],[120.3,34.2],[120.9,32.6],[121.9,31.6],[121.7,30.9],[121.0,30.6],[121.9,30.0],[121.6,29.0],[121.0,28.0],[120.2,27.0],[119.6,26.0],[118.8,24.8],[117.5,23.8],[116.0,22.8],[114.2,22.3],[113.5,22.2],[112,21.7],[110.5,21.2],[110.2,20.3],[109.7,21.5],[108.5,21.6],[107,21.0],[106.5,20.2],[105.8,19.0],[106.3,18.0],[99,18]],
 [[126.15,33.25],[126.95,33.3],[126.95,33.6],[126.3,33.55]],
 [[129.15,34.1],[129.5,34.25],[129.45,34.7],[129.2,34.6]],
 [[128.45,34.75],[128.75,34.72],[128.72,35.0],[128.5,34.98]],
 [[127.8,34.72],[128.05,34.72],[128.02,34.9],[127.82,34.88]],
 [[126.1,34.35],[126.4,34.35],[126.35,34.55],[126.12,34.52]],
 [[130.78,37.45],[130.95,37.47],[130.92,37.56],[130.8,37.55]],
 [[126.35,37.6],[126.55,37.6],[126.55,37.78],[126.38,37.78]],
 [[129.6,33.3],[129.8,32.6],[130.0,31.4],[130.6,31.0],[131.1,31.4],[131.5,32.0],[131.9,32.8],[131.6,33.4],[131.0,33.95],[130.5,33.9],[129.9,33.6]],
 [[132.4,33.0],[133.0,32.75],[134.2,33.3],[134.75,33.8],[134.6,34.2],[133.5,34.4],[132.8,34.1]],
 [[130.9,34.0],[131.8,34.0],[132.4,34.3],[133.5,34.5],[134.4,34.7],[135.2,34.6],[135.15,34.3],[135.3,33.9],[135.8,33.45],[136.3,34.0],[136.85,34.3],[136.8,34.75],[137.3,34.65],[138.2,34.65],[138.8,34.6],[138.9,35.1],[139.2,35.2],[139.7,35.3],[139.8,35.0],[140.4,35.1],[140.9,35.7],[140.6,36.3],[140.9,37.0],[141.0,37.8],[141.6,38.4],[141.9,39.2],[142.0,39.8],[141.5,40.6],[141.4,41.4],[140.8,41.2],[140.0,40.7],[139.9,39.9],[139.6,38.8],[139.2,38.2],[138.5,37.4],[137.3,36.9],[136.8,37.3],[136.7,36.9],[136.0,36.0],[135.4,35.6],[134.6,35.6],[133.4,35.5],[132.6,35.4],[131.6,34.7],[131.0,34.4]],
 [[140.0,41.4],[140.6,41.7],[141.2,41.8],[141.7,42.6],[143.3,41.9],[144.5,42.9],[145.6,43.3],[145.0,44.1],[143.7,44.2],[141.9,45.4],[141.6,44.4],[141.4,43.4],[140.4,43.3],[140.0,42.6],[139.8,42.0]],
 [[141.8,47.5],[142.0,46.0],[142.4,45.9],[143.4,47.5]],
 [[120.1,23.0],[120.8,21.95],[121.5,22.7],[121.9,24.6],[121.5,25.3],[121.0,25.0],[120.2,23.8]],
 [[127.6,26.05],[128.35,26.75],[128.2,26.9],[127.65,26.4]],
 [[108.6,19.1],[109.5,18.2],[110.5,18.7],[111,19.9],[110.6,20.1],[109.2,20.0]],
];
const POLY_BB=POLYS.map(p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);}return[a,b,c,d];});
function pip(x,y,p){let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if(((yi>y)!=(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}return ins;}
function hash2(x,y){let h=x*374761393+y*668265263;h=(h^(h>>13))*1274126177;return((h^(h>>16))>>>0)/4294967295;}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const s=t=>t*t*(3-2*t);const a=hash2(xi,yi),b=hash2(xi+1,yi),c=hash2(xi,yi+1),d=hash2(xi+1,yi+1);return a+(b-a)*s(xf)+(c-a)*s(yf)+(a-b-c+d)*s(xf)*s(yf);}
function hexA(hex,a){const n=parseInt(hex.slice(1),16);return`rgba(${n>>16},${(n>>8)&255},${n&255},${a})`;}
function seasonIdx(m){return m<=3?0:m<=6?1:m<=9?2:3;}
let CITY_PTS=null;
function rawLand(lon,lat){
  const ox=(vnoise(lon*9,lat*9)-0.5)*0.07+(vnoise(lon*31,lat*31)-0.5)*0.025,oy=(vnoise(lon*9+50,lat*9+50)-0.5)*0.07;
  const x=lon+ox,y=lat+oy;
  for(let i=0;i<POLYS.length;i++){const b=POLY_BB[i];if(x<b[0]||x>b[1]||y<b[2]||y>b[3])continue;if(pip(x,y,POLYS[i]))return true;}return false;}
function isLand(lon,lat){if(!CITY_PTS)CITY_PTS=CITY_DEF.map(d=>[d[3],d[2]]);for(const[cx,cy]of CITY_PTS)if(Math.abs(cx-lon)<0.07&&Math.abs(cy-lat)<0.06)return true;return rawLand(lon,lat);}
// 경계가 부드러운 사각 영역 (가장자리 f도에 걸쳐 0→1), 잡음으로 경계를 흐트러뜨린다
function softBox(lon,lat,x0,x1,y0,y1,f){const n=(vnoise(lon*2.3+7,lat*2.3+3)-0.5)*f*1.6;const r=(v,a,b)=>{const t=Math.min(v-a,b-v)/f;return t<=0?0:t>=1?1:t*t*(3-2*t);};return r(lon+n,x0,x1)*r(lat-n,y0,y1);}
function regionBias(lon,lat){let b=0;
  b+=Math.max(0,lon-127.4)*0.95*softBox(lon,lat,127.0,129.9,35.0,41.8,0.6);
  b+=1.6*softBox(lon,lat,125.6,130.0,39.9,43.4,0.9);
  b+=0.8*softBox(lon,lat,126.8,129.2,35.0,36.4,0.4);
  if(lon<110)b+=(110-lon)*0.22;b+=1.3*softBox(lon,lat,111.6,114.9,34.1,40.9,0.6);
  b+=1.8*softBox(lon,lat,135.5,139.5,34.7,37.3,0.5);b+=0.8*softBox(lon,lat,138.7,141.3,36.7,40.8,0.5);
  b+=0.6*softBox(lon,lat,90,119.4,41.1,60,0.6);return b;}
function buildGrid(L0,L1,A0,A1,TD){
  const cols=Math.ceil((L1-L0)/TD),rows=Math.ceil((A1-A0)/TD);const land=new Uint8Array(cols*rows);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)land[r*cols+c]=isLand(L0+(c+.5)*TD,A1-(r+.5)*TD)?1:0;
  const bfs=(seedLand)=>{const d=new Int16Array(cols*rows).fill(-1);const q=new Int32Array(cols*rows);let qh=0,qt=0;for(let i=0;i<land.length;i++)if(land[i]===seedLand){d[i]=0;q[qt++]=i;}
    while(qh<qt){const i=q[qh++],c=i%cols,r=(i/cols)|0;const nb=[c>0?i-1:-1,c<cols-1?i+1:-1,r>0?i-cols:-1,r<rows-1?i+cols:-1];for(const j of nb){if(j>=0&&d[j]<0){d[j]=d[i]+1;q[qt++]=j;}}}return d;};
  const dist=bfs(0),sdist=bfs(1);const elev=new Float32Array(cols*rows);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c;if(!land[i])continue;const lon=L0+c*TD,lat=A1-r*TD;const dd=dist[i]*TD;
    const n=vnoise(lon*1.3,lat*1.3)*0.6+vnoise(lon*3.2,lat*3.2)*0.3+vnoise(lon*9,lat*9)*0.15;
    elev[i]=Math.max(0,Math.min(7.5,Math.min(dd,1.6)*1.6+n*3.4-1.25+regionBias(lon,lat)));}
  return{L0,L1,A0,A1,TD,cols,rows,land,dist,sdist,elev};}
let TERRAIN=null,MAPCANVAS=null,HICANVAS=null,MAPSEASON=-1;
function buildTerrain(){return{lo:buildGrid(MAP.LON0,MAP.LON1,MAP.LAT0,MAP.LAT1,LO.TD),hi:buildGrid(HI.LON0,HI.LON1,HI.LAT0,HI.LAT1,HI.TD)};}
function elevAt(lon,lat){if(!TERRAIN)return 0;const g=(lon>HI.LON0&&lon<HI.LON1&&lat>HI.LAT0&&lat<HI.LAT1)?TERRAIN.hi:TERRAIN.lo;const c=Math.floor((lon-g.L0)/g.TD),r=Math.floor((g.A1-lat)/g.TD);if(c<0||r<0||c>=g.cols||r>=g.rows)return 0;return g.elev[r*g.cols+c];}
function wx(lon){return(lon-MAP.LON0)*MAP.PPD;}
function wy(lat){return(MAP.LAT1-lat)*MAP.PPD*MAP.YS+MAP.TOP;}
function cityXY(city){return[wx(city.lon),wy(city.lat)-elevAt(city.lon,city.lat)*MAP.EH];}
function xyToLonLat(x,y){return[MAP.LON0+x/MAP.PPD,MAP.LAT1-(y-MAP.TOP)/(MAP.PPD*MAP.YS)];}
function landRGB(e,season,lon,lat,v){
  const pal=[[[198,190,140],[132,164,88],[98,136,72],[112,114,80],[128,118,100],[238,238,234]],
   [[196,186,128],[96,148,68],[70,122,58],[88,104,66],[118,110,94],[238,238,234]],
   [[206,184,124],[178,154,82],[160,108,52],[128,96,62],[120,108,92],[238,238,234]],
   [[224,226,224],[214,220,222],[198,206,208],[172,178,182],[150,150,156],[248,250,252]]][season];
  const f=Math.min(4.99,e*0.75);const i=Math.floor(f),t=f-i;const a=pal[i],b=pal[Math.min(5,i+1)];
  let col=[0,1,2].map(k=>a[k]+(b[k]-a[k])*t);
  if(season!==3&&lat>41.3&&lon<119.5)col=[col[0]*1.12,col[1]*1.02,col[2]*0.8];
  if(season!==3&&lat<27)col=[col[0]*0.9,col[1]*1.05,col[2]*0.9];
  return col.map(c=>c*(0.94+v*0.12));}
function paintGrid(g,cv,ppd,ox,oy,eh,season,fine){
  const tmp=document.createElement('canvas');tmp.width=cv.width;tmp.height=cv.height;const ctx=tmp.getContext('2d');const tw=g.TD*ppd,th=g.TD*ppd*MAP.YS;
  const sea=ctx.createLinearGradient(0,0,0,cv.height);sea.addColorStop(0,'#2c5376');sea.addColorStop(1,'#204868');ctx.fillStyle=sea;ctx.fillRect(0,0,cv.width,cv.height);
  for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){const i=r*g.cols+c;if(g.land[i])continue;const d=g.sdist[i]*g.TD;if(d<0.35){ctx.fillStyle=`rgba(130,190,205,${0.42*(1-d/0.35)})`;ctx.fillRect(ox+c*tw,oy+r*th,tw+0.6,th+0.6);}}
  for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){const i=r*g.cols+c;if(!g.land[i])continue;const lon=g.L0+c*g.TD,lat=g.A1-r*g.TD;const e=g.elev[i];const h=e*eh;
    const n=r>0&&g.land[i-g.cols]?g.elev[i-g.cols]:0,w=c>0&&g.land[i-1]?g.elev[i-1]:0;const lit=Math.max(-0.22,Math.min(0.22,((e-n)+(e-w)*0.6)*0.011/g.TD));
    const col=landRGB(e,season,lon,lat,hash2(c*7+r,r*13));const x=ox+c*tw,y=oy+r*th;
    ctx.fillStyle=`rgb(${col.map(v=>Math.round(v*0.6)).join(',')})`;ctx.fillRect(x,y-h+th,tw+0.6,h+0.6);
    ctx.fillStyle=`rgb(${col.map(v=>Math.round(Math.min(255,v*(1+lit)))).join(',')})`;ctx.fillRect(x,y-h,tw+0.6,th+0.6);
    if(g.sdist[i]===0&&r<g.rows-1&&!g.land[i+g.cols]){ctx.fillStyle='rgba(236,226,186,0.55)';ctx.fillRect(x,y-h+th-th*0.3,tw+0.6,th*0.4);}}
  const fin=cv.getContext('2d');fin.filter=`blur(${fine?2.2:0.7}px)`;fin.drawImage(tmp,0,0);fin.filter='none';
  {const ctx=fin;
  for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){const i=r*g.cols+c;if(!g.land[i])continue;const e=g.elev[i];const hv=hash2(c*3+1,r*5+2);const x=ox+c*tw,y=oy+r*th-e*eh;
    const S=fine?tw*5:tw*2.2;
    if(e>=4.2&&hv<(fine?0.02:0.22)){const snow=e>5.9||season===3;ctx.fillStyle=snow?'#eef1f3':'#82745f';ctx.beginPath();ctx.moveTo(x-S*0.6,y+th);ctx.lineTo(x,y-S*(0.7+e*0.05));ctx.lineTo(x+S*0.6,y+th);ctx.fill();ctx.fillStyle=snow?'#c4cbd1':'#5f5545';ctx.beginPath();ctx.moveTo(x,y-S*(0.7+e*0.05));ctx.lineTo(x+S*0.6,y+th);ctx.lineTo(x+S*0.12,y+th);ctx.fill();}
    else if(e>1.4&&e<4.4&&hv<(fine?0.006:0.16)){const pine=IMG&&IMG.pine&&IMG.pine.complete&&IMG.pine.naturalWidth&&fine;
      if(pine){const pw=tw*4.2,ph=pw*IMG.pine.naturalHeight/IMG.pine.naturalWidth;ctx.drawImage(IMG.pine,x-pw/2,y+th-ph,pw,ph);}
      else{ctx.fillStyle=season===2?'#8a5a2a':season===3?'#5d6b60':'#2f5a34';ctx.beginPath();ctx.moveTo(x,y-S*0.7);ctx.lineTo(x+S*0.35,y+th*0.6);ctx.lineTo(x-S*0.35,y+th*0.6);ctx.fill();}}}}
}
function renderMapBase(season){
  if(!TERRAIN)TERRAIN=buildTerrain();const lo=TERRAIN.lo,hi=TERRAIN.hi;
  const cv=document.createElement('canvas');cv.width=Math.ceil((MAP.LON1-MAP.LON0)*MAP.PPD);cv.height=Math.ceil((MAP.LAT1-MAP.LAT0)*MAP.PPD*MAP.YS+MAP.TOP+12);
  paintGrid(lo,cv,MAP.PPD,0,MAP.TOP,MAP.EH,season,false);
  const s=HI.PPD/MAP.PPD;const pad=60;const hc=document.createElement('canvas');hc.width=Math.ceil((HI.LON1-HI.LON0)*HI.PPD);hc.height=Math.ceil((HI.LAT1-HI.LAT0)*HI.PPD*MAP.YS)+pad;
  paintGrid(hi,hc,HI.PPD,0,pad,MAP.EH*s,season,true);
  // 가장자리를 부드럽게 섞는다
  const hx=hc.getContext('2d');hx.globalCompositeOperation='destination-in';const fe=40;
  const gx=hx.createLinearGradient(0,0,hc.width,0);gx.addColorStop(0,'rgba(0,0,0,0)');gx.addColorStop(fe/hc.width,'#000');gx.addColorStop(1-fe/hc.width,'#000');gx.addColorStop(1,'rgba(0,0,0,0)');hx.fillStyle=gx;hx.fillRect(0,0,hc.width,hc.height);
  const gy=hx.createLinearGradient(0,0,0,hc.height);gy.addColorStop(0,'rgba(0,0,0,0)');gy.addColorStop((fe+pad)/hc.height,'#000');gy.addColorStop(1-fe/hc.height,'#000');gy.addColorStop(1,'rgba(0,0,0,0)');hx.fillStyle=gy;hx.fillRect(0,0,hc.width,hc.height);
  HICANVAS={cv:hc,x:wx(HI.LON0),y:wy(HI.LAT1)-pad/s,s};MAPCANVAS=cv;MAPSEASON=season;
}

/* ---------- 지도 그리기 ---------- */
const CAM={x:0,y:0,z:9};
function drawMap(cv,G,UIST){
  const season=seasonIdx(G.m);if(!MAPCANVAS||MAPSEASON!==season)renderMapBase(season);
  const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#204868';g.fillRect(0,0,W,H);
  const z=CAM.z*dpr;g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(MAPCANVAS,0,0);g.drawImage(HICANVAS.cv,HICANVAS.x,HICANVAS.y,HICANVAS.cv.width/HICANVAS.s,HICANVAS.cv.height/HICANVAS.s);
  // 강
  g.strokeStyle=season===3?'rgba(170,200,220,0.85)':'rgba(70,120,165,0.85)';g.lineCap='round';g.lineJoin='round';
  for(const rv of RIVERS){g.lineWidth=Math.max(0.12,1.6/CAM.z);g.beginPath();rv.forEach(([lo,la],i)=>{const x=wx(lo),y=wy(la)-elevAt(lo,la)*MAP.EH*0.5;i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();}
  // 도시
  const list=Object.values(G.cities).sort((a,b)=>b.lat-a.lat);const k=1/CAM.z;
  const vx0=CAM.x-W/2/z-40*k,vx1=CAM.x+W/2/z+40*k,vy0=CAM.y-H/2/z-40*k,vy1=CAM.y+H/2/z+40*k;
  for(const ct of list){const[x,y]=cityXY(ct);if(x<vx0||x>vx1||y<vy0||y>vy1)continue;const col=nationColor(ct.owner);
    const sw=(16+ct.size*5.5)*Math.min(1.6,Math.max(0.55,CAM.z/6))*k;
    g.fillStyle=hexA(col,0.3);g.beginPath();g.ellipse(x,y,sw*0.75,sw*0.36,0,0,7);g.fill();g.strokeStyle=hexA(col,0.8);g.lineWidth=1.2*k;g.stroke();
    if(!(typeof drawCityIcon==='function'&&drawCityIcon(g,ct,x,y,0,sw))){g.fillStyle='#d9ccb0';g.fillRect(x-sw*0.3,y-sw*0.3,sw*0.6,sw*0.3);}
    g.strokeStyle='#3a2a1a';g.lineWidth=1*k;g.beginPath();g.moveTo(x+sw*0.42,y-sw*0.2);g.lineTo(x+sw*0.42,y-sw*0.78);g.stroke();
    g.fillStyle=col;g.beginPath();g.moveTo(x+sw*0.42,y-sw*0.78);g.lineTo(x+sw*0.78,y-sw*0.7);g.lineTo(x+sw*0.42,y-sw*0.6);g.fill();
    const fs=12.5*k;g.font=`700 ${fs}px "Gowun Batang",serif`;const tw=g.measureText(ct.name).width;
    g.fillStyle='rgba(30,20,14,0.8)';g.fillRect(x-tw/2-3*k,y+sw*0.32,tw+6*k,fs+4*k);g.fillStyle=ct.owner==='player'?'#f4d36b':'#f1e6cc';g.textAlign='center';g.textBaseline='top';g.fillText(ct.name,x,y+sw*0.32+2*k);
    if(ct.issues.length){g.fillStyle='#d9472f';g.beginPath();g.arc(x-sw*0.5,y-sw*0.45,3.2*k,0,7);g.fill();}
  }
  const pc=G.cities[G.p.city];if(pc){const[x,y]=cityXY(pc);const b=Math.sin(performance.now()/260)*2*k;g.fillStyle='#f4d36b';g.strokeStyle='#2a1a10';g.lineWidth=1.2*k;g.beginPath();g.moveTo(x,y-26*k+b);g.lineTo(x-7*k,y-40*k+b);g.lineTo(x+7*k,y-40*k+b);g.closePath();g.fill();g.stroke();}
  if(UIST.found){const[lx,ly]=UIST.found;g.strokeStyle='#f4d36b';g.lineWidth=2*k;g.setLineDash([4*k,4*k]);g.beginPath();g.arc(lx,ly,16*k,0,7);g.stroke();g.setLineDash([]);}
  g.setTransform(1,0,0,1,0,0);
}
function screenToWorld(cv,sx,sy){const dpr=cv._dpr||1;const z=CAM.z*dpr;return[(sx*dpr-cv.width/2)/z+CAM.x,(sy*dpr-cv.height/2)/z+CAM.y];}
