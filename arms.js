/* 조선입지전 — 화포·기계화 부대 · 자주포 기술 · 전투 속 탈것 · 뱀서식 해전 */
'use strict';
// 자주포: 강선포 다음 기술
(function(){if(TECH.spg)return;const b=TECH.mil_5_0;if(!b)return;const t={...b,id:'spg',n:'자주포',t:6,j:3,lv:0,req:['mil_5_0'],d:'산업화 · 군사 — 궤도 위에 대포를 얹어 스스로 달리며 쏜다',gen:true,lane:'mil',cat:'mil',prod:{n:'자주포',cost:Math.round(((b.prod&&b.prod.cost)||200)*3),price:Math.round(((b.prod&&b.prod.price)||900)*3)}};
  TECHS.push(t);TECH.spg=t;if(CHAINS.mil)CHAINS.mil.push('spg');if(typeof TT!=='undefined')TT.cache={};
  if(typeof FACTORIES!=='undefined'&&FACTORIES.arsenal){for(const n of['비격진천뢰','전차','자주포'])if(!FACTORIES.arsenal.items.includes(n))FACTORIES.arsenal.items.push(n);}})();
// 새 병과 (공방 「병사 무장」에서 무장시킨다)
UNITS.push(
 {k:'bigyeok',c:'bow',n:'비격진천뢰대',pow:3.8,cost:5,prod:'비격진천뢰',per:5,d:'궁병 계열 · 터지는 포탄을 멀리 쏘아 둘레 적을 함께 쓰러뜨린다 · 비격진천뢰 1개로 5명'},
 {k:'rcannon',c:'bow',n:'강선포대',pow:6.5,cost:8,prod:'강선포',per:10,d:'궁병 계열 · 멀리 정확히 쏘는 근대 대포 · 강선포 1문으로 10명'},
 {k:'mgun',c:'bow',n:'기관총대',pow:5.5,cost:6,prod:'기관총',per:3,d:'궁병 계열 · 쉬지 않고 쏟아붓는다 · 기관총 1정으로 3명'},
 {k:'acannon',c:'bow',n:'기관포대',pow:8,cost:8,prod:'기관포',per:5,d:'궁병 계열 · 연발 대포 · 기관포 1문으로 5명'},
 {k:'tank',c:'cav',n:'전차대',pow:13,cost:15,prod:'전차',per:6,d:'기병 계열 · 철갑을 두르고 밀고 들어간다 · 전차 1대에 6명'},
 {k:'spg',c:'bow',n:'자주포대',pow:15,cost:15,prod:'자주포',per:8,d:'궁병 계열 · 달리는 대포 · 자주포 1대에 8명'});
for(const u of UNITS)UNIT[u.k]=u;
const ARMS_IMG=['b_bulang','b_bigyeok','b_rcannon','b_acannon','b_tank','b_spg','v_truck','v_moto','v_car','v_steam','v_bike','v_panok','v_wako','v_junk','v_iron','v_galleon'];
ARMS_IMG.forEach(n=>loadImg(n,'img/'+n+'.webp'));
Object.assign(UIMG,{cannon:'b_bulang',bigyeok:'b_bigyeok',rcannon:'b_rcannon',mgun:'b_acannon',acannon:'b_acannon',tank:'b_tank',spg:'b_spg'});
// 화포 성질: 사거리·재장전·폭발 범위·포탄 크기·그림 높이
const ART={cannon:{rng:430,cd:105,splash:55,shell:4,vh:46},bigyeok:{rng:390,cd:135,splash:95,shell:5,vh:44,lob:1},rcannon:{rng:540,cd:95,splash:70,shell:4,vh:48},
 mgun:{rng:330,cd:9,splash:0,vh:44},acannon:{rng:380,cd:16,splash:22,shell:2,vh:46},tank:{rng:300,cd:48,splash:40,shell:3,vh:58,armor:4},spg:{rng:580,cd:115,splash:105,shell:5,vh:58}};
const VEH_IMG={'자전거':'v_bike','전기 자전거':'v_bike','증기 수레':'v_steam','오토바이':'v_moto','자동차':'v_car','전기차':'v_car','트럭':'v_truck','전기 트럭':'v_truck'};
const HERO_VEH={'자전거':'tk_bike','전기 자전거':'tk_bike','증기 수레':'tk_steam','오토바이':'tk_moto','자동차':'tk_car','전기차':'tk_car','트럭':'tk_truck','전기 트럭':'tk_truck'};
// 부대 탈것을 전장에도 데려간다 (탈것 한 대가 한 칸 · 위에 탄 병사가 총을 쏜다)
{const _os=ourSquads;ourSquads=function(){const sq=_os();try{const pool=typeof armyVeh==='function'?armyVeh():{};for(const[n,v]of Object.entries(pool)){if(!v||!VEH_IMG[n])continue;sq.push({key:'veh_'+n,n:`${n} ${v}대`,cls:'cav',men:Math.min(400,v*4),pow:2.2,img:VEH_IMG[n],veh:n});}}catch(e){}return sq;};}
// 해전: 함대가 배를 몰고 나가 싸운다
function shipSprite(k){return{panok:'v_panok',hyeop:'v_panok',turtle:'ship_turtle',junk:'v_junk',carrack:'v_galleon',galleon:'v_galleon',frigate:'v_galleon',steam:'v_iron',iron:'v_iron',troop:'v_iron'}[k]||'v_panok';}
function navalOurs(orig){const out=[];const F=typeof fleet==='function'?fleet():{};const men=orig.filter(s=>s.key!=='core').reduce((a,s)=>a+s.men,0);
  for(const[k,n]of Object.entries(F)){if(!n||!SHIP[k])continue;out.push({key:'cannon_'+k,shipK:k,n:`${SHIP[k].n} ${n}척`,cls:'bow',men:n*Math.round(30+SHIP[k].pow*8),pow:1+SHIP[k].pow*0.35,img:shipSprite(k),ship:true});}
  if(!out.length)out.push({key:'cannon_hired',n:'빌린 배와 선원',cls:'bow',men:Math.max(30,Math.round(men*0.3)+(G.p.guards||0)),pow:1.1,img:'v_panok',ship:true});
  const core=orig.find(s=>s.key==='core');if(core)out.unshift(core);return out;}
function navalTheirs(opt){const T=opt.theirs||[];const n=T.reduce((a,s)=>a+s.men,0);const kind=opt.kind||'';const west=/러시아|영국|프랑스|독일|스페인/.test(kind);
  const img=/왜/.test(kind)?'v_wako':/중국|수적/.test(kind)?'v_junk':west?(G.y>=1860?'v_iron':'v_galleon'):/해적/.test(kind)?(Math.random()<0.5?'v_wako':'v_junk'):'v_junk';const pw=(T[0]&&T[0].pow)||1;
  return[{key:'eship',n:`${kind} 배`,cls:'bow',men:Math.max(20,n),pow:pw*(west?1.6:1.1),img,ship:true}];}
{const _hb=hrBattle;hrBattle=async function(opt){const naval=opt.naval||opt.kind==='해적'||(opt.bg==='coast'&&opt.sea&&typeof fleetN==='function'&&fleetN()>0);if(!naval)return _hb(opt);
  const orig=opt.ours;const ships=navalOurs(orig);const best=Object.keys(fleet()).filter(k=>fleet()[k]).sort((a,b)=>SHIP[b].pow-SHIP[a].pow)[0];
  const r=await _hb({...opt,naval:true,title:(opt.title||'').replace('싸움','해전')||'해전',bg:'sea',ours:ships,theirs:navalTheirs(opt),flag:best?shipSprite(best):'v_panok'});
  // 잃은 배
  let f0=0,f1=0;const sunk=[];for(const s of r.ours){const s0=ships.find(x=>x.key===s.key);if(!s0||s.key==='core')continue;f0+=s0.men;f1+=Math.max(0,s.men);if(s0.shipK){const F=fleet();const n0=F[s0.shipK]||0;const lost=Math.min(n0,Math.round(n0*(1-Math.max(0,s.men)/Math.max(1,s0.men))*0.6));if(lost>0){F[s0.shipK]-=lost;if(!F[s0.shipK])delete F[s0.shipK];sunk.push(`${SHIP[s0.shipK].n} ${lost}척`);}}}
  if(sunk.length)G.news.push(`!해전에서 배를 잃었다: ${sunk.join(', ')}`);const ratio=f0?f1/f0:1;
  return{...r,ours:orig.map(s=>s.key==='core'?s:{...s,men:Math.round(s.men*(0.6+0.4*ratio))})};};}
// 바다 위협(왜구·수적·서양 함대)은 함대가 있으면 바다에서 맞붙는다
{const _ft=fightThreat;fightThreat=async function(th){const T=THREATS[th.k];if(T&&T.sea&&typeof fleetN==='function'&&fleetN()>0){const k=await ask(`${jo(T.n,'이')} 바다로 다가온다. 어디서 맞설까?`,['함대를 이끌고 바다에서 해전 (뱀서식)','뭍에서 기다렸다가 해안 전투']);if(k===0){const _h=hrBattle;hrBattle=o=>_h({...o,naval:true});try{return await _ft(th);}finally{hrBattle=_h;}}}return _ft(th);};}

/* ---------- 전장 안 처리 ---------- */
const VSARM={
 shipsOf(u){const sq=(this.opt.ours||[])[u.q];if(sq&&sq.shipK){return (fleet()[sq.shipK]||1);}return 3;},
 heroVeh(){try{const v=typeof bestVeh==='function'?bestVeh():null;return v&&HERO_VEH[v]?HERO_VEH[v]:null;}catch(e){return null;}},
 init(X,opt,HW){const h=X.hero;this.opt=opt;this.naval=!!opt.naval;const hv=!this.naval&&this.heroVeh();if(hv){h.veh=hv;h.spdM=/truck|car|moto/.test(hv)?1.6:1.35;h.hpMax=Math.round(h.hpMax*1.2);h.hp=Math.round(h.hp*1.2);}
  if(this.naval){h.spdM=1.05;h.hpMax=Math.round(h.hpMax*2.5);h.hp=Math.round(h.hp*2.5);Object.assign(HW,{rng:400,cd:22,n:3});}
  for(const u of X.U){const A=ART[u.key];if(A&&u.side===0){u.art=A;u.rng=A.rng;u.rcd=A.cd;u.gun=true;u.vh=A.vh;if(A.armor){u.hp*=A.armor;u.hpMax*=A.armor;}if(u.key==='tank'){u.spd=2.2;u.spd0=2.2;}if(u.key==='spg'){u.spd=1.8;u.spd0=1.8;}}
   if(u.key&&u.key.startsWith('veh_')){u.vh=/truck|steam/.test(u.img)?54:/car/.test(u.img)?44:40;u.rng=220;u.rcd=40;u.gun=true;u.spd=3.4;u.spd0=3.4;u.hp*=2;u.hpMax*=2;}
   if(/^v_|^ship_/.test(u.img||'')){u.ship=true;u.vh=u.boss?80:62;u.spd=(u.spd||2)*0.8;u.spd0=u.spd;u.ph=Math.random()*7;if(u.side===1){u.rng=Math.max(u.rng,280);u.gun=/iron|galleon/.test(u.img);if(u.gun)u.art={splash:35,shell:3};}else{u.rng=Math.max(u.rng,320);u.art={splash:30,shell:3};}}}
  // 배는 척 수만큼만 (배 한 척 = 전장의 한 칸)
  if(this.naval){const byQ={};for(const u of X.U)if(u.side===0&&u.ship&&!u.dead)(byQ[u.q]=byQ[u.q]||[]).push(u);const F=typeof fleet==='function'?fleet():{};
   for(const[q,L]of Object.entries(byQ)){const k=Math.max(1,Math.min(30,L.length,this.shipsOf(L[0])));if(L.length<=k)continue;const f=L.length/k;const keep=L.slice(0,k);for(const u of keep){u.rep*=f;u.hp*=f;u.hpMax*=f;u.dmg*=f;}for(const u of L.slice(k))X.U.splice(X.U.indexOf(u),1);}}
  this.t0=performance.now();},
 splash(X,s,t){const A=s.from.art;if(!A||!A.splash)return;for(const u of X.alive(t.side)){if(u===t)continue;if(Math.hypot(u.x-t.x,u.y-t.y)<A.splash)X.hit(s.from,u,s.dmg*0.6,true);}
  if(window.VSSK){VSSK.fx({k:'burst',x:t.x,y:t.y-10,r:A.splash*0.9,c:'rgba(255,150,60,',dur:320});VSSK.fx({k:'ring',x:t.x,y:t.y,r:A.splash,c:this.naval?'#d8f0ff':'#c8a070',dur:360,w:5});}
  for(let i=0;i<3;i++)X.fx.push({k:'smoke',x:t.x+R(-12,12),y:t.y-6,t:performance.now()+i*40});X.shake=Math.max(X.shake,A.splash>80?5:2);if(A.splash>=50)X.play('bt_cannon',350);},
 sea(g,t){const W=VS_W,H=VS_H;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1d4f78');gr.addColorStop(1,'#123a5c');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(220,240,255,.16)';g.lineWidth=2;for(let y=20;y<H;y+=46){g.beginPath();for(let x=0;x<=W;x+=40){const yy=y+Math.sin(x/90+t/700+y)*6;x?g.lineTo(x,yy):g.moveTo(x,yy);}g.stroke();}
  g.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<120;i++){const x=(i*397%W+t/40*((i%3)+1))%W,y=i*211%H;g.fillRect(x,y,14,2);}},
 under(g,t,X){if(!this.naval&&!X.U.some(u=>u.veh||u.vh))return;const list=X.U.filter(u=>!u.dead&&!u.fled&&(u.ship||(u.key&&u.key.startsWith('veh_'))||u.key==='tank'||u.key==='spg'));
  for(const u of list){if(u.ship){g.fillStyle='rgba(235,248,255,.35)';g.beginPath();g.ellipse(u.x-u.face*18,u.y+2,30,7,0,0,7);g.fill();g.strokeStyle='rgba(235,248,255,.25)';g.lineWidth=2;g.beginPath();g.moveTo(u.x-u.face*20,u.y);g.lineTo(u.x-u.face*60,u.y-10);g.moveTo(u.x-u.face*20,u.y+4);g.lineTo(u.x-u.face*60,u.y+14);g.stroke();}
   else{g.fillStyle='rgba(90,70,40,.35)';g.beginPath();g.ellipse(u.x-u.face*24,u.y+3,10,4,0,0,7);g.fill();}}
  if(this.naval&&!X.hero.dead){const h=X.hero;g.fillStyle='rgba(235,248,255,.4)';g.beginPath();g.ellipse(h.x-(h.face||1)*26,h.y+4,40,9,0,0,7);g.fill();}}};
window.VSARM=VSARM;
// 해전 시험: 지도 「설정」 치트 상자에서 바로 해볼 수 있다
{const _sw=settingsWin;settingsWin=function(){_sw();const box=document.getElementById('st-cheatbox');if(!box)return;const d=document.createElement('div');d.style.marginTop='6px';d.innerHTML='<button class="act" id="st-naval"><span>해전 시험 (왜구 함대)</span><small>뱀서식 해전을 바로 해 본다</small></button>';box.appendChild(d);
  d.querySelector('#st-naval').addEventListener('click',async()=>{if(!G||!G.p||UI.busy)return;closeWin();UI.busy=true;try{const T=THREATS.wako;const r=await hrBattle({title:'왜구 함대와의 해전',kind:'왜구',naval:true,ours:ourSquads(),theirs:enemySquads({...T,key:'wako'},200)});applyOurLosses(r.ours);await say(r.win?'해전에서 이겼다!':'해전에서 밀려났다...');}finally{UI.busy=false;refresh();}});};}
