/* 조선입지전 — 접이식 명령 메뉴와 장수 등용. 기존 기능·저장 구조를 유지한다. */
'use strict';
const COMMAND_STATS=['hp','int','str','tac','cra','biz','spe'];
const GENIUS_RUMOR_CHANCE=0.01;
const originalMakeNpc=makeNpc;
makeNpc=function(c){
  const n=originalMakeNpc(c);
  for(const s of STAT){
    const base=Math.max(1,Number(G.p.st[s.k])||1);
    n.st[s.k]=Math.max(1,Math.min(100,Math.floor(base*(0.55+Math.random()*0.35))));
  }
  return n;
};
const originalRumor=rumor;
rumor=function(c,npc){
  if(npc&&npc.st&&Math.random()<GENIUS_RUMOR_CHANCE){
    npc.genius=true;
    for(const k of COMMAND_STATS)npc.st[k]=R(70,90);
    const talent=pick(COMMAND_STATS.filter(k=>k!=='hp'));
    npc.st[talent]=R(95,100);
    npc.pride=R(60,95);
    return [`이 고을에 ${SN[talent]}에 천재적인 재능을 지닌 ${npc.n}이라는 사람이 있다더군. 마침 그 사람이 바로 나요. 뜻이 맞으면 함께 일할 수도 있소. 인재 등용에서 만나 보시오.`, 'self'];
  }
  return originalRumor(c,npc);
};
function commanderStatsHtml(n){
  return COMMAND_STATS.map(k=>`${esc(SN[k]||k)} ${Number(n.st[k])||0}`).join(' · ');
}
const originalRecruitWin=recruitWin;
function commanderRecruitWin(c){
  originalRecruitWin(c);
  const title=document.querySelector('#win .win-title span');if(title)title.textContent='장수 등용';
  const note=document.querySelector('#win .sub');if(note)note.textContent=`대화로 만난 인물을 장수로 등용한다. 일반 인재는 처음 만날 때 주인공보다 대체로 낮은 능력치를 가진다. 대화 중 1% 확률로 천재 인재의 소문을 듣는다. 장수 ${G.ret.length}명`;
  document.querySelectorAll('#win .mini-st').forEach((cell,i)=>{
    const n=G.met[i];if(!n)return;
    cell.innerHTML=commanderStatsHtml(n)+(n.genius?'<br><b class=\"tag hi\">천재 인재</b>':'');
  });
}
recruitWin=function(c){
  openWin('인재 등용',`<div class='menu-list'><button class='act' id='recruit-commanders'><span>장수</span><small>인물별 능력치·충성·장비·녹봉을 관리한다.</small></button><button class='act' id='recruit-soldiers'><span>병사</span><small>11종 분류 · 부대당 100명 · 분류별 최대 ${fmt(corpsUnitCap())}개</small></button></div>`,w=>{
    w.querySelector('#recruit-commanders').addEventListener('click',()=>commanderRecruitWin(c));
    w.querySelector('#recruit-soldiers').addEventListener('click',()=>corpsWin());
  });
};
const originalRetWin=retWin;
retWin=function(){
  originalRetWin();
  const title=document.querySelector('#win .win-title span');if(title)title.textContent='장수 관리';
  document.querySelectorAll('#win .mini-st').forEach((cell,i)=>{
    const r=G.ret[i];if(!r)return;
    cell.innerHTML=COMMAND_STATS.map(k=>{
      const base=Number(r.st[k])||0;
      const total=rS(r,k);
      return `${esc(SN[k]||k)} ${base}${total>base?` (+${total-base})`:''}`;
    }).join(' · ')+(r.genius?'<br><b class=\"tag hi\">천재 인재</b>':'');
  });
};
const COMMAND_GROUPS=[['personal','개인정보창'],['city','도시정보창'],['nation','나라정보창'],['issues','문제해결'],['work','일하기'],['health','체력관리'],['develop','개발'],['manage','도시경영']];
const COMMAND_DOM={};
function commandButton(text,fn){
  const b=document.createElement('button');b.type='button';b.textContent=text;try{const _m=String(fn).match(/(diplo|council|prison|mission|report)Win\(/);if(_m)b.dataset.k=_m[1];}catch(_e){}
  b.addEventListener('click',async()=>{
    if(!G||UI.busy||!document.querySelector('#msg').hidden)return;
    sfx('click');UI.busy=true;
    try{await fn();}catch(e){console.error(e);toast('명령을 실행하지 못했습니다: '+e.message);}finally{UI.busy=false;refresh();}
  });
  return b;
}
function commandActionGroup(a){
  if(/휴식|약 구입|진료|수련|대련/.test(a.l))return 'health';
  if(/민원|의뢰 게시판|순찰|대청소|뒷조사|징세|세금|소매치기|갈취|사기|털기/.test(a.l))return 'issues';
  if(/일$|일\s|허드렛일|풀무질|하역|나무하기|사냥|약초 캐기|교역|가죽.*팔기|사람들과 대화|노름|홀짝|팔도 유람|투호/.test(a.l))return 'work';
  if(/연구|독서|제조|제작|개발|건설|농장|목장|조선소/.test(a.l))return 'develop';
  return 'manage';
}
function mountCommandMenu(){
  const nav=document.querySelector('#cmd');if(!nav||COMMAND_DOM.personal)return;
  const old=Array.from(nav.children);const originalButtons={};
  for(const b of old)if(b.id)originalButtons[b.id]=b;
  nav.replaceChildren();
  for(const b of old)if(b.dataset.mode)nav.appendChild(b);
  for(const [key,title] of COMMAND_GROUPS){
    const d=document.createElement('details');d.className='command-group';d.dataset.group=key;
    const s=document.createElement('summary');s.textContent=title;d.appendChild(s);
    const body=document.createElement('div');body.className='command-children';d.appendChild(body);nav.appendChild(d);COMMAND_DOM[key]=body;
  }
  const move=(id,group,text)=>{const b=originalButtons[id];if(!b)return;if(text)b.textContent=text;COMMAND_DOM[group].appendChild(b);};
  move('btn-status','personal','인물·능력치');move('btn-inv','personal','소지품·장비');move('btn-ret','personal','장수 관리');
  const hire=document.createElement('details');hire.className='command-subgroup';const hs=document.createElement('summary');hs.textContent='인재 등용';hire.appendChild(hs);
  hire.appendChild(commandButton('장수 등용',()=>commanderRecruitWin(G.cities[G.p.city])));
  if(originalButtons['btn-army']){originalButtons['btn-army'].textContent='병사 모집·관리';hire.appendChild(originalButtons['btn-army']);}
  COMMAND_DOM.personal.appendChild(hire);
  COMMAND_DOM.personal.appendChild(commandButton('한달 결산 보고',()=>reportWin()));
  move('btn-realm','nation','영지·국가 정세');move('btn-world','nation','세계 원정');
  move('btn-rest','health','휴식');move('btn-research','develop','연구');
  if(originalButtons['btn-save'])nav.appendChild(originalButtons['btn-save']);
  const style=document.createElement('style');style.textContent=`
    #main{grid-template-columns:minmax(0,1fr) 190px}
    #cmd .command-group{width:100%;border:1px solid var(--golddim);background:var(--lacquer)}
    #cmd summary{cursor:pointer;font-family:var(--display);padding:10px 7px;color:var(--gold2);font-size:14px;overflow-wrap:anywhere}
    #cmd summary:focus-visible{outline:2px solid var(--gold2);outline-offset:-2px}
    #cmd .command-children{padding:0 5px 6px;display:flex;flex-direction:column;gap:4px}
    #cmd .command-children button,#cmd .command-subgroup button{width:100%;font-size:12px;letter-spacing:0;padding:7px 4px;white-space:normal}
    #cmd .command-subgroup{border:1px solid var(--golddim);padding:2px}
    #cmd .command-subgroup summary{font-size:13px;padding:7px 4px}
    #cmd .command-subgroup button{display:block;margin-top:4px}
    #cmd .dynamic-commands{display:flex;flex-direction:column;gap:4px}
    #cmd .command-source{font-size:11px;color:var(--hanji2);padding:7px 2px 2px}
    #cmd button:disabled{opacity:.45;cursor:not-allowed}
    @media(max-width:820px){#main{grid-template-columns:1fr}#cmd .command-group{flex:1 1 45%;width:auto;align-self:flex-start}#cmd .command-children button{flex:none}}
  `;document.head.appendChild(style);
}
function refreshCommandActions(){
  if(!G||!COMMAND_DOM.personal)return;
  const c=G.cities[G.p.city];if(!c)return;
  for(const key of ['city','issues','work','health','develop','manage']){
    let dynamic=COMMAND_DOM[key].querySelector('.dynamic-commands');
    if(!dynamic){dynamic=document.createElement('div');dynamic.className='dynamic-commands';COMMAND_DOM[key].appendChild(dynamic);}
    dynamic.replaceChildren();
  }
  COMMAND_DOM.city.querySelector('.dynamic-commands').appendChild(commandButton(c.name+' 도시정보',()=>cityWin(G.cities[G.p.city])));
  const buildings=[...new Set([...(c.bld||[]),'hunt',...(G.p.home.includes(c.id)?['home']:[])])].filter(id=>BUILD[id]);
  const seen=new Set();
  for(const id of buildings){
    for(const a of bActions(id,c)){
      if(/인재 등용|부대 모집|의병 모집|저장$|연구$|휴식/.test(a.l))continue;
      const key=commandActionGroup(a);const identity=key+'|'+a.l;
      if(seen.has(identity))continue;seen.add(identity);
      const b=commandButton(a.l,()=>a.fn());b.disabled=!!a.dis;b.title=(BUILD[id].n||id)+(a.note?' · '+a.note:'');
      COMMAND_DOM[key].querySelector('.dynamic-commands').appendChild(b);
    }
  }
  if(c.owner==='player')COMMAND_DOM.manage.querySelector('.dynamic-commands').appendChild(commandButton('장수 대관 임명',()=>govWin(c)));
}
const originalCommandRefresh=refresh;
refresh=function(){originalCommandRefresh();refreshCommandActions();};
mountCommandMenu();
if(G)refreshCommandActions();
