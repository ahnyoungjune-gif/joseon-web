/* 총대장 탈것 3D 모델 (원화 → TRELLIS → 다리 뼈대는 불러올 때 코드로 심는다)
   loadRide3D(kind, cb) → cb({g, seat, len, update(ph, sn)})  얼굴 +z, 바닥 y=0 */
(function(){
const T=THREE;
// len: 몸길이(게임 단위), quad: 네발짐승(다리 뼈대), bf: 배 높이 비율, seatF: 안장 높이 비율(탈것), flip: 원화가 왼쪽을 봄
const RM={
 horse:{f:'r_horse',len:4.2,quad:1,bf:0.48},
 horse_lo:{f:'r_horse_lo',len:4.2,quad:1,bf:0.48},
 ox:{f:'r_ox_pf',len:4.2,quad:1,bf:0.42,anim:1},/* 1201 오너 결정: 외형은 기존 소(r_ox), 움직임은 Polyfork 소 뼈대·동작(GLB 안) — 옛 판은 f:'r_ox' */
 bear:{f:'r_bear',len:4.0,quad:1,bf:0.36},
 lion:{f:'r_lion',len:4.0,quad:1,bf:0.42,flip:1},
 tiger:{f:'r_tiger',len:4.4,quad:1,bf:0.40,flip:1},
 hawk:{f:'r_hawk',len:7.5,bird:1},
 eleph:{f:'r_eleph',len:6.0,quad:1,bf:0.42,flip:1,trunk:[0.30,0.47,0.37,0.46]},
 rhino:{f:'r_rhino',len:5.0,quad:1,bf:0.36},
 dog:{f:'r_dog',len:1.7,quad:1,bf:0.45},
 deer:{f:'r_deer',len:2.9,quad:1,bf:0.48,flip:1},
 gorani:{f:'r_gorani',len:1.9,quad:1,bf:0.5},
 bike:{f:'r_bmx',len:4.0,seatF:0.66,seatZ:-0.12,flip:1,wh:[[0.313,0.189,0.183],[-0.319,0.189,0.181]]},
 moto:{f:'r_chopper2',len:6.4,seatF:0.47,seatZ:-0.2,wh:[[0.363,0.140,0.138],[-0.366,0.148,0.145]]},
 car:{f:'r_car',len:5.6,seatF:0.42,wh:[[0.395,0.101,0.101],[-0.302,0.105,0.1]]},
 steam:{f:'r_steam',len:5.2,seatF:0.55,flip:1,wh:[[0.274,0.16,0.154],[-0.33,0.116,0.11]]},
 sled:{f:'r_sled',len:3.4,seatF:0.55,flip:1},
 snowmo:{f:'r_snowmo',len:4.4,seatF:0.5}};
window.RIDE3D_MAP=RM;
const cache={};
function bake(root){root.updateMatrixWorld(true);const geos=[];let mat=null;
  root.traverse(m=>{if(m.isMesh){const g=m.geometry.clone();for(const k in g.attributes){const a=g.attributes[k];if(a.isInterleavedBufferAttribute)g.setAttribute(k,a.clone());else if(a.normalized||!(a.array instanceof Float32Array)){const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)f[i*a.itemSize+c]=a.getComponent?a.getComponent(i,c):[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)][c];g.setAttribute(k,new T.BufferAttribute(f,a.itemSize));}}g.applyMatrix4(m.matrixWorld);geos.push(g);mat=mat||m.material;}});
  return {geos,mat};}
// 1201 동작이 든 GLB(anim:1): 파일 안의 뼈대·동작을 그대로 쓴다. update(ph,sn): sn 0 서 있기, 걸음 위상 ph(2π=한 걸음)에 맞춰 걷기→달리기
function animPrep(m,gltf){const sc=gltf.scene;const inner=new T.Group();inner.add(sc);
  // 크기는 뼈로 움직인 실제 꼭짓점으로 잰다(r147 Box3는 스킨을 안 따라가서 뿌리 배율이 다르게 잡힘 — 실제로 반 크기로 나왔음)
  sc.traverse(c=>{if(c.isMesh){c.castShadow=true;c.frustumCulled=false;}});
  const v=new T.Vector3(),skin=(root,f)=>{root.updateMatrixWorld(true);const b=new T.Box3();root.traverse(c=>{if(!c.isSkinnedMesh)return;c.skeleton.update();const P=c.geometry.attributes.position,bt=c.boneTransform||c.applyBoneTransform;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);bt.call(c,i,v);v.applyMatrix4(c.matrixWorld);b.expandByPoint(v);if(f)f(v);}});return b;};
  let bb=skin(inner);const s=m.len/(bb.max.z-bb.min.z);sc.scale.multiplyScalar(s);bb=skin(inner);
  sc.position.x-=(bb.min.x+bb.max.x)/2;sc.position.y-=bb.min.y;sc.position.z-=(bb.min.z+bb.max.z)/2;
  const g=new T.Group();g.add(inner);bb=skin(g);const H=bb.max.y,W=bb.max.x-bb.min.x;
  sc.traverse(c=>{const mt=c.isMesh&&c.material;if(mt){mt.side=T.FrontSide;if(mt.metalness!==undefined){mt.metalness=Math.min(mt.metalness,0.25);mt.metalnessMap=null;mt.roughness=Math.max(0.45,mt.roughness||0.5);mt.needsUpdate=true;}}});
  let top=0;skin(g,p=>{if(Math.abs(p.z)<m.len*0.12&&Math.abs(p.x)<W*0.2&&p.y>top)top=p.y;});// 안장 높이: 몸 가운데에서 가장 높은 점(기존 방식)
  const mix=new T.AnimationMixer(sc),A={};for(const c of gltf.animations){const a=mix.clipAction(c);a.play();a.setEffectiveWeight(0);A[c.name.toLowerCase()]=a;}
  const t0=performance.now();
  const o={g,len:m.len,H,seat:top*0.97,legs:[],belly:H*m.bf,trunk:null,anim:A,update(ph,sn){sn=sn||0;ph=ph||0;
    const mv=Math.max(0,Math.min(1,sn*4)),run=Math.max(0,Math.min(1,(sn-0.55)/0.3)),cyc=((ph/(Math.PI*2))%1+1)%1;
    for(const [k2,w] of [['idle',1-mv],['walk',mv*(1-run)],['run',mv*run]]){const a=A[k2];if(!a)continue;a.setEffectiveWeight(w);
      const d=a.getClip().duration;a.time=k2==='idle'?((performance.now()-t0)/1000)%d:cyc*d;}
    mix.update(0);}};
  o.update(0,0);return o;}
function prep(k,gltf){const m=RM[k];if(m.anim&&gltf.animations&&gltf.animations.length)return animPrep(m,gltf);const {geos,mat}=bake(gltf.scene);if(!geos.length)return null;
  const geo=geos[0];// TRELLIS는 메시 하나
  const pos=geo.attributes.position;geo.computeBoundingBox();let bb=geo.boundingBox;
  // 길이축을 z로
  if(m.bird)return birdPrep(m,geo,mat);
  const sx=bb.max.x-bb.min.x,sz=bb.max.z-bb.min.z;if(sx>sz)geo.rotateY(Math.PI/2);if(m.flip)geo.rotateY(Math.PI);
  geo.computeBoundingBox();bb=geo.boundingBox;const L=bb.max.z-bb.min.z,s=m.len/L;geo.scale(s,s,s);
  geo.computeBoundingBox();bb=geo.boundingBox;geo.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
  if(m.cut){geo.computeBoundingBox();const yc=geo.boundingBox.max.y*m.cut,ix=geo.index?geo.index.array:null,P0=geo.attributes.position.array;if(ix){const keep=[];for(let t=0;t<ix.length;t+=3){if(Math.min(P0[ix[t]*3+1],P0[ix[t+1]*3+1],P0[ix[t+2]*3+1])<yc)keep.push(ix[t],ix[t+1],ix[t+2]);}geo.setIndex(keep);geo.computeBoundingBox();}}
  geo.computeBoundingBox();bb=geo.boundingBox;const H=bb.max.y,W=bb.max.x-bb.min.x;geo.computeVertexNormals();
  const g=new T.Group();const o={g,len:m.len,H,seat:H*(m.seatF||0.6),update(){}};
  if(mat){mat.side=T.FrontSide;if(mat.metalness!==undefined){mat.metalness=Math.min(mat.metalness,0.25);mat.metalnessMap=null;mat.roughness=Math.max(0.45,mat.roughness||0.5);mat.needsUpdate=true;}}
  // 안장 높이: 몸 가운데(앞뒤 ±12%, 좌우 ±20%)에서 가장 높은 점
  if(m.quad){let top=0;const P=pos.array;for(let i=0;i<pos.count;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(Math.abs(z)<m.len*0.12&&Math.abs(x)<W*0.2&&y>top)top=y;}o.seat=top*0.97;}
  if(!m.quad){const body=new T.Group();g.add(body);const wheels=[];
    if(m.wh){// 바퀴 떼어 내기: 세 꼭짓점이 모두 바퀴 원 안에 있는 삼각형
      const L=m.len,WH=m.wh.map(w=>({z:w[0]*L,y:w[1]*L,r:w[2]*L*1.04,tri:[]}));const idx=geo.index?geo.index.array:null;const nt=idx?idx.length/3:pos.count/3;const P=pos.array;const rest=[];
      const vi=(t,c)=>idx?idx[t*3+c]:t*3+c;
      for(let t=0;t<nt;t++){let hit=-1;for(let w=0;w<WH.length&&hit<0;w++){const W=WH[w];let ok=true,cz=0,cy=0;for(let c=0;c<3&&ok;c++){const v=vi(t,c);cz+=P[v*3+2]/3;cy+=P[v*3+1]/3;if(Math.hypot(P[v*3+2]-W.z,P[v*3+1]-W.y)>W.r*1.22)ok=false;}if(ok&&Math.hypot(cz-W.z,cy-W.y)<=W.r*1.06)hit=w;}
        if(hit>=0)WH[hit].tri.push(t);else rest.push(t);}
      const sub=list=>{const g2=new T.BufferGeometry();for(const k2 in geo.attributes){const a=geo.attributes[k2],is=a.itemSize,arr=new Float32Array(list.length*3*is);let o2=0;for(const t of list)for(let c=0;c<3;c++){const v=vi(t,c);for(let e=0;e<is;e++)arr[o2++]=a.array[v*is+e];}g2.setAttribute(k2,new T.BufferAttribute(arr,is));}return g2;};
      const bm=new T.Mesh(sub(rest),mat);bm.castShadow=true;body.add(bm);
      for(const W of WH){if(!W.tri.length)continue;const wg=sub(W.tri);wg.translate(0,-W.y,-W.z);const piv=new T.Group();piv.position.set(0,W.y,W.z);const wm=new T.Mesh(wg,mat);wm.castShadow=true;piv.add(wm);g.add(piv);wheels.push({p:piv,r:W.r/1.04});}}
    else{const mesh=new T.Mesh(geo,mat);mesh.castShadow=true;body.add(mesh);}
    o.wheels=wheels;
    o.update=(ph,sn,dist)=>{body.position.y=Math.abs(Math.sin(ph*2))*0.03*sn;if(dist)for(const w of wheels)w.p.rotation.x+=dist/w.r;};return o;}
  // --- 네발짐승: 다리 4개를 찾아 뼈대를 심는다 ---
  const P=pos.array,n=pos.count,belly=H*m.bf,knee=belly*0.5,low=belly*0.18;
  // 아랫다리(발목 근처) 점들로 다리 자리 찾기
  const LZ=[];for(let i=0;i<n;i++)if(P[i*3+1]<low)LZ.push(P[i*3+2]);LZ.sort((a,b)=>a-b);const zs=LZ.length?LZ[(LZ.length/2)|0]:0;
  const C=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];// 0 앞왼 1 앞오른 2 뒤왼 3 뒤오른 : [x합,z합,개수]
  const q=(x,z)=>(z>zs?0:2)+(x>0?0:1);
  const QX=[[],[],[],[]],QZ=[[],[],[],[]];for(let i=0;i<n;i++){const y=P[i*3+1];if(y>=low)continue;const x=P[i*3],z=P[i*3+2],k2=q(x,z);QX[k2].push(x);QZ[k2].push(z);}
  const med=a=>{if(!a.length)return 0;a.sort((u,v)=>u-v);return a[(a.length/2)|0];};const legs=QX.map((a,k2)=>[med(a),med(QZ[k2])]);
  // 다리 반지름: 몸통 폭의 일부, 앞뒤 다리 간격에도 맞춘다
  const legR=Math.max(W*0.28,Math.abs(legs[0][1]-legs[2][1])*0.32);
  const root=new T.Bone();root.position.set(0,belly,0);const bones=[root];const ups=[],los=[];
  for(let l=0;l<4;l++){const [lx,lz]=legs[l];const u=new T.Bone();u.position.set(lx,0,lz);root.add(u);const d=new T.Bone();d.position.set(0,knee-belly,0);u.add(d);bones.push(u,d);ups.push(u);los.push(d);}
  const si=new Uint16Array(n*4),sw=new Float32Array(n*4);
  const band=H*0.08;
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let best=-1,bd=1e9;
    for(let l=0;l<4;l++){const dx=x-legs[l][0],dz=(z-legs[l][1])*1.8;const d=Math.hypot(dx,dz);if(d<bd){bd=d;best=l;}}
    let wl=0;if(bd<legR){const t=(belly+band-y)/(2*band);wl=Math.max(0,Math.min(1,t));wl*=Math.min(1,(legR-bd)/(legR*0.3));}
    if(wl<=0){si[i*4]=0;sw[i*4]=1;continue;}
    const tk=Math.max(0,Math.min(1,(knee+band*0.6-y)/(band*1.2)));// 무릎 아래면 아랫다리
    const ub=1+best*2,lb=2+best*2;
    si[i*4]=0;sw[i*4]=1-wl;si[i*4+1]=ub;sw[i*4+1]=wl*(1-tk);si[i*4+2]=lb;sw[i*4+2]=wl*tk;}
  // 코끼리 코: 앞쪽 아래 부분을 '코 뼈'에 묶는다 (머리 밑에서 흔들린다)
  let trunk=null;if(m.trunk){const L=m.len,[z0,y0,pz,py]=m.trunk;trunk=new T.Bone();trunk.position.set(0,py*L-belly,pz*L);root.add(trunk);bones.push(trunk);const tb=bones.length-1;
    for(let i=0;i<n;i++){const y=P[i*3+1],z=P[i*3+2];const wz=Math.max(0,Math.min(1,(z-z0*L)/(0.05*L))),wy=Math.max(0,Math.min(1,(y0*L-y)/(0.1*L)));const wt=wz*wy;if(wt<=0)continue;
      si[i*4]=0;sw[i*4]=1-wt;si[i*4+1]=tb;sw[i*4+1]=wt;si[i*4+2]=0;sw[i*4+2]=0;si[i*4+3]=0;sw[i*4+3]=0;}}
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
  const sm=new T.SkinnedMesh(geo,mat);sm.castShadow=true;sm.frustumCulled=false;sm.add(root);sm.updateMatrixWorld(true);sm.bind(new T.Skeleton(bones));g.add(sm);
  // 걸음새: 대각선 다리끼리 같이 (앞왼+뒤오른)
  const off=[0,Math.PI,Math.PI,0];
  o.update=(ph,sn)=>{for(let l=0;l<4;l++){const a=ph+off[l]+(l>1?0.5:0);ups[l].rotation.x=Math.sin(a)*0.55*sn;los[l].rotation.x=(l<2?1:-1)*Math.max(0,Math.cos(a))*0.7*sn;}
    root.position.y=belly+Math.abs(Math.sin(ph))*H*0.025*sn;};
  o.legs=legs;o.belly=belly;o.trunk=trunk;return o;}
// 새: 서 있는 모습을 앞으로 눕혀(머리 +z, 배 아래) 날개에 뼈를 하나씩 심는다
function birdPrep(m,geo,mat){geo.rotateX(Math.PI/2);geo.computeBoundingBox();let bb=geo.boundingBox;const s=m.len/(bb.max.x-bb.min.x);geo.scale(s,s,s);geo.computeBoundingBox();bb=geo.boundingBox;
  geo.translate(-(bb.min.x+bb.max.x)/2,-(bb.min.y+bb.max.y)/2,-(bb.min.z+bb.max.z)/2);geo.computeBoundingBox();bb=geo.boundingBox;geo.computeVertexNormals();
  const g=new T.Group(),L=m.len,P=geo.attributes.position.array,n=geo.attributes.position.count;const root=new T.Bone();const bones=[root],wing=[];
  for(const sd of [-1,1]){const b=new T.Bone();b.position.set(sd*L*0.07,0,0);root.add(b);bones.push(b);wing.push({b,s:sd});}
  const si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){const x=P[i*3];const w=Math.max(0,Math.min(1,(Math.abs(x)-L*0.06)/(L*0.1)));si[i*4]=0;sw[i*4]=1-w;si[i*4+1]=x<0?1:2;sw[i*4+1]=w;}
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
  if(mat){mat.side=T.DoubleSide;}const sm=new T.SkinnedMesh(geo,mat);sm.castShadow=true;sm.frustumCulled=false;sm.add(root);sm.updateMatrixWorld(true);sm.bind(new T.Skeleton(bones));g.add(sm);
  const o={g,len:L,H:bb.max.y-bb.min.y,seat:bb.max.y*0.55,wings:wing,bird:true,update(){}};return o;}
window.loadRide3D=function(k,cb){const m=RM[k];if(!m||typeof T.GLTFLoader!=='function')return false;
  const done=g=>{try{const o=prep(k,g);if(o&&m.seatZ)o.g.children.forEach(c=>c.position.z-=m.seatZ*m.len);if(o)cb(o);}catch(e){console.warn('ride3d',k,e);}};
  if(cache[k]){new T.GLTFLoader().parse(cache[k],'',done,()=>{});return true;}
  fetch('rides/'+m.f+'.wasm').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>{cache[k]=b;new T.GLTFLoader().parse(b,'',done,()=>{});}).catch(()=>{});return true;};
})();
