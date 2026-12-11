/* 조선 총대장 — 뼈대(Skeleton) + 스킨 메시, 코드로 만든 3D 모델
   buildGeneral() → {group, bones, update(dt,state,opts)}
   좌표: 미터, 얼굴은 +z, 발바닥 y=0 */
(function(){
const T=THREE;
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t;}
// 두정갑 천: 붉은 비단 + 금빛 두정(못) 격자
function dujeongTex(base,stud,trim){return canvasTex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=2){g.fillStyle=`rgba(0,0,0,${0.03+Math.random()*0.03})`;g.fillRect(0,y,w,1);}
  for(let y=16;y<h;y+=32)for(let x=(y/32|0)%2?16:0;x<w+16;x+=32){const r=g.createRadialGradient(x-2,y-2,1,x,y,6);r.addColorStop(0,'#fff6c8');r.addColorStop(0.4,stud);r.addColorStop(1,'#5a3a08');g.fillStyle=r;g.beginPath();g.arc(x,y,5.2,0,7);g.fill();}
  if(trim){g.fillStyle=trim;g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);}});}
function trimTex(){return canvasTex(256,64,(g,w,h)=>{g.fillStyle='#1d2f6b';g.fillRect(0,0,w,h);g.strokeStyle='#e0b850';g.lineWidth=3;g.strokeRect(3,3,w-6,h-6);
  for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x+4,h/2);g.lineTo(x+16,10);g.lineTo(x+28,h/2);g.lineTo(x+16,h-10);g.closePath();g.stroke();}});}
function faceTex(){return canvasTex(256,256,(g,w,h)=>{g.fillStyle='#e8b98f';g.fillRect(0,0,w,h);
  // 눈썹·눈·수염 (얼굴은 u 0.25~0.75 앞면)
  const cx=w*0.5;g.fillStyle='#1a1410';
  for(const s of[-1,1]){g.save();g.translate(cx+s*26,108);g.rotate(s*-0.28);g.fillRect(-17,-4,34,8);g.restore();
    g.fillStyle='#fff';g.beginPath();g.ellipse(cx+s*24,126,9,6,0,0,7);g.fill();g.fillStyle='#1a1410';g.beginPath();g.arc(cx+s*24,127,4.5,0,7);g.fill();}
  g.fillStyle='rgba(150,80,60,.35)';g.beginPath();g.ellipse(cx,150,6,10,0,0,7);g.fill();
  g.fillStyle='#16110d';g.beginPath();g.moveTo(cx-34,166);g.quadraticCurveTo(cx,152,cx+34,166);g.quadraticCurveTo(cx+40,180,cx+46,190);g.quadraticCurveTo(cx+20,174,cx,172);g.quadraticCurveTo(cx-20,174,cx-46,190);g.quadraticCurveTo(cx-40,180,cx-34,166);g.fill();
  g.beginPath();g.moveTo(cx-16,178);g.quadraticCurveTo(cx,240,cx+16,178);g.fill();});}

function smooth(a,b,x){const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);}

window.buildGeneral=function(opt={}){
  const group=new T.Group();
  // ---------- 뼈대 ----------
  const B={};const mk=(name,parent,x,y,z)=>{const b=new T.Bone();b.name=name;B[name]=b;b.userData.p=[x,y,z];if(parent){parent.add(b);const p=parent.userData.wp;b.position.set(x-p[0],y-p[1],z-p[2]);}else b.position.set(x,y,z);b.userData.wp=[x,y,z];return b;};
  const root=mk('root',null,0,0,0);
  const hips=mk('hips',root,0,1.0,0),spine=mk('spine',hips,0,1.16,0),chest=mk('chest',spine,0,1.34,0),neck=mk('neck',chest,0,1.56,0),head=mk('head',neck,0,1.66,0.01);
  const plume=mk('plume',head,0,2.08,-0.01);
  for(const s of[1,-1]){const L=s>0?'L':'R';
    const sh=mk('shoulder'+L,chest,s*0.12,1.50,0),ua=mk('upperArm'+L,sh,s*0.25,1.49,0),fa=mk('foreArm'+L,ua,s*0.33,1.20,0.0),hd=mk('hand'+L,fa,s*0.39,0.95,0.03);
    const th=mk('thigh'+L,hips,s*0.11,0.97,0),sn=mk('shin'+L,th,s*0.12,0.53,0.01),ft=mk('foot'+L,sn,s*0.12,0.09,0.02);}
  const c1=mk('cape1',chest,0,1.48,-0.17),c2=mk('cape2',c1,0,1.16,-0.24),c3=mk('cape3',c2,0,0.82,-0.29),c4=mk('cape4',c3,0,0.46,-0.33);
  const flapB=mk('flapB',head,0,1.66,-0.12);
  const boneList=Object.values(B);const BI={};boneList.forEach((b,i)=>BI[b.name]=i);
  root.updateMatrixWorld(true);const skeleton=new T.Skeleton(boneList);

  // ---------- 재질 ----------
  const env=opt.envMap||null;
  const M={
    coat:new T.MeshStandardMaterial({map:dujeongTex('#a3191c','#e7c25a','#1d2f6b'),roughness:0.75,metalness:0.05}),
    coatB:new T.MeshStandardMaterial({map:dujeongTex('#24356f','#e7c25a'),roughness:0.75,metalness:0.05}),
    trim:new T.MeshStandardMaterial({map:trimTex(),roughness:0.6}),
    gold:new T.MeshStandardMaterial({color:0xd9a93b,roughness:0.32,metalness:0.85,envMap:env}),
    steel:new T.MeshStandardMaterial({color:0x2c2f36,roughness:0.35,metalness:0.8,envMap:env}),
    lacq:new T.MeshStandardMaterial({color:0x14110f,roughness:0.25,metalness:0.3,envMap:env}),
    skin:new T.MeshStandardMaterial({color:0xffffff,map:faceTex(),roughness:0.7}),
    skinP:new T.MeshStandardMaterial({color:0xe8b98f,roughness:0.7}),
    plume:new T.MeshStandardMaterial({color:0xd01a1a,roughness:0.9}),
    pants:new T.MeshStandardMaterial({color:0x2a2f4a,roughness:0.85}),
    boot:new T.MeshStandardMaterial({color:0x111111,roughness:0.5,metalness:0.1}),
    sole:new T.MeshStandardMaterial({color:0xece6d6,roughness:0.8}),
    cape:new T.MeshStandardMaterial({color:0x5a0a0e,roughness:0.8,side:T.DoubleSide}),
    capeIn:new T.MeshStandardMaterial({color:0x2a0406,roughness:0.9,side:T.DoubleSide}),
    wood:new T.MeshStandardMaterial({color:0x5a2a14,roughness:0.5,metalness:0.1}),
    blade:new T.MeshStandardMaterial({color:0xd8dde4,roughness:0.18,metalness:1,envMap:env}),
    leather:new T.MeshStandardMaterial({color:0x3a2416,roughness:0.6}),
  };
  // ---------- 부품 → 스킨 지오메트리 ----------
  const parts={};// mat -> [geo]
  function add(mat,geo,bone,o={}){geo=geo.index?geo.toNonIndexed():geo;const n=geo.attributes.position.count;const si=new Uint16Array(n*4),sw=new Float32Array(n*4);const p=geo.attributes.position;
    for(let k=0;k<n;k++){const y=p.getY(k),z=p.getZ(k);let a=BI[bone],b=o.to?BI[o.to]:a,w=0;
      if(o.to){w=o.axis==='z'?smooth(o.y0,o.y1,-z):smooth(o.y0,o.y1,o.inv?y:-y);}
      if(o.fn){const r=o.fn(p.getX(k),y,z);a=BI[r[0]];b=BI[r[1]];w=r[2];}
      si[k*4]=a;si[k*4+1]=b;sw[k*4]=1-w;sw[k*4+1]=w;}
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
    (parts[mat]||(parts[mat]=[])).push(geo);return geo;}
  const at=(g,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g;};
  const lathe=(pts,seg=24)=>new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),seg);

  // 몸통 (두정갑 상의)
  add('coat',at(lathe([[0.001,0.96],[0.2,0.97],[0.215,1.06],[0.2,1.16],[0.235,1.32],[0.25,1.42],[0.22,1.5],[0.12,1.56],[0.06,1.58],[0.001,1.585]],28),0,0,0,0,0,0,1,1,0.78),'chest',{to:'hips',y0:-1.26,y1:-1.08});
  // 깃(목둘레 청색 띠) · 앞섶
  add('trim',at(new T.TorusGeometry(0.105,0.03,8,24),0,1.55,0.0,Math.PI/2,0,0,1,0.8,1),'chest');
  add('trim',at(new T.BoxGeometry(0.06,0.5,0.02),0.03,1.27,0.185,0,0,0),'chest');
  // 가슴 호심경(둥근 금속판)
  for(const s of[1,-1]){add('gold',at(new T.CylinderGeometry(0.055,0.055,0.018,24),s*0.095,1.43,0.2,Math.PI/2-0.15,0,0),'chest');add('steel',at(new T.CylinderGeometry(0.04,0.04,0.02,24),s*0.095,1.43,0.205,Math.PI/2-0.15,0,0),'chest');}
  // 허리띠 + 금 장식
  add('lacq',at(new T.TorusGeometry(0.215,0.035,8,32),0,1.0,0,Math.PI/2,0,0,1,0.8,1),'hips');
  add('gold',at(new T.BoxGeometry(0.12,0.08,0.03),0,1.0,0.18),'hips');
  // 갑옷 치마 (4폭, 허벅지 따라 움직임)
  const skirt=(thS,thL,mat,side)=>{const g=new T.CylinderGeometry(0.23,0.33,0.62,10,6,true,thS,thL);at(g,0,0.68,0,0,0,0,1,1,0.85);add(mat,g,'hips',{fn:(x,y,z)=>[ 'hips', side, smooth(0.95,0.5,y)*0.8 ]});};
  skirt(0.05,Math.PI/2-0.1,'coat','thighL');skirt(Math.PI/2+0.05,Math.PI/2-0.1,'coat','thighL');skirt(Math.PI+0.05,Math.PI/2-0.1,'coat','thighR');skirt(-Math.PI/2+0.05,Math.PI/2-0.1,'coat','thighR');
  // 치마 끝단
  for(let q=0;q<4;q++){const g=new T.CylinderGeometry(0.335,0.335,0.05,10,1,true,q*Math.PI/2+0.05,Math.PI/2-0.1);at(g,0,0.38,0,0,0,0,1,1,0.85);add('trim',g,'hips',{fn:()=>['hips',q<2?'thighL':'thighR',0.8]});}

  // 팔
  for(const s of[1,-1]){const L=s>0?'L':'R';
    // 견갑 (어깨 덮개, 층층 금테)
    for(let q=0;q<3;q++){const g=new T.SphereGeometry(0.16-q*0.01,16,10,0,Math.PI*2,0,Math.PI*0.5);at(g,s*(0.24+q*0.02),1.51-q*0.07,0,0,0,s*-(0.9+q*0.12),1,0.55,0.95);add(q===0?'gold':'coatB',g,'upperArm'+L);}
    // 소매
    add('coat',at(new T.CylinderGeometry(0.075,0.085,0.32,14),s*0.29,1.34,0,0,0,s*0.26),'upperArm'+L);
    add('coat',at(new T.CylinderGeometry(0.07,0.075,0.08,14),s*0.335,1.17,0.0,0,0,s*0.2),'foreArm'+L);
    // 비갑(팔목 보호대) 쇠
    add('steel',at(new T.CylinderGeometry(0.058,0.068,0.22,14),s*0.365,1.05,0.015,0,0,s*0.2),'foreArm'+L);
    for(const yy of[1.13,0.97])add('gold',at(new T.TorusGeometry(0.064,0.012,6,16),s*(0.355+(1.13-yy)*0.2),yy,0.015,Math.PI/2,0,s*0.2),'foreArm'+L);
    // 손 (가죽 장갑)
    add('leather',at(new T.SphereGeometry(0.06,12,10),s*0.395,0.93,0.035,0,0,0,0.85,1.15,1),'hand'+L);
    add('leather',at(new T.CapsuleGeometry?new T.CapsuleGeometry(0.022,0.05,4,8):new T.CylinderGeometry(0.022,0.022,0.08),s*0.37,0.92,0.08,0.6,0,0),'hand'+L);
    // 다리: 바지 + 목화(장화)
    add('pants',at(new T.CylinderGeometry(0.1,0.085,0.45,14),s*0.115,0.75,0),'thigh'+L,{to:'hips',y0:0.9,y1:0.99,inv:true});
    add('boot',at(new T.CylinderGeometry(0.075,0.068,0.42,14),s*0.12,0.3,0.01),'shin'+L);
    add('gold',at(new T.TorusGeometry(0.077,0.012,6,16),s*0.12,0.5,0.01,Math.PI/2),'shin'+L);
    add('boot',at(new T.SphereGeometry(0.08,14,10,0,Math.PI*2,0,Math.PI*0.55),s*0.12,0.05,0.06,0,0,0,0.95,0.9,1.7),'foot'+L);
    add('sole',at(new T.BoxGeometry(0.13,0.03,0.25),s*0.12,0.015,0.05),'foot'+L);}

  // 머리 (얼굴 텍스처)
  const hg=new T.SphereGeometry(0.135,28,20);hg.rotateY(-Math.PI/2);at(hg,0,1.73,0.015,0,0,0,0.95,1.08,1.0);add('skin',hg,'head');
  for(const s of[1,-1])add('skinP',at(new T.SphereGeometry(0.032,10,8),s*0.128,1.72,0.0,0,0,0,0.6,1,0.9),'head');
  // 투구: 쇠 돔 + 금테 + 챙 + 정수리 장식(삼지창) + 상모
  add('steel',at(new T.SphereGeometry(0.158,28,14,0,Math.PI*2,0,Math.PI*0.52),0,1.77,0.0,0,0,0,1,1.05,1.02),'head');
  for(let q=0;q<4;q++){const g=new T.TorusGeometry(0.163,0.009,6,24,Math.PI);g.scale(1,1.05,1.02);g.rotateY(q*Math.PI/4);g.translate(0,1.775,0);add('gold',g,'head');}
  add('gold',at(new T.TorusGeometry(0.157,0.016,8,32),0,1.79,0,Math.PI/2),'head');
  add('lacq',at(new T.CylinderGeometry(0.24,0.25,0.018,32),0,1.79,0.02),'head');
  add('gold',at(new T.TorusGeometry(0.245,0.009,6,40),0,1.795,0.02,Math.PI/2),'head');
  add('gold',at(new T.CylinderGeometry(0.035,0.06,0.07,16),0,1.95,0),'head');
  add('gold',at(new T.SphereGeometry(0.035,12,10),0,1.99,0),'head');
  add('gold',at(new T.ConeGeometry(0.014,0.14,8),0,2.09,0),'plume');
  for(const s of[1,-1]){add('gold',at(new T.ConeGeometry(0.009,0.07,6),s*0.03,2.06,0,0,0,s*-0.4),'plume');}
  // 상모(붉은 술): 가는 원뿔 다발
  for(let q=0;q<46;q++){const a=q/46*Math.PI*2+Math.random()*0.2,r=0.02+Math.random()*0.02,L=0.11+Math.random()*0.07,tl=0.22+Math.random()*0.25;const g=new T.ConeGeometry(0.014,L,5);g.rotateX(Math.PI);g.translate(0,-L/2,0);g.rotateZ(Math.cos(a)*tl);g.rotateX(-Math.sin(a)*tl);g.translate(Math.cos(a)*r,2.03,Math.sin(a)*r);add('plume',g,'plume');}
  add('plume',at(new T.SphereGeometry(0.05,12,8),0,2.01,0,0,0,0,1,0.7,1),'plume');
  // 이엄 (투구 뒤·옆으로 늘어진 목가리개, 두정 무늬)
  const flap=new T.CylinderGeometry(0.17,0.24,0.28,20,4,true,Math.PI*0.3,Math.PI*1.4);at(flap,0,1.64,-0.01,0,0,0,1,1,1);add('coatB',flap,'head',{fn:(x,y,z)=>['head','flapB',smooth(1.75,1.5,y)*0.7]});

  // 전포(망토): 등에 둘러 붙고 아래로 갈수록 넓어지며 주름이 진다
  const capeV=(u,t)=>{const hw=0.25+t*0.13;const x=u*hw;const y=1.49-t*1.06;const z=-0.12-0.11*(1-u*u)-t*0.1-Math.sin((u+1)*Math.PI*3.5)*0.022*(0.2+t)-(t>0.85?(t-0.85)*0.15:0);return[x,y,z];};
  const capeGeo=(u0,u1,t0,t1,nu,nt,dz)=>{const g=new T.PlaneGeometry(1,1,nu,nt);const p=g.attributes.position;for(let k=0;k<p.count;k++){const fu=p.getX(k)+0.5,ft=0.5-p.getY(k);const v=capeV(u0+(u1-u0)*fu,t0+(t1-t0)*ft);p.setXYZ(k,v[0],v[1],v[2]+(dz||0));}g.computeVertexNormals();return g;};
  const capeChain=['cape1','cape2','cape3','cape4'],ys=[1.48,1.16,0.82,0.46];
  const capeFn=(x,y,z)=>{if(y>=ys[0])return['cape1','cape1',0];for(let q=0;q<3;q++){if(y>=ys[q+1]){const w=(ys[q]-y)/(ys[q]-ys[q+1]);return[capeChain[q],capeChain[q+1],Math.max(0,Math.min(1,w))];}}return['cape4','cape4',0];};
  add('cape',capeGeo(-1,1,0,1,14,18,0),'cape1',{fn:capeFn});
  add('capeIn',capeGeo(-1,1,0,1,14,18,0.008),'cape1',{fn:capeFn});
  add('gold',capeGeo(-1,1,0.94,1,14,1,-0.004),'cape1',{fn:capeFn});
  for(const s2 of[-1,1])add('gold',capeGeo(s2>0?0.93:-1,s2>0?1:-0.93,0,0.94,1,16,-0.004),'cape1',{fn:capeFn});
  // 망토 고리 (어깨 금단추)
  for(const s2 of[1,-1])add('gold',at(new T.SphereGeometry(0.035,12,8),s2*0.2,1.5,-0.1),'chest');
  // ---------- 메시 묶기 ----------
  const meshes=[];
  for(const k in parts){const g=T.BufferGeometryUtils?T.BufferGeometryUtils.mergeBufferGeometries(parts[k]):mergeGeos(parts[k]);g.computeVertexNormals&&0;
    const m=new T.SkinnedMesh(g,M[k]);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;meshes.push(m);}
  group.add(root);for(const m of meshes){group.add(m);m.bind(skeleton,new T.Matrix4());}
  // 무기: 월도(언월도) — 오른손 뼈에 붙임
  const wpn=new T.Group();
  const shaft=new T.Mesh(new T.CylinderGeometry(0.022,0.026,2.15,10),M.wood);shaft.position.y=0.35;wpn.add(shaft);
  for(const yy of[-0.7,0.5,1.36]){const r=new T.Mesh(new T.CylinderGeometry(0.03,0.03,0.05,10),M.gold);r.position.y=yy;wpn.add(r);}
  const bs=new T.Shape();bs.moveTo(-0.03,0);bs.lineTo(0.05,0);bs.quadraticCurveTo(0.26,0.25,0.22,0.78);bs.quadraticCurveTo(0.12,0.62,0.02,0.5);bs.quadraticCurveTo(-0.06,0.3,-0.03,0.0);
  const bg=new T.ExtrudeGeometry(bs,{depth:0.012,bevelEnabled:true,bevelThickness:0.004,bevelSize:0.006,bevelSegments:2});bg.translate(0,0,-0.006);
  const blade=new T.Mesh(bg,M.blade);blade.position.set(0.0,1.42,0);blade.rotation.y=Math.PI/2;wpn.add(blade);
  const guard=new T.Mesh(new T.SphereGeometry(0.05,12,8),M.gold);guard.position.y=1.42;guard.scale.set(1,0.6,1);wpn.add(guard);
  for(let q=0;q<10;q++){const t=new T.Mesh(new T.ConeGeometry(0.008,0.2,4),M.plume);t.position.set(Math.cos(q)*0.03,1.33,Math.sin(q)*0.03);t.rotation.set(Math.PI+Math.cos(q)*0.25,0,Math.sin(q)*0.25);wpn.add(t);}
  const tip=new T.Mesh(new T.ConeGeometry(0.03,0.12,8),M.gold);tip.position.y=-0.75;tip.rotation.x=Math.PI;wpn.add(tip);
  wpn.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  const W_HAND={p:[-0.0,-0.04,0.03],r:[Math.PI/2,0,0]},W_BACK={p:[0.02,0.05,-0.24],r:[0.15,0,0.62]};let wAt='';const wPlace=at2=>{if(wAt===at2)return;wAt=at2;const P=at2==='back'?W_BACK:W_HAND;(at2==='back'?B.chest:B.handR).add(wpn);wpn.position.set(...P.p);wpn.rotation.set(...P.r);};wPlace('hand');
  // 허리 환도
  const sword=new T.Group();const sc=new T.Mesh(new T.BoxGeometry(0.035,0.7,0.02),M.lacq);sword.add(sc);const hilt=new T.Mesh(new T.CylinderGeometry(0.016,0.016,0.18,8),M.leather);hilt.position.y=0.44;sword.add(hilt);
  for(const yy of[0.35,-0.2]){const r=new T.Mesh(new T.BoxGeometry(0.045,0.03,0.03),M.gold);r.position.y=yy;sword.add(r);}
  B.hips.add(sword);sword.position.set(-0.22,-0.08,0.02);sword.rotation.set(0.25,0,-0.35);

  // ---------- 애니메이션 ----------
  const rest={};for(const b of boneList)rest[b.name]=b.quaternion.clone();
  const E=new T.Euler(),Q=new T.Quaternion();
  const rot=(n,x,y,z)=>{E.set(x,y,z);Q.setFromEuler(E);B[n].quaternion.copy(rest[n]).multiply(Q);};
  const st={t:0,cape:[0,0,0,0],atk:0,cast:0,roar:0,spd:0,mounted:false};
  // ---------- 손 고정 (2마디 IK) ----------
  const _v=[0,1,2,3,4,5,6].map(()=>new T.Vector3()),_q=new T.Quaternion(),_q2=new T.Quaternion(),_q3=new T.Quaternion();
  function aimBone(bone,from,to,w){// 뼈를 돌려 from→to 방향으로 (월드)
    const a=_v[5].copy(from).normalize(),b=_v[6].copy(to).normalize();if(a.lengthSq()<1e-8||b.lengthSq()<1e-8)return;
    _q.setFromUnitVectors(a,b);bone.getWorldQuaternion(_q2);_q.multiply(_q2);// 새 월드 회전
    bone.parent.getWorldQuaternion(_q3);_q3.invert().multiply(_q);if(w<1)bone.quaternion.slerp(_q3,w);else bone.quaternion.copy(_q3);bone.updateMatrixWorld(true);}
  function ik2(up,fo,ha,target,pole,w){if(w<=0.001)return;
    const S=up.getWorldPosition(_v[0]),E=fo.getWorldPosition(_v[1]),W=ha.getWorldPosition(_v[2]);
    const L1=S.distanceTo(E),L2=E.distanceTo(W);const D=_v[3].copy(target).sub(S);let d=D.length();d=Math.min(d,(L1+L2)*0.999);D.normalize();
    const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a));
    const P=_v[4].copy(pole).sub(_v[3].clone().multiplyScalar(pole.dot(_v[3])));P.normalize();
    const E2=_v[3].clone().multiplyScalar(a).add(P.multiplyScalar(h)).add(S);
    aimBone(up,E.clone().sub(S),E2.clone().sub(S),w);
    const E3=fo.getWorldPosition(new T.Vector3()),W3=ha.getWorldPosition(new T.Vector3());
    aimBone(fo,W3.sub(E3),target.clone().sub(E3),w);}
  const GRIP=new T.Vector3(0,-0.5,0),_t1=new T.Vector3(),_pole=new T.Vector3(),_cq=new T.Quaternion();
  function update(dt,state,o={}){st.t+=dt;const t=st.t;const s=state||'idle';
    st.spd+=((o.speed!=null?o.speed:(s==='run'?1:s==='walk'?0.45:0))-st.spd)*Math.min(1,dt*6);
    if(o.attack)st.atk=1;if(o.atkPhase!=null)st.atk=1-o.atkPhase;if(o.cast)st.cast=1;if(o.castPhase!=null)st.cast=1-o.castPhase;if(o.roar)st.roar=1;st.atk=Math.max(0,st.atk-dt*1.25);st.cast=Math.max(0,st.cast-dt*0.8);st.roar=Math.max(0,st.roar-dt*0.7);
    const sp=st.spd,ph=t*(6+sp*5),br=Math.sin(t*2)*0.02,mount=!!o.mounted;
    // 다리
    if(mount){rot('thighL',-1.1,0,-0.55);rot('thighR',-1.1,0,0.55);rot('shinL',1.4,0,0);rot('shinR',1.4,0,0);rot('footL',-0.3,0,0);rot('footR',-0.3,0,0);}
    else{const a=Math.sin(ph)*0.7*sp;rot('thighL',-a,0,0.03);rot('thighR',a,0,-0.03);rot('shinL',Math.max(0,Math.sin(ph-1.2))*1.1*sp+0.02,0,0);rot('shinR',Math.max(0,Math.sin(ph+Math.PI-1.2))*1.1*sp+0.02,0,0);rot('footL',0,0,0);rot('footR',0,0,0);}
    B.hips.position.y=1.0+(mount?0:Math.abs(Math.sin(ph))*0.05*sp-0.03*sp)+br*0.3;
    // 상체
    const atkP=st.atk>0?1-st.atk:0;// 0→1
    const sw=st.atk>0?(atkP<0.35?-atkP/0.35:Math.min(1,(atkP-0.35)/0.25)*2-1):0;// 들어올림 → 내려침
    rot('spine',0.08*sp+br+(st.atk>0?(atkP<0.4?-0.22*smooth(0,0.4,atkP):0.35*smooth(0.4,0.62,atkP)*(1-smooth(0.85,1,atkP))):0),Math.sin(ph)*0.08*sp,0);
    rot('chest',br-st.roar*0.35,0,0);
    rot('neck',0,0,0);rot('head',-0.05+st.roar*-0.35+Math.sin(t*0.7)*0.03,Math.sin(t*0.5)*0.12*(1-sp),0);
    // 팔: 오른손 = 월도
    const aL=Math.sin(ph+Math.PI)*0.5*sp;
    if(st.atk>0){// 두 손으로 월도를 머리 위로 들었다가 내려친다
      const up=atkP<0.4?smooth(0,0.4,atkP):1-smooth(0.4,0.62,atkP);const dn=smooth(0.4,0.62,atkP)*(1-smooth(0.85,1,atkP));
      const ax=-0.35-2.45*up+(-0.75)*dn*(1-up);
      const fa=-0.55-0.5*up,want=-1.2*Math.max(0,1-up-dn)-2.3*up+0.45*dn;
      rot('upperArmR',ax,0,0.42);rot('upperArmL',ax-0.05,0,-0.62);
      rot('foreArmR',fa,0,0);rot('foreArmL',fa-0.2,0,-0.15);
      rot('handR',want-ax-fa,0,0.25);rot('handL',0,0,0);}
    else if(st.cast>0){// 무기를 등에 메고 두 손을 하늘로 모은다
      const p=1-st.cast,c=smooth(0,0.22,p)*(1-smooth(0.82,1,p));
      rot('upperArmR',0.08*c-0.35*(1-c),0,-3.02*c-0.18*(1-c));rot('upperArmL',0.08*c+0.05*(1-c),0,3.02*c+0.2*(1-c));
      rot('foreArmR',-0.85*(1-c),0,-0.3*c);rot('foreArmL',-0.25*(1-c),0,0.3*c);
      rot('handR',0,0,-0.2*c);rot('handL',0,0,0.2*c);
      rot('head',-0.45*c,0,0);}
    else if(st.roar>0){const c=Math.min(1,st.roar*2);rot('upperArmR',-2.6*c-0.5*(1-c),0,-0.2);rot('foreArmR',-0.3,0,0);rot('handR',0.2,0,0);rot('upperArmL',-0.4*c,0,0.9*c+0.2);rot('foreArmL',-1.2*c,0,0);}
    else{rot('upperArmR',(mount?-0.6:-0.35)+aL*0.5+br,0,-0.18);rot('foreArmR',-0.85,0,0);rot('handR',0.15,0,0);rot('upperArmL',(mount?-0.5:0.05)-aL,0,0.2+br);rot('foreArmL',mount?-1.0:-0.25-sp*0.5,0,0);rot('handL',0,0,0);}
    wPlace(st.cast>0.08?'back':'hand');
    group.updateMatrixWorld(true);
    // 월도 두 손 잡기: 왼손을 자루의 아래쪽 잡는 자리에
    if(st.atk>0&&wAt==='hand'){const w=Math.min(1,st.atk*6,(1-st.atk)*8+0.0001)>0?Math.min(1,Math.min(st.atk,1-st.atk)*10):0;
      wpn.localToWorld(_t1.copy(GRIP));B.chest.getWorldQuaternion(_cq);_pole.set(0.9,-0.6,-0.4).applyQuaternion(_cq);ik2(B.upperArmL,B.foreArmL,B.handL,_t1,_pole,w);}
    // 도술: 두 손을 머리 위 한 점에 모은다
    if(st.cast>0){const p=1-st.cast,c=smooth(0,0.22,p)*(1-smooth(0.82,1,p));if(c>0.01){B.head.getWorldPosition(_t1);B.chest.getWorldQuaternion(_cq);const sc=group.scale.x;
      const up=new T.Vector3(0,0.34*sc,0.06*sc).applyQuaternion(_cq);const top=_t1.clone().add(up);
      for(const [L,sx] of [['L',1],['R',-1]]){const tg=top.clone().add(new T.Vector3(sx*0.035*sc,0,0).applyQuaternion(_cq));_pole.set(sx*1,0,-0.6).applyQuaternion(_cq);ik2(B['upperArm'+L],B['foreArm'+L],B['hand'+L],tg,_pole,c);}}}
    // 상모·이엄·망토: 2차 흔들림
    rot('plume',Math.sin(t*3.1)*0.08-sp*0.3,0,Math.sin(t*2.3)*0.1);rot('flapB',sp*0.25+Math.sin(t*2.6)*0.03,0,0);
    const wind=0.04+sp*0.32+(st.atk>0?0.1:0)+(mount?0.08:0);for(let q=0;q<4;q++){const target=wind*(0.25+q*0.2)+Math.sin(t*(2.0+q*0.7)-q*0.9)*(0.025+sp*0.06);st.cape[q]+=(target-st.cape[q])*Math.min(1,dt*(3.5-q*0.5));rot('cape'+(q+1),-st.cape[q]*(q===0?0.5:0.8),0,Math.sin(t*1.7+q)*0.03);}
  }
  update(0,'idle');
  return {group,bones:B,skeleton,meshes,update,materials:M,weapon:wpn};};

// BufferGeometryUtils 없을 때 쓸 간단 합치기
function mergeGeos(list){const keys=['position','normal','uv','skinIndex','skinWeight'];let n=0;for(const g of list)n+=g.attributes.position.count;const out=new T.BufferGeometry();
  for(const k of keys){const first=list[0].attributes[k];if(!first)continue;const isz=first.itemSize;const Arr=first.array.constructor;const arr=new Arr(n*isz);let o=0;
    for(const g of list){let a=g.attributes[k];if(!a){a={array:new Arr(g.attributes.position.count*isz)};}arr.set(a.array,o);o+=g.attributes.position.count*isz;}
    out.setAttribute(k,k==='skinIndex'?new T.Uint16BufferAttribute(arr,isz):new T.BufferAttribute(arr,isz));}
  return out;}
})();
