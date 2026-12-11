/* 조선입지전 — 기술 트리 화면 (빅토리아3식 3갈래 탭 + 문명5식 시대 열·선행 연결선) */
'use strict';
(function(){const css=`
#win.wide{width:min(1200px,calc(100% - 24px));left:12px;right:12px;margin:0 auto}
.tt-top{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}
.tt-cat{background:#efe3c8;border:1px solid #c9b48a;color:var(--ink);font-family:var(--display);font-size:14px;padding:5px 14px;display:flex;flex-direction:column;align-items:center;line-height:1.15;cursor:pointer}
.tt-cat small{font-family:var(--body);font-size:10.5px;color:var(--ink2)}
.tt-cat.on{background:var(--lacquer2);color:var(--gold2);border-color:var(--gold)}.tt-cat.on small{color:var(--hanji2)}
.tt-wrap{position:relative;overflow:auto;height:min(60vh,560px);border:1px solid #c9b48a;background:linear-gradient(#f6eedb,#efe4c9)}
.tt-in{position:relative}
.tt-era{position:absolute;top:0;height:26px;display:flex;align-items:center;justify-content:center;font-family:var(--display);font-size:13px;color:#fbf2dc;background:var(--lacquer3);border-right:1px solid rgba(255,255,255,.25);z-index:2}
.tt-era:nth-child(even){background:var(--lacquer2)}
.tt-band{position:absolute;top:26px;bottom:0}.tt-band.odd{background:rgba(120,90,40,.05)}
.tt-lane{position:absolute;left:0;height:1px;background:rgba(120,90,40,.25)}
.tt-ln{position:absolute;left:4px;font-family:var(--display);font-size:12px;color:var(--red);background:rgba(246,238,219,.92);padding:1px 6px;border:1px solid #d6c39a;z-index:3}
.tt-node{position:absolute;width:206px;height:70px;padding-left:94px!important;box-sizing:border-box;border:1px solid #b9a57c;background:#fbf5e6;color:var(--ink);font-size:11.5px;padding:3px 6px;text-align:left;display:flex;flex-direction:column;justify-content:center;gap:1px;line-height:1.2;cursor:pointer;z-index:2;font-family:inherit}
.tt-node b{font-weight:700;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tt-node small{font-size:10px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tt-node.done{background:#dfe9d8;border-color:#7fa37a;color:#2f5130}
.tt-node.av{background:#fff}.tt-node.av:hover{box-shadow:0 0 0 2px var(--gold)}
.tt-node.lock{background:#ece2cb;color:#8a7b62}
.tt-node.core{border-width:2px;border-color:var(--gold)}.tt-node.core b::before{content:'★ ';color:#b8860b}
.tt-node.tgt{outline:3px solid var(--red);outline-offset:1px}
.tt-node.path{box-shadow:0 0 0 2px rgba(200,60,40,.45)}
.tt-node img{position:absolute;left:4px;top:4px;width:84px;height:62px;object-fit:cover;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,.35)}.tt-node.lock img{filter:grayscale(.75) brightness(.8)}.tt-node b{font-size:13px!important}
.tt-svg{position:absolute;left:0;top:0;pointer-events:none;z-index:1}
.tt-info{margin-top:6px;min-height:38px;font-size:12.5px}
`;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);})();
const TT={COLW:222,NW:206,NH:70,ROWH:84,TOP:34,LEFT:86,SLOTS:4};
function ttLayout(cat){if(!TT.cache)TT.cache={};if(TT.cache[cat])return TT.cache[cat];const fs=TCATS.find(c=>c[0]===cat)[2];const pos={};let y=TT.TOP;const lanes=[];
  for(const f of fs){const rows=[[]];const ids=CHAINS[f]||[];
    for(const id of ids){const t=TECH[id];if(t.gen){pos[id]={x:TT.LEFT+((t.t-1)*TT.SLOTS+t.j)*TT.COLW,row:0};}}
    const coreBy={};for(const id of ids){const t=TECH[id];if(t.gen)continue;(coreBy[t.t]=coreBy[t.t]||[]).push(id);}
    let maxRow=0;for(const[e,list]of Object.entries(coreBy)){list.forEach((id,i)=>{const row=1+Math.floor(i/TT.SLOTS);maxRow=Math.max(maxRow,row);pos[id]={x:TT.LEFT+((+e-1)*TT.SLOTS+(i%TT.SLOTS))*TT.COLW,row};});}
    // 수레·연노는 시대 첫 칸 위에 둔다
    for(const id of ids){const p=pos[id];if(p)p.y=y+p.row*TT.ROWH;}
    lanes.push({f,y,h:(maxRow+1)*TT.ROWH});y+=(maxRow+1)*TT.ROWH+10;}
  const W=TT.LEFT+8*TT.SLOTS*TT.COLW+20;const L={pos,lanes,W,H:y+10};TT.cache[cat]=L;return L;}
function ttState(t){const p=G.p;return p.techs.includes(t.id)?'done':techAvailable(p,t)?'av':'lock';}
// 잠긴 기술을 누르면 그 길에서 지금 연구할 수 있는 가장 앞선 기술을 찾는다
function ttFirstStep(t,seen=new Set()){const p=G.p;if(seen.has(t.id))return null;seen.add(t.id);if(p.techs.includes(t.id))return null;if(techAvailable(p,t))return t;
  for(const r of t.req||[]){const x=ttFirstStep(TECH[r],seen);if(x)return x;}return null;}
function ttPath(t){const out=new Set();const go=id=>{if(out.has(id)||G.p.techs.includes(id))return;out.add(id);for(const r of TECH[id].req||[])go(r);};go(t.id);return out;}
function ttCat(){let c=RTAB;if(!TCATS.some(x=>x[0]===c))c=FIELD_CAT[c]||'prod';RTAB=c;return c;}
function techFxText(t){const a=[];if(t.city){const N={agri:'농업',san:'위생',biz:'상업',road:'도로',edu:'교육',mind:'민심'};for(const[k,v]of Object.entries(t.city))a.push(`영지 ${N[k]||k} +${v}`);}
  if(t.mil)a.push(`군사력 +${Math.round(t.mil*100)}%`);if(t.rs)a.push(`연구 +${(t.rs*100).toFixed(1)}%`);if(t.trade)a.push(`교역 +${(t.trade*100).toFixed(1)}%`);if(t.tax)a.push(`세수 +${(t.tax*100).toFixed(1)}%`);if(t.sea)a.push(`뱃길 +${(t.sea*100).toFixed(1)}%`);return a.join(' · ');}
researchWin=function(){const p=G.p;const c=G.cities[p.city];const canSelf=c.bld.includes('academy')||p.home.includes(c.id);const cat=ttCat();const L=ttLayout(cat);
  const tgt=G.rt&&TECH[G.rt];const np=nationalResearch();const path=tgt?ttPath(tgt):new Set();const inCat=TECHS.filter(t=>t.cat===cat);
  const nodes=inCat.map(t=>{const q=L.pos[t.id];if(!q)return'';const s=ttState(t);const pr=p.research[t.id]||0;
    const pn=t.prod?(t.prod.n!==t.n?` · ${t.prod.n}`:''):t.sci?` · 과학+${t.sci}`:'';const sub=s==='done'?`완료${pn}`:s==='av'?`약 ${estDays(t)}일${pn}`:`${ERA_N[t.t]}${pn}`;
    return`<button class="tt-node ${s}${t.sp?' core':''}${G.rt===t.id?' tgt':''}${path.has(t.id)&&G.rt!==t.id?' path':''}" data-t="${t.id}" style="left:${q.x}px;top:${q.y}px">${ttIc(t.id)}<b>${p.known.includes(t.id)?'◆ ':''}${t.n}</b><small>${sub}</small>${pr&&s!=='done'?`<i style="position:absolute;left:0;bottom:0;height:3px;background:var(--blue);width:${Math.min(100,pr/techCost(t)*100)}%"></i>`:''}</button>`;}).join('');
  let lines='';for(const t of inCat){const q=L.pos[t.id];if(!q)continue;for(const r of t.req||[]){const a=L.pos[r];if(!a||TECH[r].cat!==cat)continue;
      const x1=a.x+TT.NW,y1=a.y+TT.NH/2,x2=q.x,y2=q.y+TT.NH/2;const done=p.techs.includes(r);const hot=path.has(t.id)&&(path.has(r)||done);const mx=(x1+x2)/2;
      lines+=`<path d="M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="${hot?'#c0392b':done?'#6f9a68':'#a8946a'}" stroke-width="${hot?2.6:1.6}" ${done||hot?'':'stroke-dasharray="4 3"'}/>`;}}
  const eras=Array.from({length:8},(_,i)=>`<div class="tt-era" style="left:${TT.LEFT+i*TT.SLOTS*TT.COLW-6}px;width:${TT.SLOTS*TT.COLW}px">${i+1}. ${ERA_N[i+1]}</div><div class="tt-band${i%2?' odd':''}" style="left:${TT.LEFT+i*TT.SLOTS*TT.COLW-6}px;width:${TT.SLOTS*TT.COLW}px"></div>`).join('');
  const lanes=L.lanes.map(l=>`<div class="tt-lane" style="top:${l.y-6}px;width:${L.W}px"></div><div class="tt-ln" style="top:${l.y+12}px">${FIELD_N[l.f]}</div>`).join('');
  const done=TECHS.filter(t=>p.techs.includes(t.id)).length;
  openWin('연구 · 기술 트리',`<div class="tt-top">${TCATS.map(([id,n])=>{const all=TECHS.filter(t=>t.cat===id);const d=all.filter(t=>p.techs.includes(t.id)).length;return`<button class="tt-cat${cat===id?' on':''}" data-cat="${id}">${n}<small>${d}/${all.length}</small></button>`;}).join('')}
    <span class="sub" style="margin:0 0 0 8px;flex:1">전체 ${done}/${TECHS.length} · 국가 연구력 월 <b>${np}</b></span></div>
   <div class="rt-target">${tgt?`목표: <b>${tgt.n}</b> <small>(${TCATS.find(x=>x[0]===tgt.cat)[1]} · ${ERA_N[tgt.t]})</small> <span class="bar"><i style="width:${Math.min(100,(p.research[tgt.id]||0)/techCost(tgt)*100)}%"></i></span> ${Math.round(p.research[tgt.id]||0)}/${techCost(tgt)} ${canSelf?`<button class="mini-btn" id="rt-self">연구하기 (약 ${estDays(tgt)}일)</button>`:'<small>직접 연구는 서원에서</small>'}`:'연구 목표가 없다. 트리에서 기술을 눌러 목표로 정하자.'}</div>
   <div class="tt-wrap" id="tt-wrap"><div class="tt-in" style="width:${L.W}px;height:${L.H}px">${eras}${lanes}<svg class="tt-svg" width="${L.W}" height="${L.H}">${lines}</svg>${nodes}</div></div>
   <div class="tt-info" id="tt-info"><small>기술에 마우스를 올리면 자세한 내용이 나온다. 초록 = 완료 · ★ 금테 = 핵심 기술 · ◆ = 기억 속 지식(기간 절반). 잠긴 기술을 누르면 그 길의 첫 기술이 목표가 되고 빨간 선으로 길을 보여준다.</small></div>`,w=>{
   w.classList.add('wide');const wrap=w.querySelector('#tt-wrap');const key='tt_'+cat;
   if(UI[key])wrap.scrollLeft=UI[key][0],wrap.scrollTop=UI[key][1];else{const focus=(tgt&&tgt.cat===cat&&L.pos[tgt.id])||inCat.filter(t=>ttState(t)==='av').map(t=>L.pos[t.id]).filter(Boolean).sort((a,b)=>a.x-b.x)[0];if(focus)wrap.scrollLeft=Math.max(0,focus.x-200);}
   wrap.addEventListener('scroll',()=>{UI[key]=[wrap.scrollLeft,wrap.scrollTop];});
   w.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{RTAB=b.dataset.cat;sfx('click');researchWin();}));
   const info=w.querySelector('#tt-info');
   w.querySelectorAll('.tt-node').forEach(b=>{const t=TECH[b.dataset.t];
     b.addEventListener('mouseenter',()=>{const miss=(t.req||[]).filter(r=>!p.techs.includes(r)).map(r=>`${TECH[r].n}${TECH[r].cat!==cat?`(${TCATS.find(x=>x[0]===TECH[r].cat)[1]})`:''}`);
       info.innerHTML=`<b>${t.sp?'★ ':''}${t.n}</b> <small>${ERA_N[t.t]} · ${FIELD_N[t.lane]}${isMajor(t)?' · <b style="color:#2e6b2e">전공 분야</b>':' · 전공 아님'}</small> — ${esc(t.d)}<br><small>${t.prod?`발명품 「${t.prod.n}」 재료 ${t.prod.cost}냥 · 시세 약 ${t.prod.price}냥`:'발명품 없음 (효과만)'}${t.sci?` · 서원 과학치 +${t.sci}`:''}${techFxText(t)?' · '+techFxText(t):''}${miss.length?` · <span style="color:#a33">선행: ${miss.join(', ')}</span>`:''}</small>`;});
     b.addEventListener('click',()=>{const s=ttState(t);if(s==='done')return;if(s==='av'){G.rt=t.id;sfx('click');toast(`연구 목표: ${t.n}`);}else{const f=ttFirstStep(t);if(!f)return;G.rt=f.id;UI.ttGoal=t.id;sfx('click');toast(`「${t.n}」까지 가려면 먼저 「${f.n}」부터 연구한다`);}researchWin();});});
   const s=w.querySelector('#rt-self');s&&s.addEventListener('click',async()=>{if(UI.busy)return;UI.busy=true;try{await doResearch(TECH[G.rt]);}finally{UI.busy=false;refresh();}});});};
// 목표를 끝내면: 잠긴 최종 목표가 있으면 그쪽 길로, 아니면 같은 분야 다음 기술
nextTarget=function(t){const p=G.p;if(UI.ttGoal&&TECH[UI.ttGoal]&&!p.techs.includes(UI.ttGoal)){const f=ttFirstStep(TECH[UI.ttGoal]);if(f){G.rt=f.id;return;}}UI.ttGoal=null;
  const f=t.lane||t.f.find(x=>CHAINS[x])||t.f[0];const nx=(CHAINS[f]||[]).map(id=>TECH[id]).find(x=>techAvailable(p,x))||TECHS.filter(x=>x.cat===t.cat).find(x=>techAvailable(p,x));G.rt=nx?nx.id:null;};
// 연구 기간: 전공 분야는 일주일 안팎, 전공이 아니면 쉬운 기술(조선 전·중기)은 최대 30일, 어려운 기술은 최대 두 달
function isMajor(t){const pf=profById(G.p.prof);return pf.fields.includes('all')||t.f.some(f=>pf.fields.includes(f))||pf.fields.includes(t.lane);}
function researchSpan(t){const p=G.p;const major=isMajor(t);const im=1.3-Math.min(100,eff('int'))/200;let d,cap;
  if(major){d=7*im;cap=10;}
  else{const easy=t.t<=2;d=(easy?18+(t.t-1)*8:30+(t.t-3)*6)*(t.sp?1.15:1)*im;cap=easy?30:60;}
  if(p.known.includes(t.id))d*=0.5;if(p.items.includes('encyclo'))d*=0.85;d*=1/(1+techBonus().rs);
  return{d:Math.min(cap,d),cap:p.known.includes(t.id)?Math.ceil(cap*0.5):cap,major};}
estDays=function(t){const s=researchSpan(t);const left=1-Math.min(0.9,(G.p.research[t.id]||0)/techCost(t));return Math.max(2,Math.round(s.d*left));};
doResearch=async function(t){const p=G.p;const s=researchSpan(t);const est=estDays(t);const days=Math.max(2,Math.min(s.cap,Math.round(est*(0.9+Math.random()*0.2))));const sta=Math.min(60,Math.round(days*1.5));if(!(await useDay(sta)))return;sfx('pages');
  await say(`서책을 펴고 「${t.n}」 연구에 매달린다... (${days}일${s.major?' · 전공 분야라 빠르다':' · 전공이 아니라 오래 걸린다'})`);UI.act='연구';grow('int',Math.min(8,days*0.15));UI.act=null;await spend(days,sta);await finishTech(t);nextTarget(t);};
