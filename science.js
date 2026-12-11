/* 조선입지전 — 서원 후원: 실학자 모집 · 기구 구매로 과학치를 올려 연구를 빠르게 */
'use strict';
const SCHOLAR_HIRE=300,SCHOLAR_WAGE=20,SCHOLAR_MAX=10,SCHOLAR_SCI=5;
// req: 필요한 기술 · max: 몇 번까지 살 수 있나
// prod: 내가 만든 발명품이 있으면 돈 대신 그것 하나로 들인다
const SCI_TOOLS=[
 {k:'books',n:'서책 구입',cost:300,sci:3,max:5,d:'경서·실학서를 사들인다'},
 {k:'scope',n:'망원경',cost:1500,sci:12,req:'phys_1_0',prod:'망원경',d:'천문 관측으로 만든 망원경으로 하늘을 살핀다'},
 {k:'clock',n:'시계',cost:1000,sci:8,req:'phys_1_1',prod:'시계',d:'역법으로 맞춘 시계. 관측 시각을 정확히 적는다'},
 {k:'measure',n:'도량형 표준기',cost:900,sci:8,req:'phys_1_2',prod:'도량형 표준기',d:'자·되·저울을 하나로 맞춰 실험과 측량을 정확히 한다'},
 {k:'rain',n:'측우기',cost:800,sci:6,req:'phys_1_2',d:'비의 양을 잰다. 농학·천문 연구에 좋다'},
 {k:'armil',n:'혼천의',cost:1500,sci:10,req:'phys_1_0',d:'하늘의 움직임을 본뜬 천문 기구'},
 {k:'clepsydra',n:'자격루',cost:1800,sci:10,req:'phys_2_0',d:'스스로 시각을 알리는 물시계'},
 {k:'sundial',n:'앙부일구',cost:700,sci:5,req:'phys_2_0',prod:'앙부일구',d:'솥 모양 해시계'},
 {k:'specimen',n:'박물 표본실',cost:1600,sci:12,req:'bio_1_0',d:'풀·벌레·광물 표본을 모아 분류한다'},
 {k:'gwancheon',n:'관천대',cost:2000,sci:12,req:'phys_1_0',d:'별과 해의 움직임을 재는 돌 관측대'},
 {k:'herbgarden',n:'약초원',cost:900,sci:7,req:'bio_1_1',d:'약초를 심어 기르며 성질을 살핀다'},
 {k:'micro',n:'현미경',cost:3000,sci:12,req:'bio_2_0',prod:'현미경',d:'작은 생물을 들여다본다'},
 {k:'library',n:'장서각',cost:2500,sci:14,req:'edu_2_1',d:'규장각처럼 책을 모아 간직한다'},
 {k:'press',n:'인쇄 서적',cost:2200,sci:10,req:'printing',prod:'인쇄 서적',max:3,d:'찍어 낸 책을 서원에 들인다'},
 {k:'encyc',n:'백과사전',cost:1800,sci:10,req:'edu_3_1',prod:'백과사전',d:'온갖 지식을 한데 모은 책'},
 {k:'map',n:'지도',cost:1200,sci:8,req:'edu_3_2',prod:'지도',d:'정밀한 지도로 땅을 살핀다'},
 {k:'lab',n:'화학 실험실',cost:4000,sci:15,req:'chem_4_0',d:'증류기·저울·유리 기구를 갖춘다'},
 {k:'observ',n:'관상감 천문대',cost:6000,sci:20,req:'phys_3_1',d:'큰 천문대를 세운다'},
];
function sciOf(cid){const p=G.p;if(!p.sci)p.sci={};if(!p.sci[cid])p.sci[cid]={scholars:0,tools:{}};return p.sci[cid];}
// 연구한 학문이 서원의 과학치를 올린다 (서원이 있는 고을)
// 훈민정음·서당 교육·성균관·박물학·식물 분류·곤충 관찰 같은 학문 기술은 발명품 대신 과학치를 준다 (techs.js의 t.sci)
function sciTech(){let v=0;for(const id of G.p.techs){const t=TECH[id];if(t&&t.sci)v+=t.sci;}return v;}
function sciTechList(){return G.p.techs.map(id=>TECH[id]).filter(t=>t&&t.sci);}
function sciVal(cid){const p=G.p;const c=G.cities[cid];let v=0;if(c&&(c.bld.includes('academy')||(p.home||[]).includes(cid)))v+=sciTech();if(!p.sci||!p.sci[cid])return v;const s=p.sci[cid];v+=s.scholars*SCHOLAR_SCI;for(const t of SCI_TOOLS)v+=(s.tools[t.k]||0)*t.sci;return v;}
function sciMult(cid){return 1/(1+sciVal(cid)/100);}
function sciWin(c){const p=G.p;const draw=()=>{const s=sciOf(c.id);const v=sciVal(c.id);
  openWin(`${c.name} 서원 · 후원`,`<p class="sub">실학자를 모으고 기구를 사들여 이 서원의 <b>과학치</b>를 올린다. 이 고을 서원에서 직접 연구하면 과학치만큼 빨라지고, 국가 연구력도 오른다. 소지금 ${fmt(p.money)}냥</p>
   <div class="rt-target">과학치 <b>${v}</b> <small>(연구한 학문 +${sciTech()} 포함)</small> · 연구 기간 <b>×${sciMult(c.id).toFixed(2)}</b> · 국가 연구력 +${Math.round(v/5)} / 월</div>
   <h4>실학자 모집 (${s.scholars}/${SCHOLAR_MAX}명)</h4>
   <div class="acts"><button class="act" id="sc-hire"${s.scholars>=SCHOLAR_MAX||p.money<SCHOLAR_HIRE?' disabled':''}><span>실학자 한 명 모시기 · ${SCHOLAR_HIRE}냥</span><small>과학치 +${SCHOLAR_SCI} · 매달 녹봉 ${SCHOLAR_WAGE}냥 (못 주면 떠난다)</small></button>${s.scholars?`<button class="act" id="sc-fire"><span>한 명 내보내기</span><small>녹봉을 줄인다</small></button>`:''}</div>
   <h4>기구 · 서책 구매</h4><div class="acts">${SCI_TOOLS.map(t=>{const have=s.tools[t.k]||0;const max=t.max||1;const okT=!t.req||p.techs.includes(t.req);const full=have>=max;
     const mine=t.prod?(p.prods[t.prod]||0):0;const useMine=mine>0;
     return`<button class="act" data-t="${t.k}"${!okT||full||(!useMine&&p.money<t.cost)?' disabled':''}><span>${t.n} · ${useMine?`<b>내 발명품으로</b> (보유 ${fmt(mine)})`:`${fmt(t.cost)}냥`}${max>1?` (${have}/${max})`:full?' · 갖춤':''}</span><small>과학치 +${t.sci} · ${t.d}${t.prod&&!useMine&&okT?` · 공방에서 「${t.prod}」${pp(t.prod,'을')} 만들면 돈 없이 들인다`:''}${!okT?` · <b style="color:#a33">연구 필요: ${TECH[t.req]?TECH[t.req].n:t.req}</b>`:''}</small></button>`;}).join('')}</div>
   <p class="note">훈민정음·서당 교육·성균관·박물학·식물 분류·곤충 관찰·실학 같은 학문 기술은 발명품이 나오지 않는 대신, 연구하면 모든 서원의 과학치가 오른다 (지금 +${sciTech()}${sciTechList().length?`: ${sciTechList().slice(-8).map(t=>`${t.n} +${t.sci}`).join(', ')}${sciTechList().length>8?' 등':''}`:''}). 천문 관측으로 만든 망원경, 역법으로 만든 시계, 측우기를 연구해 만든 도량형 표준기는 서원에 들이면 과학치가 더 오른다. 과학치 100이면 연구 기간이 절반, 200이면 3분의 1이 된다.</p>`,w=>{
   const h=w.querySelector('#sc-hire');h&&h.addEventListener('click',()=>{if(s.scholars>=SCHOLAR_MAX||p.money<SCHOLAR_HIRE)return;p.money-=SCHOLAR_HIRE;s.scholars++;sfx('pages');toast(`실학자 한 명이 ${c.name} 서원에 들어왔다`);refresh();draw();});
   const f=w.querySelector('#sc-fire');f&&f.addEventListener('click',()=>{s.scholars=Math.max(0,s.scholars-1);draw();});
   w.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{const t=SCI_TOOLS.find(x=>x.k===b.dataset.t);const have=s.tools[t.k]||0;if(have>=(t.max||1))return;if(t.prod&&(p.prods[t.prod]||0)>0){p.prods[t.prod]--;if(!p.prods[t.prod])delete p.prods[t.prod];}else{if(p.money<t.cost)return;p.money-=t.cost;}s.tools[t.k]=have+1;sfx('coins');toast(`${jo(t.n,'을')} 들였다. 과학치 +${t.sci}`);refresh();draw();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='academy')A.push({l:`서원 후원`,note:`과학치 ${sciVal(c.id)}`,fn:()=>sciWin(c)});return A;};}
// 직접 연구할 때: 지금 있는 고을의 과학치만큼 빨라진다
{const _rs=researchSpan;researchSpan=function(t){const s=_rs(t);const m=sciMult(G.p.city);return{...s,d:s.d*m,cap:Math.max(2,Math.round(s.cap*m))};};}
{const _nr=nationalResearch;nationalResearch=function(){let s=_nr();if(G.p.sci)for(const cid of Object.keys(G.p.sci))s+=Math.round((sciVal(cid)-sciTech())/5);return s+Math.round(sciTech()/4);};}
function sciMonthly(){const p=G.p;if(!p.sci)return;let wage=0;for(const[cid,s]of Object.entries(p.sci))wage+=s.scholars*SCHOLAR_WAGE;if(!wage)return;
  if(p.money>=wage){p.money-=wage;G.news.push(`실학자 녹봉 ${fmt(wage)}냥`);}else{for(const s of Object.values(p.sci))if(s.scholars)s.scholars--;G.news.push('!녹봉을 주지 못해 실학자들이 서원을 떠났다');}}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)sciMonthly();};}
