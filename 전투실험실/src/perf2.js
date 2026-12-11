// ===== 대군 60프레임: 계산 아끼기 =====
(function(){
{const _ar=armyRear;const C=[null,null],T=[-1,-1];armyRear=function(sd){if(NU<3000)return _ar(sd);if(T[sd]===THS)return C[sd];T[sd]=THS;return C[sd]=_ar(sd);};}
})();
// ===== 시험장 돈은 무한 (저장되는 돈은 바뀌지 않는다) =====
(function(){
let real=+BAG.gold||0;const INF=1e15;
try{Object.defineProperty(BAG,'gold',{configurable:true,enumerable:true,get(){return INF;},set(v){}});}catch(e){}
const _bs=bagSave;bagSave=function(){try{const o=JSON.parse(JSON.stringify(BAG));o.gold=real;localStorage.setItem('arena_bag',JSON.stringify(o));}catch(e){}};
const fix=()=>{const g=document.querySelector('#shopdlg .sh .gold');if(g&&!g.dataset.inf){g.dataset.inf=1;g.textContent='무한 (전투실험실 — 돈은 저장되지 않는다)';}};
{const _sw=shopWin;shopWin=function(){const r=_sw.apply(this,arguments);fix();return r;};}
new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
})();
// ===== 60프레임 맞추기: 프레임이 모자라면 먼 병사 판단 범위를 좁히고, 그래도 모자라면 화면 해상도를 조금씩 낮춘다 =====
(function(){let fr=0,t0=performance.now(),good=0,PR=1;window.AITF=1;
  (function f(){requestAnimationFrame(f);fr++;})();
  setInterval(()=>{const t=performance.now(),fps=fr*1000/(t-t0);fr=0;t0=t;
    if(!running||paused||NU<4000){if(window.AITF!==1||PR!==1){window.AITF=1;PR=1;try{R.setPixelRatio(Math.min(devicePixelRatio||1,NU>1200?1:1.5));}catch(e){}}good=0;return;}
    if(fps<54){good=0;if(window.AITF>0.5)window.AITF=Math.max(0.5,window.AITF*0.8);else if(PR>0.6){PR=Math.max(0.6,+(PR-0.1).toFixed(2));try{R.setPixelRatio(PR);}catch(e){}}}
    else if(fps>59){if(++good>=3){good=0;if(PR<1){PR=Math.min(1,+(PR+0.1).toFixed(2));try{R.setPixelRatio(PR);}catch(e){}}else if(window.AITF<1)window.AITF=Math.min(1,window.AITF*1.15);}}
    try{const e=document.getElementById('fps');if(e&&(PR<1||window.AITF<1))e.title=`자동 조절: 해상도 ${Math.round(PR*100)}% · 가까운 판단 범위 ${Math.round(Math.sqrt(window.AITF)*100)}%`;}catch(e){}},1000);})();
// ===== 그리기 압축: 대군일 때 안 보이는(크기 0) 병사 조각을 GPU에 보내지 않는다 =====
(function(){const KS=['body','head','limb','hat','wpn','shield'];let P=null;
  function mk(){P={};for(const k of KS){const m=M[k];const cap=m.instanceMatrix.count;const p=new THREE.InstancedMesh(m.geometry,m.material,cap);p.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if(m.instanceColor){p.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);p.instanceColor.setUsage(THREE.DynamicDrawUsage);}
    p.frustumCulled=false;p.castShadow=m.castShadow;p.receiveShadow=m.receiveShadow;p.renderOrder=m.renderOrder;p.count=0;p.visible=false;(m.parent||scene).add(p);P[k]=p;}}
  let LOWON=false;const LOG={body:new THREE.SphereGeometry(1,8,6),head:new THREE.SphereGeometry(1,10,7),limb:new THREE.SphereGeometry(1,6,4),hat:new THREE.CylinderGeometry(0.42,1,0.42,8),shield:new THREE.CylinderGeometry(1,1,1,8),wpn:new THREE.CylinderGeometry(1,1,1,5)};
  window.DRAWPACK={on:true,n:0};
  const _dr=draw;draw=function(){const r=_dr.apply(this,arguments);try{
    const use=DRAWPACK.on&&NU>2500;if(!P){if(!use)return r;mk();}
    // 화면 밖(카메라 뒤·옆) 병사는 그리지 않는다 · 대군이면 몸 모양을 덜 둥글게(삼각형 수 줄이기)
    const CUL=use&&NU>4000;const cpx=cam.position.x,cpz=cam.position.z;let fwx=0,fwz=1;{const e=cam.matrixWorld.elements;fwx=-e[8];fwz=-e[10];const l=Math.hypot(fwx,fwz)||1;fwx/=l;fwz/=l;}
    const hf=Math.tan(cam.fov*Math.PI/360)*cam.aspect,tanH=Math.min(4,hf*1.25+0.15);
    const LOW=use&&NU>8000;if(LOW!==LOWON){LOWON=LOW;for(const k of KS){if(P[k])P[k].geometry=LOW&&LOG[k]?LOG[k]:M[k].geometry;}}
    let tot=0;for(const k of KS){const m=M[k],p=P[k];if(!use){if(p.visible){p.visible=false;m.visible=true;}continue;}
      const a=m.instanceMatrix.array,d=p.instanceMatrix.array,ca=m.instanceColor?m.instanceColor.array:null,dc=p.instanceColor?p.instanceColor.array:null;const n=m.count;let c=0;
      for(let s=0;s<n;s++){const o=s*16;if(a[o+15]===0&&a[o]===0&&a[o+5]===0)continue;if(CUL){const dx=a[o+12]-cpx,dz=a[o+14]-cpz;const f=dx*fwx+dz*fwz;if(f<-4)continue;if(f>6&&Math.abs(dx*fwz-dz*fwx)>f*tanH+4)continue;}const q=c*16;for(let e=0;e<16;e++)d[q+e]=a[o+e];if(dc){const s3=s*3,c3=c*3;dc[c3]=ca[s3];dc[c3+1]=ca[s3+1];dc[c3+2]=ca[s3+2];}c++;}
      p.count=c;p.instanceMatrix.needsUpdate=true;if(dc)p.instanceColor.needsUpdate=true;p.castShadow=m.castShadow;p.visible=true;m.count=0;m.visible=false;tot+=c;}
    DRAWPACK.n=tot;}catch(e){console.error(e);}return r;};})();
// ===== 배치: 우리 무리는 적진(가운데 선 너머)으로 절대 옮길 수 없다 =====
(function(){
  function axis(){let ax=0,az=0,an=0,bx=0,bz=0,bn=0;for(let i=0;i<NU;i++){if(!ualive[i])continue;if(uside[i]===0){ax+=ux[i];az+=uz[i];an++;}else{bx+=ux[i];bz+=uz[i];bn++;}}
    if(!an||!bn)return null;ax/=an;az/=an;bx/=bn;bz/=bn;let dx=bx-ax,dz=bz-az;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    let ef=1e9,of=-1e9;for(let i=0;i<NU;i++){if(!ualive[i])continue;const p=ux[i]*dx+uz[i]*dz;if(uside[i]===1){if(p<ef)ef=p;}}
    // 경계선: 적의 맨 앞줄과 우리 본진 가운데 사이의 한가운데, 적 앞줄에서 최소 10m 떨어진 곳
    const mid=((ax*dx+az*dz)+ef)/2;return{dx,dz,lim:Math.min(mid,ef-10)};}
  let AX=null;
  function clampGroup(g,A){let m=-1e9;for(let i=0;i<NU;i++){if(uside[i]!==0||ugrp[i]!==g||!ualive[i])continue;const p=ux[i]*A.dx+uz[i]*A.dz;if(p>m)m=p;}
    if(m<=A.lim)return false;const s=m-A.lim,mx=-A.dx*s,mz=-A.dz*s;
    for(let i=0;i<NU;i++){if(uside[i]!==0||ugrp[i]!==g)continue;placeU(i,ux[i]+mx,uz[i]+mz);uslx[i]+=mx;uslz[i]+=mz;}
    const o=LAYOUT.offs[g]||[0,0];LAYOUT.offs[g]=[o[0]+mx,o[1]+mz];return true;}
  window.addEventListener('mousedown',()=>{if(!running)AX=axis();},true);
  window.addEventListener('mousemove',()=>{try{if(typeof pdrag==='undefined'||!pdrag||running)return;if(!AX)AX=axis();if(AX&&clampGroup(pdrag.g,AX)){const t=performance.now();if(!clampGroup.t||t-clampGroup.t>1500){clampGroup.t=t;flash('적진 쪽으로는 더 옮길 수 없다 — 가운데 선까지만');}}}catch(e){}});
  // 저장된 배치가 적진에 걸쳐 있으면 처음부터 되돌린다
  const _su=setup;setup=function(){const r=_su.apply(this,arguments);try{const A=axis();if(A){const G=new Set();for(let i=0;i<NU;i++)if(uside[i]===0&&ugrp[i]!=null&&ugrp[i]>=0)G.add(ugrp[i]);let any=false;for(const g of G)if(clampGroup(g,A))any=true;if(any)try{saveLayout();}catch(e){}}}catch(e){console.error(e);}return r;};
})();
