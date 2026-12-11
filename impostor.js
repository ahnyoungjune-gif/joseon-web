/* impostor.js — 먼 나무 판 그림(임포스터) (설계4 12/01, 항목 195). 웹 고을(town3d/game.html 이 ../impostor.js)·전투(battle3d 가 늦게 불러옴)·체험판 전투 공통.
   - 3D 나무를 위쪽 반구에서 33방향(고도 0·22.5·45·67.5° × 8방위 + 바로 위 1)으로 미리 찍는다. 건설 카메라가 내려다보는 쪽 위주.
   - 방향마다 나무 크기에 딱 맞게 잘라(투명 여백 최소) 한 장(아틀라스)에 빈틈없이 쌓는다. 같은 크기 칸으로 나누지 않는다.
   - 그릴 땐 카메라 방향에 가장 가까운 3장을 섞어(삼각 보간) 각도가 바뀌어도 툭 튀지 않게. 판은 그 3장 테두리를 합친 크기만.
   - 나무 수만큼 InstancedMesh 하나(그리기 1번). 3D 나무와 같은 행렬(자리·방향·크기)을 그대로 쓴다.
   쓰기: const imp=Impostor.bake(renderer,obj,{scene}); const far=imp.mesh(최대 수); Impostor.split(목록,[3D 메시들],far,카메라 위치,거리) */
(function(){
const EL=4,AZ=8,NF=EL*AZ+1;   // 고도 4줄 × 8방위 + 꼭대기
function lightsOf(THREE,scene){const L=[];if(!scene)return L;scene.traverse(l=>{if(!l.isLight||l.visible===false)return;
  if(l.isHemisphereLight)L.push(new THREE.HemisphereLight(l.color,l.groundColor,l.intensity));
  else if(l.isAmbientLight)L.push(new THREE.AmbientLight(l.color,l.intensity));
  else if(l.isDirectionalLight){const a=new THREE.Vector3(),b=new THREE.Vector3();l.getWorldPosition(a);l.target.getWorldPosition(b);const d=new THREE.DirectionalLight(l.color,l.intensity);d.position.copy(a.sub(b).normalize().multiplyScalar(100));L.push(d);}});
  return L;}
/* obj: 3D 나무(Mesh·Group, InstancedMesh 아님). opt.scene: 빛을 따올 장면, opt.px: 한 방향 그림 크기(기본 160) */
function bake(renderer,obj,opt){const THREE=window.THREE;opt=opt||{};const px=opt.px||160,SS=2,RP=px*SS;
  const src=obj.clone();src.position.set(0,0,0);src.rotation.set(0,0,0);src.scale.set(1,1,1);src.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(src),C=box.getCenter(new THREE.Vector3()),R=box.getBoundingSphere(new THREE.Sphere()).radius*1.02;
  const sc=new THREE.Scene();sc.add(src);let L=lightsOf(THREE,opt.scene);if(!L.length)L=[new THREE.HemisphereLight(0xffffff,0x667755,1.0)];for(const l of L)sc.add(l);
  const cam=new THREE.OrthographicCamera(-R,R,R,-R,0.01,R*4);
  // r147: 렌더 타깃은 늘 선형으로 쓰고 톤매핑은 켜져 있으면 타깃에도 먹는다 → Float 타깃에 톤매핑 끄고 찍고, 화면 출력 방식(sRGB/선형)대로 바이트로 바꾼다. 톤매핑은 그릴 때 셰이더에서.
  const rt=new THREE.WebGLRenderTarget(RP,RP,{type:THREE.FloatType});
  const buf=new Float32Array(RP*RP*4),prevRT=renderer.getRenderTarget(),prevCol=renderer.getClearColor(new THREE.Color()),prevA=renderer.getClearAlpha(),prevTM=renderer.toneMapping;
  const SRGB=renderer.outputEncoding===THREE.sRGBEncoding,enc=v=>{v=Math.min(1,Math.max(0,v));if(SRGB)v=v<=0.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-0.055;return Math.round(v*255);};
  renderer.setClearColor(0x000000,0);renderer.toneMapping=THREE.NoToneMapping;
  const frames=[];
  for(let k=0;k<NF;k++){const r=k===NF-1?EL:Math.floor(k/AZ),a=k===NF-1?0:k%AZ,th=Math.min(r*Math.PI/8,Math.PI/2),ph=a*2*Math.PI/AZ;
    const d=new THREE.Vector3(Math.cos(th)*Math.sin(ph),Math.sin(th),Math.cos(th)*Math.cos(ph)),up=new THREE.Vector3(-Math.sin(th)*Math.sin(ph),Math.cos(th),-Math.sin(th)*Math.cos(ph));
    cam.position.copy(C).addScaledVector(d,R*2);cam.up.copy(up);cam.lookAt(C);cam.updateMatrixWorld(true);
    renderer.setRenderTarget(rt);renderer.clear(true,true,true);renderer.render(sc,cam);renderer.readRenderTargetPixels(rt,0,0,RP,RP,buf);
    // SS×SS 묶어 줄이기(가장자리 부드럽게). 색은 덮인 표본만 평균(검은 테두리 없게)
    const img=new Uint8Array(px*px*4);let x0=px,y0=px,x1=-1,y1=-1;
    for(let y=0;y<px;y++)for(let x=0;x<px;x++){let rr=0,gg=0,bb=0,n=0;for(let v=0;v<SS;v++)for(let u=0;u<SS;u++){const q=((y*SS+v)*RP+x*SS+u)*4;if(buf[q+3]>0.03){rr+=buf[q];gg+=buf[q+1];bb+=buf[q+2];n++;}}
      if(!n)continue;const o=(y*px+x)*4;img[o]=enc(rr/n);img[o+1]=enc(gg/n);img[o+2]=enc(bb/n);img[o+3]=Math.round(255*n/(SS*SS));if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;}
    if(x1<0){x0=y0=0;x1=y1=0;}
    x0=Math.max(0,x0-2);y0=Math.max(0,y0-2);x1=Math.min(px-1,x1+2);y1=Math.min(px-1,y1+2);   // 2px 여유(섞을 때·밉맵 번짐)
    const w=x1-x0+1,h=y1-y0+1,crop=new Uint8Array(w*h*4);for(let y=0;y<h;y++)crop.set(img.subarray(((y0+y)*px+x0)*4,((y0+y)*px+x0+w)*4),y*w*4);
    dilate(crop,w,h,3);
    const m=2*R/px;frames.push({w,h,crop,rect:[x0*m-R,y0*m-R,(x1+1)*m-R,(y1+1)*m-R]});}
  renderer.setRenderTarget(prevRT);renderer.setClearColor(prevCol,prevA);renderer.toneMapping=prevTM;rt.dispose();sc.remove(src);
  // 아틀라스: 높이 순 선반 쌓기(칸 크기 제각각)
  const W=opt.atlasW||1024,G=2,ord=frames.map((f,i)=>i).sort((a,b)=>frames[b].h-frames[a].h);let x=0,y=0,sh=0;
  for(const i of ord){const f=frames[i];if(x+f.w>W){x=0;y+=sh+G;sh=0;}f.ax=x;f.ay=y;x+=f.w+G;sh=Math.max(sh,f.h);}
  let H=64;while(H<y+sh)H*=2;const data=new Uint8Array(W*H*4);
  for(const f of frames)for(let r=0;r<f.h;r++)data.set(f.crop.subarray(r*f.w*4,(r+1)*f.w*4),((f.ay+r)*W+f.ax)*4);
  const tex=new THREE.DataTexture(data,W,H,THREE.RGBAFormat,THREE.UnsignedByteType);tex.encoding=SRGB?THREE.sRGBEncoding:THREE.LinearEncoding;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;
  const uRect=frames.map(f=>new THREE.Vector4(...f.rect)),uUV=frames.map(f=>new THREE.Vector4(f.ax/W,f.ay/H,f.w/W,f.h/H));
  const mat=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},uRect:{value:[]},uUV:{value:[]},uC:{value:C.clone()},uTint:{value:new THREE.Color(1,1,1)},uCut:{value:0.4}}]),
    vertexShader:VS,fragmentShader:FS,fog:true,side:THREE.DoubleSide});mat.uniforms.map.value=tex;mat.uniforms.uRect.value=uRect;mat.uniforms.uUV.value=uUV;   // merge 가 텍스처·배열을 복제하지 않게 뒤에 넣는다
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));geo.setIndex([0,1,2,0,2,3]);
  let fill=0;for(const f of frames){let n=0;for(let i=3;i<f.crop.length;i+=4)if(f.crop[i]>100)n++;fill+=n/(f.w*f.h);}
  return{tex,mat,geo,R,C,atlas:[W,H],fill:fill/NF,frames:frames.map(f=>({rect:f.rect,px:[f.w,f.h]})),
    mesh(cap){const m=new THREE.InstancedMesh(geo,mat,Math.max(1,cap));m.count=0;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;m.name='impostor';return m;}};}
// 투명 칸 색을 이웃 색으로 채움(밉맵·섞기에서 검은 테두리 안 생기게). 알파는 그대로 0.
function dilate(d,w,h,it){for(let s=0;s<it;s++){const c=d.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;if(c[o+3]||c[o]||c[o+1]||c[o+2])continue;let r=0,g=0,b=0,n=0;
  for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const q=(Y*w+X)*4;if(c[q+3]||c[q]||c[q+1]||c[q+2]){r+=c[q];g+=c[q+1];b+=c[q+2];n++;}}
  if(n){d[o]=r/n;d[o+1]=g/n;d[o+2]=b/n;}}}}
const VS=`
uniform vec4 uRect[${NF}];uniform vec4 uUV[${NF}];uniform vec3 uC;
varying vec2 vN0;varying vec2 vN1;varying vec2 vN2;varying vec4 vU0;varying vec4 vU1;varying vec4 vU2;varying vec3 vW;
#include <common>
#include <fog_pars_vertex>
int fid(int r,int a){if(r>=${EL})return ${NF-1};int b=a-(a/${AZ})*${AZ};if(b<0)b+=${AZ};return r*${AZ}+b;}
void main(){
  // 나무마다 돌린 각도(yaw)는 쓰지 않는다: 구운 빛·그림자 면이 세상 기준 해 방향과 맞게(나무는 거의 둥근 모양). 자리·크기만.
  mat4 IM=modelMatrix*instanceMatrix;
  vec3 T=IM[3].xyz;float sc=length(IM[0].xyz);
  vec3 cw=T+sc*uC;
  vec3 dl=normalize(cameraPosition-cw);
  float ph=atan(dl.x,dl.z),th=asin(clamp(dl.y,0.0,1.0));
  float fa=mod(ph/(2.0*PI)*${AZ}.0+${AZ}.0,${AZ}.0),fe=th/(PI/8.0);
  int a0=int(floor(fa));float ta=fa-float(a0);int e0=int(min(floor(fe),${EL-1}.0));float te=clamp(fe-float(e0),0.0,1.0);
  int i0;int i1;int i2;vec3 w;
  if(ta>=te){i0=fid(e0,a0);i1=fid(e0,a0+1);i2=fid(e0+1,a0+1);w=vec3(1.0-ta,ta-te,te);}
  else{i0=fid(e0,a0);i1=fid(e0+1,a0);i2=fid(e0+1,a0+1);w=vec3(1.0-te,te-ta,ta);}
  vec4 r0=uRect[i0],r1=uRect[i1],r2=uRect[i2];
  vec2 lo=min(min(r0.xy,r1.xy),r2.xy),hi=max(max(r0.zw,r1.zw),r2.zw),q=mix(lo,hi,position.xy);
  vec3 rt=vec3(cos(ph),0.0,-sin(ph)),up=vec3(-sin(th)*sin(ph),cos(th),-sin(th)*cos(ph));
  vec4 mvPosition=viewMatrix*vec4(T+sc*(uC+rt*q.x+up*q.y),1.0);
  gl_Position=projectionMatrix*mvPosition;
  vN0=(q-r0.xy)/(r0.zw-r0.xy);vN1=(q-r1.xy)/(r1.zw-r1.xy);vN2=(q-r2.xy)/(r2.zw-r2.xy);vU0=uUV[i0];vU1=uUV[i1];vU2=uUV[i2];vW=w;
  #include <fog_vertex>
}`;
const FS=`
uniform sampler2D map;uniform vec3 uTint;uniform float uCut;
varying vec2 vN0;varying vec2 vN1;varying vec2 vN2;varying vec4 vU0;varying vec4 vU1;varying vec4 vU2;varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
vec4 smp(vec2 n,vec4 u){if(n.x<0.0||n.y<0.0||n.x>1.0||n.y>1.0)return vec4(0.0);return texture2D(map,u.xy+n*u.zw);}
void main(){
  vec4 a=smp(vN0,vU0),b=smp(vN1,vU1),c=smp(vN2,vU2);
  float al=a.a*vW.x+b.a*vW.y+c.a*vW.z;
  if(al<uCut)discard;
  vec3 col=(a.rgb*(a.a*vW.x)+b.rgb*(b.a*vW.y)+c.rgb*(c.a*vW.z))/max(al,1e-4);
  gl_FragColor=vec4(col*uTint,1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  #include <fog_fragment>
}`;
/* 거리로 나누기: list = {m: Float32Array(16×n 행렬), n}. 카메라에서 dist 안은 near(3D 메시들, 같은 행렬), 밖은 far(임포스터). 한쪽이 차면 다른 쪽으로. */
function split(list,near,far,cam,dist){const D2=dist*dist,M=list.m;let nn=0,nf=0;const nA=near.map(m=>m.instanceMatrix.array),cn=near.length?near[0].instanceMatrix.count:0,cf=far.instanceMatrix.count,fA=far.instanceMatrix.array;
  for(let i=0;i<list.n;i++){const o=i*16,dx=M[o+12]-cam.x,dy=M[o+13]-cam.y,dz=M[o+14]-cam.z,s=M.subarray(o,o+16),toN=dx*dx+dy*dy+dz*dz<D2;
    if((toN&&nn<cn)||nf>=cf){if(nn<cn){for(const A of nA)A.set(s,nn*16);nn++;}}else{fA.set(s,nf*16);nf++;}}
  for(const m of near){m.count=nn;m.instanceMatrix.needsUpdate=true;}far.count=nf;far.instanceMatrix.needsUpdate=true;return[nn,nf];}
function grab(mesh){const n=mesh.count,m=new Float32Array(n*16);m.set(mesh.instanceMatrix.array.subarray(0,n*16));return{m,n};}
/* 붙이기: near = 같은 행렬을 쓰는 InstancedMesh 들(예: 줄기+잎). 한 번 굽고, 장면을 그릴 때마다(원근 카메라가 2m 넘게 움직였을 때만) 거리로 나눈다.
   opt.dist(기본 90m), opt.add(장면에 넣는 함수, 기본 scene.add), opt.px. 판 그림 메시가 장면에서 빠지면 저절로 멈춘다. */
function attach(renderer,scene,near,opt){const THREE=window.THREE;opt=opt||{};if(!near||!near.length||!near[0].count)return null;
  const g=new THREE.Group();for(const m of near)g.add(new THREE.Mesh(m.geometry,m.material));
  const imp=bake(renderer,g,{scene,px:opt.px||128}),list=grab(near[0]),far=imp.mesh(list.n);(opt.add||(o=>scene.add(o)))(far);
  const st={list,near,far,dist:opt.dist||90,last:new THREE.Vector3(1e9,0,0),n:list.n,nn:list.n,nf:0,atlas:imp.atlas,fill:imp.fill};
  (scene.__imps||(scene.__imps=[])).push(st);
  if(!scene.__impHook){scene.__impHook=1;const B0=scene.onBeforeRender;scene.onBeforeRender=function(r,s,cam){if(B0)B0.apply(this,arguments);if(!cam||!cam.isPerspectiveCamera)return;const L=scene.__imps;
    for(let i=L.length-1;i>=0;i--){const q=L[i];if(!q.far.parent){L.splice(i,1);continue;}if(cam.position.distanceToSquared(q.last)>4){q.last.copy(cam.position);const c=split(q.list,q.near,q.far,cam.position,q.dist);q.nn=c[0];q.nf=c[1];}}};}
  return st;}
window.Impostor={bake,split,grab,attach,NF};
})();
