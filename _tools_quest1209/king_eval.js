async()=>{ G.king=true; G.p.city='pyeongyang'; const s=Politics1207.state(); s.away=0; s.regent=null;
  if(!G.ret.length) G.ret.push({id:'R1',n:'김충신',loy:85,st:{int:70,tac:65,cha:60}});
  const r={ hg: typeof BUILD!=='undefined' && BUILD.haenggung ? BUILD.haenggung.n : null, cands: Politics1207.regentCands().map(c=>c.n+':'+c.q.toFixed(2)) };
  s.away=5; Quest1209.tick(); r.rows=Quest1209.active().map(x=>x.id); return r; }
//--STEP--
async()=>{ const row=document.querySelector('#qs1209 .qs-act'); if(row) row.click(); await new Promise(r=>setTimeout(r,800)); const m=document.getElementById('msg'); return {clicked:!!row, msgShown: !!(m&&!m.hidden), text: m? m.innerText.slice(0,200):''}; }
//--STEP--
async()=>{ const bs=[...document.querySelectorAll('#msg button, #msg .act, #msg .choice')]; const t=bs.map(b=>b.innerText.trim()).filter(Boolean); if(bs.length) bs[0].click(); await new Promise(r=>setTimeout(r,600)); for(let k=0;k<5;k++){ try{ if(typeof msgResolve==='function'){const f=msgResolve;msgResolve=null;f();} }catch(e){} await new Promise(r=>setTimeout(r,200)); } Quest1209.tick(); return {buttons:t, regent: Politics1207.state().regent, rows: Quest1209.active().map(x=>x.id)}; }
