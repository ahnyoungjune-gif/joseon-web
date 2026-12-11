/* 조선입지전 — 무술 · 도술 (디아블로2 기술 나무 참고): 한 달 수련 · 무력에 따른 성취도 · 전투 때 저절로 나간다 */
'use strict';
const SK_CATS=[
 {id:'sword',kind:'mu',n:'검술',d:'칼 다루는 법'},{id:'fist',kind:'mu',n:'권법',d:'맨손·발 무예'},{id:'archery',kind:'mu',n:'궁술·창술',d:'활과 창의 기예'},{id:'cry',kind:'mu',n:'함성·심법',d:'기합과 내공'},
 {id:'fire',kind:'do',n:'화염술',d:'불을 부리는 술법'},{id:'thunder',kind:'do',n:'뇌전술',d:'번개를 부르는 술법'},{id:'ice',kind:'do',n:'빙결술',d:'얼음과 눈의 술법'},{id:'summon',kind:'do',n:'소환·부적술',d:'짐승을 부르고 부적으로 저주한다'},{id:'weather',kind:'do',n:'풍우술',d:'바람·비·회오리·땅을 부리는 날씨 술법'}];
// t: 기술 종류 · m: 피해 배율 · r: 범위 · cd: 재사용(초) · rng: 쓰는 거리
const SKILLS=[
 {id:'ss_double',cat:'sword',n:'연환참',t:'arc',m:1.6,r:80,cd:4,rng:80,c:'#fff3c0',d:'칼을 두 번 연달아 휘둘러 앞의 적을 벤다'},
 {id:'ss_whirl',cat:'sword',n:'회선참',t:'whirl',m:0.9,r:95,cd:9,rng:90,dur:1800,c:'#e8f4ff',d:'회오리처럼 돌며 둘레의 적을 연거푸 벤다'},
 {id:'ss_leap',cat:'sword',n:'도약참',t:'leap',m:2.4,r:110,cd:11,rng:320,c:'#cfe8ff',d:'적 무리 한가운데로 뛰어들어 내려친다'},
 {id:'ss_berserk',cat:'sword',n:'광전',t:'berserk',m:0.8,r:85,cd:20,rng:120,dur:5000,c:'#ff5a3a',d:'핏발이 서며 몇 초 동안 쉼 없이 칼을 휘두른다'},
 {id:'ks_tiger',cat:'fist',n:'호조권',t:'strike',m:2.8,r:46,cd:5,rng:70,kb:60,c:'#ffa040',d:'범의 발톱처럼 내리쳐 적을 날려 보낸다'},
 {id:'ks_dragon',cat:'fist',n:'용미각',t:'cone',m:1.8,r:120,cd:8,rng:110,kb:90,c:'#80c8ff',d:'용꼬리처럼 돌려차 앞쪽 적들을 쓸어낸다'},
 {id:'ks_fire',cat:'fist',n:'화염권',t:'cone',m:2.2,r:130,cd:9,rng:120,burn:1,c:'#ff7a20',d:'불꽃을 두른 주먹으로 앞쪽을 태운다'},
 {id:'ks_phoenix',cat:'fist',n:'봉황격',t:'nova',m:3.0,r:170,cd:16,rng:150,c:'#ffb030',d:'봉황의 불길이 주먹에서 터져 둘레를 휩쓴다'},
 {id:'ar_multi',cat:'archery',n:'다중사격',t:'fan',m:1.1,n2:7,cd:6,rng:330,c:'#f0e0c0',proj:'arrow',d:'화살 여러 대를 부채꼴로 한꺼번에 쏜다'},
 {id:'ar_fire',cat:'archery',n:'화전',t:'proj',m:1.8,r:85,cd:7,rng:360,c:'#ff7020',proj:'fire',d:'불화살이 꽂히며 터진다'},
 {id:'ar_ice',cat:'archery',n:'빙전',t:'proj',m:1.4,r:70,cd:8,rng:360,slow:3000,c:'#9ee8ff',proj:'ice',d:'얼음 화살이 터지며 둘레 적을 얼려 느리게 만든다'},
 {id:'sp_impale',cat:'archery',n:'관통창',t:'line',m:2.6,r:260,cd:9,rng:240,c:'#e0e8ff',d:'창을 곧게 내질러 늘어선 적을 꿰뚫는다'},
 {id:'wc_howl',cat:'cry',n:'위협의 함성',t:'fear',m:0,r:220,cd:14,rng:160,dur:3500,c:'#d0b080',d:'호랑이 같은 고함으로 둘레 적을 겁먹어 물러나게 한다'},
 {id:'wc_order',cat:'cry',n:'전투의 함성',t:'rally',m:0,r:400,cd:22,rng:2000,dur:8000,c:'#ffd860',d:'북과 깃발로 아군을 북돋아 잠시 공격이 세진다'},
 {id:'wc_iron',cat:'cry',n:'철피공',t:'passive',c:'#c0c8d0',d:'(늘 켜짐) 몸이 쇠처럼 단단해져 주인공 체력이 크게 는다'},
 {id:'wc_vital',cat:'cry',n:'기혈공',t:'passive',c:'#ff6070',d:'(늘 켜짐) 기혈이 돌아 싸우는 중에도 체력이 차오른다'},
 {id:'fs_bolt',cat:'fire',n:'화염탄',t:'proj',m:1.6,r:30,cd:3,rng:380,c:'#ff8020',proj:'fire',d:'불덩이를 날려 적 하나를 태운다'},
 {id:'fs_ball',cat:'fire',n:'화염구',t:'proj',m:2.6,r:120,cd:8,rng:400,c:'#ff6010',proj:'fireball',d:'큰 불덩이가 터지며 둘레를 불바다로 만든다'},
 {id:'fs_wall',cat:'fire',n:'화염벽',t:'wall',m:0.55,r:60,cd:14,rng:300,dur:5000,c:'#ff5000',d:'적 앞에 불의 벽을 세워 지나는 적을 계속 태운다'},
 {id:'fs_meteor',cat:'fire',n:'유성낙하',t:'meteor',m:4.5,r:150,cd:20,rng:450,c:'#ff4000',d:'하늘에서 불타는 운석을 떨어뜨린다'},
 {id:'ls_charged',cat:'thunder',n:'뇌격',t:'sparks',m:0.9,n2:6,cd:5,rng:300,c:'#a0d8ff',d:'작은 번개 구슬 여러 개가 튀어 나간다'},
 {id:'ls_chain',cat:'thunder',n:'연쇄번개',t:'chain',m:2.0,n2:6,cd:8,rng:380,c:'#c0e8ff',d:'번개가 적에서 적으로 튀며 이어진다'},
 {id:'ls_storm',cat:'thunder',n:'뇌우',t:'storm',m:1.6,r:420,cd:18,rng:420,dur:6000,c:'#d0f0ff',d:'먹구름을 불러 둘레 적에게 벼락을 내리친다'},
 {id:'ls_tele',cat:'thunder',n:'축지법',t:'tele',m:1.4,r:100,cd:12,rng:500,c:'#80b8ff',d:'땅을 접어 적 무리 곁으로 순식간에 옮겨 가 번개를 터뜨린다'},
 {id:'cs_bolt',cat:'ice',n:'빙탄',t:'proj',m:1.3,r:30,cd:3,rng:380,slow:2500,c:'#a8f0ff',proj:'ice',d:'얼음 조각을 날려 맞은 적을 느리게 만든다'},
 {id:'cs_nova',cat:'ice',n:'서리파동',t:'nova',m:1.4,r:190,cd:10,rng:160,slow:4000,c:'#c8f4ff',d:'둘레로 서리가 퍼져 적을 얼린다'},
 {id:'cs_blizzard',cat:'ice',n:'눈보라',t:'field',m:0.6,r:150,cd:16,rng:420,dur:5000,slow:1500,c:'#e8faff',d:'적 무리 위에 눈보라를 일으켜 오래 얼리고 상하게 한다'},
 {id:'cs_orb',cat:'ice',n:'빙륜',t:'orb',m:0.8,r:70,cd:14,rng:420,slow:2000,c:'#b8ecff',d:'얼음 구슬이 날아가며 사방으로 얼음 조각을 뿌린다'},
 {id:'su_raven',cat:'summon',n:'까마귀떼',t:'raven',m:0.8,n2:8,cd:9,rng:360,c:'#302838',d:'까마귀 떼를 불러 적을 쪼아 댄다'},
 {id:'su_wolf',cat:'summon',n:'영혼늑대',t:'wolves',m:0,n2:3,cd:30,rng:2000,c:'#80c0ff',d:'푸른 영혼늑대를 불러 함께 싸운다 (전투마다 다시 부른다)'},
 {id:'su_golem',cat:'summon',n:'토우',t:'golem',m:0,cd:45,rng:2000,c:'#a07850',d:'흙으로 빚은 거인을 불러 앞을 막게 한다'},
 {id:'ws_wind',cat:'weather',n:'호풍',t:'gust',m:0.9,r:230,cd:5,rng:200,kb:150,slow:1200,c:'#d8f5e0',d:'거센 바람을 불러 앞의 적들을 멀리 날려 버린다'},
 {id:'ws_rain',cat:'weather',n:'호우',t:'rain',m:0.32,r:210,cd:12,rng:420,dur:6000,slow:900,c:'#7fb8ff',d:'적진에 장대비를 쏟아 발을 묶고, 화약과 활시위를 적셔 쏘지 못하게 한다'},
 {id:'ws_tornado',cat:'weather',n:'폭풍회오리',t:'tornado',m:0.55,r:95,cd:14,rng:420,dur:4500,c:'#c8d4e0',d:'거대한 회오리가 적진을 휩쓸며 적을 빨아들여 내동댕이친다'},
 {id:'ws_quake',cat:'weather',n:'땅갈라짐',t:'quake',m:2.3,r:360,cd:16,rng:300,c:'#c09060',d:'땅을 쩍 갈라 늘어선 적을 삼키고 한동안 꼼짝 못 하게 한다'},
 {id:'cu_weaken',cat:'summon',n:'약화부',t:'curse',m:0,r:180,cd:12,rng:380,dur:6000,c:'#a050e0',d:'저주 부적을 붙여 둘레 적의 힘을 크게 꺾는다'}];
const SK=Object.fromEntries(SKILLS.map(s=>[s.id,s]));
SKILLS.forEach(s=>{const c=SK_CATS.find(x=>x.id===s.cat);s.kind=c.kind;s.tier=SKILLS.filter(x=>x.cat===s.cat).indexOf(s)+1;loadImg('sk_'+s.id,'img/sk/'+s.id+'.webp');});
function skills(){const p=G.p;if(!p.skills)p.skills={};return p.skills;}
function skM(id){const s=skills()[id];return s?s.m:0;}
function skPow(id){return 0.45+skM(id)/100*1.15;}
// 재사용 간격: 기본 1초, 수련 단계(lv)가 오를 때마다 15%씩 빨라진다 (최소 0.3초)
// 소환(영혼늑대·토우)은 원래 간격, 오래 가는 기술(광전·화염벽·눈보라 등)은 효과가 끝날 즈음까지는 기다린다
function skLv(id){const o=skills()[id];return o?(o.lv||1):1;}
function skCd(s){let c=1000*Math.max(0.3,Math.pow(0.85,skLv(s.id)-1));if(s.t==='wolves'||s.t==='golem')return s.cd*1000;if(s.dur)c=Math.max(c,s.dur*(s.t==='berserk'?1.6:1.05));return c;}
function skLearnable(s){if(skills()[s.id])return true;if(s.tier===1)return true;const prev=SKILLS.find(x=>x.cat===s.cat&&x.tier===s.tier-1);return skM(prev.id)>=25;}
function skGain(s){const p=G.p;const str=eff('str'),int=eff('int');const base=s.kind==='mu'?18+str*0.62:12+str*0.48+int*0.18;return Math.round(clamp(base+R(-8,8)-(s.tier-1)*4,8,100));}
async function skTrain(id){const s=SK[id];const p=G.p;if(UI.busy)return;if(!skLearnable(s)){toast('앞 단계 기술을 먼저 익혀야 한다 (성취도 25 이상)');return;}if(p.sta<30&&!cheatOn()){toast('기력이 모자란다 (30 필요)');return;}
  UI.busy=true;closeWin();try{const had=skills()[id];sfx('steps');const cheat=typeof cheatOn==='function'&&cheatOn();if(!cheat)await spend(30,30);const S=skills();
    if(!had){const m=skGain(s);S[id]={m,lv:1,y:G.y,mo:G.m};grow('str',s.kind==='mu'?1:0.5);await say(`${cheat?'(치트) 단숨에':'한 달 동안'} ${s.kind==='mu'?'무예':'도술'} 「${s.n}」${jo(s.n,'을').slice(s.n.length)} 수련했다. 성취도 ${m}%${m>=70?' — 크게 깨우쳤다!':m<35?' — 아직 서툴다. 더 수련하면 는다':''} · 전투에서 저절로 펼친다.`);}
    else{const old=S[id].m;const add=Math.max(3,Math.round((100-old)*0.32*(0.55+eff('str')/110)));S[id].m=Math.min(100,old+add);S[id].lv++;await say(`「${s.n}」 수련을 거듭했다. 성취도 ${old}% → ${S[id].m}%`);}
    p.fame+=1;}finally{UI.busy=false;refresh();skillWin(s.kind);}}
function skillWin(kind){const p=G.p;const cats=SK_CATS.filter(c=>c.kind===kind);const S=skills();const nm=kind==='mu'?'무술':'도술';
  openWin(`군사 · ${nm} 수련`,`<div class="tt-top"><button class="tt-cat" id="sk-back">← 기술 트리</button><button class="tt-cat${kind==='mu'?' on':''}" data-k="mu">무술<small>${SKILLS.filter(s=>s.kind==='mu'&&S[s.id]).length}/${SKILLS.filter(s=>s.kind==='mu').length}</small></button><button class="tt-cat${kind==='do'?' on':''}" data-k="do">도술<small>${SKILLS.filter(s=>s.kind==='do'&&S[s.id]).length}/${SKILLS.filter(s=>s.kind==='do').length}</small></button>
   <span class="sub" style="margin:0 0 0 8px;flex:1">한 기술을 익히는 데 한 달(30일)·기력 30 · 성취도는 무력(${eff('str')})에 따라 달라진다 · 익힌 기술은 전투 때 저절로 나간다 · 기력 ${Math.round(p.sta)}</span></div>
   <div class="sk-grid" style="--n:${cats.length}">${cats.map(c=>`<div class="sk-col"><h4>${c.n}<small> ${c.d}</small></h4>${SKILLS.filter(s=>s.cat===c.id).map(s=>{const o=S[s.id];const ok=skLearnable(s);return`<div class="sk-card${o?' done':ok?' av':' lock'}"><img src="img/sk/${s.id}.webp" alt=""><div><b>${s.tier}. ${s.n}</b>${o?`<span class="sk-m"><i style="width:${o.m}%"></i></span><small>성취도 ${o.m}% · ${s.t==='passive'?'늘 켜짐':`${o.lv||1}단계 · 재사용 ${Math.round(skCd(s)/100)/10}초`}</small>`:''}<small>${s.d}</small><button data-tr="${s.id}"${!ok||(p.sta<30&&!cheatOn())?' disabled':''}>${o?(o.m>=100?'완성':`더 수련 (${cheatOn()?'즉시':'30일'})`):ok?`배우기 (${cheatOn()?'즉시':'30일'})`:'앞 단계 필요'}</button></div></div>`;}).join('')}</div>`).join('')}</div>`,w=>{
    w.classList.add('wide');w.querySelector('#sk-back').addEventListener('click',()=>researchWin());w.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>skillWin(b.dataset.k)));
    w.querySelectorAll('[data-tr]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.tr;if(skM(id)>=100)return;skTrain(id);}));});document.getElementById('win').classList.add('wide');}
(function(){const css=`.sk-grid{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:8px;max-height:min(64vh,600px);overflow:auto}
.sk-col h4{margin:2px 0 6px;font-family:var(--display);color:var(--red)}.sk-col h4 small{color:var(--ink2);font-family:var(--body);font-size:11px}
.sk-card{display:flex;gap:7px;border:1px solid #b9a57c;background:#fbf5e6;padding:5px;margin-bottom:6px;align-items:flex-start}
.sk-card img{width:62px;height:62px;border-radius:5px;flex:none;box-shadow:0 1px 3px rgba(0,0,0,.4)}.sk-card>div{display:flex;flex-direction:column;gap:2px;min-width:0}
.sk-card b{font-size:13px}.sk-card small{font-size:10.5px;color:var(--ink2);line-height:1.3}.sk-card button{margin-top:3px;font-size:11.5px;padding:3px 6px;align-self:flex-start}
.sk-card.done{background:#e3eedc;border-color:#7fa37a}.sk-card.av{border-left:4px solid var(--blue)}.sk-card.lock{opacity:.6}.sk-card.lock img{filter:grayscale(.8)}
.sk-m{display:block;height:5px;background:#d8ccb0;width:100%}.sk-m i{display:block;height:100%;background:linear-gradient(90deg,#c08a2a,#e0402a)}
@media(max-width:820px){.sk-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}`;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);})();
// 기술 트리의 「군사」 옆에 무술·도술 탭
{const _rw=researchWin;researchWin=function(){_rw();document.getElementById('win').classList.add('wide');const top=document.querySelector('#win .tt-top');if(!top)return;const S=skills();const mk=(k,n)=>{const b=document.createElement('button');b.className='tt-cat';b.innerHTML=`${n}<small>${SKILLS.filter(s=>s.kind===k&&S[s.id]).length}/${SKILLS.filter(s=>s.kind===k).length}</small>`;b.style.borderColor='#a33';b.addEventListener('click',()=>{sfx('click');skillWin(k);});return b;};
  const cats=[...top.querySelectorAll('.tt-cat')];const mil=cats.find(b=>/군사/.test(b.textContent));const a=mk('mu','무술'),d=mk('do','도술');if(mil){mil.after(a);a.after(d);}else{top.prepend(d);top.prepend(a);}};}

/* ---------- 전투에서 저절로 펼치기 ---------- */
const VSSK={
 init(X){const S=skills();this.L=SKILLS.filter(s=>S[s.id]&&s.t!=='passive').map(s=>({s,pm:skPow(s.id),next:performance.now()+1200+Math.random()*1500,cd:skCd(s)}));this.E=[];this.P=[];this.mods=[];this.used={};this.X=X;
   const h=X.hero;if(S.wc_iron){const k=1+0.5*skPow('wc_iron');h.hpMax=Math.round(h.hpMax*k);h.hp=Math.round(h.hp*k);}this.regen=S.wc_vital?skPow('wc_vital')*0.004:0;this.berserk=0;},
 base(X,u){return X.heroDmg*(u.rep||1)*0.5+X.heroDmg;},
 near(X,x,y,r){return X.alive(1).filter(u=>Math.hypot(u.x-x,u.y-y)<=r);},
 dmg(X,u,v,s){if(!u||u.dead)return;X.hit(X.hero,u,v,true);this.used[s.id]=1;},
 slow(u,ms,f){const now=performance.now();if(u.spd0s==null)u.spd0s=u.spd;u.spd=u.spd0s*(f||0.35);u.slowUntil=Math.max(u.slowUntil||0,now+ms);if(!this.mods.includes(u))this.mods.push(u);},
 kb(X,u,dist){const h=X.hero;const dx=u.x-h.x,dy=u.y-h.y,d=Math.hypot(dx,dy)||1;u.x+=dx/d*dist;u.y+=dy/d*dist;},
 fx(o){if(this.E.length<160)this.E.push(Object.assign({t0:performance.now()},o));},
 label(X,s){this.fx({k:'lab',s,x:X.hero.x,y:X.hero.y-80,dur:900});},
 cast(X,o,tg,d){const s=o.s,h=X.hero,pm=o.pm,now=performance.now();const ang=Math.atan2(tg.y-h.y,tg.x-h.x);this.label(X,s);
  switch(s.t){
   case'arc':for(const u of this.near(X,h.x,h.y,s.r))this.dmg(X,u,this.base(X,u)*s.m*pm,s);this.fx({k:'arc',x:h.x,y:h.y-20,r:s.r,a:ang,c:s.c,dur:260});this.fx({k:'arc',x:h.x,y:h.y-20,r:s.r*0.8,a:ang+0.6,c:s.c,dur:320,delay:120});X.play('bt_sword',100);break;
   case'whirl':this.fx({k:'whirl',x:h.x,y:h.y,r:s.r,c:s.c,dur:s.dur,follow:1,tick:0,s,pm});X.play('bt_sword',100);break;
   case'leap':{const g=this.near(X,tg.x,tg.y,s.r);h.x=tg.x-Math.cos(ang)*20;h.y=tg.y-Math.sin(ang)*20;h.inv=Math.max(h.inv||0,now+500);for(const u of g){this.dmg(X,u,this.base(X,u)*s.m*pm,s);this.kb(X,u,50);}this.fx({k:'ring',x:h.x,y:h.y,r:s.r,c:s.c,dur:420});this.fx({k:'burst',x:h.x,y:h.y,r:s.r*0.7,c:'rgba(220,240,255,',dur:300});X.shake=8;X.play('bt_clash1',100);break;}
   case'berserk':this.berserk=now+s.dur;this.bpm=pm;this.bs=s;this.fx({k:'aura',x:h.x,y:h.y,r:50,c:s.c,dur:s.dur,follow:1});X.play('bt_cry',100);break;
   case'strike':for(const u of this.near(X,tg.x,tg.y,s.r)){this.dmg(X,u,this.base(X,u)*s.m*pm,s);this.kb(X,u,s.kb);}this.fx({k:'claw',x:tg.x,y:tg.y-20,c:s.c,dur:350});X.shake=5;X.play('bt_clash2',100);break;
   case'cone':for(const u of this.near(X,h.x,h.y,s.r)){let da=Math.abs(Math.atan2(u.y-h.y,u.x-h.x)-ang);if(da>Math.PI)da=2*Math.PI-da;if(da>0.85)continue;this.dmg(X,u,this.base(X,u)*s.m*pm,s);if(s.kb)this.kb(X,u,s.kb);}this.fx({k:'cone',x:h.x,y:h.y-18,r:s.r,a:ang,c:s.c,dur:380,fire:s.burn});X.play(s.burn?'bt_cannon':'bt_sword',200);break;
   case'nova':for(const u of this.near(X,h.x,h.y,s.r)){this.dmg(X,u,this.base(X,u)*s.m*pm,s);if(s.slow)this.slow(u,s.slow);else this.kb(X,u,40);}this.fx({k:'ring',x:h.x,y:h.y,r:s.r,c:s.c,dur:500,w:10});this.fx({k:'burst',x:h.x,y:h.y-10,r:s.r*0.6,c:s.slow?'rgba(200,240,255,':'rgba(255,170,60,',dur:380});X.shake=6;X.play(s.slow?'bt_arrows':'bt_cannon',200);break;
   case'fan':{const n=s.n2+Math.floor(pm*2);for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*0.13;this.P.push({x:h.x,y:h.y-30,vx:Math.cos(a)*11,vy:Math.sin(a)*11,life:40,s,pm,kind:s.proj,r:18,pierce:1});}X.play('bt_arrows',100);break;}
   case'proj':this.P.push({x:h.x,y:h.y-30,tx:tg,vx:Math.cos(ang)*(s.proj==='fireball'?8:12),vy:Math.sin(ang)*(s.proj==='fireball'?8:12),life:80,s,pm,kind:s.proj,r:20,boom:s.r});X.play(s.proj==='arrow'||s.proj==='fire'&&s.cat==='archery'?'bt_arrows':'bt_cannon',200);break;
   case'line':{const len=s.r;for(const u of X.alive(1)){const dx=u.x-h.x,dy=u.y-h.y;const along=dx*Math.cos(ang)+dy*Math.sin(ang);const off=Math.abs(-dx*Math.sin(ang)+dy*Math.cos(ang));if(along>0&&along<len&&off<26)this.dmg(X,u,this.base(X,u)*s.m*pm,s);}this.fx({k:'line',x:h.x,y:h.y-22,a:ang,r:len,c:s.c,dur:300});X.play('bt_cry',200);break;}
   case'fear':for(const u of this.near(X,h.x,h.y,s.r)){if(u.boss)continue;this.kb(X,u,90);this.slow(u,s.dur*pm,0.2);}this.fx({k:'ring',x:h.x,y:h.y-30,r:s.r,c:s.c,dur:600,w:4,n:3});X.play('bt_cry',100);break;
   case'rally':{const until=now+s.dur;for(const u of X.alive(0)){if(u.rally0==null)u.rally0=u.dmg;u.dmg=u.rally0*(1.25+0.35*pm);u.rallyUntil=until;if(!this.mods.includes(u))this.mods.push(u);}this.fx({k:'aura',x:h.x,y:h.y,r:90,c:s.c,dur:1200,follow:1});X.play('bt_cry',100);break;}
   case'wall':{const cx=h.x+Math.cos(ang)*Math.min(d*0.6,220),cy=h.y+Math.sin(ang)*Math.min(d*0.6,220);this.fx({k:'wall',x:cx,y:cy,a:ang+Math.PI/2,r:170,c:s.c,dur:s.dur,s,pm,tick:0});X.play('bt_cannon',200);break;}
   case'meteor':this.fx({k:'meteor',x:tg.x,y:tg.y,r:s.r,c:s.c,dur:900,s,pm});break;
   case'sparks':for(let i=0;i<s.n2;i++){const a=ang+(Math.random()-0.5)*1.6;this.P.push({x:h.x,y:h.y-30,vx:Math.cos(a)*7,vy:Math.sin(a)*7,life:55,s,pm,kind:'spark',r:20,wob:Math.random()*6});}X.play('bt_gun',150);break;
   case'chain':{let cur=tg,px=h.x,py=h.y-30;const seen=new Set();const pts=[[px,py]];for(let i=0;i<s.n2+Math.floor(pm*2)&&cur;i++){seen.add(cur);this.dmg(X,cur,this.base(X,cur)*s.m*pm*Math.pow(0.88,i),s);pts.push([cur.x,cur.y-18]);const nx=X.alive(1).filter(u=>!seen.has(u)&&Math.hypot(u.x-cur.x,u.y-cur.y)<170).sort((a,b)=>Math.hypot(a.x-cur.x,a.y-cur.y)-Math.hypot(b.x-cur.x,b.y-cur.y))[0];cur=nx;}this.fx({k:'zap',pts,c:s.c,dur:320});X.shake=3;X.play('bt_gun',100);break;}
   case'storm':this.fx({k:'storm',x:h.x,y:h.y,r:s.r,c:s.c,dur:s.dur,follow:1,s,pm,tick:0});X.play('bt_cannon',100);break;
   case'tele':{const g=X.alive(1);let best=tg,bn=0;for(const u of g){const n=g.filter(v=>Math.hypot(v.x-u.x,v.y-u.y)<120).length;if(n>bn&&Math.hypot(u.x-h.x,u.y-h.y)<s.rng){bn=n;best=u;}}this.fx({k:'burst',x:h.x,y:h.y-20,r:50,c:'rgba(130,180,255,',dur:300});h.x=best.x-40;h.y=best.y;h.inv=Math.max(h.inv||0,now+600);
     for(const u of this.near(X,h.x,h.y,s.r))this.dmg(X,u,this.base(X,u)*s.m*pm,s);this.fx({k:'ring',x:h.x,y:h.y,r:s.r,c:s.c,dur:400});this.fx({k:'zap',pts:[[h.x,h.y-200],[h.x+10,h.y-120],[h.x-8,h.y-60],[h.x,h.y-10]],c:'#e0f4ff',dur:250});X.play('bt_gun',100);break;}
   case'field':this.fx({k:'field',x:tg.x,y:tg.y,r:s.r,c:s.c,dur:s.dur,s,pm,tick:0});X.play('bt_arrows',100);break;
   case'orb':this.P.push({x:h.x,y:h.y-30,vx:Math.cos(ang)*4.5,vy:Math.sin(ang)*4.5,life:120,s,pm,kind:'orb',r:0,orb:1,tick:0});break;
   case'raven':for(let i=0;i<s.n2;i++){const a=Math.random()*7;this.P.push({x:h.x+Math.cos(a)*30,y:h.y-60+Math.sin(a)*20,vx:0,vy:0,tx:null,life:150,s,pm,kind:'raven',r:16,home:1,sp:5+Math.random()*2,pierce:0,hits:3});}X.play('bt_arrows',100);break;
   case'wolves':{const n=s.n2+Math.floor(pm);for(let i=0;i<n;i++)X.U.push({side:0,q:-1,rep:1,hp:30+pm*40,hpMax:30+pm*40,dmg:4+pm*6,cls:'spear',rng:30,gun:false,spd:3.4,spd0:3.4,img:'e_tiger',beast:true,wolf:true,spirit:true,cd:0,face:1,slot:900+i,x:h.x+R(-60,60),y:h.y+R(-60,60)});this.fx({k:'ring',x:h.x,y:h.y,r:90,c:s.c,dur:500});o.next=1e15;X.play('tiger',100);break;}
   case'golem':X.U.push({side:0,q:-1,rep:2,hp:150+pm*250,hpMax:150+pm*250,dmg:10+pm*14,cls:'shield',rng:34,gun:false,spd:1.6,spd0:1.6,img:'u_shield',boss:true,name:'토우',golem:true,cd:0,face:1,slot:950,x:h.x+40*X.hero.face,y:h.y});this.fx({k:'burst',x:h.x+40,y:h.y-30,r:80,c:'rgba(160,120,80,',dur:500});o.next=1e15;X.shake=6;X.play('bt_cannon',100);break;
   case'gust':{for(const u of this.near(X,h.x,h.y,s.r)){let da=Math.abs(Math.atan2(u.y-h.y,u.x-h.x)-ang);if(da>Math.PI)da=2*Math.PI-da;if(da>1.0)continue;this.dmg(X,u,this.base(X,u)*s.m*pm,s);if(!u.boss)this.kb(X,u,s.kb*(0.7+pm*0.4));this.slow(u,s.slow,0.5);}this.fx({k:'gust',x:h.x,y:h.y-24,r:s.r,a:ang,dur:520});X.play('bt_arrows',200);break;}
   case'rain':this.fx({k:'rain',x:tg.x,y:tg.y,r:s.r,c:s.c,dur:s.dur,s,pm,tick:0});X.play('bt_arrows',300);break;
   case'tornado':this.fx({k:'tornado',x:h.x+Math.cos(ang)*40,y:h.y+Math.sin(ang)*40,tx:tg,r:s.r,c:s.c,dur:s.dur,s,pm,tick:0,sp:2.2});X.shake=Math.max(X.shake,3);X.play('bt_cannon',300);break;
   case'quake':{const len=s.r,ca=Math.cos(ang),sa=Math.sin(ang);for(const u of X.alive(1)){const dx=u.x-h.x,dy=u.y-h.y;const along=dx*ca+dy*sa,off=Math.abs(-dx*sa+dy*ca);if(along>10&&along<len&&off<46){this.dmg(X,u,this.base(X,u)*s.m*pm,s);this.slow(u,1200+pm*900,0.05);}}
     const pts=[];let x=h.x+ca*14,y=h.y+sa*14;for(let i=0;i<=14;i++){pts.push([x+R(-9,9)*(i?1:0),y+R(-6,6)*(i?1:0)]);x+=ca*len/14;y+=sa*len/14;}this.fx({k:'quake',pts,dur:1600});X.shake=12;X.play('bt_cannon',100);break;}
   case'curse':for(const u of this.near(X,tg.x,tg.y,s.r)){if(u.curse0==null)u.curse0=u.dmg;u.dmg=u.curse0*Math.max(0.25,0.65-0.25*pm);u.curseUntil=now+s.dur;if(!this.mods.includes(u))this.mods.push(u);}this.fx({k:'ring',x:tg.x,y:tg.y,r:s.r,c:s.c,dur:700,w:6});this.fx({k:'aura',x:tg.x,y:tg.y,r:s.r*0.6,c:s.c,dur:900});X.play('bt_cry',150);break;}},
 step(X,dt){const h=X.hero;if(h.dead)return;const now=performance.now();
  if(this.regen&&h.hp<h.hpMax)h.hp=Math.min(h.hpMax,h.hp+h.hpMax*this.regen*dt/60*6);
  // 시간 지난 효과 되돌리기
  for(let i=this.mods.length-1;i>=0;i--){const u=this.mods[i];let keep=false;if(u.slowUntil){if(now>u.slowUntil){u.spd=u.spd0s;u.slowUntil=0;}else keep=true;}if(u.rallyUntil){if(now>u.rallyUntil){u.dmg=u.rally0;u.rally0=null;u.rallyUntil=0;}else keep=true;}if(u.curseUntil){if(now>u.curseUntil){u.dmg=u.curse0;u.curse0=null;u.curseUntil=0;}else keep=true;}if(!keep||u.dead)this.mods.splice(i,1);}
  // 광전: 둘레를 쉼 없이 벤다
  if(this.berserk>now&&(!this.bt||now-this.bt>260)){this.bt=now;for(const u of this.near(X,h.x,h.y,this.bs.r))this.dmg(X,u,this.base(X,u)*this.bs.m*this.bpm,this.bs);this.fx({k:'arc',x:h.x,y:h.y-20,r:80,a:Math.random()*7,c:'#ff6a4a',dur:200});}
  // 기술 쓰기 (한 번에 하나)
  const E=X.alive(1);if(E.length&&(!this.gcd||now>this.gcd)){for(const o of this.L){if(now<o.next)continue;let tg=null,d=1e9;for(const u of E){const dd=Math.hypot(u.x-h.x,u.y-h.y);if(dd<d){d=dd;tg=u;}}if(!tg||d>o.s.rng)continue;
    if(o.s.t==='fear'&&this.near(X,h.x,h.y,o.s.r).length<3)continue;if(o.s.t==='storm'||o.s.t==='rally'){if(this.near(X,h.x,h.y,o.s.r).length<3)continue;}
    this.cast(X,o,tg,d);o.next=Math.max(o.next,now+o.cd);this.gcd=now+220;break;}}
  // 날아가는 것
  for(const q of this.P){if(q.dead)continue;q.life-=dt;if(q.life<=0){q.dead=true;if(q.boom)this.explode(X,q);continue;}
   if(q.home){if(!q.tx||q.tx.dead){let b=null,bd=1e9;for(const u of E){const dd=Math.hypot(u.x-q.x,u.y-q.y);if(dd<bd){bd=dd;b=u;}}q.tx=b;}if(q.tx){const dx=q.tx.x-q.x,dy=q.tx.y-20-q.y,dd=Math.hypot(dx,dy)||1;q.vx+=(dx/dd*q.sp-q.vx)*0.15;q.vy+=(dy/dd*q.sp-q.vy)*0.15;}}
   else if(q.tx&&!q.tx.dead&&q.kind!=='spark'){const dx=q.tx.x-q.x,dy=q.tx.y-18-q.y,dd=Math.hypot(dx,dy)||1;const sp=Math.hypot(q.vx,q.vy);q.vx=dx/dd*sp;q.vy=dy/dd*sp;}
   if(q.wob){q.vx+=(Math.random()-0.5)*1.2;q.vy+=(Math.random()-0.5)*1.2;}
   q.x+=q.vx*dt;q.y+=q.vy*dt;
   if(q.orb){q.tick+=dt;if(q.tick>6){q.tick=0;for(let k=0;k<3;k++){const a=Math.random()*7;this.P.push({x:q.x,y:q.y,vx:Math.cos(a)*8,vy:Math.sin(a)*8,life:22,s:q.s,pm:q.pm,kind:'shard',r:16,pierce:1});}}continue;}
   for(const u of E){if(Math.hypot(u.x-q.x,u.y-18-q.y)>q.r||u===q.last)continue;
     if(q.boom){q.dead=true;this.explode(X,q);break;}
     this.dmg(X,u,this.base(X,u)*q.s.m*q.pm,q.s);if(q.s.slow)this.slow(u,q.s.slow);q.last=u;
     if(q.home){q.hits--;q.tx=null;if(q.hits<=0)q.dead=true;}else if(!q.pierce){q.dead=true;}break;}}
  this.P=this.P.filter(q=>!q.dead);
  // 이어지는 효과 (회선참·화염벽·뇌우·눈보라·유성)
  for(const f of this.E){const k=(now-f.t0)/f.dur;if(f.follow){f.x=h.x;f.y=h.y;}if(k>=1)continue;
   if(f.k==='whirl'&&now-(f.tick||0)>240){f.tick=now;for(const u of this.near(X,h.x,h.y,f.r))this.dmg(X,u,this.base(X,u)*f.s.m*f.pm,f.s);}
   if(f.k==='wall'&&now-(f.tick||0)>300){f.tick=now;const ca=Math.cos(f.a),sa=Math.sin(f.a);for(const u of X.alive(1)){const dx=u.x-f.x,dy=u.y-f.y;const along=dx*ca+dy*sa,off=Math.abs(-dx*sa+dy*ca);if(Math.abs(along)<f.r/2&&off<f.s.r/2)this.dmg(X,u,this.base(X,u)*f.s.m*f.pm,f.s);}}
   if(f.k==='field'&&now-(f.tick||0)>350){f.tick=now;for(const u of this.near(X,f.x,f.y,f.r)){this.dmg(X,u,this.base(X,u)*f.s.m*f.pm,f.s);this.slow(u,f.s.slow);}}
   if(f.k==='storm'&&now-(f.tick||0)>420){f.tick=now;const g=this.near(X,h.x,h.y,f.r);if(g.length){const u=g[R(0,g.length-1)];for(const v of this.near(X,u.x,u.y,60))this.dmg(X,v,this.base(X,v)*f.s.m*f.pm,f.s);this.fx({k:'bolt',x:u.x,y:u.y,c:f.c,dur:260});X.shake=Math.max(X.shake,3);X.play('bt_gun',200);}}
   if(f.k==='rain'&&now-(f.tick||0)>400){f.tick=now;for(const u of this.near(X,f.x,f.y,f.r)){this.dmg(X,u,this.base(X,u)*f.s.m*f.pm,f.s);this.slow(u,f.s.slow,0.45);if(u.rng>40)u.cd=Math.max(u.cd||0,30);}}
   if(f.k==='tornado'){const T=f.tx&&!f.tx.dead?f.tx:null;if(!T){let b=null,bd=1e9;for(const u of X.alive(1)){const dd=Math.hypot(u.x-f.x,u.y-f.y);if(dd<bd){bd=dd;b=u;}}f.tx=b;}
     if(f.tx){const dx=f.tx.x-f.x,dy=f.tx.y-f.y,dd=Math.hypot(dx,dy)||1;f.x+=dx/dd*Math.min(f.sp,dd);f.y+=dy/dd*Math.min(f.sp,dd);}
     for(const u of this.near(X,f.x,f.y,f.r*1.8)){if(u.boss)continue;const dx=f.x-u.x,dy=f.y-u.y,dd=Math.hypot(dx,dy)||1;const pull=Math.min(dd,3.2);u.x+=dx/dd*pull-dy/dd*1.6;u.y+=dy/dd*pull+dx/dd*1.6;}
     if(now-(f.tick||0)>260){f.tick=now;for(const u of this.near(X,f.x,f.y,f.r))this.dmg(X,u,this.base(X,u)*f.s.m*f.pm,f.s);}}
   if(f.k==='meteor'&&!f.hitDone&&k>0.7){f.hitDone=1;for(const u of this.near(X,f.x,f.y,f.r))this.dmg(X,u,this.base(X,u)*f.s.m*f.pm,f.s);this.fx({k:'burst',x:f.x,y:f.y-10,r:f.r,c:'rgba(255,120,30,',dur:500});this.fx({k:'ring',x:f.x,y:f.y,r:f.r*1.1,c:'#ff8a3a',dur:500,w:8});X.shake=10;X.play('bt_cannon',100);}}
  this.E=this.E.filter(f=>now-f.t0<f.dur+(f.delay||0));},
 explode(X,q){const s=q.s;for(const u of this.near(X,q.x,q.y+18,q.boom)){this.dmg(X,u,this.base(X,u)*s.m*q.pm,s);if(s.slow)this.slow(u,s.slow);}const ice=q.kind==='ice';this.fx({k:'burst',x:q.x,y:q.y,r:q.boom,c:ice?'rgba(190,240,255,':'rgba(255,130,40,',dur:380});this.fx({k:'ring',x:q.x,y:q.y+18,r:q.boom,c:ice?'#c8f4ff':'#ffa040',dur:380});X.shake=Math.max(X.shake,q.boom>100?6:3);},
 draw(g,t,X){const now=performance.now();
  for(const f of this.E){const k=(now-f.t0-(f.delay||0))/f.dur;if(k<0||k>=1)continue;g.save();
   if(f.k==='arc'){g.globalCompositeOperation='lighter';g.strokeStyle=f.c;g.globalAlpha=1-k;g.lineWidth=7*(1-k)+2;g.beginPath();g.arc(f.x,f.y,f.r*(0.7+k*0.3),f.a-1.1+k*0.6,f.a+1.1+k*0.6);g.stroke();}
   else if(f.k==='whirl'){g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const a=now/90+i*2.1;g.strokeStyle=f.c;g.globalAlpha=0.6;g.lineWidth=5;g.beginPath();g.arc(f.x,f.y-20,f.r*(0.6+i*0.15),a,a+1.6);g.stroke();}}
   else if(f.k==='ring'){g.strokeStyle=f.c;g.globalAlpha=1-k;g.lineWidth=(f.w||6)*(1-k)+1;const n=f.n||1;for(let i=0;i<n;i++){const kk=Math.min(1,k+i*0.15);g.beginPath();g.ellipse(f.x,f.y,f.r*kk,f.r*kk*0.55,0,0,7);g.stroke();}}
   else if(f.k==='burst'){g.globalCompositeOperation='lighter';const r=f.r*(0.3+k*0.7);const gr=g.createRadialGradient(f.x,f.y,0,f.x,f.y,r);gr.addColorStop(0,f.c+(0.9*(1-k))+')');gr.addColorStop(1,f.c+'0)');g.fillStyle=gr;g.beginPath();g.arc(f.x,f.y,r,0,7);g.fill();}
   else if(f.k==='aura'){g.globalCompositeOperation='lighter';g.globalAlpha=0.35+0.2*Math.sin(now/80);const gr=g.createRadialGradient(f.x,f.y-30,5,f.x,f.y-30,f.r);gr.addColorStop(0,f.c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(f.x,f.y-30,f.r,0,7);g.fill();}
   else if(f.k==='claw'){g.globalCompositeOperation='lighter';g.strokeStyle=f.c;g.globalAlpha=1-k;g.lineWidth=5;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(f.x-22+i*12,f.y-26);g.quadraticCurveTo(f.x+i*12,f.y,f.x+18+i*12,f.y+24);g.stroke();}}
   else if(f.k==='cone'){g.globalCompositeOperation='lighter';g.translate(f.x,f.y);g.rotate(f.a);const gr=g.createRadialGradient(0,0,10,0,0,f.r*(0.5+k*0.5));gr.addColorStop(0,f.fire?'rgba(255,200,80,.9)':'rgba(200,230,255,.8)');gr.addColorStop(1,f.fire?'rgba(255,60,0,0)':'rgba(120,180,255,0)');g.fillStyle=gr;g.globalAlpha=1-k;g.beginPath();g.moveTo(0,0);g.arc(0,0,f.r*(0.5+k*0.5),-0.85,0.85);g.closePath();g.fill();}
   else if(f.k==='line'){g.globalCompositeOperation='lighter';g.translate(f.x,f.y);g.rotate(f.a);g.globalAlpha=1-k;const gr=g.createLinearGradient(0,0,f.r,0);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(160,200,255,0)');g.fillStyle=gr;g.fillRect(0,-5*(1-k)-2,f.r*Math.min(1,k*3),10*(1-k)+4);}
   else if(f.k==='wall'){g.globalCompositeOperation='lighter';const ca=Math.cos(f.a),sa=Math.sin(f.a);for(let i=0;i<14;i++){const u=(i/13-0.5)*f.r;const x=f.x+ca*u,y=f.y+sa*u;const fl=0.6+0.4*Math.sin(now/70+i*1.7);const gr=g.createRadialGradient(x,y-14,2,x,y-14,26*fl);gr.addColorStop(0,'rgba(255,230,120,.9)');gr.addColorStop(0.5,'rgba(255,110,20,.6)');gr.addColorStop(1,'rgba(200,30,0,0)');g.fillStyle=gr;g.globalAlpha=k>0.85?(1-k)/0.15:1;g.beginPath();g.ellipse(x,y-14,16,30*fl,0,0,7);g.fill();}}
   else if(f.k==='field'){g.globalAlpha=Math.min(1,(1-k)*4)*0.8;g.fillStyle='rgba(220,245,255,.15)';g.beginPath();g.ellipse(f.x,f.y,f.r,f.r*0.55,0,0,7);g.fill();g.fillStyle='#f4fcff';for(let i=0;i<40;i++){const a=i*2.4+now/400,rr=f.r*((i*37%100)/100);const x=f.x+Math.cos(a)*rr,y=f.y+Math.sin(a)*rr*0.55-((now/3+i*53)%120)+60;g.fillRect(x,y,3,3);}}
   else if(f.k==='storm'){g.globalAlpha=0.35*Math.min(1,(1-k)*4);g.fillStyle='#1a2030';g.beginPath();g.ellipse(f.x,f.y-180,f.r*0.7,60,0,0,7);g.fill();}
   else if(f.k==='bolt'||f.k==='zap'){g.globalCompositeOperation='lighter';const pts=f.pts||[[f.x+R(-10,10),f.y-260],[f.x+R(-20,20),f.y-170],[f.x+R(-15,15),f.y-90],[f.x,f.y-10]];g.strokeStyle=f.c;g.globalAlpha=1-k;g.shadowColor='#9cf';g.shadowBlur=14;g.lineWidth=3.2;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const[a0,b0]=pts[i-1],[a1,b1]=pts[i];for(let s2=1;s2<=3;s2++){const u=s2/3;g.lineTo(a0+(a1-a0)*u+(s2<3?R(-9,9):0),b0+(b1-b0)*u+(s2<3?R(-9,9):0));}}g.stroke();}
   else if(f.k==='meteor'){const kk=Math.min(1,k/0.7);const x=f.x+300*(1-kk),y=f.y-500*(1-kk);g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,y,2,x,y,40);gr.addColorStop(0,'rgba(255,240,180,1)');gr.addColorStop(0.4,'rgba(255,120,30,.8)');gr.addColorStop(1,'rgba(255,40,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,40,0,7);g.fill();g.strokeStyle='rgba(255,140,40,.5)';g.lineWidth=14;g.beginPath();g.moveTo(x,y);g.lineTo(x+90,y-150);g.stroke();if(k<0.7){g.strokeStyle='rgba(255,80,20,.5)';g.lineWidth=2;g.beginPath();g.ellipse(f.x,f.y,f.r,f.r*0.55,0,0,7);g.stroke();}}
   else if(f.k==='gust'){g.translate(f.x,f.y);g.rotate(f.a);g.lineCap='round';for(let i=0;i<16;i++){const off=((i*53)%100/100-0.5)*1.6;const d0=f.r*(k*1.1-0.15+(i%5)*0.04);const L=50+(i%4)*18;g.globalAlpha=(1-k)*0.75;g.strokeStyle=i%3?'rgba(225,250,235,1)':'rgba(170,215,185,1)';g.lineWidth=2+(i%3);g.beginPath();const y0=Math.sin(off)*d0;g.moveTo(Math.cos(off)*d0-L,y0);g.quadraticCurveTo(Math.cos(off)*d0-L/2,y0-8,Math.cos(off)*d0,y0);g.stroke();}
     for(let i=0;i<7;i++){const d0=f.r*Math.min(1,k*1.3)*((i*29%100)/100);const a=((i*41%100)/100-0.5)*1.4;g.save();g.translate(Math.cos(a)*d0,Math.sin(a)*d0);g.rotate(now/90+i);g.fillStyle=i%2?'#7aa04a':'#b58a3a';g.globalAlpha=1-k;g.beginPath();g.ellipse(0,0,5,2.5,0,0,7);g.fill();g.restore();}}
   else if(f.k==='rain'){const fade=Math.min(1,k*6,(1-k)*5);g.globalAlpha=0.5*fade;g.fillStyle='#2a3444';g.beginPath();g.ellipse(f.x,f.y-210,f.r*0.95,46,0,0,7);g.fill();g.globalAlpha=0.35*fade;g.fillStyle='#3d4a5e';g.beginPath();g.ellipse(f.x-f.r*0.4,f.y-226,f.r*0.55,34,0,0,7);g.ellipse(f.x+f.r*0.45,f.y-220,f.r*0.5,30,0,0,7);g.fill();
     g.globalAlpha=0.18*fade;g.fillStyle='#8fc0ff';g.beginPath();g.ellipse(f.x,f.y,f.r,f.r*0.5,0,0,7);g.fill();g.globalAlpha=0.75*fade;g.strokeStyle='#b8d8ff';g.lineWidth=1.6;g.beginPath();
     for(let i=0;i<70;i++){const sx=((i*97)%200/200-0.5)*2*f.r,ph=((now*0.9+i*137)%300)/300;const x=f.x+sx-ph*14,y=f.y-200+ph*230+((i*61)%40)-20;g.moveTo(x,y);g.lineTo(x-4,y+16);}g.stroke();
     g.strokeStyle='rgba(200,225,255,.6)';g.lineWidth=1;for(let i=0;i<10;i++){const ph=((now+i*211)%600)/600;const sx=((i*71)%200/200-0.5)*1.7*f.r,sy=((i*43)%100/100-0.5)*f.r*0.8;g.globalAlpha=(1-ph)*0.6*fade;g.beginPath();g.ellipse(f.x+sx,f.y+sy,4+ph*14,(4+ph*14)*0.45,0,0,7);g.stroke();}}
   else if(f.k==='tornado'){const fade=Math.min(1,k*8,(1-k)*6);g.globalAlpha=0.35*fade;g.fillStyle='#000';g.beginPath();g.ellipse(f.x,f.y,f.r*0.8,f.r*0.3,0,0,7);g.fill();
     for(let i=0;i<26;i++){const t2=i/25;const y=f.y-t2*230;const w=12+t2*t2*f.r*1.3;const a=now/70+i*0.7;g.globalAlpha=(0.25+0.4*(1-t2))*fade;g.strokeStyle=i%2?'rgba(200,210,225,1)':'rgba(150,165,185,1)';g.lineWidth=3+t2*4;g.beginPath();g.ellipse(f.x+Math.sin(now/240+t2*3)*14*t2,y,w,w*0.28,0,a%6.28,a%6.28+3.6);g.stroke();}
     g.fillStyle='#6a5a40';for(let i=0;i<10;i++){const a=now/120+i*0.63,t2=((now/700+i*0.1)%1);g.globalAlpha=fade;g.fillRect(f.x+Math.cos(a)*(20+t2*f.r),f.y-t2*200+Math.sin(a)*8,4,4);}}
   else if(f.k==='quake'){const p=f.pts;const grow=Math.min(1,k*5);const n=Math.max(2,Math.ceil(p.length*grow));const fade=k>0.7?(1-k)/0.3:1;g.lineJoin='round';
     g.globalAlpha=0.55*fade;g.strokeStyle='#3a2410';g.lineWidth=16;g.beginPath();g.moveTo(...p[0]);for(let i=1;i<n;i++)g.lineTo(...p[i]);g.stroke();
     g.globalAlpha=fade;g.strokeStyle='#120a04';g.lineWidth=7;g.stroke();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,120,40,.55)';g.lineWidth=2;g.stroke();g.globalCompositeOperation='source-over';
     for(let i=1;i<n;i+=2){const[x,y]=p[i];g.strokeStyle='#2a1808';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-18,18),y+R(-10,10));g.stroke();}
     if(k<0.35)for(let i=0;i<n;i+=1){const[x,y]=p[i];const up=k*260;g.fillStyle=i%2?'#8a6a48':'#5a4630';g.globalAlpha=1-k/0.35;g.fillRect(x+((i*13)%9)-4,y-up*(0.5+(i%3)*0.3)+up*up/300,6,5);}
     if(k<0.5){g.globalAlpha=(0.5-k)*0.9;for(let i=0;i<n;i+=2){const[x,y]=p[i];const gr=g.createRadialGradient(x,y-10,2,x,y-10,34);gr.addColorStop(0,'rgba(170,140,100,.8)');gr.addColorStop(1,'rgba(170,140,100,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y-10,34,0,7);g.fill();}}}
   else if(f.k==='lab'){const im=IMG['sk_'+f.s.id];g.globalAlpha=1-k*k;const y=f.y-k*24;if(im&&im.naturalWidth)g.drawImage(im,f.x-15,y-34,30,30);g.font='700 14px "Gowun Batang",serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.8)';g.fillStyle=f.s.kind==='do'?'#bfe6ff':'#ffe08a';g.strokeText(f.s.n,f.x,y+10);g.fillText(f.s.n,f.x,y+10);}
   g.restore();}
  for(const q of this.P){g.save();g.globalCompositeOperation='lighter';const a=Math.atan2(q.vy,q.vx);
   if(q.kind==='arrow'){g.globalCompositeOperation='source-over';g.translate(q.x,q.y);g.rotate(a);g.strokeStyle='#3a2a1a';g.lineWidth=1.8;g.beginPath();g.moveTo(-10,0);g.lineTo(6,0);g.stroke();g.fillStyle='#ddd';g.fillRect(4,-1.5,5,3);}
   else if(q.kind==='raven'){g.globalCompositeOperation='source-over';g.translate(q.x,q.y);g.fillStyle='#16121c';const fl=Math.sin(now/50+q.x)*6;g.beginPath();g.moveTo(-10,fl);g.lineTo(0,0);g.lineTo(10,fl);g.lineTo(0,4);g.closePath();g.fill();}
   else{const col=q.kind==='ice'||q.kind==='shard'||q.kind==='orb'?['rgba(230,250,255,1)','rgba(120,210,255,.7)','rgba(80,160,255,0)']:q.kind==='spark'?['rgba(255,255,255,1)','rgba(150,210,255,.8)','rgba(60,120,255,0)']:['rgba(255,240,170,1)','rgba(255,120,30,.8)','rgba(255,40,0,0)'];const r=q.kind==='fireball'?22:q.kind==='orb'?18:q.kind==='shard'?6:10;
     g.strokeStyle=col[1];g.lineWidth=r*0.8;g.globalAlpha=0.5;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*3,q.y-q.vy*3);g.stroke();g.globalAlpha=1;const gr=g.createRadialGradient(q.x,q.y,1,q.x,q.y,r);gr.addColorStop(0,col[0]);gr.addColorStop(0.5,col[1]);gr.addColorStop(1,col[2]);g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,r,0,7);g.fill();}
   g.restore();}},
 end(){const S=skills();for(const id of Object.keys(this.used||{}))if(S[id]&&S[id].m<100&&Math.random()<0.5)S[id].m=Math.min(100,S[id].m+1);}};
window.VSSK=VSSK;

// 도사로 시작하면 풍우술 「호풍」을 이미 조금 익히고 있다
{const _sg=startGame;startGame=function(...a){const r=_sg.apply(this,a);const give=()=>{try{if(G&&G.p&&G.p.prof==='taoist'){const S=skills();if(!S.ws_wind)S.ws_wind={m:40,lv:1,y:G.y,mo:G.m};}}catch(e){}};give();if(r&&r.then)r.then(give);return r;};}

/* ================= 도술 이펙트: Higgsfield AI 영상에서 뽑은 프레임 (img/hfx_0·1.webp) ================= */
const HFX_META={"fs_bolt": [0, 0], "fs_ball": [0, 24], "fs_wall": [0, 48], "fs_meteor": [0, 72], "ls_charged": [0, 96], "ls_chain": [0, 120], "ls_storm": [0, 144], "ls_tele": [0, 168], "cs_bolt": [0, 192], "cs_nova": [0, 216], "cs_blizzard": [1, 0], "cs_orb": [1, 24], "su_raven": [1, 48], "su_wolf": [1, 72], "su_golem": [1, 96], "cu_weaken": [1, 120], "ws_wind": [1, 144], "ws_rain": [1, 168], "ws_tornado": [1, 192], "ws_quake": [1, 216]};
const HFX={img:[],ok:false,S:256,C:16};
(function(){let n=0;['img/hfx_0.webp','img/hfx_1.webp'].forEach((src,i)=>{const im=new Image();im.decoding='async';im.onload=()=>{if(++n>=2)HFX.ok=true;};im.src=src;HFX.img[i]=im;});})();
// at: 그릴 자리(tg 목표·hero 주인공·ent 술법이 남긴 자리·mid 둘 사이) · sz: 범위 배율 · min: 최소 크기(월드 px) · ms: 재생 시간(0이면 술법 지속시간)
const HFX_CFG={fs_bolt:{at:'tg',sz:2.4,min:260,ms:1200,flip:1},fs_ball:{at:'tg',sz:2.6,min:360,ms:1500},fs_wall:{at:'ent',sz:3,min:420,ms:0},fs_meteor:{at:'tg',sz:2.8,min:440,ms:1600},
 ls_charged:{at:'hero',sz:1,min:420,ms:1300,flip:1,fwd:0.25},ls_chain:{at:'mid',sz:1,min:480,ms:1200,flip:1},ls_storm:{at:'ent',sz:1.5,min:620,ms:0},ls_tele:{at:'hero',sz:3,min:320,ms:1100},
 cs_bolt:{at:'tg',sz:2.4,min:250,ms:1200,flip:1},cs_nova:{at:'hero',sz:2,min:400,ms:1300},cs_blizzard:{at:'ent',sz:2.6,min:420,ms:0},cs_orb:{at:'hero',sz:2.4,min:380,ms:1800,flip:1,fwd:0.35},
 su_raven:{at:'hero',sz:1,min:400,ms:1700,keepP:1},su_wolf:{at:'hero',sz:1,min:380,ms:1500},su_golem:{at:'hero',sz:1,min:360,ms:1700,dx:40},cu_weaken:{at:'tg',sz:2.3,min:400,ms:1500},
 ws_wind:{at:'hero',sz:1.8,min:440,ms:1100,flip:1,fwd:0.45},ws_rain:{at:'ent',sz:2.5,min:480,ms:0},ws_tornado:{at:'ent',sz:3.4,min:380,ms:0},ws_quake:{at:'tg',sz:1,min:300,ms:2600,alpha:1,oy:0,sy:0.62}};
function hfxOn(id){return HFX.ok&&HFX_META[id]&&HFX_CFG[id]&&!(G&&G.settings&&G.settings.hfxOff);}
Object.assign(VSSK,{
 init:(function(o){return function(X){this.H=[];return o.call(this,X);};})(VSSK.init),
 cast:(function(o){return function(X,ob,tg,d){const id=ob.s.id;if(!hfxOn(id))return o.call(this,X,ob,tg,d);if(id==='ws_quake')return hfxQuake(this,X,ob,tg);const h=X.hero;const hx0=h.x,hy0=h.y;const bE=new Set(this.E),bP=new Set(this.P);
   const r=o.call(this,X,ob,tg,d);try{const C=HFX_CFG[id],s=ob.s;let ent=null;for(const f of this.E)if(!bE.has(f)&&f.k!=='lab'){f.hide=1;if(f.s===s&&!ent)ent=f;}if(!C.keepP)for(const q of this.P)if(!bP.has(q))q.hide=1;
     const size=Math.max(C.min,(s.r||100)*C.sz);const dir=tg&&tg.x<hx0?-1:1;const ms=C.ms||(ent&&ent.dur)||(s.dur)||1500;
     (this.H||(this.H=[])).push({id,t0:performance.now(),ms,size,dir,at:C.at,ent,tx:tg?tg.x:h.x,ty:tg?tg.y:h.y,hx:hx0,hy:hy0,C});X.shake=Math.max(X.shake||0,id==='fs_meteor'||id==='ws_quake'?10:4);}catch(e){console.error(e);}return r;};})(VSSK.cast),
 explode:(function(o){return function(X,q){if(!q.hide)return o.call(this,X,q);const b=new Set(this.E);const r=o.call(this,X,q);for(const f of this.E)if(!b.has(f))f.hide=1;return r;};})(VSSK.explode),
 step:(function(o){return function(X,dt){const b=new Set(this.E);const r=o.call(this,X,dt);const hid=this.E.filter(f=>f.hide&&f.s);if(hid.length)for(const f of this.E){if(b.has(f)||f.hide||f.k==='lab')continue;
     if(hid.some(e=>(e.k==='storm'&&f.k==='bolt')||Math.hypot((f.x||0)-e.x,(f.y||0)-e.y)<40))f.hide=1;}const now=performance.now();if(this.H){for(const e of this.H)if(e.id==='ws_quake'&&!e.done&&now-e.t0>e.ms*0.33)hfxQuakeHit(this,X,e);this.H=this.H.filter(e=>now-e.t0<e.ms);}if(this.F)this.F=this.F.filter(f=>now-f.t0<900);return r;};})(VSSK.step),
 draw:(function(o){return function(g,t,X){const E=this.E,P=this.P;this.E=E.filter(f=>!f.hide);this.P=P.filter(q=>!q.hide);try{o.call(this,g,t,X);}finally{this.E=E;this.P=P;}try{hfxDraw(g,X,this);}catch(e){console.error(e);}};})(VSSK.draw)});
function hfxFrame(e,now){const N=24,el=now-e.t0;if(e.ms<=2000)return Math.min(N-1,Math.floor(el/e.ms*N));const fi=62;// 긴 술법: 앞 6장 → 6~17 반복 → 끝 6장
  if(el<6*fi)return Math.floor(el/fi);const left=e.ms-el;if(left<6*fi)return Math.min(N-1,18+Math.floor((6*fi-left)/fi));return 6+Math.floor((el-6*fi)/fi)%12;}
function hfxDraw(g,X,V){if(!V.H||!V.H.length||!HFX.ok){if(V.F&&V.F.length)hfxFall(g,V);return;}const now=performance.now(),h=X.hero;
  for(const e of V.H){const m=HFX_META[e.id];if(!m)continue;const im=HFX.img[m[0]];const fr=m[1]+hfxFrame(e,now);const sx=(fr%HFX.C)*HFX.S,sy=Math.floor(fr/HFX.C)*HFX.S;
    let x,y;if(e.at==='ent'&&e.ent){x=e.ent.follow?h.x:e.ent.x;y=e.ent.follow?h.y:e.ent.y;}else if(e.at==='tg'){x=e.tx;y=e.ty;}else if(e.at==='mid'){x=(e.hx+e.tx)/2;y=(e.hy+e.ty)/2;}else{x=e.id==='ls_tele'?h.x:e.hx;y=e.id==='ls_tele'?h.y:e.hy;}
    const w=e.size;if(e.C.fwd)x+=e.dir*w*e.C.fwd;if(e.C.dx)x+=e.dir*e.C.dx;const el=now-e.t0;const fade=Math.min(1,el/120)*Math.min(1,(e.ms-el)/200);
    g.save();g.globalAlpha=Math.max(0,fade);g.globalCompositeOperation=e.C.alpha?'source-over':'lighter';g.translate(x,y-w*(e.C.oy!=null?e.C.oy:0.12));if(e.C.flip&&e.dir<0)g.scale(-1,1);if(e.C.sy)g.scale(1,e.C.sy);g.drawImage(im,sx,sy,HFX.S,HFX.S,-w/2,-w/2,w,w);g.restore();}if(V.F&&V.F.length)hfxFall(g,V);}

// 땅갈라짐: 범위 안 땅이 통째로 꺼져 그 위의 적이 구덩이로 떨어진다 (장수는 크게 다치고 잠깐 묶인다)
function hfxQuake(V,X,ob,tg){const s=ob.s,pm=ob.pm,h=X.hero;V.label(X,s);let cx=tg?tg.x:h.x+h.face*160,cy=tg?tg.y:h.y;const dd=Math.hypot(cx-h.x,cy-h.y);if(dd<90){const a=Math.atan2(cy-h.y,cx-h.x)||0;cx=h.x+Math.cos(a)*120;cy=h.y+Math.sin(a)*120;}
  const R=Math.round(120+60*pm);ob.next=Math.max(ob.next||0,performance.now()+2800);for(const u of X.alive(1))if(Math.hypot(u.x-cx,(u.y-cy)/0.62)<R)V.slow(u,1200,0.02);
  (V.H||(V.H=[])).push({id:'ws_quake',t0:performance.now(),ms:2600,size:R*2.6,dir:1,at:'tg',tx:cx,ty:cy,hx:h.x,hy:h.y,R,s,pm,C:HFX_CFG.ws_quake});X.shake=Math.max(X.shake||0,8);X.play&&X.play('bt_cannon',100);}
function hfxQuakeHit(V,X,e){e.done=1;X.shake=Math.max(X.shake||0,14);const now=performance.now();V.F=V.F||[];
  for(const u of X.alive(1).filter(u=>Math.hypot(u.x-e.tx,(u.y-e.ty)/0.62)<e.R)){if(u.boss){V.dmg(X,u,u.hpMax*(0.25+0.1*e.pm),e.s);V.slow(u,1500,0.05);continue;}
    const im=IMG[u.img];if(V.F.length<80)V.F.push({im,x:u.x,y:u.y,cx:e.tx,cy:e.ty,face:u.face||1,h:38,t0:now});V.dmg(X,u,u.hp+999,e.s);}}
function hfxFall(g,V){const now=performance.now();for(const f of V.F){const k=Math.min(1,(now-f.t0)/900);if(!f.im||!f.im.naturalWidth)continue;const sc=1-k*0.75;const x=f.x+(f.cx-f.x)*k*0.5,y=f.y+(f.cy-f.y)*k*0.5+k*k*30;const h=f.h*sc,w=h*f.im.naturalWidth/f.im.naturalHeight;
  g.save();g.globalAlpha=1-k;g.filter='brightness('+(1-k*0.7)+')';g.translate(x,y);g.rotate(k*1.2*f.face);if(f.face<0)g.scale(-1,1);g.drawImage(f.im,-w/2,-h,w,h);g.restore();}g.filter='none';}
