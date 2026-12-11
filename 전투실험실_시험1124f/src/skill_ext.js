
// ===== 빙결술·소환술 손보기 · 전차는 배치한 자리를 지킨다 =====
(function(){
const S=SKS;
// 서리파동: 대기 0.5초, 내 둘레 30m
S.cs_nova.cd=0.5;S.cs_nova.r=29;
// 눈보라: 내 앞 50m×50m를 4초 동안 덮는다
S.cs_blizzard.r=25;S.cs_blizzard.dur=4;
// 빙탄: 지금의 5배 크기, 적진 쪽으로 100m
S.cs_bolt.r=Math.max(S.cs_bolt.r,1)*3;
const SUS={orb:false,raven:false};window.SUSTAIN=SUS;
function enemyDir(h){let x=0,z=0,n=0;for(let k=0;k<NU;k++){if(ualive[k]&&uside[k]!==uside[h]&&!ucap[k]){x+=ux[k];z+=uz[k];n++;}}if(!n)return[Math.sin(uyaw[h]),Math.cos(uyaw[h])];const dx=x/n-ux[h],dz=z/n-uz[h],l=Math.hypot(dx,dz)||1;return[dx/l,dz/l];}
function bigBolt(p){if(!p)return;p.sp.scale.setScalar(6.5);p.r=Math.max(p.r||1.5,4);p.left=100;p.big=1;}
const _cs=castSkill;castSkill=function(i,id,x,z){const hero=i===heroIdx&&i>=0;
  if(hero&&(id==='cs_orb'||id==='su_raven')){const k=id==='cs_orb'?'orb':'raven';SUS[k]=!SUS[k];flash(`${SKS[id].n} — ${SUS[k]?'켰다 (다시 누르면 끈다 · 마나가 조금씩 든다)':'껐다'}`);scd(i)[id]=0.4;return true;}
  if(hero&&(id==='cs_nova')){x=ux[i];z=uz[i];}
  if(hero&&id==='cs_blizzard'&&arguments[4]!==true){const fx=Math.sin(uyaw[i]),fz=Math.cos(uyaw[i]);x=ux[i]+fx*25;z=uz[i]+fz*25;}
  if(hero&&id==='cs_bolt'){const d=Math.hypot(x-ux[i],z-uz[i]);if(d<5||!isFinite(d)){const e=enemyDir(i);x=ux[i]+e[0]*100;z=uz[i]+e[1]*100;}}
  const n0=PROJ.length;const r=_cs.call(this,i,id,x,z,...[].slice.call(arguments,4));
  if(hero&&id==='cs_bolt'&&PROJ.length>n0)bigBolt(PROJ[PROJ.length-1]);
  return r;};
// 빙륜(유지): 머리 위에서 빙탄을 계속 쏜다 · 까마귀떼(유지): 내 둘레 적을 계속 쫀다
let tO=0,tR=0;setInterval(()=>{try{const h=heroIdx;if(!running||paused||ended||h<0||!ualive[h]){return;}const now=performance.now();
  for(const k of ['orb','raven']){if(!SUS[k])continue;LMP[h]=mpOf(h)-(k==='orb'?1.6:1.2);if(LMP[h]<=0){LMP[h]=0;SUS[k]=false;flash((k==='orb'?'빙륜':'까마귀떼')+' — 마나가 떨어져 꺼졌다');}}
  if(SUS.orb&&now-tO>450){const t=nearestFoe(ux[h],uz[h],70,uside[h]);if(t>=0){tO=now;const s=SKS.cs_bolt;const oy=uy[h];addProj(h,ux[t],uz[t],{hid:'cs_bolt',dmg:skDmg(h,s)*0.8,r:3,col:hexOf(s.c),cs:s.c,slow:s.slow,spd:60});const p=PROJ[PROJ.length-1];p.sp.scale.setScalar(4);p.left=100;try{emit(ux[h],4.2,uz[h],0,1,0,0.4,1.2,'#bff0ff',0,0.5,0.6);}catch(e){}}}
  if(SUS.raven&&now-tR>1300){const t=nearestFoe(ux[h],uz[h],30,uside[h]);if(t>=0){tR=now;const sv=SRC;try{const L=LMP[h];_cs.call(null,h,'su_raven',ux[t],uz[t],true,true);LMP[h]=L;}catch(e){}SRC=sv;}}}catch(e){}},150);
{const _su=setup;setup=function(){SUS.orb=false;SUS.raven=false;return _su.apply(this,arguments);};}
// 늑대·호랑이·곰·사자·토우 같은 소환수는 총대장 둘레에 머물며 싸운다
// 전차·자주포·대포는 배치해 둔 자리를 지키며 쏜다
{const _of=window.ORDF;window.ORDF=function(i,j,wx,wz,want,dt,d){const t=utype[i],h=heroIdx;
  if((isB(t)||t===TY.GOLEM)&&h>=0&&ualive[h]&&uside[i]===uside[h]){const dh=Math.hypot(ux[h]-ux[i],uz[h]-uz[i]);const jh=j>=0?Math.hypot(ux[j]-ux[h],uz[j]-uz[h]):1e9;
    if(dh>14&&jh>16){const gx=ux[h]-ux[i],gz=uz[h]-uz[i],l=Math.hypot(gx,gz)||1;utgt[i]=-1;return[gx/l,gz/l,1];}}
  if((t===TY.TANK||t===TY.SPG||t===TY.CANNON)&&uslz[i]!==0&&!SIEGE){const gx=uslx[i]-ux[i],gz=uslz[i]-uz[i],gl=Math.hypot(gx,gz);if(gl>2)return[gx/gl,gz/gl,Math.min(1,gl/4)];return[wx,wz,0];}
  return _of?_of(i,j,wx,wz,want,dt,d):null;};}
})();
// ===== 한양 선조릉 축지링 — 직업이 달라 축지법을 못 배운 이도 T 키로 축지한다 =====
(function(){
Object.assign(RINGS,{
 chuk:{n:'축지링',d:'T 키 — 기술의 축지법과 똑같이 마우스 자리로 번개처럼 건너뛰고 등록한 기술을 잇달아 쏟는다 (100%) · 헬 한양 선조릉 10분의 1',p:50000000,tomb:'ghostH',lv:'hell'},
 chuk2:{n:'작은 축지링',d:'T 키 — 50% 확률로 축지한다 · 나이트메어 한양 선조릉 10분의 1',p:15000000,tomb:'ghostH',lv:'night'},
 chuk3:{n:'헌 축지링',d:'T 키 — 30% 확률로 축지한다 · 노말 한양 선조릉 10분의 1',p:5000000,tomb:'ghostH',lv:'normal'}});
const rOn=k=>!!(BAG.eq[k]&&BAG.rings[k]);
const chP=()=>rOn('chuk')?1:rOn('chuk2')?0.5:rOn('chuk3')?0.3:0;
let CD=0;
function chukji(){const h=heroIdx,P=chP();if(!P||!running||paused||ended||h<0||!ualive[h])return;const now=performance.now();
  if(now<CD){flash(`축지링 — ${((CD-now)/1000).toFixed(1)}초 뒤에 다시`);return;}
  let p=mouseGround();let dx=p[0]-ux[h],dz=p[1]-uz[h],d=Math.hypot(dx,dz);if(!isFinite(d)||d<1){dx=Math.sin(uyaw[h]);dz=Math.cos(uyaw[h]);d=1;p=[ux[h]+dx*30,uz[h]+dz*30];}
  if(d>60){p=[ux[h]+dx/d*60,uz[h]+dz/d*60];}
  if(P<1&&Math.random()>=P){CD=now+2500;flash('축지링 — 땅이 접히지 않았다 (빗나감)');try{burst(ux[h],1.2,uz[h],14,'#80b8ff',4,0.5,0.4);}catch(e){}return;}
  CD=now+6000;const c=scd(h),keep=c.ls_tele||0;c.ls_tele=0;const L=LMP[h];LMP[h]=Math.max(mpOf(h),999);
  try{castSkill(h,'ls_tele',p[0],p[1]);}catch(e){console.error(e);}LMP[h]=L;c.ls_tele=keep;flash('축지링 — 축지!');}
window.chukji=chukji;
addEventListener('keydown',e=>{if(e.repeat||e.code!=='KeyT')return;const tg=e.target;if(tg&&tg.tagName==='INPUT'&&tg.type!=='checkbox')return;if(chP()){e.preventDefault();chukji();}});
// 한양 선조릉은 응원링과 축지링을 따로따로 10분의 1 확률로 준다 (노말에서는 헌 축지링)
{const _lc=lootCalc;lootCalc=function(){const r=_lc.apply(this,arguments);try{if(FOE==='ghostH'&&r&&r.L){let won=false;for(let i=0;i<NU;i++)if(uside[i]===0&&ualive[i]){won=true;break;}
  const k={hell:'chuk',night:'chuk2',normal:'chuk3'}[DIF];if(k&&won&&!BAG.rings[k]&&!r.L['ring_'+k]&&Math.random()<0.1){r.L['ring_'+k]=1;setTimeout(()=>flash(`능의 귀신이 ${RINGS[k].n}을 떨구었다!`),3600);}}}catch(e){console.error(e);}return r;};}
{const o=document.querySelector('#o_foe option[value="ghostH"]');if(o)o.textContent='적: 귀신 — 한양 선조릉 (응원링·축지링)';}
})();
// ===== 헬: 귀신·악마의 피·마나 흡수 — 아군 전체를 노린다 (악마 10초마다 1/10, 귀신 10초마다 1/20 — 두 배로 올림) =====
(function(){const T={dem:0,gho:0};
const st=document.createElement('style');st.textContent=`#drainhud{position:fixed;left:50%;bottom:176px;transform:translateX(-50%);display:flex;gap:10px;pointer-events:none;z-index:40}
#drainhud .di{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s;background:rgba(0,0,0,.45);box-shadow:0 0 14px currentColor}
#drainhud .di.on{opacity:1;animation:dpulse .5s ease-in-out 4 alternate}#drainhud .di svg{width:30px;height:30px}
@keyframes dpulse{from{transform:scale(1)}to{transform:scale(1.22)}}`;document.head.appendChild(st);
const drop=c=>`<svg viewBox="0 0 24 24"><path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z" fill="${c}"/><path d="M8.5 15.5a3.5 3.5 0 0 0 3 3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
const hud=document.createElement('div');hud.id='drainhud';hud.innerHTML=`<div class="di" id="di_hp" style="color:#ff2a3a" title="피를 빨렸다">${drop('#e01828')}</div><div class="di" id="di_mp" style="color:#3a8cff" title="마나를 빨렸다">${drop('#2a7cff')}</div>`;document.body.appendChild(hud);
const tm={};function ping(id){const e=document.getElementById(id);if(!e)return;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(tm[id]);tm[id]=setTimeout(()=>e.classList.remove('on'),2200);}
function drain(set,F,col){const L=[];for(const j of set)if(ualive[j]&&!ucap[j]&&uside[j]!==0)L.push(j);if(!L.length)return false;
  let tot=0,fx=0;const h=heroIdx;
  for(let k=0;k<NU;k++){if(uside[k]!==0||!ualive[k]||ucap[k])continue;const hp=umaxhp[k]*F;uhp[k]=Math.max(1,uhp[k]-hp);tot+=hp;
    if(fx<14&&(k===h||Math.random()<0.02)){fx++;try{burst(ux[k],1.3,uz[k],5,col,2.5,0.6,0.35,1.5,1);}catch(e){}}}
  const per=tot/L.length;for(const j of L)uhp[j]=Math.min(umaxhp[j],uhp[j]+per);
  if(h>=0&&ualive[h]&&uside[h]===0){LMP[h]=Math.max(0,mpOf(h)-100*F);ping('di_hp');ping('di_mp');}return true;}
setInterval(()=>{try{if(DIF!=='hell'||!running||paused||ended){T.dem=T.gho=0;return;}const now=performance.now();
  if(!T.dem)T.dem=now+10000;if(!T.gho)T.gho=now+10000;
  if(now>=T.dem){T.dem=now+10000;drain(DEM,1/10,'#ff2030');}
  if(now>=T.gho){T.gho=now+10000;drain(GHO,1/20,'#9fd8ff');}}catch(e){}},250);
window.__drainPing=ping;
})();

// ===== 화전·빙전: 사거리 50m — 겨눈 쪽으로 50m를 날아가다 처음 닿는 적에서 터진다 =====
(function(){SKS.ar_fire.rng=50;SKS.ar_ice.rng=50;
const _cs=castSkill;castSkill=function(i,id,x,z){const n0=PROJ.length;const r=_cs.apply(this,arguments);
  if((id==='ar_fire'||id==='ar_ice')&&PROJ.length>n0){const p=PROJ[PROJ.length-1];p.left=50;}return r;};})();
// ===== FPS: 그림자를 대군일 때 2~3프레임마다 한 번만 다시 그린다 =====
(function(){try{sun.shadow.autoUpdate=false;}catch(e){return;}let fr=0,lx=0,lz=0;
const _rr=R.render.bind(R);R.render=function(sc,c){fr++;let n=0;for(let k=0;k<NU;k+=8)if(ualive[k])n+=8;
  const every=n>15000?3:n>6000?2:1;const mv=Math.hypot(c.position.x-lx,c.position.z-lz)>1.5;
  if(fr%every===0||mv){sun.shadow.needsUpdate=true;lx=c.position.x;lz=c.position.z;}
  return _rr(sc,c);};})();
// ===== FPS 2: 대군일 때 불꽃 수 줄이기 · 빈 불꽃 버퍼 올리지 않기 · 그림자 맵 해상도 낮추기 =====
(function(){let NAL=0;setInterval(()=>{let n=0;for(let k=0;k<NU;k+=8)if(ualive[k])n+=8;NAL=n;},500);
  const _em=emit;emit=function(){const n=NAL;if(n>8000&&Math.random()<(n>15000?0.6:0.45))return;return _em.apply(this,arguments);};
  let idle=0;updParts=function(dt){let any=0;for(let k=0;k<PN;k++){if(pl[k]<=0){if(pA[k]!==0){pA[k]=0;pS[k]=0;any=1;}continue;}any=1;pl[k]-=dt;const o=k*3;const dr=Math.max(0,1-pd[k]*dt);pv[o]*=dr;pv[o+1]=pv[o+1]*dr+pg[k]*dt;pv[o+2]*=dr;
    pP[o]+=pv[o]*dt;pP[o+1]+=pv[o+1]*dt;pP[o+2]+=pv[o+2]*dt;if(pP[o+1]<0.05){pP[o+1]=0.05;pv[o+1]*=-0.3;}const a=1-pl[k]/pml[k];pS[k]=ps0[k]+(ps1[k]-ps0[k])*a;pA[k]=Math.min(1,(1-a)*1.4)*Math.min(1,a*8+0.2);
    const f=1-a*0.35;pC[o]=pcol[o]*f+a*0.15;pC[o+1]=pcol[o+1]*f;pC[o+2]=pcol[o+2]*f;}
    if(!any){if(idle++>1)return;}else idle=0;
    pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true;pGeo.attributes.psize.needsUpdate=true;pGeo.attributes.alpha.needsUpdate=true;};
  let big=true;setInterval(()=>{try{const want=NAL>12000?2048:NAL<8000?4096:(big?4096:2048);if((want===4096)!==big){big=want===4096;sun.shadow.mapSize.set(want,want);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}sun.shadow.needsUpdate=true;}}catch(e){}},1500);
})();

// ===== FPS 4: 인스턴스 버퍼는 쓰는 만큼만 그래픽 카드로 올린다 (예전엔 매 프레임 수십 MB를 통째로 올렸다) =====
(function(){let L=[],t=0;const _rr=R.render.bind(R);
  R.render=function(sc,c){const now=performance.now();if(now-t>2000){t=now;L=[];scene.traverse(o=>{if(o.isInstancedMesh)L.push(o);});}
    for(const m of L){if(!m.visible)continue;const cap=m.instanceMatrix.count,n=Math.min(cap,m.count);if(n>=cap)continue;
      const a=m.instanceMatrix;if(a.updateRange.count===-1){a.updateRange.offset=0;a.updateRange.count=Math.max(16,n*16);}
      const ic=m.instanceColor;if(ic&&ic.updateRange.count===-1){ic.updateRange.offset=0;ic.updateRange.count=Math.max(3,n*3);}}
    return _rr(sc,c);};})();
// ===== 아이템 자동 회수: 떨어진 아이템이 잠깐 뒤 총대장에게 날아와 모인다 =====
(function(){
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.35,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
let lastT=0;
dropTick=function(dt,T){if(!DROPS.length)return;const h=heroIdx;const ok=h>=0&&ualive[h]&&running;const step=Math.min(0.1,Math.max(0.001,dt));
  for(let q=DROPS.length-1;q>=0;q--){const d=DROPS[q];d.gm.rotation.y=T*2;
    if(!d.fly){d.gm.position.y=0.6+Math.sin(T*3+d.x)*0.12;d.mb.material.opacity=(d.o.it&&d.o.it.g==='m'?0.25:0.45)+Math.sin(T*4+d.z)*0.12;
      if(ok&&gnow()-d.t0>0.7){d.fly=1;d.v=4;d.px=d.x;d.py=0.6;d.pz=d.z;d.mb.visible=false;
        const col=d.gm.material.color.clone();const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(1.3);d.grp.add(sp);d.sp=sp;d.hex='#'+col.getHexString();}
      continue;}
    if(!ok)continue;
    const tx=ux[h],ty=uy[h]+1.5,tz=uz[h];const dx=tx-d.px,dy=ty-d.py,dz=tz-d.pz,l=Math.hypot(dx,dy,dz);d.v=Math.min(70,d.v+step*60);
    if(l<0.9){scene.remove(d.grp);DROPS.splice(q,1);try{burst(tx,ty,tz,10,d.hex,3,0.35,0.3,0,1);}catch(e){}pickUp(d.o);continue;}
    const mv=Math.min(l,d.v*step);const arc=Math.min(1,l/12)*2.2*step*d.v*0.15;d.px+=dx/l*mv;d.py+=dy/l*mv+arc;d.pz+=dz/l*mv;
    d.grp.position.set(d.px,0,d.pz);d.gm.position.y=d.py;if(d.sp){d.sp.position.y=d.py;d.sp.scale.setScalar(1.1+Math.sin(T*20)*0.2);}
    try{emit(d.px,d.py,d.pz,(Math.random()-0.5)*0.6,(Math.random()-0.5)*0.6,(Math.random()-0.5)*0.6,0.35,0.35,d.hex,0,1,0.2);}catch(e){}}};
})();
// ===== 공성: 사다리로 넘어간 병사가 많고 성문 안쪽에 적이 없으면, 맨 먼저 성문을 안에서 연다 =====
(function(){const OPN=new Set();let prog=0,lastT=0;window.GATEOPN=OPN;
function openGate(g){g.alive=false;g.hp=0;g.opened=1;const door=g.g.getObjectByName('door');if(door){door.visible=false;}
  try{burst(g.xc,2.2,WZ,60,'#d8b070',6,0.8,0.7,-4);SFX('bt_cannon',g.xc,WZ,0.6,0.5,'boom');}catch(e){}
  flash('성문을 안에서 열었다! 돌격하라!');setTimeout(()=>{try{shout(9,9);}catch(e){}},300);
  for(let i=0;i<NU;i++)if(uwall[i]&&ux[i]>=g.x0-0.5&&ux[i]<=g.x1+0.5){uwall[i]=0;}OPN.clear();}
setInterval(()=>{try{if(!SIEGE||!running||paused||ended){OPN.clear();prog=0;return;}const g=STR.find(s=>s.gate);if(!g||!g.alive){OPN.clear();return;}
  const now=performance.now(),dt=lastT?Math.min(0.5,(now-lastT)/1000):0.3;lastT=now;
  let inside=0;const C=[];let foes=0;const gx=g.xc,gz=WZ+2;
  for(let i=0;i<NU;i++){if(!ualive[i]||ucap[i]||!isHuman(utype[i]))continue;
    if(uside[i]===0){if(i===ctrl||i===heroIdx)continue;if(uwall[i]||uz[i]>WZ+0.6){inside++;if(!uwall[i]&&uz[i]>WZ+0.6)C.push([Math.hypot(ux[i]-gx,uz[i]-gz),i]);}}
    else if(!uwall[i]&&Math.abs(ux[i]-gx)<(g.x1-g.x0)/2+5&&uz[i]>WZ+0.6&&uz[i]<WZ+10)foes++;}
  window.__gd=[inside,foes,C.length];if(inside<12||foes>1||!C.length){if(foes>2)prog=Math.max(0,prog-dt*2);if(inside<12)OPN.clear();return;}
  C.sort((a,b)=>a[0]-b[0]);const want=Math.min(8,C.length);const keep=new Set(C.slice(0,want).map(c=>c[1]));for(const i of OPN)if(!keep.has(i)&&!(ualive[i]&&uz[i]>WZ))OPN.delete(i);for(const i of keep)OPN.add(i);
  if(prog===0&&OPN.size)flash('성 안에 들어간 병사들이 성문으로 달려간다!');
  let at=0;for(const i of OPN){if(Math.hypot(ux[i]-gx,uz[i]-gz)<2.6){at++;uatk[i]=0.3;uyaw[i]=Math.PI;}}
  if(at>=2){prog+=dt;if(prog>=2.5){prog=0;openGate(g);}}else prog=Math.max(prog*0.98,0.001);}catch(e){}},250);
const _of=window.ORDF;window.ORDF=function(i,j,wx,wz,want,dt,d){if(OPN.has(i)&&ualive[i]){const g=STR.find(s=>s.gate);if(g&&g.alive){const k=[...OPN].indexOf(i);const tx=g.xc+((k%4)-1.5)*0.9,tz=WZ+1.8+((k/4)|0)*0.9;const gx=tx-ux[i],gz=tz-uz[i],gl=Math.hypot(gx,gz);utgt[i]=-1;if(gl>0.6)return[gx/gl,gz/gl,1];return[wx,wz,0];}}
  return _of?_of(i,j,wx,wz,want,dt,d):null;};
{const _su=setup;setup=function(){OPN.clear();prog=0;return _su.apply(this,arguments);};}
})();
// ===== 참호: 적은 나이트메어 1000명당 100명, 헬 1000명당 200명 들어가는 참호를 파 둔 채 시작 · 아군도 참호를 판다 =====
// 참호에는 원거리 병사(궁병·조총병 등)가 들어가 자리를 지키고, 참호 안에서는 받는 피해가 반(방어력 2배). 참호는 양쪽 합쳐 10개까지.
(function(){
const TR=[];const TU=new Map();// 병사 → {x,z,tr}
let AOPT='10';try{AOPT=localStorage.getItem('arena_trench')||'10';}catch(e){}
{const fs=document.getElementById('o_foe');if(fs&&!document.getElementById('o_trench')){const s=document.createElement('select');s.id='o_trench';
  s.innerHTML='<option value="0">아군 참호: 없음</option><option value="10">아군 참호: 1000명당 100명</option><option value="20">아군 참호: 1000명당 200명</option>';s.value=AOPT;fs.parentNode.insertBefore(s,fs.nextSibling);
  s.addEventListener('change',()=>{AOPT=s.value;try{localStorage.setItem('arena_trench',AOPT);}catch(e){}setup();flash(AOPT==='0'?'아군은 참호를 파지 않는다':`아군이 1000명당 ${AOPT*10}명 들어가는 참호를 파고 시작한다`);});}}
const pit=new THREE.MeshLambertMaterial({color:0x3a2a18}),BAG=new THREE.SphereGeometry(0.5,10,6),bagM=new THREE.MeshLambertMaterial({color:0xffffff}),BAGC=[new THREE.Color(0xc8b078),new THREE.Color(0xbaa268),new THREE.Color(0xd2bc84)];
function clearTr(){for(const t of TR)scene.remove(t.g);TR.length=0;TU.clear();}
function rangedOf(sd){const L=[];for(let i=0;i<NU;i++){if(uside[i]!==sd||!ualive[i]||ucap[i]||i===heroIdx||i===ctrl)continue;const t=utype[i],d=TD[t];if(!isHuman(t)||!d.range||d.veh||d.mount)continue;if(t===TY.GEN||t===TY.GBOW||t===TY.GGUN||t===TY.OFF||t===TY.FLAGH)continue;L.push(i);}return L;}
function build(sd,frac,maxN){if(maxN<=0||frac<=0)return;let n=0,cx=0,cz=0,ox=0,oz=0,on=0;for(let i=0;i<NU;i++){if(!ualive[i]||!isHuman(utype[i]))continue;if(uside[i]===sd){n++;cx+=ux[i];cz+=uz[i];}else{ox+=ux[i];oz+=uz[i];on++;}}
  if(!n||!on)return;cx/=n;cz/=n;ox/=on;oz/=on;let fx=ox-cx,fz=oz-cz;const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;const rx=fz,rz=-fx;
  const cap=Math.round(n*frac);const R=rangedOf(sd);if(!R.length||cap<10)return;const use=Math.min(cap,R.length);
  const nt=Math.max(1,Math.min(maxN,Math.ceil(use/100)));const per=Math.ceil(use/nt);
  // 앞줄 위치와 옆 폭
  let front=-1e9,lmin=1e9,lmax=-1e9;for(let i=0;i<NU;i++){if(uside[i]!==sd||!ualive[i]||!isHuman(utype[i]))continue;const f=(ux[i]-cx)*fx+(uz[i]-cz)*fz,l=(ux[i]-cx)*rx+(uz[i]-cz)*rz;if(f>front)front=f;if(l<lmin)lmin=l;if(l>lmax)lmax=l;}
  const row=Math.ceil(per/2),len=row*0.9+1;const span=Math.max(lmax-lmin,nt*(len+3));
  R.sort((a,b)=>((ux[b]-cx)*fx+(uz[b]-cz)*fz)-((ux[a]-cx)*fx+(uz[a]-cz)*fz));let k=0;
  for(let q=0;q<nt;q++){const lc=(lmin+lmax)/2+(q-(nt-1)/2)*(span/nt);const fc=front+2.5;const tx=cx+fx*fc+rx*lc,tz=cz+fz*fc+rz*lc;
    const g=new THREE.Group();const yaw=Math.atan2(fx,fz);g.position.set(tx,TH(tx,tz),tz);g.rotation.y=yaw;
    // 가마니 참호: 파낸 구덩이 + 앞(적 쪽)에 흙 담은 짚가마니를 엇갈려 3단으로 쌓는다
    const p=new THREE.Mesh(new THREE.BoxGeometry(len,0.06,2.2),pit);p.position.y=0.03;p.receiveShadow=true;g.add(p);
    const nb=Math.max(2,Math.floor(len/0.95));const im=new THREE.InstancedMesh(BAG,bagM,nb*3+6);im.castShadow=true;im.receiveShadow=true;let c=0;const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(0.95,0.36,0.6),P=new THREE.Vector3(),E=new THREE.Euler();
    const sgn=1;// 그룹의 로컬 +z가 적 쪽이 되게 돌려 둔다
    for(let r=0;r<3;r++)for(let i=0;i<nb-(r%2);i++){P.set(-len/2+0.5+i*0.95+(r%2)*0.47,0.18+r*0.32,1.35*sgn);E.set(0,(((i*7+r*3)%5)-2)*0.04,0);Q.setFromEuler(E);M4.compose(P,Q,S);im.setMatrixAt(c,M4);im.setColorAt(c,BAGC[(i+r)%3]);c++;}
    for(const x of [-len/2-0.3,len/2+0.3])for(let r=0;r<3;r++){P.set(x,0.18+r*0.32,0.2+(r%2)*0.3);E.set(0,Math.PI/2,0);Q.setFromEuler(E);M4.compose(P,Q,S);im.setMatrixAt(c,M4);im.setColorAt(c,BAGC[r%3]);c++;}
    im.count=c;g.add(im);
    scene.add(g);const tr={g,x:tx,z:tz,sd,fx,fz,rx,rz,len,n:0};TR.push(tr);
    for(let s=0;s<per&&k<use;s++,k++){const i=R[k];const col=s%row,rw=(s/row)|0;const l=(col-(row-1)/2)*0.9,f=-0.4+rw*0.8;const px=tx+rx*l+fx*f,pz=tz+rz*l+fz*f;placeU(i,px,pz,Math.atan2(fx,fz));TU.set(i,{x:px,z:pz,tr});tr.n++;}}}
function make(){clearTr();if(SIEGE)return;const ef=DIF==='hell'?0.2:DIF==='night'?0.1:0;const af=(+AOPT||0)/100;
  const nE=ef?Math.min(10,Math.max(1,Math.round(10*ef/(ef+af||1)))):0;const nA=af?10-nE:0;
  build(1,ef,nE);build(0,af,Math.min(nA,10-TR.length));}
{const _su=setup;setup=function(){const r=_su.apply(this,arguments);try{make();}catch(e){console.error(e);}return r;};}
// 참호 병사는 자리를 지킨다 (쏘기만 한다)
{const _th=think;think=function(){const r=_th.apply(this,arguments);if(TU.size){for(const [i,s] of TU){if(!ualive[i]||ucap[i]){TU.delete(i);continue;}if(Math.hypot(ux[i]-s.x,uz[i]-s.z)>0.6){ux[i]=s.x;uz[i]=s.z;}uvx[i]=0;uvz[i]=0;}}return r;};}
// 참호를 넘는 병사는 느려진다 (구덩이와 가마니 벽) — 참호에 든 병사는 빼고, 0.25초마다 확인
setInterval(()=>{if(!TR.length||!running||paused||ended)return;for(let i=0;i<NU;i++){if(!ualive[i]||TU.has(i)||uy[i]>0.5)continue;const x=ux[i],z=uz[i];
  for(const t of TR){const dx=x-t.x,dz=z-t.z;if(dx*dx+dz*dz>(t.len*0.5+3)**2)continue;const l=dx*t.rx+dz*t.rz,f=dx*t.fx+dz*t.fz;if(Math.abs(l)<t.len/2+0.8&&f>-1.4&&f<1.9){uslow[i]=Math.max(uslow[i]||0,0.45);break;}}}},250);
// 참호 안에서는 방어력 2배
{const _dm=damage;damage=function(j,dmg,nx,nz,kb,up){if(TU.has(j)){dmg*=0.5;kb=(kb||0)*0.3;up=0;}return _dm.call(this,j,dmg,nx,nz,kb,up);};}
window.TRENCH={TR,TU,make};
})();
// ===== 프레임 여유 보기: fps 옆에 한 프레임 작업 시간(ms)을 띄운다 — 60Hz 모니터에서는 fps가 60에서 멈추므로, 여유는 ms로 본다 =====
(function(){let acc=0,n=0,last=0;const _lp=loop;loop=function(now){const t=performance.now();const r=_lp.apply(this,arguments);acc+=performance.now()-t;n++;
  if(t-last>500){last=t;const e=document.getElementById('fps');if(e&&n){const ms=acc/n;const m=e.textContent.match(/^\d+ fps/);if(m)e.textContent=m[0]+` · 작업 ${ms.toFixed(1)}ms`;}acc=0;n=0;}return r;};})();
// ===== 전장에서는 안내 문구를 띄우지 않는다 — 싸움이 시작될 때 어떤 적과 맞서는지만 보여 준다 =====
(function(){const _fl=flash;let allow=0;
flash=function(t){if(allow)return _fl.apply(this,arguments);if(/가벼운 그림|그림자 끔|자동 조절/.test(String(t)))return;if(running&&!ended)return;return _fl.apply(this,arguments);};
function foeName(){const s=document.getElementById('o_foe');let n=s&&s.selectedOptions[0]?s.selectedOptions[0].textContent:'적';n=n.replace(/^적:\s*/,'').replace(/\s*\(.*\)\s*$/,'');return n;}
document.getElementById('b_start').addEventListener('click',()=>{setTimeout(()=>{let e=0;for(let i=0;i<NU;i++)if(uside[i]===1&&ualive[i]&&isHuman(utype[i]))e++;
  const dif=(typeof DIFF!=='undefined'&&DIFF[DIF])?DIFF[DIF].n:'';allow=1;try{_fl(`상대 — ${foeName()}${SIEGE?' · 공성전':''}${dif?' · '+dif:''} · 적 ${fmtN(e)}명`);}finally{allow=0;}},400);});
})();
