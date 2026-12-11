/* 조선 총대장 — 믹사모 뼈대 3D 모델 (TRELLIS 원형 + Mixamo 자동 리깅)
   buildGeneralGLB(url,{envMap},cb) → cb({group,meshes,update(dt,state,opts)})
   좌표: 미터, 얼굴 +z, 발바닥 y=0. 동작: idle/walk/run/slash/slash2/cast/roar */
(function(){
const T=THREE;
function glaive(){const g=new T.Group();
  const wood=new T.MeshStandardMaterial({color:0x4a2a18,roughness:.7});
  const steel=new T.MeshStandardMaterial({color:0xdfe4ea,metalness:.9,roughness:.22});
  const gold=new T.MeshStandardMaterial({color:0xc9a040,metalness:.8,roughness:.35});
  const sh=new T.Mesh(new T.CylinderGeometry(.018,.021,1.7,8),wood);sh.position.y=.35;g.add(sh);
  const sp=new T.Shape();sp.moveTo(0,0);sp.quadraticCurveTo(.1,.26,.035,.58);sp.lineTo(-.008,.52);sp.quadraticCurveTo(.035,.26,-.04,0);sp.lineTo(0,0);
  const bl=new T.Mesh(new T.ExtrudeGeometry(sp,{depth:.007,bevelEnabled:false}),steel);bl.position.set(0,1.2,-.0035);g.add(bl);
  const gu=new T.Mesh(new T.CylinderGeometry(.042,.042,.03,10),gold);gu.position.y=1.2;g.add(gu);
  const tas=new T.Mesh(new T.ConeGeometry(.035,.14,8),new T.MeshStandardMaterial({color:0xaa1010,roughness:.9}));tas.position.y=1.11;tas.rotation.x=Math.PI;g.add(tas);
  const pm=new T.Mesh(new T.SphereGeometry(.026,8,6),gold);pm.position.y=-.5;g.add(pm);
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
function sword(){const g=new T.Group();const steel=new T.MeshStandardMaterial({color:0xdfe4ea,metalness:.9,roughness:.22}),wood=new T.MeshStandardMaterial({color:0x2a1a10,roughness:.7}),gold=new T.MeshStandardMaterial({color:0xc9a040,metalness:.8,roughness:.35});
  const sp=new T.Shape();sp.moveTo(0,0);sp.lineTo(.03,0);sp.quadraticCurveTo(.05,.5,.0,.95);sp.quadraticCurveTo(.01,.5,-.012,0);sp.lineTo(0,0);const bl=new T.Mesh(new T.ExtrudeGeometry(sp,{depth:.006,bevelEnabled:false}),steel);bl.position.set(0,.12,-.003);g.add(bl);
  const gu=new T.Mesh(new T.CylinderGeometry(.05,.05,.015,12),gold);gu.position.y=.11;g.add(gu);const hd=new T.Mesh(new T.CylinderGeometry(.018,.02,.24,8),wood);hd.position.y=-.02;g.add(hd);g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
function spear(){const g=new T.Group();const wood=new T.MeshStandardMaterial({color:0x5a3a20,roughness:.7}),steel=new T.MeshStandardMaterial({color:0xdfe4ea,metalness:.9,roughness:.22});
  const sh=new T.Mesh(new T.CylinderGeometry(.017,.02,2.3,8),wood);sh.position.y=.45;g.add(sh);const tip=new T.Mesh(new T.ConeGeometry(.035,.32,4),steel);tip.position.y=1.76;g.add(tip);
  const tas=new T.Mesh(new T.ConeGeometry(.04,.16,8),new T.MeshStandardMaterial({color:0xaa1010,roughness:.9}));tas.position.y=1.55;tas.rotation.x=Math.PI;g.add(tas);g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
function bow(){const g=new T.Group();const horn=new T.MeshStandardMaterial({color:0x3a2412,roughness:.5}),str=new T.MeshBasicMaterial({color:0xeee8d8});
  const r=.5,A=Math.PI*0.62;const m=new T.Mesh(new T.TorusGeometry(r,.016,6,24,A),horn);m.rotation.z=-A/2;m.position.x=-r;g.add(m); // 줌통(손잡이)이 손에 오게
  const sx=r*Math.cos(A/2)-r,sy=r*Math.sin(A/2);const s=new T.Mesh(new T.CylinderGeometry(.004,.004,sy*2,4),str);s.position.x=sx;g.add(s);
  const grip=new T.Mesh(new T.CylinderGeometry(.022,.022,.12,8),new T.MeshStandardMaterial({color:0x7a1010,roughness:.8}));g.add(grip);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
function gauntlet(){const g=new T.Group();const iron=new T.MeshStandardMaterial({color:0x3a3a3e,metalness:.75,roughness:.35}),lea=new T.MeshStandardMaterial({color:0x5a3018,roughness:.8}),brass=new T.MeshStandardMaterial({color:0xc9a040,metalness:.8,roughness:.3});
  const cuff=new T.Mesh(new T.CylinderGeometry(.055,.05,.16,10),lea);cuff.position.y=-.06;g.add(cuff);
  const knk=new T.Mesh(new T.BoxGeometry(.11,.05,.08),iron);knk.position.y=.05;g.add(knk);
  for(let q=0;q<4;q++){const sp=new T.Mesh(new T.ConeGeometry(.012,.05,6),brass);sp.position.set(-.04+q*.027,.1,0);g.add(sp);}
  for(let q=0;q<3;q++){const b=new T.Mesh(new T.TorusGeometry(.053,.006,6,14),brass);b.rotation.x=Math.PI/2;b.position.y=-.12+q*.05;g.add(b);}
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
function fan(){const g=new T.Group();const paper=new T.MeshStandardMaterial({color:0xefe4c8,roughness:.85,side:T.DoubleSide}),rib=new T.MeshStandardMaterial({color:0x5a3a20,roughness:.6}),red=new T.MeshStandardMaterial({color:0xb02828,roughness:.7,side:T.DoubleSide});
  const leaf=new T.Mesh(new T.RingGeometry(.16,.46,24,1,Math.PI*0.18,Math.PI*0.64),paper);leaf.position.y=.02;g.add(leaf);
  const band=new T.Mesh(new T.RingGeometry(.40,.46,24,1,Math.PI*0.18,Math.PI*0.64),red);band.position.set(0,.02,.002);g.add(band);
  for(let q=0;q<11;q++){const a=Math.PI*0.18+q*(Math.PI*0.64/10);const r=new T.Mesh(new T.BoxGeometry(.008,.46,.006),rib);r.position.set(Math.cos(a)*.23,.02+Math.sin(a)*.23,-.004);r.rotation.z=a-Math.PI/2;g.add(r);}
  const piv=new T.Mesh(new T.CylinderGeometry(.012,.012,.03,8),new T.MeshStandardMaterial({color:0xc9a040,metalness:.8,roughness:.35}));piv.rotation.x=Math.PI/2;g.add(piv);
  const tas=new T.Mesh(new T.ConeGeometry(.02,.12,6),red);tas.position.y=-.08;tas.rotation.x=Math.PI;g.add(tas);
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
function gun(){const g=new T.Group();const wood=new T.MeshStandardMaterial({color:0x4a2a14,roughness:.6}),iron=new T.MeshStandardMaterial({color:0x2a2a2a,metalness:.7,roughness:.4});
  const st=new T.Mesh(new T.BoxGeometry(.05,.55,.07),wood);st.position.y=-.05;g.add(st);const br=new T.Mesh(new T.CylinderGeometry(.016,.018,.95,8),iron);br.position.set(0,.65,.01);g.add(br);
  const lock=new T.Mesh(new T.BoxGeometry(.03,.08,.04),new T.MeshStandardMaterial({color:0xb08a40,metalness:.7,roughness:.4}));lock.position.set(.03,.18,0);g.add(lock);g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
function katana(){const g=new T.Group();const steel=new T.MeshStandardMaterial({color:0xeef2f8,metalness:.35,roughness:.2,emissive:0x202630}),ito=new T.MeshStandardMaterial({color:0x1a1a1e,roughness:.8}),iron=new T.MeshStandardMaterial({color:0x2a2a2c,metalness:.6,roughness:.45}),gold=new T.MeshStandardMaterial({color:0xc9a040,metalness:.8,roughness:.35});
  const sp=new T.Shape();sp.moveTo(-.014,0);sp.lineTo(.016,0);sp.quadraticCurveTo(.05,.55,.0,1.0);sp.quadraticCurveTo(.03,.55,-.014,0);// 휘어진 칼날(길이 1m)
  const bl=new T.Mesh(new T.ExtrudeGeometry(sp,{depth:.005,bevelEnabled:false}),steel);bl.position.set(0,.03,-.0025);g.add(bl);
  const tb=new T.Mesh(new T.CylinderGeometry(.045,.045,.012,14),iron);tb.position.y=.025;g.add(tb);const hb=new T.Mesh(new T.CylinderGeometry(.019,.017,.03,8),gold);hb.position.y=.04;g.add(hb);
  const hd=new T.Mesh(new T.CylinderGeometry(.016,.018,.27,8),ito);hd.position.y=-.12;g.add(hd);const kj=new T.Mesh(new T.CylinderGeometry(.019,.019,.02,8),gold);kj.position.y=-.26;g.add(kj);
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
function saya(){const g=new T.Group();const lac=new T.MeshStandardMaterial({color:0x1c1210,roughness:.35,metalness:.1}),cord=new T.MeshStandardMaterial({color:0x7a1414,roughness:.8});
  const c=new T.Mesh(new T.CylinderGeometry(.022,.018,1.02,8),lac);c.scale.z=.55;c.position.y=.53;g.add(c);const kr=new T.Mesh(new T.TorusGeometry(.024,.006,6,10),cord);kr.position.y=.2;kr.rotation.x=Math.PI/2;g.add(kr);
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
window.buildGeneralGLB=function(url,opts,cb){
  new T.GLTFLoader().load(url,g=>{
    const group=new T.Group(),root=g.scene;group.add(root);const meshes=[];
    root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false;meshes.push(m);if(opts&&opts.envMap)m.material.envMap=opts.envMap;}});
    const B={};root.traverse(b=>{if(b.isBone)B[b.name.replace(/^mixamorig:?/,'')]=b;});
    const mx=new T.AnimationMixer(root),A={};
    g.animations.forEach(c=>{A[c.name]=mx.clipAction(c);});
    for(const n of ['slash','slash2','cast','roar'])if(A[n]){A[n].setLoop(T.LoopOnce);A[n].clampWhenFinished=true;}
    // 월도: 오른손에 쥐고, 도술 때는 등에 멘다
    const W=new T.Group(),hold=new T.Group(),back=new T.Group();W.add(glaive());hold.add(W);
    const hs=B.RightHand?1/B.RightHand.getWorldScale(new T.Vector3()).x:1;
    hold.rotation.set(0,0,-Math.PI/2);hold.scale.setScalar(hs);W.position.y=-0.2;
    if(B.RightHand)B.RightHand.add(hold);
    const holdL=new T.Group();holdL.rotation.set(0,0,Math.PI/2);holdL.scale.setScalar(hs);if(B.LeftHand)B.LeftHand.add(holdL);let wk='glaive',shootT=0;
    const sp=B.Spine2||B.Spine1;if(sp){sp.add(back);back.scale.setScalar(hs);back.position.set(0,0,-0.18/ (hs||1)*hs);back.rotation.set(0,0,0.55);}
    const QA=new T.Quaternion(),EA=new T.Euler(),QB=new T.Quaternion(),QC=new T.Quaternion(),VA=new T.Vector3(),V1=new T.Vector3(),V2=new T.Vector3();
    function aim(b,c,dir){b.updateWorldMatrix(true,false);c.updateWorldMatrix(true,false);b.getWorldPosition(V1);c.getWorldPosition(V2);V2.sub(V1).normalize();
      QA.setFromUnitVectors(V2,dir);b.getWorldQuaternion(QC);QA.multiply(QC);b.parent.getWorldQuaternion(QC);QC.invert();b.quaternion.copy(QC.multiply(QA));b.updateWorldMatrix(false,true);}let base='idle',cur=null,one=null,flip=0,onBack=false;
    function fadeTo(n,d){const a=A[n];if(!a||cur===a)return;a.reset().setEffectiveWeight(1).play();if(cur)cur.crossFadeTo(a,d,false);cur=a;}
    mx.addEventListener('finished',e=>{if(one&&e.action===A[one]){one=null;fadeTo(base,0.18);}});
    fadeTo('idle',0);

    // ===== 발도(拔刀): 왼손으로 칼집을 잡고 엄지로 코등이를 밀며(고이구치), 오른손이 칼자루를 쥐고 몸을 낮췄다가
    //       칼집을 뒤로 당기며(사야비키) 칼을 뽑는 그 동작 그대로 앞을 가로로 벤다(누키쓰케) =====
    const SAYA=new T.Group();SAYA.add(saya());group.add(SAYA);SAYA.visible=false;const SV=new T.Vector3(),SQ=new T.Quaternion(),UP=new T.Vector3(0,1,0),D1=new T.Vector3(),D2=new T.Vector3();
    const lerpV=(a,b,k)=>VA.set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k).normalize();
    const ez=k=>k<0?0:k>1?1:k*k*(3-2*k);
    // 몸 기준 방향(앞 +z, 몸의 왼쪽 +x)
    const BP={ready:{ra:[0.35,-0.55,0.75],rf:[0.85,-0.35,0.35],la:[0.45,-0.85,-0.1],lf:[0.15,-0.25,0.95],tw:0.4,lean:0.1},
              mid:{ra:[0.05,-0.6,0.8],rf:[-0.05,-0.25,0.97],la:[0.4,-0.85,-0.3],lf:[0.3,-0.5,-0.8],tw:0.0,lean:0.08},
              cut:{ra:[-0.7,-0.68,0.2],rf:[-0.97,-0.1,0.2],la:[0.3,-0.85,-0.45],lf:[0.35,-0.6,-0.7],tw:-0.55,lean:0.06}};
    const path3=(a,b,c,k)=>k<0.5?lerpV(a,b,k*2).clone():lerpV(b,c,(k-0.5)*2).clone();
    function sheath(){group.updateMatrixWorld(true);const hp=B.Hips;if(!hp)return;hp.getWorldPosition(SV);group.worldToLocal(SV);
      SAYA.position.set(SV.x+0.17,SV.y-0.02,SV.z+0.12);SAYA.quaternion.setFromUnitVectors(UP,D1.set(0.08,-0.32,-1).normalize());}// 칼끝(위로 자란 y)이 뒤쪽 아래로
    function bladeTo(dir,hand){// 칼을 오른손에 쥐고 칼끝이 dir(몸 기준)을 향하게
      if(W.parent!==hold){hold.add(W);}W.position.set(0,0,0);group.updateMatrixWorld(true);const gq=group.getWorldQuaternion(QB);
      D2.copy(dir).applyQuaternion(gq);QA.setFromUnitVectors(UP,D2);hold.updateWorldMatrix(true,false);hold.getWorldQuaternion(QC);QC.invert();W.quaternion.copy(QC.multiply(QA));}
    function inSaya(){if(W.parent!==SAYA)SAYA.add(W);W.position.set(0,0.06,0);W.quaternion.identity();}// 칼자루만 칼집 밖(앞쪽 위)에 남는다
    function batto(p){group.updateMatrixWorld(true);const gq=group.getWorldQuaternion(QB);const ar=B.RightArm,fa=B.RightForeArm,hd=B.RightHand,la=B.LeftArm,lf=B.LeftForeArm,lh=B.LeftHand;
      // p: 0~0.4 손을 가져가 자세를 낮춤 · 0.4~0.62 뽑아 베기 · 0.62~0.85 벤 자세 그대로(잔심) · 0.85~1 풀기
      const k=p<0.4?0:ez((p-0.4)/0.22),rel=p>0.85?ez((p-0.85)/0.15):0,w=p<0.4?ez(p/0.25):1-rel;
      const A=BP.ready,M=BP.mid,C=BP.cut;const k3=(a,b,c)=>k<0.5?a+(b-a)*k*2:b+(c-b)*(k-0.5)*2;const tw=k3(A.tw,M.tw,C.tw)*w,lean=k3(A.lean,M.lean,C.lean)*w;
      const s1=B.Spine1||B.Spine;if(s1){s1.quaternion.premultiply(QA.setFromEuler(EA.set(lean*0.6,tw*0.6,0)));}const s2=B.Spine2;if(s2)s2.quaternion.premultiply(QA.setFromEuler(EA.set(lean*0.4,tw*0.4,0)));
      for(const sd of ['Left','Right']){const th=B[sd+'UpLeg'],lg=B[sd+'Leg'],ft=B[sd+'Foot'];// 오른발을 앞에 두고 두 무릎을 굽혀 몸을 낮춘다(발바닥은 땅에)
        const tA=sd==='Right'?-0.38:0.12,kA=sd==='Right'?0.62:0.5;
        if(th)th.quaternion.premultiply(QA.setFromEuler(EA.set(tA*w,0,0)));if(lg)lg.quaternion.premultiply(QA.setFromEuler(EA.set(kA*w,0,0)));if(ft)ft.quaternion.premultiply(QA.setFromEuler(EA.set(-(tA+kA)*0.6*w,0,0)));}
      root.position.y=-0.09*w;
      group.updateMatrixWorld(true);
      const mix=n=>{const v=path3(A[n],M[n],C[n],k);const r=lerpV([0,-1,0.15],v.toArray(),w);return r.clone().applyQuaternion(gq);};
      if(ar&&fa&&hd){aim(ar,fa,mix('ra'));aim(fa,hd,mix('rf'));}
      if(la&&lf&&lh){aim(la,lf,mix('la'));aim(lf,lh,mix('lf'));}
      sheath();
      if(p<0.42||rel>=0.99)inSaya();else{// 뽑는 순간: 칼끝이 왼쪽 앞에서 오른쪽 앞으로 가로질러 간다
        const kk=ez((p-0.42)/0.2);bladeTo(path3([0.85,-0.05,0.5],[0.05,0.0,1],[-1,0.02,0.1],kk),hd);}
      SAYA.quaternion.premultiply(QA.setFromAxisAngle(D1.set(0,1,0),0));if(k>0&&k<1){SAYA.position.z-=0.12*Math.sin(k*Math.PI);}}// 사야비키: 칼집을 뒤로 당긴다

    // ===== 예도(銳刀, 무예도보통지): 상단 → 내려베기 → 허리 가로베기 → 머리 위 가로막기 → 깊이 찌르기 → 허리 갈무리 → 올려베기 를 쉬지 않고 잇는다 =====
    const YK=[// ra/rf 오른팔, la/lf 왼팔(두 손으로 쥘 때는 오른손 쪽으로), bl 칼끝 방향, tw 몸 비틀기, ln 숙임, lg 앞굽이 깊이 (몸 기준: 앞 +z, 왼쪽 +x)
      {n:'상단',ra:[-0.3,0.75,0.4],rf:[0.15,0.9,0.15],la:[0.35,0.7,0.4],lf:[-0.2,0.9,0.15],bl:[0.05,0.55,-0.85],tw:0,ln:-0.05,lg:0.25},
      {n:'내려베기',ra:[-0.15,-0.45,0.9],rf:[0.02,-0.55,0.85],la:[0.25,-0.45,0.85],lf:[-0.08,-0.55,0.85],bl:[0,-0.42,0.9],tw:0.05,ln:0.28,lg:0.9},
      {n:'가로베기',ra:[-0.85,-0.35,0.4],rf:[-0.97,-0.1,0.2],la:[0.15,-0.55,0.8],lf:[-0.4,-0.3,0.85],bl:[-0.97,0.02,0.25],tw:-0.55,ln:0.1,lg:0.75},
      {n:'가로막기',ra:[-0.45,0.85,0.25],rf:[0.35,0.92,0.1],la:[0.45,0.85,0.25],lf:[-0.35,0.92,0.1],bl:[0.97,0.18,0.12],tw:0.1,ln:-0.08,lg:0.35},
      {n:'찌르기',ra:[-0.12,-0.25,0.96],rf:[0,-0.12,1],la:[0.22,-0.32,0.92],lf:[-0.02,-0.12,1],bl:[0,-0.1,1],tw:0.15,ln:0.38,lg:1.0},
      {n:'갈무리',ra:[-0.35,-0.9,-0.1],rf:[0.1,-0.45,0.9],la:[0.3,-0.85,0.3],lf:[-0.3,-0.5,0.8],bl:[-0.25,-0.35,-0.9],tw:0.5,ln:0.05,lg:0.3},
      {n:'올려베기',ra:[-0.55,0.6,0.6],rf:[-0.6,0.72,0.35],la:[0.05,0.5,0.85],lf:[-0.45,0.65,0.6],bl:[-0.45,0.8,0.4],tw:-0.35,ln:-0.05,lg:0.65}];
    const YSEG=0.46;
    function yedo(t){group.updateMatrixWorld(true);const gq=group.getWorldQuaternion(QB);
      const si=Math.floor(t/YSEG),lt=(t-si*YSEG)/YSEG;const A=YK[si%YK.length],Bk=YK[(si+1)%YK.length];
      const k=ez(Math.min(1,lt/0.42));// 앞 42% 동안 빠르게 치고, 나머지는 그 자세로 잠깐 머문다
      const w=Math.min(1,t/0.15);const L=(a,b)=>a+(b-a)*k;
      const tw=L(A.tw,Bk.tw)*w,ln=L(A.ln,Bk.ln)*w*0.45,lg=L(A.lg,Bk.lg)*w;
      const s1=B.Spine1||B.Spine;if(s1)s1.quaternion.premultiply(QA.setFromEuler(EA.set(ln*0.6,tw*0.6,0)));const s2=B.Spine2;if(s2)s2.quaternion.premultiply(QA.setFromEuler(EA.set(ln*0.4,tw*0.4,0)));
      const legs={Right:[-0.42,0.5],Left:[0.28,0.22]};
      for(const sd of ['Left','Right']){const th=B[sd+'UpLeg'],lgB=B[sd+'Leg'],ft=B[sd+'Foot'];const[a,b]=legs[sd];
        if(th)th.quaternion.premultiply(QA.setFromEuler(EA.set(a*lg,0,0)));if(lgB)lgB.quaternion.premultiply(QA.setFromEuler(EA.set(b*lg,0,0)));if(ft)ft.quaternion.premultiply(QA.setFromEuler(EA.set(-(a+b)*0.55*lg,0,0)));}
      root.position.y=-0.11*lg;group.updateMatrixWorld(true);
      const dir=n=>lerpV(A[n],Bk[n],k).clone().applyQuaternion(gq);
      const ar=B.RightArm,fa=B.RightForeArm,hd=B.RightHand,la=B.LeftArm,lf=B.LeftForeArm,lh=B.LeftHand;
      if(ar&&fa&&hd){aim(ar,fa,dir('ra'));aim(fa,hd,dir('rf'));}if(la&&lf&&lh){aim(la,lf,dir('la'));aim(lf,lh,dir('lf'));}
      sheath();SAYA.position.z+=0;bladeTo(lerpV(A.bl,Bk.bl,k).clone(),hd);}
    const piv=new T.Group();group.add(piv);let tw=false,qb=null;
    function wpn(toBack){if(tw)return;if(toBack===onBack)return;onBack=toBack;if(toBack){back.add(W);W.position.set(0,-0.55,0);W.rotation.set(0,0,0);}else if(wk==='bow'){holdL.add(W);W.position.set(0,0,0);W.rotation.set(0,Math.PI/2,0);}else{hold.add(W);W.position.set(0,wk==='gun'?-0.05:-0.2,0);W.rotation.set(0,0,0);}}
    function update(dt,state,o){o=o||{};if(o.twirl!=null){o.attack=0;o.cast=0;o.roar=0;}
      if(o.twirl==null&&tw){tw=false;onBack=!onBack;wpn(!onBack);}
      const ranged=wk==='bow'||wk==='gun';if(ranged&&o.attack){shootT=wk==='bow'?0.45:0.4;o.attack=0;}if(ranged&&o.twirl!=null)o.twirl=undefined;shootT=Math.max(0,shootT-dt);
      if(wk==='katana'&&o.attack&&o.batto==null){qb=0;o.attack=0;}
      if(o.attack&&(!one||one==='roar')){one=(flip++&1)?'slash2':'slash';const a=A[one];a.timeScale=1.5;a.reset();fadeTo(one,0.08);}
      else if(o.play&&A[o.play]&&one!==o.play){one=o.play;const a=A[one];a.setLoop(T.LoopOnce);a.clampWhenFinished=true;a.timeScale=o.playRate||1.3;a.reset();fadeTo(one,0.1);}
      else if(o.cast&&one!=='cast'){one='cast';A.cast.timeScale=1.8;A.cast.reset();fadeTo('cast',0.12);}
      else if(o.roar&&!one){one='roar';A.roar.timeScale=1.3;A.roar.reset();fadeTo('roar',0.15);}
      base=o.mounted?'idle':(A[state]?state:'idle');
      if(!one)fadeTo(base,0.25);
      wpn(one==='cast'||(o.ape&&!one&&shootT<=0));
      mx.update(dt);root.position.y=0;
      if(wk==='katana'&&qb!=null&&o.batto==null){qb+=dt;const QT=0.5;if(qb>=QT)qb=null;else o.batto=0.34+0.66*(qb/QT);}
      if(wk==='katana'&&o.yedo!=null){yedo(o.yedo);}
      else if(wk==='katana'){if(o.batto!=null)batto(o.batto);else{sheath();inSaya();}if(one==='slash'||one==='slash2'||(o.drawn)){bladeTo(VA.set(0,0.2,1).normalize().clone(),B.RightHand);if(W.parent===hold){W.quaternion.identity();W.position.set(0,-0.05,0);}}}
      if(shootT>0&&!one){ // 활: 왼손을 앞으로 뻗고 오른손으로 시위를 당겼다 놓는다 · 조총: 어깨에 대고 겨눈다
        group.updateMatrixWorld(true);const gq=group.getWorldQuaternion(QB);const k=wk==='bow'?Math.min(1,(0.45-shootT)/0.3):1;
        const ar=B.RightArm,fa=B.RightForeArm,hd=B.RightHand,la=B.LeftArm,lf=B.LeftForeArm,lh=B.LeftHand;
        if(wk==='bow'){if(la&&lf&&lh){aim(la,lf,VA.set(0.12,0.12,1).normalize().applyQuaternion(gq));aim(lf,lh,VA.set(0.05,0.1,1).normalize().applyQuaternion(gq));}
          if(ar&&fa&&hd){const back=shootT>0.12?k:0.2;aim(ar,fa,VA.set(-0.55,0.12,0.6-1.35*back).normalize().applyQuaternion(gq));aim(fa,hd,VA.set(0.55,0.15,0.75).normalize().applyQuaternion(gq));}}
        else{if(ar&&fa&&hd){aim(ar,fa,VA.set(-0.35,-0.05,0.95).normalize().applyQuaternion(gq));aim(fa,hd,VA.set(0.15,0.05,1).normalize().applyQuaternion(gq));}
          if(la&&lf&&lh){aim(la,lf,VA.set(0.2,-0.1,1).normalize().applyQuaternion(gq));aim(lf,lh,VA.set(-0.2,0.08,1).normalize().applyQuaternion(gq));}
          // 총구를 앞으로: 총의 세로축(y)을 몸 정면(z)으로 눕힌다
          if(W.parent){W.parent.updateWorldMatrix(true,false);QA.setFromEuler(EA.set(Math.PI/2-0.06,0,0));QC.copy(gq).multiply(QA);W.parent.getWorldQuaternion(QB);QB.invert();W.quaternion.copy(QB.multiply(QC));W.position.set(0,-0.05,0);}}}
      else if(wk==='gun'&&W.parent===hold){W.quaternion.identity();}
      if(o.ape&&!one&&shootT<=0){ // 오토바이: 두 손을 하늘로 높이 들어 손잡이를 잡는다
        group.updateMatrixWorld(true);const gq=group.getWorldQuaternion(QB);
        for(const sd of ['Left','Right']){const sg=sd==='Left'?1:-1;const ar=B[sd+'Arm'],fa=B[sd+'ForeArm'],hd=B[sd+'Hand'];if(!ar||!fa||!hd)continue;
          aim(ar,fa,VA.set(sg*0.3,1,0.62).normalize().applyQuaternion(gq));aim(fa,hd,VA.set(sg*0.1,1,0.45).normalize().applyQuaternion(gq));}}
      if(o.twirl!=null&&!one){ // 마상 창무예: 말 위에 딱 붙어 앉아 창을 좌우로 원을 그리며 돌린다
        if(!tw){tw=true;piv.add(W);W.position.set(0,-0.35,0);W.rotation.set(0,0,0);}
        group.updateMatrixWorld(true);const gq=group.getWorldQuaternion(QB);const Tm=o.twirl,ph=Tm*Math.PI/0.75,side=Math.sin(ph)>=0?1:-1,bl=Math.min(1,Math.abs(Math.sin(ph))*3);
        const ar=B.RightArm,fa=B.RightForeArm,hd=B.RightHand,la=B.LeftArm,lf=B.LeftForeArm,lh=B.LeftHand;
        if(ar&&fa&&hd){aim(ar,fa,VA.set(side*0.85*bl+(1-bl)*0.1,0.25,0.55).normalize().applyQuaternion(gq));aim(fa,hd,VA.set(side*0.9*bl+(1-bl)*0.15,0.15,0.6).normalize().applyQuaternion(gq));}
        if(la&&lf&&lh){if(o.hang){aim(la,lf,VA.set(0.15,1,0.15).normalize().applyQuaternion(gq));aim(lf,lh,VA.set(0.05,1,0.2).normalize().applyQuaternion(gq));}else{aim(la,lf,VA.set(0.25,-0.6,0.5).normalize().applyQuaternion(gq));aim(lf,lh,VA.set(0.1,-0.3,0.9).normalize().applyQuaternion(gq));}}
        if(hd){hd.updateWorldMatrix(true,false);hd.getWorldPosition(V1);group.worldToLocal(V1);piv.position.copy(V1);}
        piv.rotation.set(Tm*15,0,0);piv.rotation.order='ZYX';piv.rotation.z=0;piv.rotation.y=side*0.25;}
      if(o.mounted&&!one){ // 말 위: 다리를 벌려 걸터앉기
        for(const s of ['Left','Right']){const sg=s==='Left'?1:-1;const th=B[s+'UpLeg'],lg=B[s+'Leg'];
          const P=window.MPOSE||[-1.4,0.35,-1.5];if(th){th.quaternion.premultiply(QA.setFromEuler(EA.set(P[0],0,sg*P[1])));}if(lg){lg.quaternion.premultiply(QA.setFromEuler(EA.set(P[2],0,0)));}}
      }
    }
    function setWeapon(k){wk=k;onBack=!onBack;wpn(!onBack);while(W.children.length)W.remove(W.children[0]);W.add(k==='gauntlet'?gauntlet():k==='fan'?fan():k==='katana'?katana():k==='spear'?spear():k==='sword'?sword():k==='bow'?bow():k==='gun'?gun():glaive());SAYA.visible=k==='katana';}
    cb({group,meshes,bones:B,update,actions:A,setWeapon});
  });
};
})();
