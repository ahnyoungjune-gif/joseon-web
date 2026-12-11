/* 조선입지전 — 메뉴 정리 · 치트 장비 */
'use strict';
/* ---------- 치트: 주인공·부대 최고 장비 ---------- */
function bestEqFor(slot,score){let best=null,bs=-1e9;for(const e of EQUIPS){if(e.s!==slot||e.id==='modern')continue;const v=score(e);if(v>bs){bs=v;best=e;}}return best;}
function cheatGear(kind){const p=G.p;if(!p.ownEq)p.ownEq=[];
  const score=kind==='combat'?e=>(e.str||0)*1.3+(e.tac||0)*0.7+(e.gun?6:0)+(e.cls==='bow'?1:0):e=>(e.tac||0)*1.4+(e.str||0)*0.4+(e.int||0)*0.2;
  const got=[];for(const[s]of EQUIP_SLOTS){const e=bestEqFor(s,score);if(!e)continue;if(e.req&&!p.techs.includes(e.req))p.techs.push(e.req);if(!p.ownEq.includes(e.id))p.ownEq.push(e.id);p.equip[s]=e.id;got.push(e.n);}
  const a=army();
  if(kind==='combat'){
    for(const t of['crossbow','rifle','gunpowder'])if(TECH[t]&&!p.techs.includes(t))p.techs.push(t);
    const toRifle=a.raw+a.bow+a.xbow+a.gun;a.rifle+=toRifle;a.raw=0;a.bow=0;a.xbow=0;a.gun=0;
    p.prods['강선 소총']=(p.prods['강선 소총']||0)+Math.max(2000,armyTotal());p.prods['불랑기포']=(p.prods['불랑기포']||0)+200;p.goods['말']=(p.goods['말']||0)+2000;for(const[n,v]of[['강선포',300],['기관포',200],['기관총',300],['전차',100],['자주포',100],['비격진천뢰',300]])p.prods[n]=(p.prods[n]||0)+v;for(const t of['mil_4_0','mil_4_1','mil_5_0','mil_6_0','mil_7_0','mg','spg'])if(TECH[t]&&!p.techs.includes(t))p.techs.push(t);
    p.armyGear=Object.assign(p.armyGear||{},{combat:true});
    toast(`전투장비 최고로: ${got.slice(0,4).join('·')} 등 · 부대 궁병 계열 모두 강선 소총으로 · 부대 무기·갑옷 최상급`);}
  else{
    if(!p.items.includes('binocular'))p.items.push('binocular');if(!p.items.includes('compass'))p.items.push('compass');
    const tacGear=['무전기','쌍안경','회중시계','망원경','해도'];p.gear=tacGear.slice(0,typeof GEAR_SLOTS==='number'?GEAR_SLOTS:5);
    a.train=100;a.morale=100;p.armyGear=Object.assign(p.armyGear||{},{tactic:true});
    toast(`전술장비 최고로: ${got.slice(0,4).join('·')} 등 · 쌍안경·나침반·무전기 · 부대 훈련·사기 100 · 지휘 장비 최상급`);}
  if(typeof armyStat==='function')armyStat();refresh();}
// 부대 장비 효과: 전투장비 ×1.35, 전술장비 ×1.2
{const _am=armyMult;armyMult=function(){const p=G&&G.p;let m=_am();if(p&&p.armyGear){if(p.armyGear.combat)m*=1.35;if(p.armyGear.tactic)m*=1.2;}return m;};}
{const _sw=settingsWin;settingsWin=function(){_sw();const box=document.getElementById('st-cheatbox');if(!box)return;const d=document.createElement('div');d.style.marginTop='6px';
  d.innerHTML='<div class="acts"><button class="act" id="st-gearc"><span>전투장비 최고로 (주인공·부대)</span><small>무기·갑옷·방패 최상급 · 부대 궁병 계열을 강선 소총으로 · 말·대포·전차·자주포 지급</small></button><button class="act" id="st-geart"><span>전술장비 최고로 (주인공·부대)</span><small>전술 모자·반지·팔찌 최상급 · 무전기·쌍안경·망원경 지님 · 부대 훈련·사기 100</small></button></div>';
  box.appendChild(d);d.querySelector('#st-gearc').addEventListener('click',()=>{if(G&&G.p)cheatGear('combat');});d.querySelector('#st-geart').addEventListener('click',()=>{if(G&&G.p)cheatGear('tactic');});};}

/* ---------- 오른쪽 메뉴 정리 ---------- */
// 문제해결·일하기·체력관리·개발은 각 건물 안에서만 · 도시정보창은 도시경영 아래로
function cityStatWin(c){devWin(c);}
function manageMenu(){if(typeof COMMAND_DOM==='undefined'||!COMMAND_DOM.manage||!G||!G.p)return;const c=G.cities[G.p.city];if(!c)return;
  const host=COMMAND_DOM.manage;let dyn=host.querySelector('.dynamic-commands');if(!dyn){dyn=document.createElement('div');dyn.className='dynamic-commands';host.appendChild(dyn);}
  dyn.replaceChildren();
  // 건물 안 명령과 부대 모집 단추는 치운다
  for(const b of [...host.children])if(b!==dyn)b.remove();
  const mine=c.owner==='player';
  dyn.appendChild(commandButton(c.name+' 도시정보',()=>cityWin(G.cities[G.p.city])));
  dyn.appendChild(commandButton(mine?'도시점령 · 이웃 고을 출병':'도시점령 · '+c.name+' 무력점령',async()=>{const cc=G.cities[G.p.city];if(cc.owner==='player'){attackWin(cc);return;}
    const ca=typeof canAttack==='function'?canAttack(cc):{ok:1};if(!ca.ok){await say(ca.warn);return;}if(typeof seize==='function')await seize(cc);}));
  if(mine){const sub=document.createElement('details');sub.className='command-subgroup';sub.open=true;const sm=document.createElement('summary');sm.textContent='도시경영 (내 영지)';sub.appendChild(sm);
    sub.appendChild(commandButton('농업·상업·위생·도로·치안·성벽·교육 올리기',()=>cityStatWin(G.cities[G.p.city])));
    if(typeof govWin==='function')sub.appendChild(commandButton('장수 대관 임명',()=>govWin(G.cities[G.p.city])));
    dyn.appendChild(sub);}}
function tidyMenu(){if(typeof COMMAND_DOM==='undefined')return;const nav=document.getElementById('cmd');if(!nav)return;
  for(const k of['issues','work','health','develop','city']){const body=COMMAND_DOM[k];const d=body&&body.closest('details');if(d)d.hidden=true;}
  // 나라정보창: 부대 모집·관리 단추 없앰
  const nat=COMMAND_DOM.nation;if(nat)for(const b of[...nat.querySelectorAll('button')])if(/부대 모집/.test(b.textContent))b.remove();
  const ds=nav.querySelectorAll('details.command-group');for(const d of ds){const s=d.querySelector('summary');if(d.dataset.group==='manage'&&s)s.textContent='도시경영';}
  // 도시경영을 맨 위 그룹들 앞쪽(개인정보 다음)으로
  const man=COMMAND_DOM.manage&&COMMAND_DOM.manage.closest('details');const per=COMMAND_DOM.personal&&COMMAND_DOM.personal.closest('details');if(man&&per&&per.nextSibling!==man)per.after(man);
  manageMenu();}
{const _rf=refresh;refresh=function(){_rf();try{tidyMenu();}catch(e){console.error(e);}};}
setTimeout(()=>{try{tidyMenu();}catch(e){}},50);
