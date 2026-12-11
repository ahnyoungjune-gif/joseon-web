/* 조선입지전 — 3D 전장: vsbattle 의 시뮬레이션은 그대로 두고 그림만 3D로 그린다 */
/* ===== 3D 배: 판옥선·거북선·왜선(안택선)·정크·갤리온·철갑선·증기선·고무보트 (뱃머리 = +z) ===== */
const SHIP3D={mats:{},geo:{}};
function s3Mat(c,o){const k=c+'|'+JSON.stringify(o||{});if(!SHIP3D.mats[k])SHIP3D.mats[k]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));return SHIP3D.mats[k];}
function s3Hull(L,W,H,bow,stern){// 위에서 본 배 모양을 세로로 밀어 올리고, 아래는 좁혀서 배 바닥을 만든다
  const sh=new THREE.Shape();const hw=W/2;sh.moveTo(-hw*stern,-L/2);sh.lineTo(hw*stern,-L/2);sh.bezierCurveTo(hw*1.05,-L/2+L*0.15,hw*1.05,L/2-L*0.45,hw*0.9,L/2-L*0.3);
  sh.quadraticCurveTo(hw*bow,L/2,0,L/2);sh.quadraticCurveTo(-hw*bow,L/2,-hw*0.9,L/2-L*0.3);sh.bezierCurveTo(-hw*1.05,L/2-L*0.45,-hw*1.05,-L/2+L*0.15,-hw*stern,-L/2);
  const g=new THREE.ExtrudeGeometry(sh,{depth:H,bevelEnabled:false,curveSegments:8});g.rotateX(-Math.PI/2);// shape y → -z… 다시 맞춘다
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=-p.getZ(i);p.setZ(i,z);const f=0.55+0.45*(y/H);p.setX(i,p.getX(i)*f);
    const bz=(z/(L/2));if(bz>0.6)p.setY(i,y+(bz-0.6)*H*0.9);if(bz<-0.85)p.setY(i,y+(-bz-0.85)*H*0.6);}
  g.computeVertexNormals();g.translate(0,-H*0.45,0);return g;}
function s3Box(w,h,d,c,x,y,z,par,o){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),s3Mat(c,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;par.add(m);return m;}
function s3Roof(w,d,h,c,x,y,z,par){const g=new THREE.CylinderGeometry(0.01,1,1,4,1);g.rotateY(Math.PI/4);const m=new THREE.Mesh(g,s3Mat(c));m.scale.set(w*0.75,h,d*0.75);m.position.set(x,y+h/2,z);m.castShadow=true;par.add(m);return m;}
function s3Mast(h,x,z,par,c){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.14,h,6),s3Mat(c||0x5a3a22));m.position.set(x,h/2,z);m.castShadow=true;par.add(m);return m;}
function s3Sail(w,h,c,x,y,z,par,bat,line){const g=new THREE.PlaneGeometry(w,h,4,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i),xx=p.getX(i);p.setZ(i,0.35*Math.cos(xx/w*Math.PI)*(0.6+0.4*(yy/h+0.5)));}g.computeVertexNormals();
  const m=new THREE.Mesh(g,s3Mat(c,{side:THREE.DoubleSide}));m.position.set(x,y,z);m.castShadow=true;par.add(m);
  if(bat){for(let k=1;k<bat;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(w*1.02,0.05,0.08),s3Mat(line||0x3a2a1a));b.position.set(x,y-h/2+h*k/bat,z+0.32);par.add(b);}}return m;}
function s3Flag(c,x,y,z,par,w,h){const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,(h||1)*2.2,4),s3Mat(0x3a2a1a));pole.position.set(x,y+(h||1)*1.1,z);par.add(pole);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w||0.9,h||1.2),s3Mat(c,{side:THREE.DoubleSide}));f.position.set(x+(w||0.9)/2,y+(h||1)*1.6,z);f.userData.flag=1;par.add(f);return f;}
function s3Oars(par,L,W,n,y){const g=new THREE.BoxGeometry(2.6,0.07,0.12);const oars=[];for(const sd of[-1,1])for(let i=0;i<n;i++){const o=new THREE.Mesh(g,s3Mat(0x6a4a2a));o.position.set(sd*(W/2+0.9),y,-L*0.3+i*(L*0.55/(n-1||1)));o.rotation.z=sd*0.35;o.userData.oar=sd;par.add(o);oars.push(o);}return oars;}
function shipModel(type,side){const S=new THREE.Group();const g=new THREE.Group();S.add(g);let L=12,W=4.2,H=1.8,deck=1.05;const T=type||'panok';const fl=[];
  if(T==='panok'){L=13;W=5;H=2;deck=1.3;g.add(new THREE.Mesh(s3Hull(L,W,H,0.55,0.75),s3Mat(0x6b4a2c)));s3Box(W*0.98,0.15,L*0.8,0x8a6a42,0,deck,-0.3,g);
    s3Box(W*1.08,1.3,L*0.66,0x7a5232,0,deck+0.7,-0.5,g);s3Box(W*1.12,0.12,L*0.7,0x9a2a20,0,deck+1.4,-0.5,g);for(let i=0;i<9;i++)s3Box(0.08,0.5,0.08,0x9a2a20,W*0.55,deck+1.7,-L*0.33+i*L*0.083,g),s3Box(0.08,0.5,0.08,0x9a2a20,-W*0.55,deck+1.7,-L*0.33+i*L*0.083,g);
    s3Box(2.2,1.4,2.2,0xb8442e,0,deck+2.1,-L*0.28,g);s3Roof(2.8,2.8,1,0x2a2a2a,0,deck+2.8,-L*0.28,g);
    s3Mast(9,0,L*0.12,g);s3Mast(7.5,0,-L*0.08,g);s3Sail(4.2,4.6,0xd9c79a,0,6.2,L*0.12+0.2,g,6);s3Sail(3.4,3.8,0xd9c79a,0,5.2,-L*0.08+0.2,g,5);
    fl.push(s3Flag(side?0x2a3a8a:0xc8302a,W*0.45,deck+1.5,-L*0.42,g),s3Flag(0xe0b030,-W*0.45,deck+1.5,-L*0.42,g),s3Flag(0x2a5aa8,0,deck+3.8,-L*0.28,g,1.2,1.5));S.userData.oars=s3Oars(g,L,W,6,deck-0.2);}
  else if(T==='turtle'){L=12;W=4.4;H=1.8;deck=1.1;g.add(new THREE.Mesh(s3Hull(L,W,H,0.45,0.8),s3Mat(0x5a4028)));const dg=new THREE.CylinderGeometry(W*0.52,W*0.52,L*0.78,14,1,false,Math.PI/2,Math.PI);dg.rotateX(Math.PI/2);dg.scale(1,0.6,1);
    const dome=new THREE.Mesh(dg,s3Mat(0x4a5038));dome.position.set(0,deck,-0.3);dome.castShadow=true;g.add(dome);
    const sp=new THREE.InstancedMesh(new THREE.ConeGeometry(0.07,0.35,4),s3Mat(0xb8b0a0),90);let n=0;const d=new THREE.Object3D();for(let i=0;i<9;i++)for(let j=0;j<10;j++){const a=-1.25+j*0.28,z=-L*0.36+i*L*0.085;d.position.set(Math.sin(a)*W*0.52,deck+Math.cos(a)*W*0.52*0.6+0.12,z-0.3);d.rotation.set(0,0,-a);d.updateMatrix();sp.setMatrixAt(n++,d.matrix);}sp.count=n;g.add(sp);
    const hd=s3Box(0.9,0.9,1.4,0xa8402a,0,deck+0.5,L/2-0.4,g);s3Box(0.5,0.3,0.6,0xe8d8b0,0,deck+0.35,L/2+0.4,g);
    s3Mast(6,0,0.6,g);s3Sail(3.2,3.4,0xc8b080,0,4.6,0.85,g,5);fl.push(s3Flag(0xc8302a,0,deck+1.9,-L*0.4,g));S.userData.oars=s3Oars(g,L,W,5,deck-0.3);}
  else if(T==='wako'){L=11;W=3.6;H=1.7;deck=1;g.add(new THREE.Mesh(s3Hull(L,W,H,0.15,0.7),s3Mat(0x2e241c)));s3Box(W*0.95,0.12,L*0.8,0x5a4632,0,deck,-0.2,g);
    s3Box(W*0.85,1.6,L*0.42,0xe8e2d0,0,deck+0.85,-0.6,g);s3Box(W*0.9,0.2,L*0.45,0x1a1a1a,0,deck+1.7,-0.6,g);s3Box(W*0.6,1.1,L*0.22,0xe8e2d0,0,deck+2.35,-1.1,g);s3Roof(W*0.85,L*0.3,0.8,0x1a1a1a,0,deck+2.9,-1.1,g);
    s3Mast(8,0,L*0.2,g);s3Sail(4.4,4.6,0xe8e0c8,0,5.6,L*0.2+0.2,g,7,0x2a2a2a);
    for(const sx of[-1,1])for(let i=0;i<3;i++){const f=new THREE.Mesh(new THREE.PlaneGeometry(0.5,1.6),s3Mat(0xf0ece0,{side:THREE.DoubleSide}));f.position.set(sx*W*0.42,deck+2.6,-L*0.35+i*1.5);f.rotation.y=Math.PI/2;g.add(f);fl.push(f);const c=new THREE.Mesh(new THREE.CircleGeometry(0.17,10),s3Mat(0xc81e1e,{side:THREE.DoubleSide}));c.position.set(sx*(W*0.42+0.01),deck+2.9,-L*0.35+i*1.5);c.rotation.y=Math.PI/2;g.add(c);}
    S.userData.oars=s3Oars(g,L,W,5,deck-0.2);}
  else if(T==='junk'){L=12;W=4;H=2;deck=1.2;g.add(new THREE.Mesh(s3Hull(L,W,H,0.6,0.85),s3Mat(0x7a5230)));s3Box(W*0.95,0.12,L*0.8,0x9a7448,0,deck,0,g);s3Box(W*0.9,1.6,L*0.2,0x8a3a22,0,deck+0.8,-L*0.36,g);
    for(const[z,h,w]of[[L*0.28,8,3.6],[0,9,4.4],[-L*0.2,6.5,3]]){s3Mast(h,0,z,g);s3Sail(w,h*0.55,0xa0482a,0,h*0.62,z+0.2,g,7,0x3a1a0a);}
    for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.CircleGeometry(0.28,12),s3Mat(0xf0f0e0));e.position.set(sx*W*0.36,deck+0.2,L*0.38);e.rotation.y=sx*1.2;g.add(e);}fl.push(s3Flag(0xe0c030,0,deck+1.6,-L*0.42,g));}
  else if(T==='galleon'){L=15;W=4.6;H=2.4;deck=1.5;g.add(new THREE.Mesh(s3Hull(L,W,H,0.25,0.9),s3Mat(0x5a3a22)));s3Box(W*1.0,0.25,L*0.86,0xc8a040,0,deck-0.3,-0.2,g);s3Box(W*0.92,2.2,L*0.22,0x6a4428,0,deck+1.1,-L*0.38,g);s3Box(W*0.8,1,L*0.14,0x6a4428,0,deck+0.5,L*0.33,g);
    s3Box(0.15,0.15,4,0x5a3a22,0,deck+1,L/2+1.4,g).rotation.x=-0.35;
    for(const[z,h]of[[L*0.24,12],[0,13.5],[-L*0.26,9]]){s3Mast(h,0,z,g);for(let k=0;k<(h>10?3:2);k++)s3Sail(4.6-k*0.9,2.6,0xf0ece0,0,h*0.32+k*2.9,z+0.2,g);}fl.push(s3Flag(side?0xd02a2a:0x2a4ac8,0,13.6,0,g,1.4,0.9));}
  else if(T==='iron'||T==='steam'){L=16;W=4.4;H=2.2;deck=1.2;g.add(new THREE.Mesh(s3Hull(L,W,H,0.2,0.9),s3Mat(T==='iron'?0x4a5058:0x3a3a3a)));s3Box(W*0.95,0.15,L*0.82,0x6a6058,0,deck,0,g);s3Box(W*0.6,1.5,L*0.25,0x6a7078,0,deck+0.8,-0.5,g);
    const fu=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.6,3.2,10),s3Mat(0x1a1a1a));fu.position.set(0,deck+2.4,0);fu.castShadow=true;g.add(fu);S.userData.funnel=fu;
    s3Mast(7,0,L*0.3,g,0x3a3a3a);s3Mast(6,0,-L*0.3,g,0x3a3a3a);if(T==='iron'){const tu=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.2,0.9,12),s3Mat(0x5a6068));tu.position.set(0,deck+0.5,L*0.3);g.add(tu);s3Box(0.25,0.25,2.4,0x2a2a2a,0,deck+0.6,L*0.3+1.5,g);}
    fl.push(s3Flag(side?0xd02a2a:0x2a4ac8,0,deck+6.6,-L*0.3,g,1.3,0.8));}
  else{/* 고무보트·작은 배 */L=4;W=1.7;H=0.6;deck=0.35;g.add(new THREE.Mesh(s3Hull(L,W,H,0.5,0.9),s3Mat(T==='rboat'?0x2a2a2a:0x6a4a2c)));for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(0.18,0.5,2,6):new THREE.CylinderGeometry(0.18,0.18,0.8,6),s3Mat(i?0x3a4a3a:0x7a2a2a));m.position.set(0,deck+0.45,-1+i*0.9);m.castShadow=true;g.add(m);}}
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});S.userData.flags=fl;S.userData.L=L;S.userData.W=W;S.userData.deck=deck+0.2;S.userData.type=T;return S;}
function shipTypeOf(u){const im=u.img||'';if(/rboat/.test(im)||u.boat)return 'rboat';if(/turtle/.test(im))return 'turtle';if(/wako/.test(im))return 'wako';if(/junk/.test(im))return 'junk';if(/galleon/.test(im))return 'galleon';if(/iron/.test(im))return 'iron';if(/steam/.test(im))return 'steam';return 'panok';}
/* 출렁이는 바다 */
function seaWater(sc,size){const seg=96;const geo=new THREE.PlaneGeometry(size,size,seg,seg);geo.rotateX(-Math.PI/2);const m=new THREE.MeshPhongMaterial({color:0x072238,specular:0x3a5a78,shininess:34});const w=new THREE.Mesh(geo,m);w.receiveShadow=true;sc.add(w);
  const base=Float32Array.from(geo.attributes.position.array);let fr=0;
  w.userData.tick=(t)=>{const p=geo.attributes.position;const a=p.array;const s=t/1000;for(let i=0;i<p.count;i++){const x=base[i*3],z=base[i*3+2];a[i*3+1]=0.28*Math.sin(x*0.07+s*1.1)+0.2*Math.sin(z*0.093+s*1.5)+0.08*Math.sin((x+z)*0.21+s*2.3);}p.needsUpdate=true;if((fr++&1)===0)geo.computeVertexNormals();};
  w.userData.h=(x,z,t)=>{const s=t/1000;return 0.28*Math.sin(x*0.07+s*1.1)+0.2*Math.sin(z*0.093+s*1.5)+0.08*Math.sin((x+z)*0.21+s*2.3);};return w;}
function seaIslands(sc,rnd,R0){const M=s3Mat(0x4a6a3a),Sd=s3Mat(0xd8c89a),Rk=s3Mat(0x7a7468);const L=[];for(let k=0;k<14;k++){const a=rnd()*Math.PI*2,r=R0+rnd()*R0*1.4;const x=Math.cos(a)*r,z=Math.sin(a)*r;const s=8+rnd()*26;
  const sand=new THREE.Mesh(new THREE.CylinderGeometry(s*1.1,s*1.25,1.2,16),Sd);sand.position.set(x,-0.2,z);sc.add(sand);const hill=new THREE.Mesh(new THREE.ConeGeometry(s,s*(0.5+rnd()*0.6),9),rnd()<0.3?Rk:M);hill.position.set(x,s*0.25,z);hill.rotation.y=rnd()*3;sc.add(hill);L.push({x,z,r:s*1.25});}return L;}
/* 포연·물기둥·불 */
function seaFx(sc){const pool=[];const geo=new THREE.SphereGeometry(1,8,6);const add=(x,y,z,c,sz,life,vy,op)=>{let p=pool.find(q=>!q.m.visible);if(!p){if(pool.length>160)return;const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op||0.8,depthWrite:false}));sc.add(m);p={m};pool.push(p);}p.m.material.color.setHex(c);p.m.visible=true;p.m.position.set(x,y,z);p.t0=performance.now();p.life=life;p.sz=sz;p.vy=vy||0;p.op=op||0.8;};
  return{smoke:(x,y,z)=>add(x,y,z,0xd8d8d0,0.6,1400,1.2,0.6),flash:(x,y,z)=>add(x,y,z,0xffc860,0.28,150,0,0.95),splash:(x,z)=>add(x,0.4,z,0xe8f4ff,0.5,600,3,0.85),fire:(x,y,z)=>add(x,y,z,0xff6a20,0.6,700,2,0.85),
    tick(t){for(const p of pool){if(!p.m.visible)continue;const f=(t-p.t0)/p.life;if(f>=1){p.m.visible=false;continue;}p.m.scale.setScalar(p.sz*(1+f*2.5));p.m.position.y+=p.vy*0.016;p.m.material.opacity=p.op*(1-f);}},
    dispose(){for(const p of pool)sc.remove(p.m);}};}

/* ===== TRELLIS 로 만든 3D 배 (도모 그림 → TRELLIS) ===== */
const SG={base:'ships/',L:{panok:13,turtle:12,atake:13,seki:11,junk:12,galleon:15,iron:16,steam:15,boat:4.2},flip:{turtle:1,seki:1,junk:1,galleon:1,iron:1,steam:1},t:{},loading:0};
function sgShipNorm(root,L,flip,draft){root.updateMatrixWorld(true);const pts=[];root.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position;const st=Math.max(1,Math.floor(p.count/4000));const v=new THREE.Vector3();for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);pts.push(v.x,v.z);}});
  let mx=0,mz=0;const n=pts.length/2;for(let i=0;i<n;i++){mx+=pts[i*2];mz+=pts[i*2+1];}mx/=n;mz/=n;let a=0,b=0,c=0;for(let i=0;i<n;i++){const x=pts[i*2]-mx,z=pts[i*2+1]-mz;a+=x*x;b+=x*z;c+=z*z;}
  const ang=0.5*Math.atan2(2*b,a-c);const g=new THREE.Group();const inner=new THREE.Group();inner.add(root);g.add(inner);
  inner.rotation.y=ang-Math.PI/2+(flip?Math.PI:0);inner.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(inner);const sz=bb.getSize(new THREE.Vector3());const s=L/Math.max(sz.z,1e-3);
  inner.scale.setScalar(s);inner.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(inner);const c2=b2.getCenter(new THREE.Vector3());const H=b2.max.y-b2.min.y;inner.position.set(-c2.x,-b2.min.y-draft*H,-c2.z);g.updateMatrixWorld(true);
  // 갑판 자리: 위에서 아래로 쏘아 맞는 낮은 바닥 (돛·지붕 빼고)
  const ray=new THREE.Raycaster();const spots=[];const W=b2.max.x-b2.min.x;const top=H*(1-draft)+2;const meshes=[];g.traverse(m=>{if(m.isMesh)meshes.push(m);});
  for(let i=0;i<9;i++)for(const sx of[-0.22,0,0.22]){const z=(-0.36+i*0.09)*L,x=sx*W;ray.set(new THREE.Vector3(x,top,z),new THREE.Vector3(0,-1,0));const hs=ray.intersectObjects(meshes,false);
    const deckMax=H*(0.62-draft);const h=hs.find(q=>q.point.y<deckMax&&q.point.y>-0.2&&(!q.face||Math.abs(q.face.normal.y)>0.3));if(h)spots.push(new THREE.Vector3(x,h.point.y,z));}
  g.userData={L,W,H,deck:spots.length?spots.reduce((a,p)=>a+p.y,0)/spots.length:H*0.3,spots};return g;}
function sgLoad(base,cb){if(SG.loading)return;SG.loading=1;if(base)SG.base=base;if(typeof THREE.GLTFLoader!=='function'){SG.loading=0;setTimeout(()=>sgLoad(base,cb),500);return;}const keys=Object.keys(SG.L);let n=0;
  for(const k of keys){const url=(SG.urls&&SG.urls[k])||SG.base+'sh_'+k+(SG.ext||'.wasm');new THREE.GLTFLoader().load(url,g=>{g.scene.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(m.material){m.material.metalness=0;m.material.roughness=0.85;}}});try{SG.t[k]=sgShipNorm(g.scene,SG.L[k],SG.flip[k],k==='boat'?0.25:0.2);}catch(e){console.error(e);}if(++n===keys.length&&cb)cb();},undefined,e=>{console.warn('ship glb',k,e);if(++n===keys.length&&cb)cb();});}}
function sgKey(type,boss){return type==='wako'?(boss?'atake':'seki'):type==='rboat'||type==='skiff'?'boat':type;}
function shipModelX(type,side,boss){const k=sgKey(type,boss);const T=SG.t[k];if(!T)return shipModel(type,side);const S=new THREE.Group();const m=T.clone();S.add(m);
  const fl=[];const fc=side?0xd0302a:0x2a4ac8;const mat=new THREE.MeshLambertMaterial({color:fc,side:THREE.DoubleSide});const ud=T.userData;
  for(const z of(k==='boat'?[-1.2]:[-ud.L*0.4])){const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,2.6,4),s3Mat(0x3a2a1a));pole.position.set(0,ud.deck+1.3,z);S.add(pole);const f=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.8),mat);f.position.set(0.55,ud.deck+2.2,z);f.rotation.y=Math.PI/2;S.add(f);fl.push(f);}
  S.userData={L:ud.L,W:ud.W,deck:ud.deck,spots:ud.spots,flags:fl,flagMat:mat,type:k,glb:1};return S;}
function shipRecolor(S,side){const m=S.userData.flagMat;if(m)m.color.setHex(side?0xd0302a:0x2a4ac8);}
/* ===== 배 위 선원: 육지 싸움 병사(TRELLIS 갑옷 몸통·투구)를 그대로 쓴다 ===== */
const CREW={ready:0,max:1400};
function crewInit(sc,base){if(CREW.started)return;CREW.started=1;if(typeof THREE.GLTFLoader!=='function'){CREW.started=0;setTimeout(()=>crewInit(sc,base),500);return;}
  const url=(CREW.url)||((base||'')+'armor/a_sword.wasm');fetch(url).then(r=>r.arrayBuffer()).then(b=>new THREE.GLTFLoader().parse(b,'',g=>{const P={};g.scene.updateMatrixWorld(true);g.scene.traverse(m=>{if(m.isMesh)P[m.name.startsWith('head')?'h':'t']=m;});if(!P.t||!P.h)return;
    const bb=new THREE.Box3();for(const k of['t','h']){const gg=P[k].geometry.clone();gg.applyMatrix4(P[k].matrixWorld);P[k].g2=gg;gg.computeBoundingBox();bb.union(gg.boundingBox);}
    const sz=bb.getSize(new THREE.Vector3());const s=0.95/sz.y;const mk=(geo,mat)=>{geo.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);geo.scale(s,s,s);geo.translate(0,0.78,0);const m2=mat.clone();m2.color.setHex(0xffffff);m2.side=THREE.DoubleSide;if(m2.metalness!==undefined){m2.metalness=0;m2.roughness=0.85;}const im=new THREE.InstancedMesh(geo,m2,CREW.max);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(CREW.max*3).fill(1),3);im.frustumCulled=false;im.count=0;im.castShadow=true;if(sc)sc.add(im);return im;};
    CREW.t=mk(P.t.g2,P.t.material);CREW.h=mk(P.h.g2,P.h.material);
    const lg=new THREE.CylinderGeometry(0.1,0.08,0.8,6);lg.translate(0,0.4,0);const lm=new THREE.InstancedMesh(lg,new THREE.MeshLambertMaterial({color:0xffffff}),CREW.max*2);lm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(CREW.max*6).fill(1),3);lm.frustumCulled=false;lm.count=0;if(sc)sc.add(lm);CREW.l=lm;
    const wg=new THREE.BoxGeometry(0.06,0.06,1.1);wg.translate(0,0,0.45);const wm=new THREE.InstancedMesh(wg,new THREE.MeshLambertMaterial({color:0xcfd4da}),CREW.max);wm.frustumCulled=false;wm.count=0;if(sc)sc.add(wm);CREW.w=wm;CREW.ready=1;if(CREW.onready)CREW.onready();}))
  .catch(e=>console.warn('crew',e));}
let CRD=null,CRM=null,CRC=null;
function crewBegin(){CREW.n=0;CREW.nl=0;}
function crewPut(mat4,x,y,z,ry,col,leg,swing,fall){if(!CREW.ready||CREW.n>=CREW.max)return;if(!CRD){CRD=new THREE.Object3D();CRM=new THREE.Matrix4();CRC=new THREE.Color();}const i=CREW.n++;CRD.position.set(x,y,z);CRD.rotation.set(fall||0,ry,0);CRD.scale.setScalar(1);CRD.updateMatrix();CRM.multiplyMatrices(mat4,CRD.matrix);
  CREW.t.setMatrixAt(i,CRM);CREW.h.setMatrixAt(i,CRM);CRC.setHex(col);CREW.t.setColorAt(i,CRC);CREW.h.setColorAt(i,CRC);
  for(const sd of[-1,1]){CRD.position.set(x+sd*0.12*Math.cos(ry),y,z-sd*0.12*Math.sin(ry));CRD.rotation.set((fall||0)+sd*leg,ry,0);CRD.updateMatrix();CRM.multiplyMatrices(mat4,CRD.matrix);CREW.l.setMatrixAt(CREW.nl,CRM);CRC.setHex(0x2a2622);CREW.l.setColorAt(CREW.nl,CRC);CREW.nl++;}
  CRD.position.set(x+0.3*Math.cos(ry),y+1.15,z-0.3*Math.sin(ry));CRD.rotation.set(-0.6+swing,ry,0);CRD.updateMatrix();CRM.multiplyMatrices(mat4,CRD.matrix);CREW.w.setMatrixAt(i,CRM);}
function crewEnd(){if(!CREW.ready)return;for(const m of[CREW.t,CREW.h,CREW.w]){m.count=CREW.n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}CREW.l.count=CREW.nl;CREW.l.instanceMatrix.needsUpdate=true;CREW.l.instanceColor.needsUpdate=true;}

function b3Oars(sh,t,mv){const o=sh.userData.oars;if(o){const a=Math.sin(t/(mv?260:900))*(mv?0.45:0.08);for(const m of o)m.rotation.y=a*m.userData.oar;}const f=sh.userData.flags;if(f)for(const x of f)x.rotation.y=(x.userData.ry0==null?(x.userData.ry0=x.rotation.y):x.userData.ry0)+Math.sin(t/240+x.position.z)*0.25;}
'use strict';
const T3B={};
const B3K=0.05; // 전투 좌표 1px = 0.05m
const B3LOOK={
 u_spear:{top:0xa8322a,bot:0x3a2a22,hat:0x1a1a1a,wp:'spear'},u_shield:{top:0x2a4a7a,bot:0x2a2a30,hat:0x1a1a1a,wp:'sword',sh:0x8a5a2a},u_bow:{top:0x3a6a3a,bot:0x3a2a22,hat:0x1a1a1a,wp:'bow'},
 u_cav:{top:0xb03a2a,bot:0x2a2a30,hat:0x1a1a1a,wp:'spear',horse:0x6a4a30},u_gun:{top:0x4a4a52,bot:0x2a2a30,hat:0x1a1a1a,wp:'gun'},u_xbow:{top:0x5a6a3a,bot:0x3a2a22,hat:0x1a1a1a,wp:'gun'},
 u_raw:{top:0xe8e2d2,bot:0x9a8a70,hat:0xc8a860,wp:'spear'},u_guard:{top:0x7a2a2a,bot:0x2a2a30,hat:0x1a1a1a,wp:'sword'},
 e_bandit:{top:0x6a5a48,bot:0x4a3a2c,hat:0xb8984a,wp:'sword'},e_cbandit:{top:0x5a4a3a,bot:0x3a3028,hat:0x8a7040,wp:'spear'},e_wako:{top:0x2a2a4a,bot:0x1a1a2a,hat:0x2a2a2a,wp:'sword'},
 e_cpirate:{top:0x3a4a5a,bot:0x2a2a2a,hat:0x8a2a2a,wp:'sword'},e_jurchen:{top:0x7a5a3a,bot:0x4a3a2a,hat:0x5a4028,wp:'bow',horse:0x8a6a4a},e_mongol:{top:0x6a4a2a,bot:0x3a2a1a,hat:0x4a3020,wp:'bow',horse:0x5a3a2a},
 e_garrison:{top:0x2a5a8a,bot:0x2a2a30,hat:0x1a1a1a,wp:'spear'}};
function b3Look(u){const k=u.img||'';const L=B3LOOK[k]||(u.side?B3LOOK.e_bandit:B3LOOK.u_raw);const o={...L};if(u.cls==='cav'&&!o.horse)o.horse=0x6a4a30;if(u.cls!=='cav'&&!/jurchen|mongol/.test(k))delete o.horse;if(/jurchen|mongol/.test(k)&&u.cls!=='cav')delete o.horse;
  if(u.gun)o.wp='gun';else if(u.rng>40&&o.wp!=='gun')o.wp='bow';else if(u.rng<=40&&(o.wp==='bow'||o.wp==='gun'))o.wp=u.cls==='spear'||u.cls==='cav'?'spear':'sword';return o;}
/* ===== 세계지도·계절·날씨에 따라 전장 지형을 고른다 ===== */
const B3TER={
 field:{n:'들판'},
 dry:{n:'메마른 들',tint:0xb09a68,tw:0.6,sky:0xcfc6a8},
 desert:{n:'사막',tint:0xdcc48e,tw:0.85,sky:0xe4d2a8},
 river:{n:'강가',tint:0x5a7a40,tw:0.15},
 stream:{n:'개울가'},
 swamp:{n:'늪·논',tint:0x4a4a2a,tw:0.45,sky:0x9aa494},
 jungle:{n:'밀림',tint:0x2e5222,tw:0.5,sky:0x8fa88a},
 hill:{n:'구릉',tint:0x5a6a3a,tw:0.2},
 forest:{n:'숲',tint:0x3a5a2a,tw:0.3}};
const B3RIVER=new Set(['hanyang','pyeongyang','nanjing','kaifeng','luoyang','uiju','chungju','yeoju','andong','jinju','tianjin','linqing','huaian','xuzhou','yangzhoufu','osaka','kyoto']);
function b3Where(opt){let c=null;try{if(opt&&opt.title)c=Object.values(G.cities).find(x=>opt.title.includes(x.name));if(!c&&G.p&&G.p.city)c=G.cities[G.p.city];}catch(e){}return c;}
function b3TerrKind(opt,season){const bg=opt.bg||'field';if(bg==='siege'||bg==='coast'||opt.naval)return 'field';const c=b3Where(opt);if(!c)return 'field';
  const d=(typeof CITY_DEF!=='undefined'?CITY_DEF.find(x=>x[0]===c.id):null)||[];const lat=d[2]||37,lon=d[3]||127,prov=d[4]||'';const h=(c.id.length*7+(G.y||0)+(G.m||0))%10;
  if(lat<28)return 'jungle';
  if(prov==='명'&&lat>39.3&&lon<116.5)return 'desert';
  if(prov==='명'&&lon<114)return 'dry';
  if(B3RIVER.has(c.id))return 'river';
  if(prov==='명'&&lat<33.5)return 'swamp';
  if(/만주|연해주/.test(prov)||(prov==='함경'))return 'forest';
  if(prov==='일본'||prov==='강원')return h<5?'hill':'forest';
  return h<3?'stream':h<5?'hill':'field';}
function b3Weather(TK,season){const r=Math.random();if(TK==='desert')return r<0.4?'dust':'clear';if(season===3)return r<0.55?'snow':'clear';if(season===1||season===2)return r<(TK==='jungle'||TK==='swamp'?0.5:0.28)?'rain':'clear';return r<0.15?'rain':'clear';}
function b3TerrExtra(sc,TK,AW,AH,rnd,season,bg,WX){const add=o=>{sc.add(o);return o;};
  const water=(w,d,x,z,y,col,op)=>{const m=add(new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshPhongMaterial({color:col,transparent:true,opacity:op,shininess:90,specular:0x99aabb,depthWrite:false})));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=2;return m;};
  const inst=(geo,col,list,flat)=>{const m=add(new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:col,flatShading:!!flat}),list.length));const o=new THREE.Object3D();list.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(p[6]||0,p[3]||0,p[7]||0);o.scale.set(p[4]||1,p[5]||1,p[4]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.castShadow=true;m.receiveShadow=true;return m;};
  if(TK==='river'){water(9,AH+260,0,0,0.12,0x3f7a9a,0.82);const bank=[];for(let q=0;q<60;q++){const z=(rnd()-0.5)*(AH+120);bank.push([(rnd()<0.5?-1:1)*(4.6+rnd()*1.2),0.1,z,rnd()*6,0.4+rnd()*0.8,0.3+rnd()*0.3]);}inst(new THREE.DodecahedronGeometry(1,0),0x8a8478,bank,1);
    const reed=[];for(let q=0;q<160;q++){const z=(rnd()-0.5)*(AH+120);reed.push([(rnd()<0.5?-1:1)*(3.6+rnd()*1.6),0.6,z,rnd()*6,0.6,0.8+rnd()*0.6,(rnd()-0.5)*0.3,(rnd()-0.5)*0.3]);}inst(new THREE.CylinderGeometry(0.03,0.05,1.5,4),0x8a8a4a,reed);}
  if(TK==='stream'){const z0=(rnd()-0.5)*AH*0.3;water(3.5,AH+260,(rnd()-0.5)*AW*0.15,z0,0.08,0x5a90b0,0.75);}
  if(TK==='swamp'){for(let q=0;q<14;q++){const m=water(4+rnd()*9,3+rnd()*7,(rnd()-0.5)*AW*0.95,(rnd()-0.5)*AH*0.95,0.05,0x4a5a30,0.78);m.rotation.z=rnd()*3;}
    const reed=[];for(let q=0;q<400;q++){reed.push([(rnd()-0.5)*(AW+40),0.6,(rnd()-0.5)*(AH+40),rnd()*6,0.6,0.7+rnd()*0.8,(rnd()-0.5)*0.3,(rnd()-0.5)*0.3]);}inst(new THREE.CylinderGeometry(0.03,0.05,1.5,4),0x7a7a40,reed);}
  if(TK==='desert'||TK==='dry'){const sh=[];for(let q=0;q<(TK==='desert'?60:140);q++)sh.push([(rnd()-0.5)*(AW+60),0.3,(rnd()-0.5)*(AH+60),rnd()*6,0.3+rnd()*0.5,0.3+rnd()*0.3]);inst(new THREE.IcosahedronGeometry(1,0),TK==='desert'?0x8a7a40:0x6a6a30,sh,1);
    if(TK==='desert'){const du=[];for(let q=0;q<40;q++){const a=rnd()*6.28,r=AW/2+30+rnd()*120;du.push([Math.cos(a)*r,-1,Math.sin(a)*r,rnd()*6,10+rnd()*16,3+rnd()*5]);}inst(new THREE.SphereGeometry(1,12,8),0xd8bf86,du);}}
  if(TK==='jungle'){const tr=[],cn=[];for(let q=0;q<220;q++){const s2=rnd()<0.5?-1:1;const x=(rnd()-0.5)*(AW+80),z=s2*(AH/2+3+rnd()*30);const s=0.8+rnd()*0.8;tr.push([x,3*s,z,rnd()*6,s,s]);cn.push([x,6.2*s,z,rnd()*6,s*1.3,s]);}
    inst(new THREE.CylinderGeometry(0.35,0.55,6,7),0x4a3420,tr);inst(new THREE.IcosahedronGeometry(3,0),0x163010,cn,1);const bush=[];for(let q=0;q<200;q++)bush.push([(rnd()-0.5)*(AW+40),0.3,(rnd()<0.5?-1:1)*(AH/2-2+rnd()*12),rnd()*6,0.6+rnd()*0.8,0.5+rnd()*0.5]);inst(new THREE.IcosahedronGeometry(1,0),0x1c3a14,bush,1);}
  if(TK==='hill'){const hl=[];for(let q=0;q<22;q++){const a=rnd()*6.28,r=AW/2+20+rnd()*60;hl.push([Math.cos(a)*r,-2,Math.sin(a)*r,rnd()*6,12+rnd()*14,5+rnd()*6]);}inst(new THREE.SphereGeometry(1,14,10),season===3?0xdfe4e8:0x4f6a38,hl);}
  // 날씨
  const W=WX;if(W==='rain'||W==='snow'||W==='dust'){const n=W==='dust'?1500:4000,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(rnd()-0.5)*AW*1.4;p[i*3+1]=rnd()*40;p[i*3+2]=(rnd()-0.5)*AH*1.6;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const P=add(new THREE.Points(g,new THREE.PointsMaterial({color:W==='rain'?0xaac4dd:W==='snow'?0xffffff:0xd8c090,size:W==='rain'?0.12:W==='snow'?0.3:0.5,transparent:true,opacity:W==='dust'?0.35:0.8,depthWrite:false})));P.frustumCulled=false;
    let last=performance.now();P.onBeforeRender=()=>{const t=performance.now(),dt=Math.min(0.1,(t-last)/1000);last=t;const a=g.attributes.position.array;const vy=W==='rain'?28:W==='snow'?2.5:0.6,vx=W==='dust'?9:W==='snow'?0.6:1.5;
      for(let i=0;i<a.length;i+=3){a[i+1]-=vy*dt;a[i]+=vx*dt;if(a[i+1]<0||a[i]>AW*0.7){a[i+1]=W==='dust'?rnd()*12:30+rnd()*10;a[i]=(rnd()-0.5)*AW*1.4;}}g.attributes.position.needsUpdate=true;};}
  try{toast(`전장: ${(B3TER[TK]||{}).n||'들판'}${W!=='clear'?' · '+{rain:'비가 온다',snow:'눈이 온다',dust:'모래바람'}[W]:''}`);}catch(e){}
  return W;}

function b3Init(wrap,opt){if(typeof THREE==='undefined'||T3.st!=='ready')return null;
  try{if(!T3B.R){const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));T3B.R=R;T3B.cv=cv;}
  }catch(e){console.error(e);return null;}
  const R=T3B.R,cv=T3B.cv;wrap.insertBefore(cv,wrap.firstChild);
  const sc=new THREE.Scene();const cam=new THREE.PerspectiveCamera(45,1,0.5,900);const season=seasonIdx(G.m);const SE=T3SEASON[season];let TK='field',WX='clear';try{TK=b3TerrKind(opt,season);WX=b3Weather(TK,season);}catch(e){}const TKC=B3TER[TK]||{};T3B.terr=TK;T3B.wx=WX;
  sc.background=new THREE.Color(SE.sky);sc.fog=new THREE.Fog(SE.fog,120,520);if(TKC.sky&&season!==3){sc.background.lerp(new THREE.Color(TKC.sky),0.7);sc.fog.color.lerp(new THREE.Color(TKC.sky),0.7);}if(WX==='rain'){sc.background.multiplyScalar(0.7);sc.fog.color.multiplyScalar(0.7);sc.fog.near=60;sc.fog.far=300;}if(WX==='dust'){sc.fog.color.setHex(0xd2b886);sc.fog.near=40;sc.fog.far=220;}if(WX==='snow'){sc.fog.near=70;sc.fog.far=340;}if(TK==='jungle'||TK==='swamp'){sc.fog.near=70;sc.fog.far=330;}
  sc.add(new THREE.HemisphereLight(0xffffff,0x5a6a3a,0.55));const sun=new THREE.DirectionalLight(0xfff0d8,0.95);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:200});sun.shadow.bias=-0.0006;sc.add(sun,sun.target);
  const bg=opt.bg||'field';const SEA=bg==='sea'||!!opt.naval;const BK=B3K*(SEA?2.4:1);const AW0=0;const AW=VS_W*BK,AH=VS_H*BK;const rnd=mulberry(Math.floor(Math.random()*1e6));let water=null,sfx3=null;if(SEA){sc.background=new THREE.Color(0x9cc4dc);sc.fog=new THREE.Fog(0xa8cbe0,160,620);}
  // 땅
  const SZ=600,SEG=110;const geo=new THREE.PlaneGeometry(SZ,SZ,SEG,SEG);geo.rotateX(-Math.PI/2);const pos=geo.attributes.position;const col=new Float32Array(pos.count*3);const c=new THREE.Color();
  const TKT=new THREE.Color(TKC.tint||0);const g0=new THREE.Color(SE.grass[0]),g1=new THREE.Color(SE.grass[1]),dirt=new THREE.Color(SE.dirt),fgreen=new THREE.Color(season===3?0xdfe4e8:0x3f6a38),sand=new THREE.Color(0xd8c89a);const seed=rnd()*10;
  const hAt=(x,z)=>{if(bg==='coast'&&z<-AH/2-6)return -3;const ex=Math.max(0,Math.abs(x)-AW/2-8),ez=Math.max(0,Math.abs(z)-AH/2-8);const r=Math.hypot(ex,ez);let h=r>0?Math.pow(r,1.2)*0.12*(1.1+0.6*t3Noise(x,z,seed)):0;if(bg==='coast'&&z<-AH/2+20)h*=Math.max(0,(z+AH/2+6)/26);return h;};
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);const h=hAt(x,z);pos.setY(i,h);const n=(t3Noise(x*4,z*4,seed)+1.75)/3.5;c.copy(g0).lerp(g1,n);
    const inA=Math.abs(x)<AW/2&&Math.abs(z)<AH/2;if(inA)c.lerp(dirt,0.18+0.25*Math.max(0,t3Noise(x*7,z*7,seed+3)));if(h>5)c.lerp(fgreen,Math.min(1,(h-5)/14));if(bg==='coast'&&z<-AH/2-2)c.copy(sand);if(TKC.tint&&!(season===3&&TK!=='desert'))c.lerp(TKT,TKC.tw);
    c.convertSRGBToLinear();col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();let ground;if(SEA){geo.dispose();water=seaWater(sc,1400);ground=water;seaIslands(sc,rnd,AW*0.75);sfx3=seaFx(sc);}else{ground=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true}));ground.receiveShadow=true;sc.add(ground);}
  if(bg==='coast'){const sea=new THREE.Mesh(new THREE.PlaneGeometry(SZ,300),new THREE.MeshPhongMaterial({color:0x3f7aa8,transparent:true,opacity:0.88,shininess:80}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-0.35,-AH/2-6-150);sc.add(sea);
    for(let k=0;k<3;k++)t3Put('boat',8,(k-1)*18+rnd()*6,-AH/2-14-rnd()*10,rnd()*6,sc);}
  if(bg==='siege'){const wm=t3Mat(0x9a948a);const wx=AW/2+6;const wall=new THREE.Mesh(new THREE.BoxGeometry(3,6,AH+60),wm);wall.position.set(wx,3,0);wall.castShadow=true;wall.receiveShadow=true;sc.add(wall);t3Put('gate',18,wx,0,-Math.PI/2,sc);
    for(let k=0;k<5;k++)t3Put('hanok',9,wx+12+rnd()*20,(k-2)*16,rnd()*6,sc);}
  // 둘레 숲·바위
  T3._hfn=hAt;
  if(!SEA){for(let k=0;k<70;k++){const side=Math.floor(rnd()*4);let x,z;if(side<2){x=(rnd()-0.5)*(AW+30);z=(side?1:-1)*(AH/2+5+rnd()*14);}else{z=(rnd()-0.5)*(AH+30);x=(side===2?1:-1)*(AW/2+5+rnd()*14);}
    if(bg==='coast'&&z<-AH/2)continue;if(bg==='siege'&&x>AW/2)continue;const pine=rnd()<0.6;t3Tree(sc,x,z,pine,5+rnd()*4,SE,season,rnd());}
  {const pg=[];const tr=new THREE.CylinderGeometry(0.25,0.35,2.2,6);tr.translate(0,1.1,0);pg.push([tr,0x6a4a30]);for(let k=0;k<3;k++){const cg=new THREE.ConeGeometry(2.2-k*0.55,2.6,7);cg.translate(0,2.6+k*1.5,0);pg.push([cg,SE.pine]);}
    const cnt=420;const ims=pg.map(([g,cl])=>new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:season===3&&cl!==0x6a4a30?0xdfe6ea:cl}),cnt));const dm=new THREE.Object3D();let k=0;
    for(let i=0;i<cnt*3&&k<cnt;i++){const x=(rnd()-0.5)*SZ*0.9,z=(rnd()-0.5)*SZ*0.9;if(Math.abs(x)<AW/2+22&&Math.abs(z)<AH/2+22)continue;if(bg==='coast'&&z<-AH/2-4)continue;dm.position.set(x,hAt(x,z)-0.2,z);dm.rotation.y=rnd()*6;const s=0.9+rnd()*1.5;dm.scale.set(s,s,s);dm.updateMatrix();ims.forEach(m=>m.setMatrixAt(k,dm.matrix));k++;}
    ims.forEach(m=>{m.count=k;sc.add(m);});}
  T3._hfn=null;
  try{b3TerrExtra(sc,TK,AW,AH,rnd,season,bg,WX);}catch(e){console.error(e);}
  const rockM=t3Mat(0x8a8478);for(let k=0;k<26;k++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(0.5+rnd()*1.2,0),rockM);const x=(rnd()-0.5)*AW*0.95,z=(rnd()-0.5)*AH*0.95;r.position.set(x,0.2,z);r.rotation.set(rnd()*3,rnd()*3,rnd()*3);r.scale.y=0.6;r.castShadow=true;r.receiveShadow=true;sc.add(r);}}else T3._hfn=null;
  // 인물: Artlist 3D 모델 + Blender 로 심은 뼈대·동작 (걷기·대기·공격·사격·쓰러짐)
  const CHMAP={u_spear:'c_spear',u_shield:'c_shield',u_bow:'c_bow',u_xbow:'c_bow',u_gun:'c_gun',u_cav:'c_cav',u_raw:'c_man',u_guard:'c_shield',e_bandit:'c_bandit',e_cbandit:'c_bandit',e_wako:'c_wako',e_cpirate:'c_wako'};
  const tintC={};
  const chKey=u=>{const im=u.img||'';let k=CHMAP[im];if(/jurchen|mongol/.test(im))k=u.cls==='cav'?'c_jurchen':'c_bandit';
    if(!k)k=u.cls==='cav'?'c_cav':u.gun?'c_gun':u.rng>40?'c_bow':u.cls==='shield'?'c_shield':'c_spear';if(u.gun&&u.side===0&&k!=='c_cav')k='c_gun';return k;};
  const mkChar=(k,tint)=>{const C=T3.C[k]||T3.C.c_man;const o=THREE.SkeletonUtils.clone(C.scene);
    o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false;if(tint){const key=k+tint;if(!tintC[key]){tintC[key]=m.material.clone();tintC[key].color=new THREE.Color(tint);}m.material=tintC[key];}}});
    const mix=new THREE.AnimationMixer(o);const A={};for(const c of C.clips)A[c.name]=mix.clipAction(c);for(const n of['attack','shoot','die'])if(A[n]){A[n].setLoop(THREE.LoopOnce);A[n].clampWhenFinished=true;}
    sc.add(o);return{o,mix,A,cur:null,busy:0};};
  const playA=(v,name,ts,force)=>{const a=v.A[name];if(!a)return;if(v.cur!==name||force){const prev=v.cur&&v.A[v.cur];a.reset();a.setEffectiveWeight(1);a.play();if(prev&&prev!==a)prev.crossFadeTo(a,0.12,false);v.cur=name;}a.timeScale=ts||1;};
  const vis=new Map();
  const ring=new THREE.InstancedMesh((()=>{const g=new THREE.RingGeometry(0.42,0.58,20);g.rotateX(-Math.PI/2);return g;})(),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.75,depthWrite:false}),500);ring.frustumCulled=false;ring.count=0;ring.visible=false;sc.add(ring);
  const rc=new THREE.Color(),rd=new THREE.Object3D();
  // 주인공: 게임 속 주인공 그림(u_guard)을 3D로 만든 모델
  const hk=t3HeroLook()===T3LOOK.hero_f?'c_woman':T3.C.c_hero2?'c_hero2':'c_hero';const heroV=mkChar(hk);const heroC=heroV.o;const hw=opt.hw||'sword';
  const tigers=new Map();
  const shotA=new THREE.InstancedMesh(new THREE.BoxGeometry(0.05,0.05,0.9),new THREE.MeshBasicMaterial({color:0x3a2a1a}),300),shotB=new THREE.InstancedMesh(new THREE.SphereGeometry(0.1,6,4),new THREE.MeshBasicMaterial({color:0xffe9a0}),300);shotA.frustumCulled=shotB.frustumCulled=false;sc.add(shotA,shotB);
  const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),v3=new THREE.Vector3();
  const st={yaw:0,pitch:SEA?0.62:0.82,dist:SEA?48:21,init:false};const ships3=new Map();let heroShip=null;if(SEA){heroShip=shipModelX(/turtle/.test(opt.flag||'')?'turtle':/iron/.test(opt.flag||'')?'iron':/steam/.test(opt.flag||'')?'steam':'panok',0);sc.add(heroShip);}
  wrap.addEventListener('wheel',e=>{e.preventDefault();st.dist=clamp(st.dist*(e.deltaY>0?1.1:0.9),12,SEA?150:70);},{passive:false});{const CAM_ROT_X=0.006,CAM_ROT_Y=0.005,CAM_PITCH_MIN=0.25,CAM_PITCH_MAX=1.45,CAM_PAN_K=0.0022,CAM_PAN_MAX=80,CAM_PAN_BTN=6;st.ox=0;st.oz=0;wrap.addEventListener('pointermove',e=>{const dx=e.movementX||0,dy=e.movementY||0;if(e.buttons&CAM_PAN_BTN){const k=st.dist*CAM_PAN_K,c=Math.cos(st.yaw),s=Math.sin(st.yaw);st.ox=clamp(st.ox-(dx*c+dy*s)*k,-CAM_PAN_MAX,CAM_PAN_MAX);st.oz=clamp(st.oz+(dx*s-dy*c)*k,-CAM_PAN_MAX,CAM_PAN_MAX);return;}if(!e.ctrlKey)return;st.yaw-=dx*CAM_ROT_X;st.pitch=clamp(st.pitch+dy*CAM_ROT_Y,CAM_PITCH_MIN,CAM_PITCH_MAX);});wrap.addEventListener('contextmenu',e=>e.preventDefault());wrap.addEventListener('dblclick',()=>{st.ox=0;st.oz=0;});}
  const W2=(x,y)=>[(x-VS_W/2)*BK,(y-VS_H/2)*BK];
  let nrS=0;
  const b3ShipDraw=(u,t,dts)=>{let sh=ships3.get(u);if(u.fled){if(sh){sc.remove(sh);ships3.delete(u);}return;}
    if(!sh){if(u.dead)return;sh=shipModelX(u.ship||u.boat?shipTypeOf(u):'skiff',u.side,u.boss);const sz=(u.boat||!u.ship)?0.9:u.boss?1.15:0.8;sh.scale.setScalar(sz);sh.userData.sz=sz;sh.rotation.y=u.side?-Math.PI/2:Math.PI/2;sc.add(sh);ships3.set(u,sh);}
    const[x,z]=W2(u.x,u.y);const px=u._px==null?x:u._px,pz=u._pz==null?z:u._pz;const dx=x-px,dz=z-pz;const mv=Math.hypot(dx,dz);if(mv>0.004)u._h=Math.atan2(dx,dz);else if(u._h==null)u._h=u.face>0?Math.PI/2:-Math.PI/2;u._px=x;u._pz=z;
    const by=water.userData.h(x,z,t);
    if(u.dead){if(!sh.userData.sink){sh.userData.sink=t;sfx3.fire(x,by+2,z);}const f=(t-sh.userData.sink)/2600;if(f>1.2){sc.remove(sh);ships3.delete(u);return;}sh.position.set(x,by-f*f*5,z);sh.rotation.z=f*0.7;sh.rotation.x=-f*0.25;if(Math.random()<0.25)sfx3.smoke(x+(Math.random()-0.5)*3,by+2-f*2,z+(Math.random()-0.5)*4);if(Math.random()<0.15)sfx3.fire(x,by+1.5-f*3,z);return;}
    sh.position.set(x,by,z);sh.rotation.y+=(((u._h-sh.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI)*0.06;sh.rotation.z=Math.sin(t/900+u.x)*0.045;sh.rotation.x=Math.sin(t/1300+u.y)*0.03;
    if(u.atk>t&&!sh.userData.fire){sh.userData.fire=1;const sd=Math.random()<0.5?-1:1;const c=Math.cos(sh.rotation.y),s2=Math.sin(sh.rotation.y);const L=sh.userData.L*sh.userData.sz;const oz=(Math.random()-0.5)*L*0.5;if(u.gun||u.rng>200){sfx3.flash(x+c*sd*2.8+s2*oz,by+1.8,z-s2*sd*2.8+c*oz);sfx3.smoke(x+c*sd*3.2+s2*oz,by+2,z-s2*sd*3.2+c*oz);}}else if(u.atk<=t)sh.userData.fire=0;
    if(u.hit>t&&!sh.userData.hit){sh.userData.hit=1;if(Math.random()<0.5)sfx3.splash(x+(Math.random()-0.5)*6,z+(Math.random()-0.5)*6);else sfx3.fire(x+(Math.random()-0.5)*2,by+2,z+(Math.random()-0.5)*3);}else if(u.hit<=t)sh.userData.hit=0;
    if(u.hp<u.hpMax*0.35&&Math.random()<0.08)sfx3.smoke(x,by+2.5,z);
    b3Oars(sh,t,mv>0.004);
    if(nrS<500){rd.position.set(x,0.6,z);rd.scale.setScalar(4.2*sh.userData.sz);rd.updateMatrix();ring.setMatrixAt(nrS,rd.matrix);ring.setColorAt(nrS,rc.set(u.hit>t?0xffffff:u.side?0xe04030:0x3a8ae0));nrS++;}};
  const api={
    toWorld(cx,cy){const r=cv.getBoundingClientRect();const m=new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(m,cam);const hit=ray.ray.intersectPlane(plane,v3);if(!hit)return[VS_W/2,VS_H/2];return[hit.x/BK+VS_W/2,hit.z/BK+VS_H/2];},
    project(x,y,h){const[a,b]=W2(x,y);v3.set(a,h||0,b).project(cam);const r=cv.getBoundingClientRect();return[(v3.x+1)/2*r.width,(1-v3.y)/2*r.height,v3.z<1];},
    scale(){return 20/Math.max(8,st.dist);},
    draw(t,S){const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;if(cv.width!==Math.round(W*R.getPixelRatio())||cv.height!==Math.round(H*R.getPixelRatio())){R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();}
      const dts=st.lt?Math.min(0.1,(t-st.lt)/1000):0.016;st.lt=t;
      const live=new Set();nrS=0;let nr=0;
      if(SEA){water.userData.tick(t);sfx3.tick(t);}
      const CORPSE_MS=1000; /* 1122i: 죽은 병사 몸을 지우기까지(ms) — 유니티 CORPSE_SEC·전투실험실 CORPSE_SEC 와 같은 1초 */
      for(const u of S.U){if(SEA){b3ShipDraw(u,t,dts);continue;}if(u.fled){const v=vis.get(u);if(v){sc.remove(v.o);vis.delete(u);}continue;}
        if(u.dead){const v=vis.get(u);if(v){if(!v.dying){v.dying=t;playA(v,'die',1.2,true);}v.mix.update(dts);if(t-v.dying>CORPSE_MS){sc.remove(v.o);vis.delete(u);}}continue;}
        const[x,z]=W2(u.x,u.y);
        const px=u._px==null?x:u._px,pz=u._pz==null?z:u._pz;const dx=x-px,dz=z-pz;const mv=Math.hypot(dx,dz);if(mv>0.004)u._h=Math.atan2(dx,dz);else if(u._h==null)u._h=u.face>0?Math.PI/2:-Math.PI/2;
        if(u.atk>t&&mv<0.004)u._h=u.face>0?Math.PI/2:-Math.PI/2;u._px=x;u._pz=z;u._ph=(u._ph||Math.random()*6)+(mv>0.004?0.35:0);
        if(u.beast){live.add(u);let tg=tigers.get(u);if(!tg){tg=t3Put('tiger',u.boss?4.6:u.wolf?1.5:2.6,x,z,0,sc);tigers.set(u,tg);}tg.position.set(x,Math.abs(Math.sin(u._ph))*0.15,z);tg.rotation.y=u._h;if(u.hit>t)tg.position.y+=0.2;}
        else{let v=vis.get(u);if(!v){v=mkChar(chKey(u),u.img==='e_garrison'?0x9fb8ff:null);v.sc=u.boss?1.9:0.95+Math.min(0.3,Math.log10(1+u.rep)*0.14);vis.set(u,v);}
          v.o.position.set(x,0,z);v.o.rotation.y+=(((u._h-v.o.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI)*0.35;v.o.scale.setScalar(v.sc);
          const sp=mv/Math.max(0.001,dts);
          if(u.atk>t&&t>=v.busy){const nm=u.rng>40?'shoot':'attack';playA(v,nm,1.6,true);v.busy=t+(v.A[nm]?v.A[nm].getClip().duration/1.6*1000:300);}
          else if(t>=v.busy){if(mv>0.004)playA(v,'walk',clamp(sp/2.4,0.8,2.4));else playA(v,'idle',1);}
          v.mix.update(dts);
          if(nr<500){rd.position.set(x,0.04,z);rd.scale.setScalar(v.sc*(u.cls==='cav'?1.5:1));rd.updateMatrix();ring.setMatrixAt(nr,rd.matrix);ring.setColorAt(nr,rc.set(u.hit>t?0xffffff:u.side?0xe04030:0x3a8ae0));nr++;}}}
      if(SEA)nr=Math.max(nr,nrS);ring.count=nr;ring.instanceMatrix.needsUpdate=true;if(ring.instanceColor)ring.instanceColor.needsUpdate=true;
      for(const[u,v]of vis)if(!S.U.includes(u)){sc.remove(v.o);vis.delete(u);}
      for(const[u,tg]of tigers)if(!live.has(u)){sc.remove(tg);tigers.delete(u);}
      if(SEA)for(const[u,sh]of ships3)if(!S.U.includes(u)){sc.remove(sh);ships3.delete(u);}
      // 화살·총알
      let na=0,nb=0;const dm=new THREE.Object3D();for(const s of S.shots){if(s.done)continue;const[x,z]=W2(s.x,s.y);dm.position.set(x,SEA?2.6:1.5,z);dm.rotation.set(0,Math.atan2(Math.cos(s.a||0),Math.sin(s.a||0))+Math.PI,0);dm.rotation.y=Math.atan2(Math.cos(s.a||0),Math.sin(s.a||0));dm.rotation.y=-(s.a||0)+Math.PI/2;dm.updateMatrix();if(s.gun){if(nb<300)shotB.setMatrixAt(nb++,dm.matrix);}else if(na<300)shotA.setMatrixAt(na++,dm.matrix);}
      shotA.count=na;shotB.count=nb;shotA.instanceMatrix.needsUpdate=true;shotB.instanceMatrix.needsUpdate=true;
      // 주인공
      const h=S.hero;heroC.visible=!h.dead;if(heroShip)heroShip.visible=!h.dead;if(!h.dead){const[x,z]=W2(h.x,h.y);const px=st.hx==null?x:st.hx,pz=st.hz==null?z:st.hz;const dx=x-px,dz=z-pz;const mv=Math.hypot(dx,dz);st.hx=x;st.hz=z;
        if(mv>0.004)st.hh=Math.atan2(dx,dz);else if(h.atk>t||st.hh==null)st.hh=h.face>0?Math.PI/2:-Math.PI/2;st.hp2=(st.hp2||0)+(mv>0.004?0.35:0);
        heroC.position.set(x,(h.z||0)*1.8,z);heroC.rotation.y=st.hh;heroC.scale.setScalar(1.12);
        if(heroShip){const by=water.userData.h(x,z,t);heroShip.position.set(x,by,z);heroShip.rotation.y+=(((st.hh-heroShip.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI)*0.06;heroShip.rotation.z=Math.sin(t/900)*0.04;heroShip.rotation.x=Math.sin(t/1300)*0.025;heroC.position.set(x,by+heroShip.userData.deck+1.5,z);heroC.rotation.y=heroShip.rotation.y;
          if(h.atk>t&&!st.hfire){st.hfire=1;const sd=Math.random()<0.5?-1:1;const c=Math.cos(heroShip.rotation.y),s2=Math.sin(heroShip.rotation.y);sfx3.flash(x+c*sd*3.5,by+2,z-s2*sd*3.5);sfx3.smoke(x+c*sd*3.8,by+2.2,z-s2*sd*3.8);}else if(h.atk<=t)st.hfire=0;b3Oars(heroShip,t,mv>0.004);}
        if(h.atk>t&&t>=heroV.busy){const nm=hw==='bow'||hw==='gun'?'shoot':'attack';playA(heroV,nm,1.8,true);heroV.busy=t+(heroV.A[nm]?heroV.A[nm].getClip().duration/1.8*1000:300);}
        else if(t>=heroV.busy){if(mv>0.004)playA(heroV,'walk',1.6);else playA(heroV,'idle',1);}
        heroV.mix.update(dts);}
      // 카메라
      const[hx0,hz0]=W2(h.x,h.y);const hx=hx0+(st.ox||0),hz=hz0+(st.oz||0);const tgt=new THREE.Vector3(hx,1.2,hz);const _cp=Math.cos(st.pitch)*st.dist;const want=new THREE.Vector3(hx+Math.sin(st.yaw)*_cp,1.2+Math.sin(st.pitch)*st.dist,hz+Math.cos(st.yaw)*_cp);
      if(!st.init){cam.position.copy(want);st.init=true;}else cam.position.lerp(want,0.12);const sh=S.shake||0;cam.position.x+=(Math.random()-0.5)*sh*0.05;cam.position.y+=(Math.random()-0.5)*sh*0.05;cam.lookAt(tgt);
      sun.position.set(hx+30,60,hz+20);sun.target.position.set(hx,0,hz);
      R.render(sc,cam);},
    yaw(){return st.yaw;},resetView(){st.yaw=0;st.pitch=SEA?0.62:0.82;st.dist=SEA?48:21;st.ox=0;st.oz=0;},
    pxScale(){const H=cv.clientHeight||800;return H/(2*cam.position.distanceTo(new THREE.Vector3(st.hx||0,1.2,st.hz||0))*Math.tan(cam.fov*Math.PI/360))*BK;},
    dispose(){for(const[u,sh]of ships3)sc.remove(sh);ships3.clear();if(sfx3)sfx3.dispose();for(const[u,tg]of tigers)sc.remove(tg);for(const[u,v]of vis)sc.remove(v.o);vis.clear();ground.geometry.dispose();ring.geometry.dispose();if(cv.parentElement)cv.parentElement.removeChild(cv);}};
  return api;}

/* 본 게임 해전: TRELLIS 3D 배 모델 (자산 저장소) */
SG.urls={panok:'/_blob/8599ad39f381a352f27c462a03d4e3d3',turtle:'/_blob/b2cacb9ec7fe07a6f0963162a840bfb8',atake:'/_blob/3c0b4c432f753cce274edff66f18bd69',seki:'/_blob/cc77fd3a4bf3f6f2190f80ff0ec0139b',junk:'/_blob/835818e38f827de062c62ea6399ba34b',galleon:'/_blob/49aad28940191f18edd8555be8edb94a',iron:'/_blob/9293cfbf942e9aeb7a57d120c4579589',steam:'/_blob/8931518ac4d3cdf675900c2e6e03aa16',boat:'/_blob/7a145b2d00757913908254a59f799d20'};
if(location.hostname==='localhost'){SG.urls=null;SG.base='../tabs/ships/';SG.ext='.glb';}else if(!/claude|anthropic/i.test(location.hostname)){SG.urls=null;SG.base='전투시험장/ships/';SG.ext='.wasm';}
setTimeout(function sgPre(){try{if(window.IS_MOBILE)return;if(typeof THREE==='undefined'||typeof THREE.GLTFLoader!=='function'){setTimeout(sgPre,1500);return;}sgLoad();}catch(e){}},2500);
