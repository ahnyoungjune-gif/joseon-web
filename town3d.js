/* 조선입지전 — 3D 마을 (오픈월드형) · Three.js r147 · 모델: Artlist 3D 생성 */
'use strict';
const T3={st:'idle',M:{},cbs:[],key:null,keys:{},yaw:Math.PI*0.25,pitch:0.62,dist:20,last:0};
const T3_MODELS=['hanok','pine','tree','boat','gate','tiger'],T3_TOWN_MODELS=['choga','gwana','smithy','stall','well']; /*1207: 3D 마을(view3d 켠 때)은 마을 건물 모델도 필요 — 없으면 t3Build 가 null.position 으로 죽음*/ // 마을은 2D 라 전장에 쓰는 것만 불러온다
const T3_CHARS=['c_spear','c_shield','c_bow','c_gun','c_cav','c_hero','c_general','c_bandit','c_wako','c_jurchen','c_man','c_woman','c_hero2'];T3.C={};
const T3S=4; // 마을 한 칸 = 4m
function view3d(){return !!(typeof G!=='undefined'&&G&&G.settings&&G.settings.view3d===true);} // 기본은 2D(디오라마 그림) 전투
function t3Script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.head.appendChild(s);});}
function t3Load(cb){if(T3.st==='ready'&&view3d()&&!T3.M.gwana)T3.st='idle';/*1207: 전장용만 불러온 뒤 3D 마을을 켠 경우 마을 모델을 더 불러온다*/if(cb){if(T3.st==='ready'){cb();return;}T3.cbs.push(cb);}if(T3.st!=='idle')return;T3.st='loading';
  (async()=>{try{
    if(typeof THREE==='undefined')await t3Script('lib/three.min.js');
    if(!THREE.GLTFLoader)await t3Script('lib/GLTFLoader.js');
    if(!THREE.SkeletonUtils)await t3Script('lib/SkeletonUtils.js');
    const T3_NEED=T3_MODELS.concat(view3d()?T3_TOWN_MODELS.filter(n=>!T3_MODELS.includes(n)):[]);await Promise.all(T3_NEED.concat(T3_CHARS).filter(n=>!(window.GLB&&window.GLB[n])).map(n=>t3Script('models/'+n+'.js')));
    const L=new THREE.GLTFLoader();
    try{if(!window.NT)await t3Script('nt_trees.js?v=1210a');await ntInit();}catch(e){console.warn('새 나무 로딩 실패 — 예전 나무 사용',e);}/*1209 새 나무 6종*/
    for(const n of T3_NEED){const b64=window.GLB[n];const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer;
      const g=await new Promise((ok,no)=>L.parse(bin,'',ok,no));const sc=g.scene;
      const bb=new THREE.Box3().setFromObject(sc);const sz=bb.getSize(new THREE.Vector3());const c=bb.getCenter(new THREE.Vector3());
      sc.position.set(-c.x,-bb.min.y,-c.z);const root=new THREE.Group();root.add(sc);
      sc.traverse(o=>{if(o.isMesh){o.castShadow=n!=='tree_lo';o.receiveShadow=true;if(o.material){o.material.side=THREE.FrontSide;}}});
      T3.M[n]={obj:root,w:sz.x,h:sz.y,d:sz.z};delete window.GLB[n];}
    for(const n of T3_CHARS){const bin=Uint8Array.from(atob(window.GLB[n]),c=>c.charCodeAt(0)).buffer;const g=await new Promise((ok,no)=>L.parse(bin,'',ok,no));
      g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});T3.C[n]={scene:g.scene,clips:g.animations};delete window.GLB[n];}
    T3.st='ready';const cs=T3.cbs;T3.cbs=[];cs.forEach(f=>{try{f();}catch(e){console.error(e);}});
  }catch(e){console.error('3D 로딩 실패',e);T3.st='fail';}})();}
// 모델을 "가로 폭 w(m)"에 맞춰 복제
function t3Put(n,w,x,z,rot,par){const m=T3.M[n];if(!m)return null;const o=m.obj.clone();const s=w/Math.max(m.w,m.d);o.scale.setScalar(s);o.position.set(x,0,z);o.rotation.y=rot||0;(par||T3.world).add(o);o.userData.size=[m.w*s,m.h*s,m.d*s];return o;}

/* ---------- 사람 (팔다리가 움직이는 저폴리 인물) ---------- */
const T3MAT={};function t3Mat(c){if(!T3MAT[c])T3MAT[c]=new THREE.MeshLambertMaterial({color:c});return T3MAT[c];}
const T3LOOK={
 p_yangban:{top:0xf2efe6,bot:0xf2efe6,robe:1,hat:'gat'},p_porter:{top:0xb08a5a,bot:0x9b8060,pack:1},p_woman:{top:0xf3d36b,bot:0x2e6e8e,skirt:1,hair:1},
 p_police:{top:0x2a2a2a,bot:0x2a2a2a,hat:'police',belt:0xb52a2a},p_merchant:{top:0x8d8a80,bot:0x6f6a5f,hat:'band'},p_monk:{top:0x8a8a86,bot:0x8a8a86,robe:1,bald:1},
 p_gisaeng:{top:0xd94a6a,bot:0x6a2a8a,skirt:1,hair:1},p_child:{top:0xe8e1d0,bot:0x8a6f50,child:1},
 hero_m:{top:0xf2efe6,bot:0xe9e4d6,hat:'gat'},hero_y:{top:0xdfe7f2,bot:0xdfe7f2,robe:1,hat:'gat'},hero_g:{top:0xa8322a,bot:0x2a2a30,hat:'jeonrip',armor:1},hero_f:{top:0xf3e6a8,bot:0xb03050,skirt:1,hair:1},hero_k:{top:0xb02020,bot:0xb02020,robe:1,hat:'ikseon'}};
function t3Char(look){const g=new THREE.Group();const L=look;const skin=t3Mat(0xe8c4a0);const B=(w,h,d,m)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.castShadow=true;return me;};
  const legL=new THREE.Group(),legR=new THREE.Group();legL.position.set(-0.11,0.82,0);legR.position.set(0.11,0.82,0);
  for(const lg of[legL,legR]){const l=B(0.15,0.78,0.17,t3Mat(L.bot));l.position.y=-0.39;lg.add(l);const f=B(0.16,0.07,0.26,t3Mat(0x3a2a20));f.position.set(0,-0.79,0.04);lg.add(f);g.add(lg);}
  const body=B(0.44,0.58,0.27,t3Mat(L.top));body.position.y=1.1;g.add(body);
  if(L.robe||L.skirt){const sk=new THREE.Mesh(new THREE.CylinderGeometry(L.skirt?0.2:0.24,L.skirt?0.46:0.36,L.skirt?0.85:0.8,10),t3Mat(L.skirt?L.bot:L.top));sk.position.y=L.skirt?0.43:0.45;sk.castShadow=true;g.add(sk);}
  if(L.belt){const bl=B(0.46,0.07,0.29,t3Mat(L.belt));bl.position.y=0.86;g.add(bl);}
  if(L.armor){const ar=B(0.5,0.4,0.33,t3Mat(0x6a2018));ar.position.y=1.12;g.add(ar);}
  if(L.pack){const pk=B(0.5,0.7,0.25,t3Mat(0x7a5a34));pk.position.set(0,1.15,-0.27);g.add(pk);}
  const armL=new THREE.Group(),armR=new THREE.Group();armL.position.set(-0.29,1.36,0);armR.position.set(0.29,1.36,0);
  for(const a of[armL,armR]){const m=B(0.13,0.56,0.15,t3Mat(L.top));m.position.y=-0.27;a.add(m);const h=B(0.11,0.11,0.11,skin);h.position.y=-0.58;a.add(h);g.add(a);}
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.15,12,10),skin);head.position.y=1.56;head.castShadow=true;g.add(head);
  if(!L.bald){const hr=new THREE.Mesh(new THREE.SphereGeometry(0.155,12,8,0,Math.PI*2,0,Math.PI*0.55),t3Mat(0x1a1410));hr.position.y=1.575;g.add(hr);
    if(L.hair){const bun=new THREE.Mesh(new THREE.SphereGeometry(0.09,8,8),t3Mat(0x1a1410));bun.position.set(0,1.56,-0.16);g.add(bun);}else if(!L.hat){const tk=new THREE.Mesh(new THREE.SphereGeometry(0.05,6,6),t3Mat(0x1a1410));tk.position.y=1.74;g.add(tk);}}
  const black=t3Mat(0x15120f);
  if(L.hat==='gat'){const br=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.02,20),black);br.position.y=1.68;const cr=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.12,0.2,14),black);cr.position.y=1.79;g.add(br,cr);}
  else if(L.hat==='police'){const cr=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.2,0.18,12),black);cr.position.y=1.74;const br=new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.26,0.02,14),black);br.position.y=1.66;const r=new THREE.Mesh(new THREE.SphereGeometry(0.04,6,6),t3Mat(0xd02020));r.position.y=1.85;g.add(cr,br,r);}
  else if(L.hat==='jeonrip'){const br=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.02,18),black);br.position.y=1.68;const cr=new THREE.Mesh(new THREE.SphereGeometry(0.15,10,8,0,Math.PI*2,0,Math.PI/2),black);cr.position.y=1.68;const pl=new THREE.Mesh(new THREE.SphereGeometry(0.05,6,6),t3Mat(0xd03020));pl.position.y=1.86;g.add(br,cr,pl);}
  else if(L.hat==='ikseon'){const cr=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.16,0.2,12),black);cr.position.y=1.74;g.add(cr);}
  else if(L.hat==='band'){const bd=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,0.05,12),t3Mat(0xf2efe6));bd.position.y=1.62;g.add(bd);}
  if(L.child)g.scale.setScalar(0.7);
  g.userData.parts={legL,legR,armL,armR};return g;}
function t3Anim(c,ph,amt){const P=c.userData.parts;const a=Math.sin(ph)*0.6*amt;P.legL.rotation.x=a;P.legR.rotation.x=-a;P.armL.rotation.x=-a*0.8;P.armR.rotation.x=a*0.8;}
function t3HeroLook(){const p=G.p;const k=typeof playerPt==='function'?playerPt(p):'m_common';if(G.king&&p===G.p)return p.sex==='f'?T3LOOK.hero_f:T3LOOK.hero_k;if(/general/.test(k))return T3LOOK.hero_g;if(/^f_/.test(k))return T3LOOK.hero_f;if(/yangban|noble/.test(k))return T3LOOK.hero_y;return T3LOOK.hero_m;}

/* ---------- 지형 ---------- */
function t3Noise(x,z,s){return Math.sin(x*0.031+s)*Math.cos(z*0.027-s*0.7)+0.5*Math.sin(x*0.071-z*0.053+s*1.3)+0.25*Math.cos(x*0.13+z*0.11+s*2.1);}
function t3Height(x,z){const C=T3.cur;if(!C)return 0;const half=C.half;const d=Math.max(Math.abs(x),Math.abs(z));
  if(C.port&&x>C.seaX-2)return -3;
  let h=0;const r=d-half-55;if(r>0){h=Math.pow(r,1.25)*0.11*(1.1+0.6*t3Noise(x,z,C.seed));}
  if(C.port&&x>C.seaX-30)h*=Math.max(0,(C.seaX-2-x)/28);
  // 길은 평평하게
  const onRoad=Math.abs(x)<4||Math.abs(z)<4;if(onRoad)h*=0.15;
  return h;}
const T3SEASON=[
 {sky:0xb7d3e8,fog:0xd8e4ea,grass:[0x86a85c,0x6f9450],dirt:0xb59e78,leaf:0xf2b6c8,leafAlt:0x8cc060,field:0x8fb3a0,pine:0x2f5a34,fall:0xf6bed0},
 {sky:0x8ec3ea,fog:0xd2e2ec,grass:[0x6e9a44,0x5c873a],dirt:0xae9670,leaf:0x5f9a3a,leafAlt:0x4f8a30,field:0x6fa83a,pine:0x2a5530,fall:null},
 {sky:0xc8b48e,fog:0xe6d8bc,grass:[0xa6965a,0x8f8048],dirt:0xa98e66,leaf:0xd8762a,leafAlt:0xc8a03a,field:0xd6b44c,pine:0x34553a,fall:0xd66e28},
 {sky:0xc0c8d0,fog:0xe6eaee,grass:[0xe9edf0,0xd5dbe0],dirt:0xc9c3b8,leaf:0xe8ecef,leafAlt:0xbfc6cc,field:0x9a8f7a,pine:0x3b5a46,fall:0xffffff}];

/* ---------- 장면 만들기 ---------- */
function t3Init(){if(T3.R)return true;
  try{const cv=document.createElement('canvas');cv.id='view3d';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
    const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));
    const v=$('#view');v.parentElement.insertBefore(cv,v.nextSibling);
    const lab=document.createElement('div');lab.id='t3-labels';lab.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';cv.parentElement.insertBefore(lab,cv.nextSibling);
    const hud=document.createElement('div');hud.id='t3-hud';hud.innerHTML='<div id="t3-prompt" hidden></div><div id="t3-help">WASD·방향키 이동 (Shift 달리기) · 땅을 누르면 걸어감 · 마우스로 끌어 시점 돌리기 · 휠 확대/축소 · 건물을 누르거나 가까이에서 E</div>';cv.parentElement.insertBefore(hud,lab.nextSibling);
    const st=document.createElement('style');st.textContent=`.t3-lab{position:absolute;transform:translate(-50%,-100%);background:rgba(36,22,15,.86);border:1px solid #c9a24a;color:#f3e7c9;font:700 13px "Gowun Batang",serif;padding:2px 8px;white-space:nowrap;pointer-events:auto;cursor:pointer;user-select:none}
.t3-lab:hover,.t3-lab.near{background:#c9a24a;color:#24160f}.t3-lab.me{background:rgba(120,30,20,.85);border-color:#ffd56a;pointer-events:none;font-size:12px}
#t3-hud{position:absolute;inset:0;pointer-events:none}#t3-prompt{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);background:rgba(36,22,15,.92);border:2px solid #c9a24a;color:#ffe9c8;font:700 16px "Gowun Batang",serif;padding:7px 16px;pointer-events:auto;cursor:pointer}
#t3-help{position:absolute;left:10px;bottom:8px;background:rgba(20,12,6,.7);color:#f3e7c9;font-size:12px;padding:4px 9px}`;document.head.appendChild(st);
    T3.R=R;T3.cv=cv;T3.lab=lab;T3.hud=hud;
    T3.scene=new THREE.Scene();T3.cam=new THREE.PerspectiveCamera(50,1,0.3,900);
    T3.hemi=new THREE.HemisphereLight(0xffffff,0x5a6a3a,0.55);T3.scene.add(T3.hemi);
    T3.sun=new THREE.DirectionalLight(0xfff2dc,0.95);T3.sun.castShadow=true;T3.sun.shadow.mapSize.set(2048,2048);const sc=T3.sun.shadow.camera;sc.left=-45;sc.right=45;sc.top=45;sc.bottom=-45;sc.near=1;sc.far=220;T3.sun.shadow.bias=-0.0006;T3.scene.add(T3.sun,T3.sun.target);
    t3Input();return true;
  }catch(e){console.error(e);T3.st='fail';return false;}}
function t3Build(city){const sc=T3.scene;if(T3.world){sc.remove(T3.world);T3.world.traverse(o=>{if(o.isMesh&&o.userData.own){o.geometry.dispose();}});}
  const W=new THREE.Group();T3.world=W;sc.add(W);T3.lab.innerHTML='';
  const L=townLayout(city);T3.layout=L;const N=TOWN.N;const half=N*T3S/2;const season=seasonIdx(G.m);const SE=T3SEASON[season];const rnd=mulberry(city.seed+99);
  T3.cur={half,port:!!city.port,seaX:half+10,seed:(city.seed%97)/10,season};
  sc.background=new THREE.Color(SE.sky);sc.fog=new THREE.Fog(SE.fog,150,560);T3.hemi.color.set(season===3?0xf2f6ff:0xffffff);
  const own=m=>{m.userData.own=true;return m;};
  // 땅
  const SZ=640,SEG=128;const geo=new THREE.PlaneGeometry(SZ,SZ,SEG,SEG);geo.rotateX(-Math.PI/2);const pos=geo.attributes.position;const col=new Float32Array(pos.count*3);const c=new THREE.Color();
  const g0=new THREE.Color(SE.grass[0]),g1=new THREE.Color(SE.grass[1]),rock=new THREE.Color(season===3?0xf4f6f8:0x6f7562),dirt=new THREE.Color(SE.dirt),sand=new THREE.Color(0xd8c89a),fgreen=new THREE.Color(season===3?0xdfe4e8:0x3f6a38);
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);const h=t3Height(x,z);pos.setY(i,h);const n=(t3Noise(x*3,z*3,T3.cur.seed)+1.75)/3.5;
    c.copy(g0).lerp(g1,n);if(h>6)c.lerp(fgreen,Math.min(1,(h-6)/14));if(h>40)c.lerp(rock,Math.min(1,(h-40)/30));
    const inV=Math.max(Math.abs(x),Math.abs(z))<half+2;if(inV)c.lerp(dirt,0.28);
    if(T3.cur.port&&x>T3.cur.seaX-8)c.copy(sand);
    c.convertSRGBToLinear();col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  const ground=own(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true})));ground.receiveShadow=true;W.add(ground);T3.ground=ground;
  // 바다
  if(city.port){const sea=own(new THREE.Mesh(new THREE.PlaneGeometry(400,SZ),new THREE.MeshPhongMaterial({color:0x3f7aa8,transparent:true,opacity:0.88,shininess:80})));sea.rotation.x=-Math.PI/2;sea.position.set(T3.cur.seaX+200-2,-0.35,0);W.add(sea);T3.sea=sea;}else T3.sea=null;
  // 길 (마을 밖으로 이어지는 흙길)
  const rm=new THREE.MeshLambertMaterial({color:new THREE.Color(SE.dirt).multiplyScalar(0.82)});const roadLen=SZ;
  for(const[w,d]of[[roadLen,6.5],[6.5,roadLen]]){const r=own(new THREE.Mesh(new THREE.PlaneGeometry(w,d,Math.max(1,w/8|0),Math.max(1,d/8|0)),rm));r.rotation.x=-Math.PI/2;
    const rp=r.geometry.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),z=-rp.getY(i);rp.setZ(i,t3Height(x,z)+0.05);}r.geometry.computeVertexNormals();r.receiveShadow=true;W.add(r);}
  if(city.port){const r=own(new THREE.Mesh(new THREE.PlaneGeometry(14,6.5),rm));r.rotation.x=-Math.PI/2;r.position.set(T3.cur.seaX-4,0.06,0);W.add(r);}
  // 논밭
  const fm=new THREE.MeshLambertMaterial({color:SE.field}),bm=new THREE.MeshLambertMaterial({color:new THREE.Color(SE.grass[1]).multiplyScalar(0.85)});
  for(let i=0;i<46;i++){const side=Math.floor(rnd()*4);const along=(rnd()-0.5)*(half*2+70);const off=half+10+rnd()*48;let x=side===0?off:side===1?-off:along,z=side===2?off:side===3?-off:along;if(Math.abs(x)<6||Math.abs(z)<6)continue;if(city.port&&x>T3.cur.seaX-12)continue;
    const fw=8+rnd()*10,fd=6+rnd()*8;if(t3Height(x,z)>1.5)continue;const f=own(new THREE.Mesh(new THREE.BoxGeometry(fw,0.12,fd),fm));f.position.set(x,t3Height(x,z)+0.06,z);f.receiveShadow=true;W.add(f);
    const b=own(new THREE.Mesh(new THREE.BoxGeometry(fw+0.6,0.1,fd+0.6),bm));b.position.set(x,t3Height(x,z)+0.02,z);W.add(b);}
  T3.col=[];T3.blds=[];T3.walkers=[];T3.smokes=[];T3.houses=[];/* 1123e npc */
  const toW=(gx,gy)=>[(gx-N/2)*T3S,(gy-N/2)*T3S];const cc=L.mid+0.5;
  const face=(gx,gy)=>{const dx=gx-cc,dy=gy-cc;let fx=0,fz=0;if(Math.abs(dx)<Math.abs(dy))fx=dx>0?-1:1;else fz=dy>0?-1:1;return[fx,fz,Math.atan2(fx,fz)];};
  const BM={langsch:['hanok',8.5],gwana:['gwana',11],mansion:['gwana',10],academy:['gwana',9.5],school:['hanok',9],hospital:['hanok',9.5],station:['hanok',9.5],market:['stall',0],snack:['stall',0],conv:['stall',0],store:['stall',0],
    smith:['smithy',8.5],workshop:['smithy',9],metalworks:['smithy',9],arsenal:['smithy',9],motorworks:['smithy',9],carworks:['smithy',9],truckworks:['smithy',9],powderworks:['smithy',9],clothworks:['hanok',9],factory:['smithy',10],
    tavern:['hanok',8.5],cloth:['hanok',8],pharmacy:['hanok',8],dojo:['hanok',8.5],camp:['hanok',8.5],gamble:['hanok',8],home:['hanok',8.5],port:['port',0],hunt:['hunt',0],intel:['hanok',8],police:['hanok',8],clean:['choga',7],theater:['gwana',9],shipyard:['smithy',9],greenhouse:['hanok',8],myfarm:['choga',7],ranch:['choga',7],bakery:['hanok',8],cafe:['hanok',8]};
  for(const o of L.objs){
    if(o.type==='b'){const[x,z]=toW(o.gx,o.gy);let[fx,fz,rot]=face(o.gx,o.gy);const id=o.id;let spec=BM[id]||(/^myshop/.test(id)?['stall',0]:['hanok',8.5]);let w=spec[1],grp=new THREE.Group();grp.position.set(x,t3Height(x,z),z);W.add(grp);
      if(spec[0]==='stall'){const n=id==='market'?4:2;for(let k=0;k<n;k++){const a=k/n*Math.PI*2+0.4;t3Put('stall',3.6,Math.cos(a)*3.2,Math.sin(a)*3.2,Math.atan2(-Math.cos(a),-Math.sin(a)),grp);}w=8;}
      else if(spec[0]==='port'){fx=-1;fz=0;rot=-Math.PI/2;grp.position.set(T3.cur.seaX-5,0,o.gy?toW(0,o.gy)[1]:0);const pier=own(new THREE.Mesh(new THREE.BoxGeometry(16,0.35,3),t3Mat(0x7a5a3a)));pier.position.set(8,0.1,0);pier.castShadow=true;pier.receiveShadow=true;grp.add(pier);
        for(let k=0;k<3;k++){const bt=t3Put('boat',6,10+k*3.5,(k-1)*5,Math.PI/2+(k-1)*0.2,grp);if(bt){bt.position.y=-0.45;bt.userData.bob=k;T3.walkers.push({boat:bt,ph:k*2});}}t3Put('hanok',7,-1,-7,Math.PI/2,grp);w=8;}
      else if(spec[0]==='hunt'){for(let k=0;k<9;k++)t3Put('pine',4+rnd()*3,(rnd()-0.5)*9,(rnd()-0.5)*9,rnd()*6,grp);t3Put('choga',5,0,0,rot,grp);w=8;}
      else{t3Put(spec[0],w,0,0,rot,grp);
        if(id==='tavern'){for(const s of[-1,1]){const ln=new THREE.Mesh(new THREE.SphereGeometry(0.28,10,8),new THREE.MeshBasicMaterial({color:0xff5030}));ln.position.set(fx*4.4+fz*s*2.6,3.1,fz*4.4+fx*s*2.6);grp.add(ln);}
          const bench=new THREE.Mesh(new THREE.BoxGeometry(3,0.5,1.4),t3Mat(0x8a6a44));bench.position.set(fx*6+fz*0,0.25,fz*6);bench.rotation.y=rot;bench.castShadow=true;grp.add(bench);}
        if(id==='dojo'||id==='camp'){for(let k=-1;k<=1;k++){const d=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,1.8,6),t3Mat(0x7a5a3a));p.position.y=0.9;const s=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.3,0.9,8),t3Mat(0xd9b860));s.position.y=1.35;const a=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.12,0.12),t3Mat(0x7a5a3a));a.position.y=1.5;d.add(p,s,a);d.position.set(fx*6.5+fz*k*2.4,0,fz*6.5+fx*k*2.4);d.traverse(m=>{if(m.isMesh)m.castShadow=true;});grp.add(d);}}
        if(spec[0]==='smithy')T3.smokes.push({x:grp.position.x,z:grp.position.z,y:grp.position.y+w*0.55,t:0});}
      const dist=(spec[0]==='gwana'?w*0.42:w*0.45)+2.2;const door=[grp.position.x+fx*dist,grp.position.z+fz*dist];
      T3.col.push({x:grp.position.x,z:grp.position.z,r:w*0.42});
      const proxy=new THREE.Mesh(new THREE.BoxGeometry(w,w*0.7,w*0.8),new THREE.MeshBasicMaterial({visible:false}));proxy.position.set(0,w*0.35,0);proxy.rotation.y=rot;grp.add(proxy);
      const nm=id==='gwana'&&city.nation==='japan'?'성(城)':(BUILD[id]&&BUILD[id].n)||'나의 점포';
      const el=document.createElement('div');el.className='t3-lab';el.textContent=nm;T3.lab.appendChild(el);
      const B={id,grp,proxy,door,el,top:(spec[0]==='gwana'?w*0.82:spec[0]==='stall'||spec[0]==='hunt'||spec[0]==='port'?5:w*0.68)+0.6};proxy.userData.bld=B;el.addEventListener('click',e=>{e.stopPropagation();t3GoEnter(B);});T3.blds.push(B);}
    else if(o.type==='h'){const[x,z]=toW(o.gx,o.gy);const[, ,rot]=face(o.gx,o.gy);const n=o.giwa?'hanok':'choga';t3Put(n,o.giwa?6:5+o.v,x,z+0,rot+(o.v-0.5)*0.4,W).position.y=t3Height(x,z);T3.houses.push([x,z]);T3.col.push({x,z,r:o.giwa?2.6:2.3});}
    else if(o.type==='t'){const[x,z]=toW(o.gx,o.gy);t3Tree(W,x+(o.v-0.5)*1.5,z,o.pine||o.v<0.45,4.5+o.v*3,SE,season,o.v);T3.col.push({x,z,r:0.7});}}
  // 우물
  if(city.san>=40){const m=L.mid;const pts=[[m-1.6,m-1.6],[m+2.6,m+2.6]];pts.slice(0,city.san>=70?2:1).forEach(([gx,gy])=>{const[x,z]=toW(gx,gy);t3Put('well',2.2,x,z,0.3,W);T3.col.push({x,z,r:1.2});});}
  // 성벽 (큰 고을)
  if(city.size>=3){const wm=t3Mat(0x9a948a),cap=t3Mat(0x4a4a50);const R=half+6;const seg=(x1,z1,x2,z2)=>{const len=Math.hypot(x2-x1,z2-z1);const m=new THREE.Mesh(new THREE.BoxGeometry(len,3.2,1.6),wm);m.position.set((x1+x2)/2,1.6,(z1+z2)/2);m.rotation.y=-Math.atan2(z2-z1,x2-x1);m.castShadow=true;m.receiveShadow=true;W.add(m);const c2=new THREE.Mesh(new THREE.BoxGeometry(len,0.4,2),cap);c2.position.set(m.position.x,3.35,m.position.z);c2.rotation.y=m.rotation.y;W.add(c2);};
    const gap=7;for(const s of[-1,1]){seg(-R,s*R,-gap,s*R);seg(gap,s*R,R,s*R);if(!(city.port&&s>0)){seg(s*R,-R,s*R,-gap);seg(s*R,gap,s*R,R);}}
    for(const[x,z,r]of[[0,R,0],[0,-R,Math.PI],[-R,0,-Math.PI/2],[R,0,Math.PI/2]]){if(city.port&&x>0)continue;t3Put('gate',14,x,z,r,W);}
    for(const s of[-1,1])for(const t of[-1,1])T3.col.push({x:s*R,z:t*R,r:2});
    T3.wallR=R;}else T3.wallR=0;
  // 먼 숲 (인스턴스)
  t3Forest(W,SE,season,rnd,half);
  // 사람들
  const PEOPLE3=['p_yangban','p_porter','p_woman','p_police','p_merchant','p_monk','p_gisaeng','p_child'];const nW=Math.min(22,6+Math.round(city.pop/POPK/1100));
  const spots=T3.blds.map(b=>b.door).concat([[0,0],[0,half*0.8],[0,-half*0.8],[half*0.8,0],[-half*0.8,0]]);
  for(let i=0;i<nW;i++){const lk=PEOPLE3[Math.floor(rnd()*PEOPLE3.length)],ch=t3Char(T3LOOK[lk]);const s=spots[Math.floor(rnd()*spots.length)];ch.position.set(s[0]+(rnd()-0.5)*4,0,s[1]+(rnd()-0.5)*4);W.add(ch);T3.walkers.push({c:ch,tg:null,wait:rnd()*3,ph:rnd()*6,sp:1+rnd()*0.6,spots,look:lk});}if(window.t3NpcSetup)t3NpcSetup(city,season);
  // 주인공
  if(T3.hero)T3.scene.remove(T3.hero);T3.hero=t3Char(t3HeroLook());T3.hero.position.set(2.2,0,half*0.55);T3.hero.rotation.y=Math.PI;T3.scene.add(T3.hero);T3.hp={ph:0,tg:null,enter:null,path:null};
  T3.yaw=Math.PI*0.25;T3.pitch=0.6;T3.dist=22;
  const me=document.createElement('div');me.className='t3-lab me';me.textContent=G.p.name||'나';T3.lab.appendChild(me);T3.meLab=me;
  // 계절 입자
  t3Particles(SE,season);
}
function t3Tree(par,x,z,pine,h,SE,season,v){if(window.NT&&NT.ready&&ntPlant(par,x,z,pine,h,SE,season,v))return;const n=pine?'pine':'tree';const m=T3.M[n];if(!m)return;const o=t3Put(n,h*(pine?0.9:1.0)*Math.max(m.w,m.d)/m.h,x,z,v*6,par);o.position.y=(T3._hfn||t3Height)(x,z);
  if(!pine){const tint=v<0.3&&season===0?SE.leaf:season===0?SE.leafAlt:SE.leaf;o.traverse(q=>{if(q.isMesh){q.material=q.material.clone();q.material.color=new THREE.Color(tint).lerp(new THREE.Color(0xffffff),season===1?0.55:0.35);}});}
  else{if(!T3.pineMat){T3.pineMat={};}const k=season===3?'w':'n';if(!T3.pineMat[k]){let src=null;o.traverse(q=>{if(q.isMesh)src=q.material;});const m=src.clone();m.color=new THREE.Color(season===3?0xdde4ea:0x9c8f80);T3.pineMat[k]=m;}o.traverse(q=>{if(q.isMesh)q.material=T3.pineMat[k];});}}
function t3Forest(W,SE,season,rnd,half){
  if(window.NT&&NT.ready){ntForest(W,SE,season,rnd,half);return;}/*1209*/
  const pineGeo=(()=>{const gs=[];const tr=new THREE.CylinderGeometry(0.25,0.35,2.2,6);tr.translate(0,1.1,0);gs.push([tr,0x6a4a30]);for(let k=0;k<3;k++){const c=new THREE.ConeGeometry(2.2-k*0.55,2.6,7);c.translate(0,2.6+k*1.5,0);gs.push([c,SE.pine]);}return gs;})();
  const cnt=520;const mats=pineGeo.map(([g,c])=>new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:season===3&&c!==0x6a4a30?0xdfe6ea:c}),cnt));
  const dm=new THREE.Object3D();let k=0;
  for(let i=0;i<cnt*3&&k<cnt;i++){const a=rnd()*Math.PI*2,r=half+28+rnd()*230;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<9||Math.abs(z)<9)continue;if(T3.cur.port&&x>T3.cur.seaX-6)continue;const h=t3Height(x,z);if(h<0.5&&r<half+70&&rnd()<0.7)continue;
    dm.position.set(x,h-0.2,z);dm.rotation.y=rnd()*6;const s=0.9+rnd()*1.4;dm.scale.set(s,s*(0.9+rnd()*0.4),s);dm.updateMatrix();mats.forEach(m=>m.setMatrixAt(k,dm.matrix));k++;}
  mats.forEach(m=>{m.count=k;m.castShadow=false;m.receiveShadow=false;W.add(m);});}
function t3Particles(SE,season){if(T3.pts){T3.scene.remove(T3.pts);T3.pts=null;}if(!SE.fall)return;const n=season===3?900:260;const g=new THREE.BufferGeometry();const p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-0.5)*90;p[i*3+1]=Math.random()*40;p[i*3+2]=(Math.random()-0.5)*90;}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));if(!T3.dot){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');const gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.6,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);T3.dot=new THREE.CanvasTexture(c);}
  T3.pts=new THREE.Points(g,new THREE.PointsMaterial({color:SE.fall,map:T3.dot,size:season===3?0.4:0.32,transparent:true,opacity:0.95,depthWrite:false}));T3.pts.userData.season=season;T3.scene.add(T3.pts);}

/* ---------- 입력 ---------- */
function t3Active(){return T3.cv&&T3.cv.style.display!=='none';}
function t3Free(){return $('#win').hidden&&$('#msg').hidden&&!UI.busy&&(!$('#battle')||$('#battle').hidden);}
function t3Input(){const cv=T3.cv;let down=null,drag=false;
  cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,T3.yaw,T3.pitch];drag=false;cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];if(!drag&&Math.abs(dx)+Math.abs(dy)>6)drag=true;if(drag){T3.yaw=down[2]-dx*0.008;T3.pitch=clamp(down[3]+dy*0.005,0.12,1.35);}});
  cv.addEventListener('pointerup',e=>{const was=down;down=null;if(!was||drag)return;if(!t3Free())return;t3Click(e);});
  cv.addEventListener('wheel',e=>{e.preventDefault();T3.dist=clamp(T3.dist*(e.deltaY>0?1.1:0.9),6,70);},{passive:false});
  window.addEventListener('keydown',e=>{if(!t3Active())return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;const k=e.key.toLowerCase();
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){T3.keys[k]=true;if(t3Free()&&k!=='shift')e.preventDefault();}
    if((k==='e'||k==='enter'||k===' ')&&t3Free()&&T3.nearB){e.preventDefault();t3Enter(T3.nearB);}});
  window.addEventListener('keyup',e=>{T3.keys[e.key.toLowerCase()]=false;});
  window.addEventListener('blur',()=>{T3.keys={};});
  $('#t3-prompt').addEventListener('click',()=>{if(T3.nearB&&t3Free())t3Enter(T3.nearB);});}
function t3Click(e){const r=T3.cv.getBoundingClientRect();const m=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(m,T3.cam);
  const hb=ray.intersectObjects(T3.blds.map(b=>b.proxy),false)[0];if(hb){t3GoEnter(hb.object.userData.bld);return;}
  const hg=ray.intersectObject(T3.ground,false)[0];if(hg){T3.hp.tg=[hg.point.x,hg.point.z];T3.hp.path=null;T3.hp.enter=null;t3Marker(hg.point);}}
function t3Marker(p){if(!T3.mk){T3.mk=new THREE.Mesh(new THREE.RingGeometry(0.4,0.6,20),new THREE.MeshBasicMaterial({color:0xffd56a,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}));T3.mk.rotation.x=-Math.PI/2;T3.scene.add(T3.mk);}T3.mk.position.set(p.x,t3Height(p.x,p.z)+0.12,p.z);T3.mk.visible=true;T3.mk.userData.t=performance.now();}
function t3Path(fx,fz,tx,tz){const ax=(x,z)=>Math.abs(x)<Math.abs(z)?'x':'z';const a=ax(fx,fz),b=ax(tx,tz);const pts=[];
  const on=(x,z)=>Math.abs(x)<3||Math.abs(z)<3;
  if(!on(fx,fz))pts.push(a==='x'?[0,fz]:[fx,0]);
  if(a!==b)pts.push([0,0]);
  pts.push(b==='x'?[0,tz]:[tx,0]);pts.push([tx,tz]);return pts;}
function t3GoEnter(B){if(!t3Free())return;const h=T3.hero.position;if(Math.hypot(h.x-B.door[0],h.z-B.door[1])<3.2){t3Enter(B);return;}T3.hp.path=t3Path(h.x,h.z,B.door[0],B.door[1]);T3.hp.tg=T3.hp.path.shift();T3.hp.enter=B;}
function t3Enter(B){T3.hp.tg=null;T3.hp.path=null;T3.hp.enter=null;T3.keys={};const h=T3.hero;h.rotation.y=Math.atan2(B.grp.position.x-h.position.x,B.grp.position.z-h.position.z);openBuilding(B.id);}

/* ---------- 매 프레임 ---------- */
function t3Frame(t){const R=T3.R,cv=T3.cv;const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  if(cv.width!==Math.round(W*R.getPixelRatio())||cv.height!==Math.round(H*R.getPixelRatio())){R.setSize(W,H,false);T3.cam.aspect=W/H;T3.cam.updateProjectionMatrix();}
  const dt=Math.min(0.05,(t-(T3.last||t))/1000);T3.last=t;const hero=T3.hero,hp=T3.hp;const free=t3Free();
  // 주인공 이동
  let mx=0,mz=0;const K=T3.keys;if(free){if(K.w||K.arrowup)mz-=1;if(K.s||K.arrowdown)mz+=1;if(K.a||K.arrowleft)mx-=1;if(K.d||K.arrowright)mx+=1;}
  let vx=0,vz=0;const cy=Math.cos(T3.yaw),sy=Math.sin(T3.yaw);
  if(mx||mz){hp.tg=null;hp.path=null;hp.enter=null;const l=Math.hypot(mx,mz);const fx=-sy,fz=-cy;const rx=cy,rz=-sy;vx=(fx*-mz+rx*mx)/l;vz=(fz*-mz+rz*mx)/l;}
  else if(hp.tg&&free){const dx=hp.tg[0]-hero.position.x,dz=hp.tg[1]-hero.position.z,d=Math.hypot(dx,dz);if(d<(hp.path&&hp.path.length?1.2:0.35)&&hp.path&&hp.path.length){hp.tg=hp.path.shift();}else if(d<0.35){hp.tg=null;if(hp.enter){const B=hp.enter;hp.enter=null;t3Enter(B);}}else{vx=dx/d;vz=dz/d;}}
  const run=K.shift?8.5:5.2;const moving=!!(vx||vz);
  if(hp.tg&&moving){const p0=hp.lp||[hero.position.x,hero.position.z];hp.stuck=(Math.hypot(hero.position.x-p0[0],hero.position.z-p0[1])<run*dt*0.25)?(hp.stuck||0)+dt:0;hp.lp=[hero.position.x,hero.position.z];if(hp.stuck>0.6){hp.stuck=0;if(hp.path&&hp.path.length)hp.tg=hp.path.shift();else if(hp.enter&&Math.hypot(hero.position.x-hp.enter.door[0],hero.position.z-hp.enter.door[1])<6){const B=hp.enter;hp.enter=null;hp.tg=null;t3Enter(B);}else hp.tg=null;}}
  if(moving){hero.position.x+=vx*run*dt;hero.position.z+=vz*run*dt;hero.rotation.y=Math.atan2(vx,vz);hp.ph+=dt*(K.shift?13:10);}
  t3Collide(hero.position,0.45);hero.position.y=Math.max(0,t3Height(hero.position.x,hero.position.z));t3Anim(hero,hp.ph,moving?1:0);
  // 가까운 건물
  let near=null,nd=4;for(const B of T3.blds){const d=Math.hypot(hero.position.x-B.door[0],hero.position.z-B.door[1]);if(d<nd){nd=d;near=B;}}T3.nearB=near;
  const pr=$('#t3-prompt');if(near&&free){pr.hidden=false;pr.textContent=`E · ${near.el.textContent} 들어가기`;}else pr.hidden=true;
  // 행인
  if(window.t3NpcTick)t3NpcTick(dt);
  for(const w of T3.walkers){if(w.boat){w.ph+=dt;w.boat.position.y=-0.45+Math.sin(w.ph*1.3)*0.12;w.boat.rotation.z=Math.sin(w.ph)*0.04;continue;}
    const c=w.c;if(w.wait>0){w.wait-=dt;t3Anim(c,0,0);continue;}if(!w.tg){if(w.path&&w.path.length)w.tg=w.path.shift();else{const s=(window.t3NpcSpot&&t3NpcSpot(w))||w.spots[Math.floor(Math.random()*w.spots.length)];w.path=t3Path(c.position.x,c.position.z,s[0]+(Math.random()-0.5)*3,s[1]+(Math.random()-0.5)*3);w.tg=w.path.shift();}}
    const dx=w.tg[0]-c.position.x,dz=w.tg[1]-c.position.z,d=Math.hypot(dx,dz);if(d<0.5){w.tg=null;if(!(w.path&&w.path.length)){w.wait=1+Math.random()*5;if(window.t3NpcArrive)t3NpcArrive(w);}continue;}const lp=w.lp||[0,0];w.st=(Math.hypot(c.position.x-lp[0],c.position.z-lp[1])<w.sp*dt*0.25)?(w.st||0)+dt:0;w.lp=[c.position.x,c.position.z];if(w.st>1){w.st=0;w.tg=null;w.path=null;continue;}
    c.position.x+=dx/d*w.sp*dt;c.position.z+=dz/d*w.sp*dt;t3Collide(c.position,0.35);c.rotation.y=Math.atan2(dx,dz);w.ph+=dt*7*w.sp;t3Anim(c,w.ph,0.8);
    const hd=Math.hypot(c.position.x-hero.position.x,c.position.z-hero.position.z);if(hd<0.8){c.position.x+=(c.position.x-hero.position.x)/hd*0.05;c.position.z+=(c.position.z-hero.position.z)/hd*0.05;}}
  // 연기
  if(T3.smokes.length){if(!T3.smP){T3.smP=[];}if(Math.random()<0.15){const s=T3.smokes[Math.floor(Math.random()*T3.smokes.length)];const m=new THREE.Mesh(new THREE.SphereGeometry(0.6,8,6),new THREE.MeshBasicMaterial({color:0xdddddd,transparent:true,opacity:0.5,depthWrite:false}));m.position.set(s.x+(Math.random()-0.5),s.y,s.z+(Math.random()-0.5));m.userData.life=1;T3.scene.add(m);T3.smP.push(m);}
    for(let i=T3.smP.length-1;i>=0;i--){const m=T3.smP[i];m.userData.life-=dt*0.35;m.position.y+=dt*1.6;m.position.x+=dt*0.6;m.scale.setScalar(1+(1-m.userData.life)*2.5);m.material.opacity=0.5*Math.max(0,m.userData.life);if(m.userData.life<=0){T3.scene.remove(m);m.geometry.dispose();m.material.dispose();T3.smP.splice(i,1);}}}
  // 계절 입자
  if(T3.pts){const a=T3.pts.geometry.attributes.position;const ss=T3.pts.userData.season;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(ss===3?1.6:1.1);let x=a.getX(i)+Math.sin(t/900+i)*dt*0.8;if(y<0){y=40;x=(Math.random()-0.5)*90;a.setZ(i,(Math.random()-0.5)*90);}a.setY(i,y);a.setX(i,x);}a.needsUpdate=true;T3.pts.position.set(hero.position.x,0,hero.position.z);}
  if(T3.sea){T3.sea.material.opacity=0.86+Math.sin(t/900)*0.03;}
  if(T3.mk&&T3.mk.visible){const k=(performance.now()-T3.mk.userData.t)/600;T3.mk.scale.setScalar(1+k*0.5);T3.mk.material.opacity=Math.max(0,0.9-k*0.9);if(k>1)T3.mk.visible=false;}
  // 카메라
  const tgt=new THREE.Vector3(hero.position.x,hero.position.y+1.4,hero.position.z);const cp=Math.cos(T3.pitch);
  const want=new THREE.Vector3(tgt.x+Math.sin(T3.yaw)*cp*T3.dist,tgt.y+Math.sin(T3.pitch)*T3.dist,tgt.z+Math.cos(T3.yaw)*cp*T3.dist);
  const gh=t3Height(want.x,want.z)+1.2;if(want.y<gh)want.y=gh;
  if(!T3.camInit){T3.cam.position.copy(want);T3.camInit=true;}else T3.cam.position.lerp(want,Math.min(1,dt*8));T3.cam.lookAt(tgt);
  T3.sun.position.set(hero.position.x+40,70,hero.position.z+25);T3.sun.target.position.set(hero.position.x,0,hero.position.z);
  R.render(T3.scene,T3.cam);
  // 이름표
  const v=new THREE.Vector3();for(const B of T3.blds){v.set(B.grp.position.x,B.grp.position.y+B.top,B.grp.position.z);const dd=v.distanceTo(T3.cam.position);v.project(T3.cam);
    if(v.z>1||dd>110){B.el.style.display='none';continue;}B.el.style.display='';B.el.style.left=((v.x+1)/2*W)+'px';B.el.style.top=((1-v.y)/2*H)+'px';B.el.classList.toggle('near',B===near);}
  v.set(hero.position.x,hero.position.y+2.25,hero.position.z);v.project(T3.cam);T3.meLab.style.left=((v.x+1)/2*W)+'px';T3.meLab.style.top=((1-v.y)/2*H)+'px';}
function t3Collide(p,r){for(const c of T3.col){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>0.001){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m;}}
  const lim=300;p.x=clamp(p.x,-lim,lim);p.z=clamp(p.z,-lim,lim);if(T3.cur&&T3.cur.port&&p.x>T3.cur.seaX-1)p.x=T3.cur.seaX-1;
  if(T3.wallR){const R=T3.wallR;for(const s of[-1,1]){if(Math.abs(p.z-s*R)<1.3&&Math.abs(p.x)>6&&Math.abs(p.x)<R+1)p.z=s*R+(p.z>s*R?1.3:-1.3);if(!(T3.cur.port&&s>0)&&Math.abs(p.x-s*R)<1.3&&Math.abs(p.z)>6&&Math.abs(p.z)<R+1)p.x=s*R+(p.x>s*R?1.3:-1.3);}}
  if(t3Height(p.x,p.z)>14){/* 너무 가파른 산은 못 오른다 */const a=Math.atan2(p.z,p.x);p.x-=Math.cos(a)*0.3;p.z-=Math.sin(a)*0.3;}}

/* ---------- 2D 화면과 연결 ---------- */
function t3Show(){if(T3.cv.style.display==='none'||!T3.cv.style.display){T3.cv.style.display='block';}T3.lab.style.display='';T3.hud.style.display='';}
function t3Hide(){if(!T3.cv)return;T3.cv.style.display='none';T3.lab.style.display='none';T3.hud.style.display='none';T3.keys={};}
// 마을은 항상 2D (3D 모델은 전투용으로만 미리 불러 둔다)
{const _dt=drawTown;drawTown=function(cv,G,UIST,t){if(view3d()&&T3.st==='idle')t3Load();t3Hide();_dt(cv,G,UIST,t);};}
{const _dm=drawMap;drawMap=function(){t3Hide();return _dm.apply(this,arguments);};}
// 설정: 3D 화면 켜고 끄기
{const _sw=settingsWin;settingsWin=function(){_sw();const body=document.querySelector('#win .win-body');if(!body)return;const d=document.createElement('div');d.innerHTML=`<h4>화면</h4><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="st-3d"${view3d()?' checked':''}> 3D 전장 (기본은 디오라마 그림 2D 전투)</label>`;
  const cb=document.getElementById('st-cheatbox');body.insertBefore(d,cb||null);d.querySelector('#st-3d').addEventListener('change',e=>{if(!G.settings)G.settings={};G.settings.view3d=e.target.checked;T3.key=null;toast(e.target.checked?'3D 전장 켬':'2D 전투로 돌아감');});};}
// 미리 불러오기
setTimeout(()=>{try{if(view3d())t3Load();}catch(e){}},300);
