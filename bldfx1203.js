/* 12/03 건물 효과 (웹·유니티만, 체험판 제외) — 유니티는 Engine/ENG_BldFx1203.cs 같은 값
   · 양조장: 막걸리·소주·누룩은 양조장 있는 고을 공방(자택)에서만 빚는다 · 투자 Lv마다 술 제조량 +15%
   · 관요: 청자·백자·상감 그릇은 관요 있는 고을에서만 · 투자 Lv마다 도자기 제조량 +15%
   · 온천·격투장: 그 고을 관광 수입(공연장·동물원·박물관·경기장·유람선·온천·격투·풍류·방송·경복궁·타워 하루 수입) +25%/+15% (투자 Lv마다 +5%p)
                 + 매달 관광객 수입(온천 150·격투 90 × 고을 크기 × 민심) · 격투은 민심도 조금
   · 불가사의 5: 나라 전체에 큰 효과 (WFX)
   · 역: 이 고을에서 떠나면 이동 일수 ×0.8 (투자 Lv마다 -3%p, 최소 ×0.6) · 매달 사람이 몰려온다(인구 +0.4%, 외국인 이주민 +)
   · 다문화민 교육센터: 매달 한국어 교육으로 이 고을 이주민의 30%(투자 Lv마다 +5%p, 최대 80%)가 동화 → 질서·민심·교육 + */
(function(){'use strict';
  const K={inv:0.15, onTour:0.25, ssTour:0.15, tourInv:0.05, towerTour:0.30, onBase:150, ssBase:90, ssMind:0.5,
    stSpeed:0.8, stInv:0.03, stMin:0.6, stMig:0.004, stForeign:[1,3],
    mcRate:0.30, mcInv:0.05, mcMax:0.80, mcOrder:3, palCost:0.8, tongFare:0.7};
  const LIQ=new Set(['막걸리','소주','누룩']), POT=new Set(['청자','백자','상감 그릇']);
  const GATE=[[LIQ,'brewery','양조장','막걸리·소주·누룩'],[POT,'gwanyo','관요','청자·백자·상감 그릇']];
  const TOUR=['theater','zoo','museum','stadium','cruise','oncheon','ssireum','pungryu','broadcast','w_gyeongbok','w_tower'];
  const WFX={
    w_palman:'전국 연구비 -20% · 내 모든 고을 교육 매달 +1',
    w_tongje:'해상이동 배삯 -30% · 바닷가 내 고을 성벽·치안 매달 +1',
    w_hwaseong:'전국 공사 기간 -15% · 내 모든 고을 성벽 매달 +2 · 치안 +1',
    w_gyeongbok:'내 모든 고을 민심 매달 +1 · 명성 매달 +10 · 가신 충성 매달 +1',
    w_tower:'전국 관광 수입 +30% · 내 모든 고을 상업 매달 +1'};
  const DESC={brewery:'술(막걸리·소주·누룩)은 양조장이 있는 고을에서만 빚는다 · 투자하면 술 제조량 +15%/Lv',
    gwanyo:'도자기(청자·백자·상감 그릇)는 관요가 있는 고을에서만 굽는다 · 투자하면 제조량 +15%/Lv',
    oncheon:'고을 관광 수입 +25% · 매달 온천 관광객 수입',ssireum:'고을 관광 수입 +15% · 매달 격투 대회 수입 · 민심 +',
    station:'이 고을에서 떠나면 이동 일수 -20% · 매달 사람과 이주민이 몰려온다',
    multicul:'매달 이주민 30%가 한국어 교육으로 동화된다 (질서·민심·교육 +)'};
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const has=(c,b)=>!!(c&&c.bld&&c.bld.includes(b));
  const own=()=>{try{return typeof owned==='function'?owned():[];}catch(e){return[];}};
  const wonder=b=>own().some(c=>has(c,b));
  const lv=(c,b)=>(c&&typeof invLv==='function')?invLv(c.id,b):0;
  const here=()=>(typeof G!=='undefined'&&G&&G.p&&G.cities)?G.cities[G.p.city]:null;
  const fm=n=>typeof fmt==='function'?fmt(Math.round(n)):String(Math.round(n));
  const gateOf=t=>{if(!t||!t.prod)return null;for(const g of GATE)if(g[0].has(t.prod.n))return g;return null;};
  window.BLDFX1203={K,gateOf,tourMult,WFX};

  /* ---- 양조장·관요: 제조 허가 ---- */
  function wrapCraft(){
    if(typeof craftWin==='function'&&!craftWin.__fx&&!window.__w1203_craftWin){window.__w1203_craftWin=1;const _cw=craftWin;
      const f=function(c,home){const p=G.p,keep=p.techs;const miss=new Set();
        const show=keep.filter(id=>{const g=gateOf(TECH[id]);if(g&&!has(c,g[1])){miss.add(g);return false;}return true;});
        if(miss.size)p.techs=show;let r;try{r=_cw.apply(this,arguments);}finally{p.techs=keep;}
        if(miss.size)try{const s=document.querySelector('#win .sub');if(s)s.insertAdjacentHTML('afterend',`<p class="note">${[...miss].map(g=>`${g[3]}: ${g[2]}이 있는 고을에서만`).join(' · ')}</p>`);}catch(e){}
        return r;};
      f.__fx=1;craftWin=f;try{window.craftWin=f;}catch(e){}}
    if(typeof invList==='function'&&!invList.__fx&&!window.__w1203_invList){window.__w1203_invList=1;const _il=invList;const f=function(){return _il.apply(this,arguments).filter(t=>{const g=gateOf(t);return !g||own().some(c=>has(c,g[1]));});};f.__fx=1;invList=f;try{window.invList=f;}catch(e){}}
    if(typeof prodMult==='function'&&!prodMult.__fx&&!window.__w1203_prodMult){window.__w1203_prodMult=1;const _pm=prodMult;const f=function(t){let m=_pm.apply(this,arguments);const g=gateOf(t);if(g)m*=1+K.inv*lv(here(),g[1]);if(g&&g[1]==='gwanyo')m*=1+fwK('pot');return m;};f.__fx=1;prodMult=f;try{window.prodMult=f;}catch(e){}}
  }
  /* ---- 관광 ---- */
  function tourMult(c){let m=1;if(has(c,'oncheon'))m+=K.onTour+K.tourInv*lv(c,'oncheon');if(has(c,'ssireum'))m+=K.ssTour+K.tourInv*lv(c,'ssireum');if(wonder('w_tower'))m+=K.towerTour;m+=fwK('tour');return m;}
  function wrapDaily(){if(typeof DAILY==='undefined')return;for(const k of TOUR){const f=DAILY[k];if(typeof f==='function'&&!f.__tour){const g=c=>f(c)*tourMult(c);g.__tour=1;DAILY[k]=g;}}}
  /* ---- 역·불가사의: 이동·배삯·연구비 ---- */
  function wrapMove(){
    if(typeof travelDays==='function'&&!travelDays.__fx&&!window.__w1203_travelDays){window.__w1203_travelDays=1;const _td=travelDays;const f=function(d){let r=_td.apply(this,arguments);const c=here();if(has(c,'station')){const m=Math.max(K.stMin,K.stSpeed-K.stInv*lv(c,'station'));r=Math.max(1,Math.round(r*m));}return r;};f.__fx=1;travelDays=f;try{window.travelDays=f;}catch(e){}}
    if(typeof seaFare==='function'&&!seaFare.__fx&&!window.__w1203_seaFare){window.__w1203_seaFare=1;const _sf=seaFare;const f=function(){const v=_sf.apply(this,arguments);return Math.round(v*(wonder('w_tongje')?K.tongFare:1)*fwK('fare',true));};f.__fx=1;seaFare=f;try{window.seaFare=f;}catch(e){}}
    if(typeof techCost==='function'&&!techCost.__fx&&!window.__w1203_techCost){window.__w1203_techCost=1;const _tc=techCost;const f=function(){const v=_tc.apply(this,arguments);return Math.round(v*(wonder('w_palman')?K.palCost:1)*fwK('tech',true));};f.__fx=1;techCost=f;try{window.techCost=f;}catch(e){}}
  }
  /* ---- 설명 · 투자 글 ---- */
  function wrapText(){
    if(typeof BUILD==='undefined')return;
    for(const [k,t] of Object.entries({...DESC,...WFX}))if(BUILD[k]&&!BUILD[k].__fx){BUILD[k].d=(BUILD[k].d||'')+` — <b>${t}</b>`;BUILD[k].__fx=1;}
    if(typeof INV_FX!=='undefined'&&!INV_FX.__fx1203){
      const add={brewery:l=>`술 제조량 +${l*15}%`,gwanyo:l=>`도자기 제조량 +${l*15}%`,oncheon:l=>`관광 수입 +${25+l*5}% · 관광객 +${l*10}%`,ssireum:l=>`관광 수입 +${15+l*5}% · 대회 수입 +${l*10}%`,
        station:l=>`이동 일수 ×${Math.max(K.stMin,K.stSpeed-K.stInv*l).toFixed(2)} · 이주 +${l*10}%`,multicul:l=>`이주민 동화 매달 ${Math.round(Math.min(K.mcMax,K.mcRate+K.mcInv*l)*100)}%`};
      for(const [k,f] of Object.entries(add)){const old=INV_FX[k];INV_FX[k]=old?(l=>old(l)+' · '+f(l)):f;}INV_FX.__fx1203=1;}
  }
  /* ---- 달마다 ---- */
  function monthly(){
    const p=G.p,own_=own();if(!own_.length)return;const news=[];let tour=0,mig=0,fr=0,as=0;try{fwMonthly(news);}catch(e){console.error('[fw1203]',e);}
    for(const c of own_){
      const sz=c.size||1,md=(c.mind==null?50:c.mind);
      if(has(c,'oncheon'))tour+=K.onBase*sz*(1+md/200)*(1+0.1*lv(c,'oncheon'));
      if(has(c,'ssireum')){tour+=K.ssBase*sz*(1+md/200)*(1+0.1*lv(c,'ssireum'));c.mind=cl(md+K.ssMind,0,100);}
      if(has(c,'station')){const l=lv(c,'station');const n=Math.round((c.pop||0)*K.stMig*(1+0.1*l));c.pop=(c.pop||0)+n;mig+=n;
        const k=Math.round(sz*(K.stForeign[0]+Math.random()*(K.stForeign[1]-K.stForeign[0]))*(1+l*0.5));if(k>0){c.foreign=(c.foreign||0)+k;c.pop+=k*(typeof POPK!=='undefined'?POPK:30);fr+=k;}}
      if(has(c,'multicul')&&(c.foreign||0)>0){const r=Math.min(K.mcMax,K.mcRate+K.mcInv*lv(c,'multicul'));const a=Math.max(1,Math.round(c.foreign*r));c.foreign-=a;as+=a;
        c.order=cl((c.order==null?40:c.order)+Math.min(K.mcOrder,a/20),0,100);c.mind=cl((c.mind==null?50:c.mind)+0.5,0,100);c.edu=cl((c.edu||0)+0.3,0,100);}
      if(wonder('w_palman'))c.edu=cl((c.edu||0)+1,0,100);
      if(wonder('w_tongje')&&c.port){c.wall=cl((c.wall||0)+1,0,100);c.safe=cl((c.safe||0)+1,0,100);}
      if(wonder('w_hwaseong')){c.wall=cl((c.wall||0)+2,0,100);c.safe=cl((c.safe||0)+1,0,100);}
      if(wonder('w_gyeongbok'))c.mind=cl((c.mind==null?50:c.mind)+1,0,100);
      if(wonder('w_tower'))c.biz=cl((c.biz||0)+1,0,100);
    }
    if(wonder('w_tower'))tour*=1+K.towerTour;
    if(tour>0){p.money+=Math.round(tour);news.push(`온천·격투 관광객 수입 +${fm(tour)}냥`);}
    if(mig>0||fr>0)news.push(`역: 기차를 타고 사람들이 몰려왔다 — 인구 +${fm(mig)}${fr?` · 이주민 ${fm(fr)}가구`:''}`);
    if(as>0)news.push(`다문화민 교육센터: 한국어 교육으로 이주민 ${fm(as)}가구가 동화되었다`);
    if(wonder('w_gyeongbok')){p.fame=(p.fame||0)+10;for(const r of (G.ret||[]))if(r.loy!=null)r.loy=Math.min(100,r.loy+1);}
    for(const s of news)G.news.push(s);
  }
  function wrapMonth(){if(typeof monthlyStock==='function'&&!monthlyStock.__fx&&!window.__w1203_monthlyStock){window.__w1203_monthlyStock=1;const _ms=monthlyStock;const f=function(){_ms.apply(this,arguments);try{if(typeof G!=='undefined'&&G&&G.p)monthly();}catch(e){console.error('[bldfx1203]',e);}};f.__fx=1;monthlyStock=f;try{window.monthlyStock=f;}catch(e){}}}
  /* ---- 12/03 불가사의: 정해진 한 고을에서만 · 공사 5년 (1800일) ---- */
  const WCITY={w_palman:['seongju','성주(가야산 해인사 곁)'],w_tongje:['suncheon','순천(전라좌수영 여수)'],w_hwaseong:['suwon','수원'],w_gyeongbok:['hanyang','한양'],w_tower:['hanyang','한양']};
  const W_DAYS=1800;window.WONDER_CITY1203=WCITY;
  function wrapWonder(){
    if(typeof buildDays==='function'&&!buildDays.__w&&!window.__w1203_buildDays){window.__w1203_buildDays=1;const _bd=buildDays;const f=function(b){return WCITY[b]?W_DAYS:_bd.apply(this,arguments);};f.__w=1;buildDays=f;try{window.buildDays=f;}catch(e){}}
    if(typeof buildWin==='function'&&!buildWin.__w&&!window.__w1203_buildWin){window.__w1203_buildWin=1;const _bw=buildWin;const f=function(c){const r=_bw.apply(this,arguments);try{for(const[w,[cid,cn]]of Object.entries(WCITY)){if(c&&c.id===cid)continue;
        document.querySelectorAll(`#win [data-b="${w}"],#win [data-do-build="${w}"]`).forEach(b=>{b.disabled=true;b.textContent=`${cn}에서만`;});}}catch(e){}return r;};f.__w=1;buildWin=f;try{window.buildWin=f;}catch(e){}}
    if(typeof BUILD!=='undefined')for(const[w,[,cn]]of Object.entries(WCITY))if(BUILD[w]&&!BUILD[w].__w){BUILD[w].d=(BUILD[w].d||'')+` <small>(${cn}에서만 · 공사 5년)</small>`;BUILD[w].__w=1;
      // 12/03 제 그림 img/<id>.webp (고증 그림을 잘라 낸 것). 못 받으면 빌려 쓰던 그림 그대로
      try{if(typeof loadImg==='function'){const old=BUILD[w].spr;const im=loadImg(w,'img/'+w+'.webp?v=1203');BUILD[w].spr=w;im.addEventListener('error',()=>{BUILD[w].spr=old;},{once:true});}}catch(e){}}
  }
  /* ---- 12/03 외국 불가사의 18곳: 그 고을을 점령하면 뜯어 와서 1년(12달) 옮긴 뒤 내 도읍에 세운다 · 그때부터 나라 전체 효과 ----
     fx: m=내 모든 고을 매달 · mp=바닷가 내 고을 매달 · fame=명성/월 · tour=관광 수입 + · tech=연구비 × · fare=배삯 × · pot=도자기 제조량 + */
  const FW=[
    {id:'fw_taihedian',n:'자금성 태화전',city:'beijing',fx:{m:{mind:1},fame:15},d:'전국 민심 매달 +1 · 명성 매달 +15'},
    {id:'fw_tiantan',n:'천단 기년전',city:'beijing',fx:{m:{agri:1}},d:'전국 농업 매달 +1'},
    {id:'fw_shanhai',n:'만리장성 산해관',city:'shanhai',fx:{m:{wall:2}},d:'전국 성벽 매달 +2'},
    {id:'fw_baoen',n:'남경 대보은사 유리탑',city:'nanjing',fx:{tour:0.2},d:'관광 수입 +20%'},
    {id:'fw_zhuozheng',n:'소주 졸정원',city:'suzhou',fx:{tour:0.15,m:{mind:0.5}},d:'관광 수입 +15% · 민심 매달 +0.5'},
    {id:'fw_yuyao',n:'경덕진 어요창',city:'jingdezhen',fx:{pot:0.5},d:'도자기(청자·백자·상감 그릇) 제조량 +50%'},
    {id:'fw_dayanta',n:'서안 대안탑',city:'xian',fx:{tech:0.9},d:'연구비 -10%'},
    {id:'fw_himeji',n:'히메지성 천수각',city:'himeji',fx:{m:{wall:2}},d:'전국 성벽 매달 +2'},
    {id:'fw_todaiji',n:'도다이지 대불전',city:'nara',fx:{m:{mind:1}},d:'전국 민심 매달 +1'},
    {id:'fw_kinkaku',n:'킨카쿠지 금각',city:'kyoto',fx:{tour:0.2},d:'관광 수입 +20%'},
    {id:'fw_osakajo',n:'오사카성',city:'osaka',fx:{m:{biz:1}},d:'전국 상업 매달 +1'},
    {id:'fw_edojo',n:'에도성 천수각',city:'edo',fx:{m:{safe:1},fame:5},d:'전국 치안 매달 +1 · 명성 매달 +5'},
    {id:'fw_itsukushima',n:'이쓰쿠시마 신사',city:'hiroshima',fx:{fare:0.8},d:'해상이동 배삯 -20%'},
    {id:'fw_hetuala',n:'허투알라 궁성',city:'hetuala',fx:{m:{safe:1},fame:5},d:'전국 치안 매달 +1 · 명성 매달 +5'},
    {id:'fw_shuri',n:'슈리성 정전',city:'shuri',fx:{mp:{biz:1}},d:'바닷가 내 고을 상업 매달 +1'},
    {id:'fw_erdenezuu',n:'에르데네 조 사원',city:'karakorum',fx:{m:{mind:0.5},fame:5},d:'전국 민심 매달 +0.5 · 명성 매달 +5'},
    {id:'fw_thanglong',n:'승룡 황성 경천전',city:'hanoi',fx:{m:{agri:1}},d:'전국 농업 매달 +1'},
    {id:'fw_zeelandia',n:'질란디아 요새',city:'tainan',fx:{fare:0.9,mp:{wall:1}},d:'배삯 -10% · 바닷가 내 고을 성벽 매달 +1'}];
  const FW_MOVE=12;window.FOREIGN_WONDERS1203=FW;
  const fwSt=()=>{const p=G.p;return p.fw1203||(p.fw1203={});};
  const fwOn=()=>{try{if(typeof G==='undefined'||!G||!G.p)return[];const s=fwSt();return FW.filter(f=>s[f.id]&&s[f.id].st==='home');}catch(e){return[];}};
  const fwK=(k,mul)=>fwOn().reduce((a,f)=>f.fx[k]==null?a:(mul?a*f.fx[k]:a+f.fx[k]),mul?1:0);
  window.fwK1203=fwK;
  function fwCapital(){try{if(typeof capitalCity==='function'){const c=capitalCity();if(c)return c;}}catch(e){}const o=own().filter(c=>!c.nation||c.nation==='joseon');return o.sort((a,b)=>(b.size||0)-(a.size||0))[0]||own()[0];}
  function fwMonthly(news){
    const s=fwSt();
    for(const f of FW){const c=G.cities[f.city];const x=s[f.id];
      if(!x&&c&&c.owner==='player'){s[f.id]={st:'move',left:FW_MOVE,from:f.city};news.push(`!${c.name}을 손에 넣었다 — ${jo(String(f.n==null?'':f.n),'을')} 뜯어 우리 도읍으로 옮긴다 (1년)`);continue;}
      if(x&&x.st==='move'&&--x.left<=0){const cap=fwCapital();if(!cap){x.left=1;continue;}x.st='home';x.cid=cap.id;if(!cap.bld.includes(f.id))cap.bld.push(f.id);
        G.p.fame=(G.p.fame||0)+50;news.push(`!${jo(String(f.n==null?'':f.n),'이')} 1년 만에 ${cap.name}에 다시 세워졌다 — ${f.d} (명성 +50)`);try{UI.layout=null;}catch(e){}}}
    for(const f of fwOn()){if(f.fx.fame)G.p.fame=(G.p.fame||0)+f.fx.fame;
      for(const c of own()){for(const[k,v]of Object.entries(f.fx.m||{}))c[k]=cl((c[k]||0)+v,0,100);if(c.port)for(const[k,v]of Object.entries(f.fx.mp||{}))c[k]=cl((c[k]||0)+v,0,100);}}
  }
  function wrapFW(){
    if(typeof BUILD==='undefined')return;
    for(const f of FW)if(!BUILD[f.id]){BUILD[f.id]={n:'★ '+f.n,d:`[외국 불가사의] ${f.n} — 점령해서 옮겨 온 것. <b>${f.d}</b>`,spr:f.id,inn:'gwana'};try{if(typeof BSPAN!=='undefined')BSPAN[f.id]=3.0;}catch(e){}
      try{if(typeof loadImg==='function'){const im=loadImg(f.id,'img/'+f.id+'.webp?v=1203');im.addEventListener('error',()=>{BUILD[f.id].spr='gwana';},{once:true});}}catch(e){}}
    if(typeof bActions==='function'&&!bActions.__fw&&!window.__fwBA1203){window.__fwBA1203=1;const _ba=bActions;const ids=new Set(FW.map(f=>f.id));const f=function(id,c){const A=_ba.apply(this,arguments)||[];if(ids.has(id)){const w=FW.find(x=>x.id===id);A.unshift({l:'불가사의 둘러보기',note:'명성 +2',fn:async()=>{G.p.fame=(G.p.fame||0)+2;await say(`${w.n}: ${w.d}\n웅장한 위용에 명성이 올랐다 (+2).`);}});}return A;};f.__fw=1;bActions=f;try{window.bActions=f;}catch(e){}}
  }
  function go(){try{wrapCraft();wrapDaily();wrapMove();wrapText();wrapMonth();wrapWonder();wrapFW();}catch(e){console.error('[bldfx1203]',e);}}
  go();window.addEventListener('load',go);[700,2000,5000].forEach(t=>setTimeout(go,t));
})();
