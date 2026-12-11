/* 조선입지전 — 전장의 안개 2 (사용자 요청 11/17)
   · 게임을 시작하면 도착한 고을만 보인다 (그 뒤로는 가 본 고을·내 영지가 보인다)
   · 고을 사람(관아·주막 사람, 길 가는 행인)에게 말을 걸면 가까운 고을 소식을 듣고, 그 고을이 지도에 드러난다
   · 정보부대를 파견하면 머무는 고을과 파견 범위(우리나라 / 이웃 나라)의 안개가 걷힌다.
     「온 세상」 범위는 이웃 나라까지 걷히고, 먼 나라는 다달이 정탐한 곳만 석 달 동안 보인다
   · 인공위성(인공위성 통신 기술)을 쏘아 올리면 온 세상이 다 보인다 */
function fogKnown(){if(!G.fogKnown)G.fogKnown={};return G.fogKnown;}
function fogMark(id){if(G&&id!=null&&G.cities[id])fogKnown()[id]=1;}
function fogSat(){try{return !!(G.p&&G.p.techs&&G.p.techs.includes('n_sat'));}catch(e){return false;}}
const FOG_NEAR=['china','japan','jurchen','ryukyu'];
function fogIntel(){try{return corpsList().filter(e=>e.k==='intel'&&(e.men||0)>0);}catch(e){return[];}}
function fogByIntel(c){const iv=fogIntel();if(!iv.length)return false;if(iv.some(e=>e.city===c.id))return true;
  const sc=new Set(iv.map(e=>e.scope||'home'));if(c.owner==='joseon'||c.owner==='player')return true;
  if((sc.has('near')||sc.has('world'))&&FOG_NEAR.includes(c.owner))return true;return false;}
cityVisible=function(c){if(!c)return false;if(fogSat())return true;if(c.owner==='player')return true;if(G.p&&G.p.city===c.id)return true;if(fogKnown()[c.id])return true;
  if(fogByIntel(c))return true;const v=intelSeen()[c.id];return v!=null&&v>=monthIdx();};
{const _fs=fogSig;fogSig=function(){if(G&&G.p){fogMark(G.p.city);fogStart();}return [_fs(),G.p&&G.p.city,Object.keys(fogKnown()).length,fogSat()?1:0,fogIntel().map(e=>e.city+':'+(e.scope||'home')).join(',')].join('|');};}
// 고을 사람에게서 가까운 고을 소식 듣기
function fogHear(prob){try{if(!G||!G.p||fogSat()||Math.random()>prob)return null;const me=G.cities[G.p.city];if(!me)return null;const nb=Object.values(G.cities).filter(c=>c.id!==me.id&&!cityVisible(c)).map(c=>[c,Math.hypot(c.lon-me.lon,c.lat-me.lat)]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0]);if(!nb.length)return null;const c=pick(nb);fogMark(c.id);FOG.sig='';
  const tip=`${c.name}(${nationName(c.owner)}) 소식을 들었다 — 지도에 드러났다`;G.news.push(`고을 사람에게서 ${tip}`);if(typeof toast==='function')toast(tip);try{refresh();}catch(e){}return c;}catch(e){console.error(e);return null;}}
{const _t=talk;talk=async function(c){const r=await _t(c);fogHear(0.75);return r;};}
{const _w=talkWalker;talkWalker=async function(w){const r=await _w(w);fogHear(0.4);return r;};}
/* 사용자 요청(11/17): 어둡게가 아니라 아예 구름으로 덮는다 — 구름 아래 고을·이름·길·도적은 하나도 안 보인다 */
const FOGC={tile:null,big:null};
function fogCloudTile(){if(FOGC.tile)return FOGC.tile;const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');const im=g.createImageData(N,N);
  const rnd=(x,y,s)=>{const h=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return h-Math.floor(h);};
  const vn=(x,y,p,s)=>{const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);const w=(a,b)=>rnd(((a%p)+p)%p,((b%p)+p)%p,s);return (w(x0,y0)*(1-ux)+w(x0+1,y0)*ux)*(1-uy)+(w(x0,y0+1)*(1-ux)+w(x0+1,y0+1)*ux)*uy;};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,a=0.55,f=4;for(let o=0;o<5;o++){v+=vn(x/N*f,y/N*f,f,o)*a;a*=0.5;f*=2;}
    const sh=vn(x/N*4+0.37,y/N*4+0.61,4,9);const t=Math.min(1,Math.max(0,(v-0.32)*1.6));const L=196+t*54-(1-sh)*18;
    const k=(y*N+x)*4;im.data[k]=L-6;im.data[k+1]=L-3;im.data[k+2]=Math.min(255,L+6);im.data[k+3]=255;}
  g.putImageData(im,0,0);FOGC.tile=c;return c;}
const FOG_R=2; /* 보이는 고을 땅에서 주인 없는 땅·바다로 두 칸까지만 보인다 */
{buildFog=function(){FOGC.big=null;FOG.cv=null;if(!HEX)return;const cols=HEX.cols,rows=HEX.rows,N=HEX.land.length;const vis=new Uint8Array(N),dist=new Int16Array(N).fill(-1),q=[],cv=new Map();
  for(let j=0;j<N;j++){const o=HEX.own[j];if(o<0)continue;const c=HEX_CITIES[o];let v=cv.get(c);if(v==null){v=cityVisible(c);cv.set(c,v);}if(v){vis[j]=1;dist[j]=0;q.push(j);}}
  for(let h=0;h<q.length;h++){const i=q[h];if(dist[i]>=FOG_R)continue;const c=i%cols,r=(i/cols)|0;for(let k=0;k<6;k++){const jj=hexIdx(...hexNb(c,r,k));if(jj<0||dist[jj]>=0)continue;if(HEX.own[jj]>=0)continue;dist[jj]=dist[i]+1;vis[jj]=1;q.push(jj);}}
  FOG.vis=vis;
  const m=document.createElement('canvas');m.width=cols;m.height=rows;const mg=m.getContext('2d');const mi=mg.createImageData(cols,rows);for(let j=0;j<N;j++){mi.data[j*4+3]=FOG.vis[j]?0:255;}mg.putImageData(mi,0,0);
  const S=Math.max(2,Math.min(6,Math.floor(4096/Math.max(cols,rows))));const b=document.createElement('canvas');b.width=cols*S;b.height=rows*S;const g=b.getContext('2d');
  g.imageSmoothingEnabled=true;g.filter=`blur(${S*0.6}px)`;g.drawImage(m,0,0,b.width,b.height);g.filter='none';
  // 가장자리를 단단히: 반쯤 걸친 곳도 거의 다 덮는다
  const bi=g.getImageData(0,0,b.width,b.height),d=bi.data;for(let k=3;k<d.length;k+=4){const a=d[k]/255;d[k]=a<0.15?0:a>0.55?255:Math.round((a-0.15)/0.4*255);}g.putImageData(bi,0,0);
  g.globalCompositeOperation='source-in';g.fillStyle=g.createPattern(fogCloudTile(),'repeat');g.fillRect(0,0,b.width,b.height);g.globalCompositeOperation='source-over';
  FOGC.big=b;/* 예전 반투명 막은 그리지 않는다 */};}
{const _dm2=drawMap;drawMap=function(cv,G2,UIST){_dm2(cv,G2,UIST);if(!FOGC.big||!HEX||!G||!G.p)return;if(typeof UI!=='undefined'&&UI.mode==='world')return;/* 세계 지도에는 덮지 않는다 */if(G.settings&&G.settings.fog===false)return;
  const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);g.imageSmoothingEnabled=true;
  g.drawImage(FOGC.big,0,0,FOGC.big.width,FOGC.big.height,-HX.W*0.25,-HX.V*0.5,HEX.cols*HX.W,HEX.rows*HX.V);g.restore();};}
// 사용자 요청: 구름 속 고을은 이름조차 안 보이게 — 창을 열어도 「구름 속 고을」
// 사용자 요청: 구름 속 고을은 이름조차 안 보이게 — 창을 열어도 「구름 속 고을」, 길 안내의 다른 숨은 고을 이름도 가린다
function fogHideNames(root,self){try{const hid=Object.values(G.cities).filter(c=>!cityVisible(c)).map(c=>c.name).sort((a,b)=>b.length-a.length);if(!hid.length)return;
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const L=[];while(tw.nextNode())L.push(tw.currentNode);
  for(const t of L){let v=t.nodeValue;if(!v)continue;if(self&&v.includes(self))v=v.split(self).join('구름 속 고을');for(const n of hid)if(v.includes(n))v=v.split(n).join('??');t.nodeValue=v;}}catch(e){console.error(e);}}
{const _cw2=cityWin;cityWin=function(ct){_cw2(ct);try{const w=$('#win');if(!w||!ct)return;if(cityVisible(ct)){fogHideNames(w);return;}
  w.querySelectorAll('.win-body p, .win-body div').forEach(el=>{if(/^(특산|민원|수요)/.test((el.textContent||'').trim()))el.remove();});
  fogHideNames(w,ct.name);const sub=w.querySelector('.win-body .sub');if(sub)sub.innerHTML='구름에 가려 어느 나라 어떤 고을인지 알 수 없다. <b style="color:#a33">(가 보거나, 고을 사람에게 소문을 듣거나, 정보부대를 보내야 안다)</b>';}catch(e){console.error(e);}};}
// A-N31: 길 상세 창(roadWin) 제목·본문에도 숨은 고을 이름을 가린다 (cityWin 과 같은 규칙)
if(typeof roadWin==='function'){const _rw2=roadWin;roadWin=function(r){_rw2(r);try{const w=$('#win');if(w)fogHideNames(w);}catch(e){console.error(e);}};}
// 사용자 요청: 처음엔 도착한 고을과 바로 옆 한두 곳만 보인다 — 나머지는 걸어서·소문으로 찾아낸다
function fogStart(){if(!G||!G.p||G.fogInit)return;const me=G.cities[G.p.city];if(!me)return;G.fogInit=1;
  Object.values(G.cities).filter(c=>c.id!==me.id).map(c=>[c,Math.hypot(c.lon-me.lon,c.lat-me.lat)]).sort((a,b)=>a[1]-b[1]).slice(0,2).forEach(x=>fogMark(x[0].id));}
