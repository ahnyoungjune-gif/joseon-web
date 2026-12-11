async()=>{ const a=Weather1207.hvCalls(); let err=null; try{ const r=monthly(); if(r&&r.then) await r; }catch(e){err=String(e).slice(0,200);} return {before:a, after:Weather1207.hvCalls(), err}; }
