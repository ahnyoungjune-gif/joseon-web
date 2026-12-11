/* 자동전투 예측 바 (설계1, 12/07, 시스템 9): 「전투를 어떻게 할까?」 질문에 예상 승률·예상 손실률 바를 붙이고, 결과가 나오면 예측과 실제를 G.predLog 에 기록한다.
   계산식은 world2.js autoBattle() 과 같다(승률 = O^1.25 / (O^1.25 + E^1.25), O = 아군 전투력·병력배수·전술·지원, E = 적 전투력). 손실률은 같은 식을 SIMS 번 돌려 평균한다.
   autoBattle()·hrBattle 본체는 고치지 않고 바깥에서 감싼다. */
(function(){
  const SIMS=200;          // 손실률 평균을 낼 모의 횟수
  const LOG_MAX=50;        // 기록에 남기는 최대 판 수
  const BAR_LEN=12;        // 글자 바 길이
  const WIN_LOSS_O_CAP=0.6, WIN_LOSS_E_BASE=0.55, WIN_LOSS_E_VAR=0.35;   // autoBattle() 의 상수와 같다
  const LG=(()=>{const m=[...document.scripts].map(s=>/game_([A-Za-z-]+)\.js/.exec(s.getAttribute('src')||'')).find(Boolean);return m?m[1]:'ko';})();
  // [예상 승률, 예상 손실(아군), 예상 손실(적)]
  const TX={ko:['예상 승률','아군 손실','적 손실'],en:['Win chance','Our losses','Enemy losses'],ja:['予想勝率','味方損失','敵損失'],'zh-CN':['预计胜率','我方损失','敌方损失'],'zh-TW':['預計勝率','我方損失','敵方損失'],
   es:['Prob. de victoria','Bajas propias','Bajas enemigas'],fr:['Chance de victoire','Pertes alliées','Pertes ennemies'],de:['Siegchance','Eigene Verluste','Feindverluste'],it:['Prob. di vittoria','Perdite nostre','Perdite nemiche'],
   pt:['Chance de vitória','Nossas baixas','Baixas inimigas'],ru:['Шанс победы','Наши потери','Потери врага'],uk:['Шанс перемоги','Наші втрати','Втрати ворога'],pl:['Szansa wygranej','Nasze straty','Straty wroga'],
   tr:['Kazanma şansı','Kayıplarımız','Düşman kaybı'],ar:['احتمال الفوز','خسائرنا','خسائر العدو'],th:['โอกาสชนะ','เราสูญเสีย','ศัตรูสูญเสีย'],vi:['Tỉ lệ thắng','Ta tổn thất','Địch tổn thất'],id:['Peluang menang','Kerugian kita','Kerugian musuh']};
  const X=TX[LG]||TX.ko;
  let curOpt=null;

  const pw=list=>(list||[]).reduce((a,s)=>a+(+s.men||0)*(+s.pow||1),0);
  /** 공성전은 navy.js 가 hrBattle 안쪽에서 적 병력을 고을 수비 한도(garCap)로 줄이므로(navy.js:1971) 예측·결과 비율도 같은 줄임 뒤 병력으로 센다 (제미나이 검토 2-5). 줄일 게 없으면 opt.theirs 그대로 */
  function theirsOf(opt){
    try{if(opt&&opt.bg==='siege'&&opt.title&&Array.isArray(opt.theirs)&&typeof garCap==='function'&&typeof G!=='undefined'&&G&&G.cities){
      const nm=opt.title.replace(/ 공략$/,''),c0=Object.values(G.cities).find(x=>x.name===nm);
      if(c0){const cap=garCap(c0),t0=opt.theirs.reduce((a,s)=>a+s.men,0);if(t0>cap&&t0>0){const f=cap/t0;return opt.theirs.map(s=>({...s,men:Math.max(1,Math.round(s.men*f))}));}}}}catch(e){}
    return opt&&opt.theirs;}
  /** 전투 한 판(opt)의 예측. 값이 이상하면 null. */
  function predict(opt){
    try{
      if(!opt||!opt.ours||!opt.theirs)return null;
      const am=typeof armyMult==='function'?armyMult():1;
      const sup=window.SUPX&&SUPX.power?SUPX.power(opt):0;
      const tac=typeof eff==='function'?eff('tac'):0;
      const O=pw(opt.ours)*am*(1+tac/200)+sup,E=pw(theirsOf(opt));
      if(!(O>0)||!(E>0))return null;
      const pWin=Math.pow(O,1.25)/(Math.pow(O,1.25)+Math.pow(E,1.25)),ratio=E/Math.max(1,O);
      let lo=0,le=0;
      for(let i=0;i<SIMS;i++){const u=Math.random(),w=Math.random()<pWin;
        lo+=w?Math.min(WIN_LOSS_O_CAP,0.06+0.3*ratio*u):0.35+u*0.3;
        le+=w?WIN_LOSS_E_BASE+u*WIN_LOSS_E_VAR:Math.min(0.5,0.08+0.3/Math.max(0.3,ratio)*u);}
      return{pWin,lossO:lo/SIMS,lossE:le/SIMS};
    }catch(e){return null;}
  }
  const sumMen=list=>(list||[]).reduce((a,x)=>a+(+x.men||0),0);
  const pctLeft=(left,start)=>Math.max(0,Math.min(100,Math.round(100*left/Math.max(1,start))));   // 남은 병력 %(0~100)
  const pct=v=>Math.round(v*100)+'%';
  const bar=v=>{const n=Math.max(0,Math.min(BAR_LEN,Math.round(v*BAR_LEN)));return '▓'.repeat(n)+'░'.repeat(BAR_LEN-n);};
  function line(p){return `\n${X[0]} ${bar(p.pWin)} ${pct(p.pWin)} · ${X[1]} ~${pct(p.lossO)} · ${X[2]} ~${pct(p.lossE)}`;}

  // 질문 글에 예측 줄을 붙인다 (hrBattle 바깥 감싸기에서 curOpt 를 잡아 둔다)
  if(typeof ask==='function'){const _ask=ask;ask=function(text,options,who){
    try{if(curOpt&&typeof text==='string'&&text.charAt(0)==='⚔'&&Array.isArray(options)){const p=predict(curOpt);if(p)text+=line(p);}}catch(e){}
    return _ask.call(this,text,options,who);};}
  // 결과가 나오면 예측과 실제를 기록한다 (자동 결과만, 직접 지휘한 판도 승패는 같이 남긴다)
  if(typeof hrBattle==='function'){const _hb=hrBattle;hrBattle=async function(opt){
    const prev=curOpt;curOpt=opt;let p=null;try{p=predict(opt);}catch(e){}
    const o0=sumMen(opt&&opt.ours),f0=sumMen(theirsOf(opt));   // 전투 전 병력(결과 비율용)
    try{const r=await _hb.apply(this,arguments);
      try{if(p&&r&&typeof G!=='undefined'&&G){if(!Array.isArray(G.predLog))G.predLog=[];G.predLog.push({p:Math.round(p.pWin*1000)/1000,win:!!r.win,auto:!!r.auto,y:G.y,m:G.m});if(G.predLog.length>LOG_MAX)G.predLog.splice(0,G.predLog.length-LOG_MAX);}}catch(e){}
      try{if(r&&typeof window.TownBattleResult1207==='function'){const cid=(opt&&opt.city)||(typeof G!=='undefined'&&G&&G.p?G.p.city:null);   // 설계4 3D 고을에 결과 알림(3D 아니면 그쪽이 아무것도 안 함)
        window.TownBattleResult1207(cid,!!r.win,pctLeft(sumMen(r.ours),o0),pctLeft(sumMen(r.theirs),f0));}}catch(e){}
      return r;}
    finally{curOpt=prev;}};}
  window.AUTOPREDICT1207={predict,line,log:()=>((typeof G!=='undefined'&&G&&G.predLog)||[]).slice()};
})();
