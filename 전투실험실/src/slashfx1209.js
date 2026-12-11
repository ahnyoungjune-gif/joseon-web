/* ===== 검술 이펙트 기법 시안 1209 (설계봇1) — 오너가 번호로 고르는 시안판 =====
   참고(기법·타이밍만, 그림·캐릭터·로고·소리는 안 씀): 사무라이 쇼다운 2019 · 팬텀 블레이드 제로 · 세키로/오니무샤 · 슬래시제로.
   전투 코드는 안 고치고 hmHit·beam·hmFlat·hmSpr·shock·hmCast 를 바깥에서 감쌈.
   기본(옵션 없음) = 시안 1-F. 기법은 서로 섞이지 않게 하나씩 켠다: 주소 ?fx=3 (여러 개면 ?fx=3,7) · ?fx=0 또는 ?sfx=off 이면 원래 그대로.
    1 먹 붓 획 베기 자국      2 얇은 빛 초승달 궤적     3 큰 타격 화면 정지+흑백 컷   4 붉은 배경 일섬 컷인
    5 패링 불꽃 튐(가시+십자선) 6 슬로모션 마무리        7 화면 흔들림+히트스톱 강하게  8 피·먹물 튐
    9 기 모으기 빛 고리        10 잔상 여러 겹 */
(function(){'use strict';
if(/jsdom/i.test((typeof navigator!=='undefined'&&navigator.userAgent)||'')||/[?&](fixdt|shot|sfx=off)\b/.test(location.search))return;
const has=n=>{try{return typeof eval(n)!=='undefined';}catch(e){return false;}};
if(!has('hmVTick')||!has('HMV')||!has('hmHit')||!has('beam')||!has('hmSpr')||!has('hmCast')||!has('shock')||!has('hmFlat')){console.warn('slashfx1209: 전투 코드가 예상과 달라 켜지 않음');return;}
const FXM=/[?&]fx=([\d,]+)/.exec(location.search);const ON=new Set(FXM?FXM[1].split(',').map(Number).filter(n=>n>0):[1]);/* 오너 확정(12/10): 주소 옵션이 없으면 시안 1-F(흰 붓 획+검은 테)가 기본. ?fx=0 이면 원래, 다른 시안은 ?fx=번호 로 */
const on=n=>ON.has(n);
/* 시안 1 색 시안: ?fx=1&col=A~H */
const CM=/[?&]col=([A-H])/.exec(location.search);const COLK=CM?CM[1]:'F';
const INKC={A:'#14121a',B:'#d8341c',C:'#10205a',D:'#e0a820',E:'#1fae9a',F:'#ffffff',G:'#7a1f6a'};
const INKW={hm_senpu:'#10205a',hm_kogetsu:'#e0a820',hm_sake:'#1fae9a',spear:'#d8341c'};let curInk='#10205a';
const inkCol=()=>COLK==='H'?curInk:INKC[COLK];const inkBorder=()=>COLK==='F'?'#101014':null;
let _rs=90217;const rnd=()=>{_rs=(_rs*1664525+1013904223)>>>0;return _rs/4294967296;};/* 1210: 꾸밈용 난수는 따로 — 게임 Math.random 순서를 안 건드려 ?tex=0/기본 두 판이 같은 전투가 되게 */
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c);}
let cur='#8fd0ff';const WCOL={senpu:'#0a64ff',kogetsu:'#ff9a00',sake:'#5a6bff',def:'#3fa8ff'};
const hexMix=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
/* ---- 그림 (캔버스로 새로 그림) ---- */
const TC={};
function cres(edge,span,cxr,Rr,wd,part){const key=edge+span+cxr+part;if(TC[key])return TC[key];
  return TC[key]=mk(512,512,(g,w,h)=>{const cx=w*cxr,cy=h/2,R=w*Rr;g.globalCompositeOperation='lighter';
    const shape=(inner,fill)=>{g.beginPath();g.arc(cx,cy,R,-span,span);g.arc(cx-wd*w*inner,cy,R*0.992,span-0.02,-span+0.02,true);g.closePath();g.fillStyle=fill;g.fill();};
    const grad=c1=>{const gr=g.createLinearGradient(0,h*0.5-R*Math.sin(span),0,h*0.5+R*Math.sin(span));gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(0.5,c1);gr.addColorStop(1,'rgba(0,0,0,0)');return gr;};
    const c=new THREE.Color(edge),rgb=`${(c.r*255)|0},${(c.g*255)|0},${(c.b*255)|0}`;
    if(part==='edge'){g.globalCompositeOperation='source-over';for(const [k,a] of [[4.0,0.1],[3.0,0.16],[2.2,0.24],[1.5,0.34],[0.9,0.5]])shape(k,grad(`rgba(${rgb},${a})`));}
    else shape(0.12,grad('rgba(255,255,255,0.95)'));});}
const slashT=(e,pt)=>cres(e,1.05,0.15,0.82,0.011,pt||'core');
/* 먹 붓 획: 굵기가 변하는 검은 획 + 마른 붓 결(가는 긁힘) */
const inkTc={};
function inkTex(){const col=inkCol(),bd=inkBorder(),key=col+(bd||'');if(inkTc[key])return inkTc[key];
  return inkTc[key]=mk(512,512,(g,w,h)=>{const cx=w*0.15,cy=h/2,R=w*0.82;g.globalCompositeOperation='source-over';
  const path=(ex)=>{const N=90;g.beginPath();for(let i=0;i<=N;i++){const a=-1.05+2.1*i/N,th=Math.sin(Math.PI*i/N)**0.7;const r=R+th*w*(0.06+ex);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}
    for(let i=N;i>=0;i--){const a=-1.05+2.1*i/N,th=Math.sin(Math.PI*i/N)**0.7;const r=R-th*w*(0.035+ex);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.closePath();};
  if(bd){path(0.012);g.fillStyle=bd;g.fill();}
  path(0);g.fillStyle=col;g.fill();
  g.globalCompositeOperation='destination-out';g.strokeStyle='rgba(0,0,0,0.8)';for(let k=0;k<26;k++){const rr=R-w*0.03+rnd()*w*0.08,a0=-1.0+rnd()*1.5,a1=a0+0.15+rnd()*0.7;g.lineWidth=0.6+rnd()*1.2;g.beginPath();g.arc(cx,cy,rr,a0,a1);g.stroke();}
  });}
const burstT=(()=>{let t=null;return()=>t||(t=mk(256,256,(g,w,h)=>{g.translate(w/2,h/2);for(let q=0;q<14;q++){const a=q/14*6.283+(q%2?0.11:-0.07),L=(q%3===0?118:q%3===1?84:58),wd=q%3===0?3:2;g.save();g.rotate(a);const gr=g.createLinearGradient(0,0,L,0);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.45,'rgba(255,244,214,0.85)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,-wd);g.lineTo(L,0);g.lineTo(0,wd);g.closePath();g.fill();g.restore();}const rg=g.createRadialGradient(0,0,0,0,0,30);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,30,0,6.283);g.fill();}));})();
const lineT=(()=>{let t=null;return()=>t||(t=mk(32,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(0.5,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(w*0.46,0,w*0.08,h);}));})();
const hlineT=(()=>{let t=null;return()=>t||(t=mk(256,32,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(255,240,200,0)');gr.addColorStop(0.5,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(0,h*0.47,w,h*0.06);}));})();
const blobT=(()=>{let t=null;return()=>t||(t=mk(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);}));})();
const _spr=hmSpr;
function spr(tex,x,y,z,sx,sy,col,dur,o){HMTX.__sx=tex;return _spr('__sx',x,y,z,sx,sy,col,dur,o||{});}
function addEdge(host,tex){const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.NormalBlending});const e=new THREE.Mesh(hmPlaneG,mat);e.renderOrder=host.renderOrder-1;e.onBeforeRender=()=>{mat.opacity=host.material.opacity;};host.add(e);}
/* ---- 먹 획 막대 (시안 1) ---- */
const INK=[];let inkRun=false;const inkG=new THREE.BoxGeometry(1,1,1);
function inkSeg(x1,y1,z1,x2,y2,z2,w,dur){if(INK.length>90)return;const bd=inkBorder();if(bd&&!inkSeg._b){inkSeg._b=1;inkSeg(x1,y1,z1,x2,y2,z2,w*1.5,dur);inkSeg._b=0;}const m=new THREE.Mesh(inkG,new THREE.MeshBasicMaterial({color:new THREE.Color(inkSeg._b?bd:inkCol()),transparent:true,opacity:0.92,depthWrite:false}));
  const dx=x2-x1,dy=y2-y1,dz=z2-z1,l=Math.hypot(dx,dy,dz)||1e-3;m.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);m.scale.set(w,w*0.35,l);m.lookAt(x2,y2,z2);m.renderOrder=9;scene.add(m);INK.push({m,t:0,dur});
  if(!inkRun){inkRun=true;let last=performance.now();(function f(){const n=performance.now(),dt=(n-last)/1000;last=n;for(let i=INK.length-1;i>=0;i--){const q=INK[i];q.t+=dt;const k=q.t/q.dur;q.m.material.opacity=0.92*(k<0.4?1:Math.max(0,1-(k-0.4)/0.6));q.m.scale.x=q.m.scale.x*(1+dt*0.4);if(k>=1){scene.remove(q.m);q.m.material.dispose();INK.splice(i,1);}}requestAnimationFrame(f);})();}}
/* ---- 피·먹물 튐 (시안 8): 보통 혼합 작은 방울 + 바닥 얼룩, 눈에 띄게 ---- */
const BL=[];let blRun=false;const blG=new THREE.SphereGeometry(1,6,5),stG=new THREE.PlaneGeometry(1,1);
function bloodAt(x,y,z,ang,big){if(BL.length>160)return;const n=big?26:11;
  for(let q=0;q<n;q++){const a=ang+(Math.random()-0.5)*1.9,sp=4+Math.random()*9,r=0.1+Math.random()*0.16;
    const m=new THREE.Mesh(blG,new THREE.MeshBasicMaterial({color:q%3?0x2a0a10:0x9a1218,transparent:true,opacity:0.95,depthWrite:false}));m.scale.setScalar(r);m.position.set(x,y,z);scene.add(m);m.renderOrder=9;
    BL.push({m,k:0,vx:Math.cos(a)*sp,vy:2+Math.random()*5,vz:Math.sin(a)*sp,life:0.7+Math.random()*0.4,t:0});}
  if(big)for(let q=0;q<3;q++){const m=new THREE.Mesh(stG,new THREE.MeshBasicMaterial({map:blobT(),color:q?0x3a0a10:0x8a1016,transparent:true,opacity:0.85,depthWrite:false}));const sz=1.3+Math.random()*1.4;m.scale.set(sz,sz,1);m.rotation.x=-Math.PI/2;m.position.set(x+(Math.random()-0.5)*1.4,0.07+q*0.005,z+(Math.random()-0.5)*1.4);m.renderOrder=3;scene.add(m);BL.push({m,k:1,life:3.2,t:0});}
  if(!blRun){blRun=true;let last=performance.now();(function f(){const nw=performance.now(),dt=Math.min(0.05,(nw-last)/1000);last=nw;for(let i=BL.length-1;i>=0;i--){const b=BL[i];b.t+=dt;
    if(b.k===0){b.vy-=22*dt;b.m.position.x+=b.vx*dt;b.m.position.y+=b.vy*dt;b.m.position.z+=b.vz*dt;if(b.m.position.y<0.1){b.m.position.y=0.1;b.vx*=0.3;b.vz*=0.3;b.vy=0;}b.m.material.opacity=0.95*Math.min(1,(b.life-b.t)/0.25+0.0);}
    else b.m.material.opacity=0.85*Math.min(1,(b.life-b.t)/1.0);
    if(b.t>=b.life){scene.remove(b.m);b.m.material.dispose();BL.splice(i,1);}}requestAnimationFrame(f);})();}}
/* ---- 그림봇 텍스처 연결 (fx_tex_1210/index.json 이 있을 때만): 붓 획 스프라이트 시트를 프레임 재생. 없으면 코드로 그린 획으로 되돌아감 ----
   index.json 예: {"brush":{"file":"brush.webp","cols":4,"rows":2,"frames":8}} — 시트는 왼쪽 위부터 가로로 프레임 순서, 볼록한 쪽이 앞(+x) */
let BRUSH=null;const SH={};/* 그림봇 시트: brush(베기)·spark(타격)·ink(먹 튐)·ring(기 모으기) */
/* ---- 1211 대량 전투 fps 최적화 (설계봇1, 기본 켬). ?fxopt=0 이면 셋 다 끔(1210 그대로)
   ?fxnear=거리 : 카메라가 보는 점(camS.tx,tz)에서 이 거리(가로) 안의 이펙트만 텍스처, 먼 곳은 원래 판/궤적. 기본 40, 0=끔
   ?fxcap=개수 : 동시에 그리는 텍스처 이펙트(붓 판+시트 스프라이트+띠) 상한. 넘으면 원래 판/궤적. 기본 64, 0=끔
   ?fxreup=0  : 시트 복제 때 같은 그림을 GPU 에 다시 올리던 것(needsUpdate→source.version++ → texImage2D+밉맵)을 다시 켬. 기본은 안 올림(한 번만 올리고 공유) */
const QS=location.search,OPT=!/[?&]fxopt=0\b/.test(QS),qn=(re,d)=>{const m=re.exec(QS);return m?+m[1]:d;};
const NEAR=OPT?qn(/[?&]fxnear=(\d+)/,40):0,CAP=OPT?qn(/[?&]fxcap=(\d+)/,64):0,REUP=OPT&&!/[?&]fxreup=0\b/.test(QS);
let TXN=0;const ST={near:0,far:0,cap:0};/* TXN: 지금 살아 있는 붓 판 수 / ST: 텍스처로 그린 수·멀어서 원래로·상한으로 원래로 */
const txLive=()=>TXN+SHV.length+RIB.length;
function txOK(x,z){if(NEAR){try{const dx=x-camS.tx,dz=z-camS.tz;if(dx*dx+dz*dz>NEAR*NEAR){ST.far++;return false;}}catch(e){}}
  if(CAP&&txLive()>=CAP){ST.cap++;return false;}ST.near++;return true;}
function texClone(src){const t=src.clone();if(REUP)t.version=Math.max(1,src.version);else t.needsUpdate=true;return t;}/* REUP: 소스 버전은 그대로 → 이미 올라간 GPU 텍스처를 같이 씀 */
const texFree=t=>{if(!REUP)t.dispose();};/* REUP 이면 dispose 안 함: 마지막 복제가 지워질 때 공유 GPU 텍스처까지 지워져 다음에 다시 올리는 것을 막음(JS 쪽은 GC) */
/* ---- 1211b 생성 비용 줄이기 (?fxpool=1 로 켬, 프로파일로 확인 전이라 기본은 끔)
   three r147 은 재질이 dispose 되어 같은 셰이더를 쓰는 재질이 0개가 되면 프로그램을 지운다(releaseProgram→destroy).
   붓 판(사용자 셰이더)·시트 스프라이트(fog:false)·띠(vertexColors) 는 시전 2초 사이에 모두 사라지므로 시전마다 셰이더를 다시 컴파일·링크할 수 있음.
   풀: 붓 판 재질·시트 스프라이트·띠 메시를 버리지 않고 숨겨 두었다 다시 씀(재질이 살아 있으니 프로그램도 남음) + 텍스처가 오면 R.compile 로 미리 컴파일 */
const POOL=/[?&]fxpool=1\b/.test(QS);
const PF={brush:{n:0,ms:0},sheet:{n:0,ms:0},rib:{n:0,ms:0},pre:0,preMs:0};/* 프로파일: 종류별 생성 횟수·생성에 쓴 JS 시간(ms) */
const BRP=[],SHP={},RBP=[];/* 빈 풀 */
(function(){try{if(/[?&]tex=0/.test(location.search))return;fetch('fx_tex_1210/index.json?v='+Date.now()).then(r=>r.ok?r.json():null).then(j=>{if(!j)return;
  for(const k of ['brush','spark','ink','ring']){const b=j[k];if(!b||!b.file)continue;
    new THREE.TextureLoader().load('fx_tex_1210/'+b.file+'?v='+(j.v||'1210g'),t=>{const o={tex:t,cols:b.cols||1,rows:b.rows||1,frames:b.frames||((b.cols||1)*(b.rows||1))};SH[k]=o;if(k==='brush'){try{o.arc=brushArc(t.image,o,2);if(o.arc)o.strip=brushStrip(t.image,o,2,o.arc);}catch(e){console.warn('slashfx1209: brush 분석 실패',e);}BRUSH=o;}console.log('slashfx1209: 그림봇 텍스처 사용',k,o.cols+'x'+o.rows);if(POOL)setTimeout(prewarm,0);},undefined,()=>{});}}).catch(()=>{});}catch(e){}})();
/* 미리 컴파일: 시트가 올 때마다 그 종류를 풀에 하나 만들어 두고 R.compile(scene,cam) — 같은 장면(빛·안개)이라 실제 그릴 때와 같은 프로그램 키 */
const PRE={};function prewarm(){try{if(typeof R==='undefined'||typeof cam==='undefined')return;const T0=performance.now();let tmp=null,did=false;
  for(const k of ['spark','ink','ring'])if(SH[k]&&!PRE[k]){PRE[k]=1;const o=sheetNew(k);o.s.visible=false;(SHP[k]||(SHP[k]=[])).push(o);did=true;}
  if(BRUSH&&!PRE.brush){PRE.brush=1;const mt=brushPoolNew();TXN++;tmp=new THREE.Mesh(hmPlaneG,mt);tmp.position.set(0,-50,0);scene.add(tmp);did=true;
    if(BRUSH.strip&&!PRE.rib){PRE.rib=1;const m=ribNew2();m.visible=false;RBP.push(m);}}
  if(!did)return;R.compile(scene,cam);if(tmp){scene.remove(tmp);mt_back(tmp.material);}PF.pre++;PF.preMs+=performance.now()-T0;}catch(e){console.warn('slashfx1209: 미리 컴파일 실패',e);}}
function mt_back(mt){mt.dispose();}/* 풀 재질의 dispose = 풀로 돌려보냄 */
/* 1210: 시트 재생은 게임 시간(hmVTick dt)으로 — 느리게·히트스톱 때도 칼자국 판과 박자가 맞게 */
const SHV=[];const _v=new THREE.Vector3();
function sheetUV(t,B,k){const f=Math.min(B.frames-1,Math.floor(k*B.frames)),cx=f%B.cols,cy=Math.floor(f/B.cols);t.offset.set(cx/B.cols,1-(cy+1)/B.rows);}
function sheetNew(k){const B=SH[k],t=texClone(B.tex);t.repeat.set(1/B.cols,1/B.rows);
  const m=new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:true,blending:THREE.NormalBlending,fog:false});
  const s=new THREE.Sprite(m);s.renderOrder=20;scene.add(s);return{s,t,k};}
function sheetFx(k,x,y,z,size,dur,rot,op,toCam){const B=SH[k];if(!B||SHV.length>=24)return null;if(!txOK(x,z))return null;const T0=performance.now();
  const P=POOL?(SHP[k]||(SHP[k]=[])):null,o=(P&&P.pop())||sheetNew(k),s=o.s,t=o.t,m=s.material;sheetUV(t,B,0);
  m.rotation=rot||0;m.opacity=op==null?1:op;s.visible=true;s.position.set(x,y,z);
  if(toCam&&typeof cam!=='undefined'){_v.copy(cam.position).sub(s.position);const l=_v.length();if(l>toCam*2)s.position.addScaledVector(_v,toCam/l);}/* 몸통에 묻히지 않게 카메라 쪽으로 조금 */
  s.scale.set(size,size,1);const e={s,t,B,k,o,el:0,dur};SHV.push(e);PF.sheet.n++;PF.sheet.ms+=performance.now()-T0;return e;}
function sheetTick(dt){for(let i=SHV.length-1;i>=0;i--){const e=SHV[i];e.el+=dt;const k=e.el/e.dur;
  if(k>=1){if(POOL){e.s.visible=false;SHP[e.k].push(e.o);}else{scene.remove(e.s);e.s.material.dispose();texFree(e.t);}SHV.splice(i,1);continue;}sheetUV(e.t,e.B,k);}}
const _vt=hmVTick;hmVTick=function(dt){_vt(dt);GT+=dt;try{sheetTick(dt);}catch(e){}try{ribTick();}catch(e){}};
window.SFXSHEET=sheetFx;
/* ---- 1210e: brush F3(꽉 찬 초승달) 분석 — 원 맞추기(Kasa)로 중심·반지름·각도 범위를 구해
   (1) 획이 칼끝을 따라 그어지는 마스크  (2) 띠(리본) 궤적용 곧은 붓 획(초승달을 극좌표로 펴서 만듦; 끝이 가늘게 사라짐) ---- */
function cellData(img,B,fi){const cw=Math.round(img.width/B.cols),ch=Math.round(img.height/B.rows),c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');
  g.drawImage(img,(fi%B.cols)*cw,Math.floor(fi/B.cols)*ch,cw,ch,0,0,cw,ch);return{d:g.getImageData(0,0,cw,ch).data,cw,ch};}
function brushArc(img,B,fi){const{d,cw,ch}=cellData(img,B,fi);let n=0,sx=0,sy=0,sxx=0,syy=0,sxy=0,sxz=0,syz=0,sz=0;const P=[];
  for(let y=0;y<ch;y+=2)for(let x=0;x<cw;x+=2){if(d[(y*cw+x)*4+3]<128)continue;const X=x/cw,Y=y/ch,Z=X*X+Y*Y;P.push(X,Y);n++;sx+=X;sy+=Y;sxx+=X*X;syy+=Y*Y;sxy+=X*Y;sxz+=X*Z;syz+=Y*Z;sz+=Z;}
  if(n<30)return null;const det3=(a,b,c,d2,e,f,g2,h,k)=>a*(e*k-f*h)-b*(d2*k-f*g2)+c*(d2*h-e*g2);
  const M=det3(sxx,sxy,sx,sxy,syy,sy,sx,sy,n);if(Math.abs(M)<1e-12)return null;
  const D=det3(-sxz,sxy,sx,-syz,syy,sy,-sz,sy,n)/M,E=det3(sxx,-sxz,sx,sxy,-syz,sy,sx,-sz,n)/M,F=det3(sxx,sxy,-sxz,sxy,syy,-syz,sx,sy,-sz)/M;
  const cx=-D/2,cy=-E/2,R=Math.sqrt(Math.max(1e-6,cx*cx+cy*cy-F));if(!(R>0.1&&R<3))return null;
  const A=[],Rr=[];for(let q=0;q<P.length;q+=2){const dx=P[q]-cx,dy=P[q+1]-cy;A.push(Math.atan2(dy,dx));Rr.push(Math.abs(Math.hypot(dx,dy)-R));}
  A.sort((a,b)=>a-b);Rr.sort((a,b)=>a-b);const a0=A[Math.floor(A.length*0.01)],a1=A[Math.floor(A.length*0.99)],dr=Rr[Math.floor(Rr.length*0.98)];
  if(!(a1-a0>0.3))return null;return{cx,cy,R,a0,a1,dr};}
function brushStrip(img,B,fi,A){const{d,cw,ch}=cellData(img,B,fi);const W=512,H=80,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),o=g.createImageData(W,H);
  const pad=0.03*(A.a1-A.a0),aa=A.a0-pad,ab=A.a1+pad,rw=A.dr*1.3;
  for(let x=0;x<W;x++){const a=aa+(ab-aa)*x/(W-1),ca=Math.cos(a),sa=Math.sin(a);
    for(let y=0;y<H;y++){const r=A.R+rw*(2*y/(H-1)-1),px=Math.round((A.cx+r*ca)*cw),py=Math.round((A.cy+r*sa)*ch);if(px<0||py<0||px>=cw||py>=ch)continue;
      const si=(py*cw+px)*4,di=(y*W+x)*4;o.data[di]=d[si];o.data[di+1]=d[si+1];o.data[di+2]=d[si+2];o.data[di+3]=d[si+3];}}
  g.putImageData(o,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
/* brush: 시트는 볼록한 쪽이 +x 로 그려져 있고, hmFlat 판은 텍스처 왼쪽(-x)이 칼 휘두르는 앞(yaw)이다 → 가로로 뒤집어 붙임.
   처음 BR_T초는 F3(꽉 찬 획)을 마스크로 한쪽 끝부터 그어 나가고(셰이더 각도 비교 한 줄), 그다음 F3→F8 흩어짐 재생 */
const BR_T=0.12,BR_DUR=0.34,BR_DIR=1;
function brushShader(mt,rev,dir,arc){
    mt.onBeforeCompile=sh=>{sh.uniforms.uRev=rev;sh.uniforms.uDir=dir;sh.uniforms.uArc=arc;
      sh.vertexShader='varying vec2 vLUv;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n\tvLUv=uv;');
      sh.fragmentShader='varying vec2 vLUv;\nuniform float uRev;\nuniform float uDir;\nuniform vec4 uArc;\n'+sh.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n\tif(uRev<1.5){vec2 p=vec2(1.0-vLUv.x,1.0-vLUv.y);float t=clamp((atan(p.y-uArc.y,p.x-uArc.x)-uArc.z)/(uArc.w-uArc.z),0.0,1.0);if(uDir<0.0)t=1.0-t;diffuseColor.a*=1.0-smoothstep(uRev-0.08,uRev,t);}');};
    mt.customProgramCacheKey=()=>'sfxBrushRev1';}
/* 풀용 붓 재질: hmMeshMat 와 같은 설정 + 붓 텍스처·셰이더. dispose 를 덮어써 진짜로 지우지 않고 풀로 돌려보냄(→ 프로그램 유지) */
function brushPoolNew(){const B=BRUSH,A=B.arc,t=texClone(B.tex);t.repeat.set(-1/B.cols,1/B.rows);
  const mt=new THREE.MeshBasicMaterial({map:t,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.NormalBlending,side:THREE.DoubleSide});
  const u={t,rev:{value:A?0:2},dir:{value:1},arc:{value:A?new THREE.Vector4(A.cx,A.cy,A.a0,A.a1):new THREE.Vector4()}};mt.userData.u=u;
  if(A)brushShader(mt,u.rev,u.dir,u.arc);
  mt.dispose=function(){TXN--;this.opacity=0;BRP.push(this);};return mt;}
function brushMat(m,g,dur){const T0=performance.now();brushMat2(m,g,dur);PF.brush.n++;PF.brush.ms+=performance.now()-T0;}
function brushMat2(m,g,dur){const B=BRUSH,A=B.arc,v=HMV.find(e=>e.g===g);let mt,t,rev,dir;
  if(POOL){const old=m.material;mt=BRP.pop()||brushPoolNew();m.material=mt;old.dispose();/* 원래 재질은 한 번도 안 그려져 GPU 쪽 정리할 것 없음 */
    /* hmVTick 은 v.m.material 을 매 프레임 읽으므로 바꾼 재질이 그대로 쓰이고, 끝나면 dispose(→풀로) 를 부름 */
    const u=mt.userData.u;t=u.t;rev=u.rev;dir=u.dir;rev.value=A?0:2;dir.value=((v&&v.spin*v.flip<0)?-1:1)*BR_DIR;mt.color.set(SFXDBG?0x00ffff:0xffffff);mt.opacity=v?v.op:1;TXN++;}
  else{t=texClone(B.tex);t.repeat.set(-1/B.cols,1/B.rows);mt=m.material;
  mt.map=t;mt.blending=THREE.NormalBlending;mt.needsUpdate=true;if(typeof SFXDBG!=='undefined'&&SFXDBG)mt.color.set(0x00ffff);TXN++;mt.addEventListener('dispose',()=>{TXN--;texFree(t);});
  rev={value:A?0:2};dir={value:((v&&v.spin*v.flip<0)?-1:1)*BR_DIR};/* 판이 도는 쪽(앞 끝)으로 그어 나감. 뒤집은 판(flip)은 각도가 거꾸로라 spin×flip 부호 */
  if(A){const arc={value:new THREE.Vector4(A.cx,A.cy,A.a0,A.a1)};brushShader(mt,rev,dir,arc);}}
  const setF=f=>{const cx=f%B.cols,cy=Math.floor(f/B.cols);t.offset.set((cx+1)/B.cols,1-(cy+1)/B.rows);};
  const f0=Math.min(2,B.frames-1);setF(A?f0:0);
  m.onBeforeRender=()=>{if(!v)return;mt.opacity=v.op;
    if(!A){setF(Math.min(B.frames-1,Math.floor(v.el/v.dur*B.frames)));return;}
    if(v.el<BR_T){rev.value=v.el/BR_T*1.08;setF(f0);}
    else{rev.value=2;const k=(v.el-BR_T)/Math.max(0.01,v.dur-BR_T);setF(Math.min(B.frames-1,f0+Math.floor(k*(B.frames-f0))));}};}/* 흐려짐은 시트 프레임이 맡음 */
/* ---- 1210e: 띠 궤적(리본) — 선풍·고월 등 칼끝 자취 beam 구간을 이어 붙여 카메라를 보는 띠 하나로 그림. 곧은 붓 획 텍스처를 길이 방향으로 늘임(양끝 가늘게).
   앞 구간 끝과 새 구간 시작이 붙어 있으면 같은 띠에 이어 붙이고, 오래된 점부터 사라진다. 한 구간짜리(곧은 베기)는 BR_T초 동안 그어 나감 ---- */
const SFXDBG=/[?&]sfxdbg=1/.test(location.search);/* 색 디버그: 띠=자홍, brush 판=청록 */
const RIB=[],RMAX=72,RSUB=4,RV=RMAX*RSUB;/* RV: 칼끝 자취 점은 전투 걸음마다라 성김(선풍 한 걸음 ≈1 rad) → 구간마다 Catmull-Rom 으로 4등분해 둥글게 */
const RCAP=0.06,RCUT=Math.cos(55*Math.PI/180),RMINL=0.8;/* RCUT: 이보다 크게 꺾이면 띠를 끊음 / RMINL: 이보다 짧은 끊긴 조각은 안 그림 *//* 띠 폭 상한: 화면 높이의 6% (가까운 카메라에서 화면을 덮지 않게) */let GT=0;const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_t=new THREE.Vector3();
function ribNew(){const T0=performance.now();let m=POOL&&RBP.pop();if(m)m.visible=true;else m=ribNew2();PF.rib.n++;PF.rib.ms+=performance.now()-T0;return m;}
function ribNew2(){const geo=new THREE.BufferGeometry(),D=THREE.DynamicDrawUsage;
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(RV*6),3).setUsage(D));geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(RV*4),2).setUsage(D));
  geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(RV*8),4).setUsage(D));const ix=[];for(let q=0;q<RV-1;q++){const a=q*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}geo.setIndex(ix);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:BRUSH.strip,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexColors:true,blending:THREE.NormalBlending,fog:false,color:SFXDBG?0xff00ff:0xffffff}));
  m.frustumCulled=false;m.renderOrder=9;scene.add(m);return m;}
function ribbonSeg(x1,y1,z1,x2,y2,z2,w,dur){
  for(const c of RIB){if(c.cut)continue;const h=c.pts[c.pts.length-1];if(GT-c.last<0.15&&Math.abs(h.x-x1)+Math.abs(h.y-y1)+Math.abs(h.z-z1)<0.06){
    const q=c.pts[c.pts.length-2],ax=h.x-q.x,ay=h.y-q.y,az=h.z-q.z,bx=x2-x1,by=y2-y1,bz=z2-z1,la=Math.hypot(ax,ay,az),lb=Math.hypot(bx,by,bz);
    if(la>1e-4&&lb>1e-4&&(ax*bx+ay*by+az*bz)/(la*lb)<RCUT){c.cut=true;break;}/* 칼끝 자취가 확 꺾이면(선풍은 곧은 다리+급회전) 띠를 끊고 새 획으로 — 각진 막대 대신 끝이 가는 붓 획 여러 개 */
    if(c.pts.length>=RMAX)c.pts.shift();c.pts.push({x:x2,y:y2,z:z2,t:GT});c.last=GT;c.one=false;return true;}}
  if(RIB.length>=12)return true;if(!txOK(x1,z1))return false;RIB.push({m:ribNew(),pts:[{x:x1,y:y1,z:z1,t:GT},{x:x2,y:y2,z:z2,t:GT}],last:GT,born:GT,life:Math.max(0.3,dur*1.1),w:Math.min(2.0,Math.max(0.9,w*2.2)),one:true});}
function ribSmooth(S){const o=[],m=S.length,cr=(p0,p1,p2,p3,t)=>0.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);
  for(let i=0;i<m;i++){o.push(S[i]);if(i===m-1)break;const a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(m-1,i+2)];
    for(let k=1;k<RSUB;k++){const t=k/RSUB;o.push({x:cr(a.x,b.x,c.x,d.x,t),y:cr(a.y,b.y,c.y,d.y,t),z:cr(a.z,b.z,c.z,d.z,t),t:b.t+(c.t-b.t)*t});}}return o;}
function ribTick(){const cp=(typeof cam!=='undefined')?cam.position:null;
  for(let r=RIB.length-1;r>=0;r--){const c=RIB[r];
    if(!c.one)while(c.pts.length&&GT-c.pts[0].t>c.life)c.pts.shift();
    const dead=c.one?GT-c.born>c.life:c.pts.length<2;
    if(dead){if(POOL){c.m.visible=false;RBP.push(c.m);}else{scene.remove(c.m);c.m.geometry.dispose();c.m.material.dispose();}RIB.splice(r,1);continue;}
    const S=c.pts,P=S.length>2?ribSmooth(S):S,n=P.length,g=c.m.geometry,pos=g.attributes.position.array,uv=g.attributes.uv.array,col=g.attributes.color.array;
    const q=c.one?Math.min(1,(GT-c.born)/BR_T):1;/* 한 구간짜리: 그어 나감 */
    const fadeAll=c.one?1-Math.max(0,Math.min(1,(GT-c.born-0.45*c.life)/(0.55*c.life))):1;
    let L=0;const cum=[0];for(let i=1;i<n;i++){L+=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y,P[i].z-P[i-1].z);cum.push(L);}L=L||1e-3;if(c.cut&&!c.one&&L<RMINL){c.m.visible=false;continue;}c.m.visible=true;
    for(let i=0;i<n;i++){const p=P[i];let px=p.x,py=p.y,pz=p.z,u=cum[i]/L;
      if(c.one&&i===n-1){px=P[0].x+(p.x-P[0].x)*q;py=P[0].y+(p.y-P[0].y)*q;pz=P[0].z+(p.z-P[0].z)*q;u=q;}
      const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];_t.set(b.x-a.x,b.y-a.y,b.z-a.z);
      if(cp)_a.set(cp.x-px,cp.y-py,cp.z-pz);else _a.set(0,1,0);_b.crossVectors(_t,_a);if(_b.lengthSq()<1e-8)_b.set(0,1,0);let hw=c.w*0.5;if(cp&&cam.isPerspectiveCamera){const dd=Math.hypot(cp.x-px,cp.y-py,cp.z-pz);hw=Math.min(hw,RCAP*dd*Math.tan(cam.fov*Math.PI/360));}_b.normalize().multiplyScalar(hw);
      const o=i*6;pos[o]=px-_b.x;pos[o+1]=py-_b.y;pos[o+2]=pz-_b.z;pos[o+3]=px+_b.x;pos[o+4]=py+_b.y;pos[o+5]=pz+_b.z;
      const ou=i*4;uv[ou]=u;uv[ou+1]=0;uv[ou+2]=u;uv[ou+3]=1;
      const age=(GT-p.t)/c.life,al=fadeAll*(c.one?1:1-Math.max(0,Math.min(1,(age-0.55)/0.45)));
      const oc=i*8;for(let k=0;k<2;k++){col[oc+k*4]=1;col[oc+k*4+1]=1;col[oc+k*4+2]=1;col[oc+k*4+3]=al;}}
    g.setDrawRange(0,(n-1)*6);g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=g.attributes.color.needsUpdate=true;}}
/* ================= 베기 자국 (1·2·10) ================= */
const _fl=hmFlat;let inRep=false;
hmFlat=function(x,y,z,yaw,size,col,dur,o){
  if(ON.size&&!(on(1)||on(2)||on(10))){const g0=_fl.apply(this,arguments);try{g0.visible=false;}catch(e){}return g0;}/* 시안 3~9: 바탕의 굵은 흰 베기 판은 끔 */
  if(!(on(1)||on(2)||on(10)))return _fl.apply(this,arguments);
  if(on(1)&&BRUSH&&!txOK(x,z))return _fl.apply(this,arguments);/* 1211: 멀거나 상한이면 원래 판 */
  o=Object.assign({},o);o.tilt=(o.tilt||0)+1.0;size=Math.min(size,6);col='#ffffff';
  if(on(1)){dur=BRUSH&&BRUSH.arc?BR_DUR:Math.min(dur,0.3);o.op=0.95;}else dur=Math.min(dur,0.22);
  const g=_fl.call(this,x,y,z,yaw,size,col,dur,o),m=g.children[0];
  try{if(on(1)&&BRUSH)brushMat(m,g,dur);
    else if(on(1)){m.material.map=inkTex();m.material.blending=THREE.NormalBlending;m.material.needsUpdate=true;}
    else{m.material.map=slashT(cur);m.material.needsUpdate=true;addEdge(m,slashT(cur,'edge'));}}catch(e){}
  if(on(10)&&!inRep){inRep=true;try{for(let q=1;q<=2;q++)setTimeout(()=>{try{inRep=true;_fl.call(null,x,y,z,yaw-q*0.35*(o.flip?-1:1),size*(1-0.12*q),cur,dur,Object.assign({},o,{op:0.5/q}));}catch(e){}finally{inRep=false;}},q*55);}finally{inRep=false;}}
  return g;};
const _beam=beam;
beam=function(x1,y1,z1,x2,y2,z2,w,col,dur){if(ON.size&&!(on(2)||on(10)||on(1))){const r=_beam.apply(this,arguments);try{if(w>=0.1&&r&&r.m)r.m.visible=false;}catch(e){}return r;}/* 시안 3~9: 바탕의 굵은 흰 궤적도 끔 */
  if(!(on(2)||on(10)||on(1))||w<0.1||!(dur>=0.05))return _beam.apply(this,arguments);
  if(dur<0.15&&w<0.5)return;/* 손→칼끝 칼날 줄은 겹쳐서 부채꼴이 되므로 시안 1·2·10 에서는 안 그림 */
  if(on(1)){if(w>=0.3&&dur>=0.3){if(BRUSH&&BRUSH.strip){if(ribbonSeg(x1,y1,z1,x2,y2,z2,w,dur)===false)return _beam.apply(this,arguments);}else inkSeg(x1,y1,z1,x2,y2,z2,0.17,dur*1.1);}return;}/* 먹 획: 가산 혼합으로는 검정이 안 보여서 보통 혼합 가는 막대로 직접 그림 */
  const c=new THREE.Color(cur);if(w<0.3)c.lerp(new THREE.Color('#ffffff'),0.3);c.multiplyScalar(0.9);
  return _beam(x1,y1,z1,x2,y2,z2,w*(w>=0.3?0.1:0.17),'#'+c.getHexString(),dur*(on(10)?2.4:1.35));};
hmSpr=function(n,x,y,z,sx,sy,col,dur,o){if(ON.size&&!(on(1)||on(2)||on(10))&&(n==='hm_tornado'||n==='hm_moon')){const r=_spr.apply(this,arguments);try{r.m.visible=false;}catch(e){}return r;}
  if((on(1)||on(2)||on(10))&&(n==='hm_tornado'||n==='hm_moon')){o=Object.assign({},o);o.op=0.4;return _spr.call(this,n,x,y,z,sx*0.6,sy*0.6,hexMix(cur,'#ffffff',0.2),Math.min(dur,0.24),o);}
  if(on(5)&&n==='hm_spark'){o=Object.assign({},o);o.op=0.5;return _spr.call(this,n,x,y,z,Math.min(sx,2.2)*0.5,Math.min(sy,2.2)*0.5,hexMix(cur,'#ffffff',0.35),Math.min(dur,0.16),o);}
  return _spr.apply(this,arguments);};
/* ================= 맞는 순간 (3·5·6·7·8) ================= */
const _hit=hmHit;let bud=0,budT=0,lastIm=0;
hmHit=function(k,col,big){_hit.apply(this,arguments);if(k<0)return;
  const nw=performance.now();if(nw-budT>100){budT=nw;bud=3;}if(bud<=0)return;bud--;
  try{const dx=ux[k]-camS.tx,dz=uz[k]-camS.tz;if(dx*dx+dz*dz>45*45)return;}catch(e){}
  const x=ux[k],z=uz[k],y=1.3+(uy[k]||0),s=big?2.3:1.4,kill=!ualive[k];
  if(on(5)){
    spr(burstT(),x,y,z,s,s,big?'#ffe2a8':'#ffeccc',big?0.2:0.14,{rot:Math.random()*6.28,grow:0.35,pop:0.03,op:0.7});
    spr(lineT(),x,y,z,s*0.03,s*0.9,'#ffe9c4',big?0.22:0.14,{grow:0.1,pop:0.03,op:0.6});
    spr(hlineT(),x,y,z,s*(big?1.9:1.3),s*0.05,cur,big?0.22:0.14,{grow:0.2,pop:0.03,op:0.6});
    for(let q=0;q<(big?6:3);q++)spr(lineT(),x,y,z,s*0.022,s*(0.9+Math.random()*0.9),q%2?'#ffe9c4':cur,big?0.2:0.14,{rot:Math.random()*6.28,grow:0.5,pop:0.03,op:0.8});}
  if(on(1)&&SH.spark){sheetFx('spark',x,y,z,big?2.8:1.7,big?0.3:0.22,rnd()*6.28,1,0.9);if((big||kill)&&SH.ink)sheetFx('ink',x,y-0.2,z,big?2.6:1.8,0.5,rnd()*6.28,1,0.7);}
  if(on(7)){hmStop=Math.max(hmStop||0,big?0.12:0.07);shake=Math.max(shake,big?1.1:0.5);}
  if(on(8)){const nx=ux[k]-camS.tx,nz=uz[k]-camS.tz;bloodAt(x,y,z,Math.atan2(nz,nx),big||kill);}
  if(on(6)&&big&&kill&&nw/1000-lastIm>2.5){lastIm=nw/1000;try{slow=true;}catch(e){}setTimeout(()=>{try{slow=false;}catch(e){}},550);}
  if(on(3)&&big&&kill&&nw/1000-lastIm>2.5){lastIm=nw/1000;hmStop=Math.max(hmStop||0,0.12);impact();}};
let ov=null;function impact(){if(!ov){ov=document.createElement('div');ov.id='sfxov';ov.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:35;background:#f6efdc;opacity:0';document.body.appendChild(ov);}
  const cv=document.querySelector('canvas');if(cv)cv.style.filter='grayscale(1) contrast(1.5)';ov.style.transition='none';ov.style.opacity='0.4';setTimeout(()=>{ov.style.transition='opacity 110ms ease-out';ov.style.opacity='0';},50);setTimeout(()=>{if(cv)cv.style.filter='';},160);}
let rc=null;function redCut(){if(!rc){rc=document.createElement('div');rc.id='sfxrc';rc.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:36;opacity:0;background:radial-gradient(ellipse at center,rgba(170,14,14,0.55),rgba(110,0,0,0.92))';rc.innerHTML='<div style="position:absolute;left:-10%;right:-10%;top:48%;height:5px;background:#fff;box-shadow:0 0 14px 3px #ffd0c0;transform:scaleX(0);transform-origin:left"></div>';document.body.appendChild(rc);}
  const ln=rc.firstChild;rc.style.transition='none';rc.style.opacity='1';ln.style.transition='none';ln.style.transform='scaleX(0)';requestAnimationFrame(()=>{ln.style.transition='transform 90ms cubic-bezier(.2,.8,.2,1)';ln.style.transform='scaleX(1)';});
  setTimeout(()=>{rc.style.transition='opacity 400ms ease-out';rc.style.opacity='0';},420);}
/* ================= 기술 시작 (4·9) ================= */
const _shock=shock;
shock=function(xx,zz,r0,r1,col,dur,y){if(ON.size&&!on(9)&&Math.max(r0,r1)<=6)return;/* 고리는 시안 9 기법: 다른 시안에서는 끔 */
  if(on(9))col=cur;return _shock.apply(this,arguments);};
const _cast=hmCast;
hmCast=function(i,sk){if(sk){const id=String(sk.id||'');curInk=INKW[id]||(id==='hm_tenha'?INKW.hm_sake:INKW.spear);cur=id==='hm_senpu'?WCOL.senpu:id==='hm_kogetsu'?WCOL.kogetsu:id==='hm_sake'||id==='hm_tenha'?WCOL.sake:WCOL.def;
    if(on(4)&&(id==='hm_sake'||id==='hm_tenha'||id==='hm_senpu'))redCut();
    if(on(1)&&SH.ring&&i>=0&&(id==='hm_sake'||id==='hm_tenha'||id==='hm_senpu'||id==='hm_kogetsu')){try{sheetFx('ring',ux[i],(uy[i]||0)+1.3,uz[i],4.2,0.55,0);}catch(e){}}
    if(on(9)&&i>=0&&ualive[i]){try{const x=ux[i],z=uz[i],y=1.1+(uy[i]||0);
      for(let q=0;q<3;q++)setTimeout(()=>{try{_shock(ux[i],uz[i],4.2-q*0.5,0.5,cur,0.3,y);}catch(e){}},q*90);
      for(let q=0;q<14;q++){const a=q/14*6.283,r=3+Math.random()*1.6;emit(x+Math.cos(a)*r,y+Math.random()*1.4,z+Math.sin(a)*r,-Math.cos(a)*r*5,0.4,-Math.sin(a)*r*5,0.32,0.3,q%2?cur:'#ffffff',0,0,0.5);}
      spr(blobT(),x,y+0.3,z,2.6,2.6,cur,0.35,{grow:-0.6,pop:0.15,op:0.6});}catch(e){}}}
  return _cast.apply(this,arguments);};
window.SFX1209={on:ON,ver:'1211b',SH,SHV,RIB,opt:{NEAR,CAP,REUP,POOL},ST,PF,live:()=>({brush:TXN,sheet:SHV.length,rib:RIB.length}),pool:()=>({brush:BRP.length,sheet:Object.values(SHP).reduce((a,b)=>a+b.length,0),rib:RBP.length})};
console.log('slashfx1209 시안판 ready, fx=',[...ON].join(',')||'없음(원래)');
})();
