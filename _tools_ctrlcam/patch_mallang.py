# -*- coding: utf-8 -*-
"""본게임·체험판 전투를 「전투실험실」으로 바꾼다 (iframe 으로 끼워 넣기).
해전·모바일·3D 를 끈 경우와, 시험장이 25초 안에 안 뜨는 경우에는 예전 전투(vsBattle)로 돌아간다.
사용: MB_URL=mallang/index.html python3 patch_mallang.py <파일...>"""
import os, sys, json
URL = os.environ['MB_URL']
ANCHOR = "hrBattle=vsBattle;"
MARK = "/*MB-EMBED*/"
CODE = MARK + r"""
{const MB_URL=__URL__,MB_READY_MS=25000,MB_Z=99999;const _vs0=vsBattle;
 const mbCls=s=>s.beast?'beast':((/gun|rifle|cannon/.test(s.key||'')||/총|포/.test(s.n||''))?'gun':(s.cls||'sword'));
 const mbAvg=L=>{const t=L.reduce((a,s)=>a+s.men,0)||1;return L.reduce((a,s)=>a+s.men*(s.pow||1),0)/t;};
 const mbBattle=opt=>new Promise((res,rej)=>{
  const p=G.p;const ours=opt.ours.map(s=>({...s,men0:s.men})),theirs=opt.theirs.map(s=>({...s,men0:s.men}));
  const am=typeof armyMult==='function'?armyMult():1;const t0=performance.now();
  const box=document.createElement('div');box.id='mb-box';box.style.cssText='position:fixed;inset:0;z-index:'+MB_Z+';background:#000';
  const fr=document.createElement('iframe');fr.allow='autoplay; fullscreen';fr.style.cssText='width:100%;height:100%;border:0;display:block';fr.src=MB_URL+'?embed=1';
  box.appendChild(fr);document.body.appendChild(box);
  let ok=false,done=false;
  const fin=()=>{window.removeEventListener('message',onMsg);clearTimeout(tm);box.remove();try{AUD.bgm(UI.mode==='map'?'map':'town',true);}catch(e){}};
  const tm=setTimeout(()=>{if(!ok){fin();rej(new Error('mallang battle did not load'));}},MB_READY_MS);
  function onMsg(e){if(e.source!==fr.contentWindow||!e.data)return;const d=e.data;
   if(d.type==='mb-ready'&&!ok){ok=true;try{if(AUD.cur)AUD.cur.pause();}catch(er){}
    fr.contentWindow.postMessage({type:'mb-init',title:opt.title||'',lang:window.LANG||'ko',foe:/bandit/.test((theirs[0]||{}).img||'')?'bandit':'wako',pow:[mbAvg(ours)*am,mbAvg(theirs)],
     ours:ours.map(s=>({cls:mbCls(s),key:s.key,men:s.men})),theirs:theirs.map(s=>({cls:mbCls(s),key:s.key,men:s.men}))},'*');try{fr.focus();}catch(er){}}
   else if(d.type==='mb-end'&&!done){done=true;const f0=clamp(+d.f0||0,0,1),f1=clamp(+d.f1||0,0,1);
    for(const s of ours){if(s.key==='core'){s.men=d.heroDead?Math.max(0,s.men-1):s.men;continue;}s.men=Math.max(0,Math.round(s.men*f0));}
    for(const s of theirs)s.men=Math.max(0,Math.round(s.men*f1));
    p.sta=Math.max(0,Math.round(p.sta*clamp(+d.hero||0,0,1)));
    fin();res({win:!!d.win,ran:!!d.ran,ours,theirs,rounds:Math.round((performance.now()-t0)/1000)});}}
  window.addEventListener('message',onMsg);});
 hrBattle=vsBattle=function(opt){if(!opt||opt.naval||window.IS_MOBILE||!(typeof view3d==='function'&&view3d()))return _vs0(opt);return mbBattle(opt).catch(e=>{console.warn(e);return _vs0(opt);});};}
""".replace('__URL__', json.dumps(URL, ensure_ascii=False))
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    if MARK in s: print('이미 넣음', f); continue
    if s.count(ANCHOR) != 1: print('자리를 못 찾음(%d)' % s.count(ANCHOR), f); continue
    s = s.replace(ANCHOR, ANCHOR + '\n' + CODE)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('넣음', f)
