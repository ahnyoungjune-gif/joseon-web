// 설계15 수시 퀘스트 시험(노드)
const toasts=[]; let fightRes=true, fights=0, says=[];
global.window={LANG:'ko'};
global.document={getElementById:()=>null,addEventListener(){},createElement:()=>({}),querySelectorAll:()=>[],head:{appendChild(){}}};
global.setInterval=()=>0;global.setTimeout=()=>0;
global.toast=t=>toasts.push(t); global.say=async t=>says.push(t); global.fight=async(p,l)=>{fights++; global.lastLabel=l; return fightRes;};
global.UI={busy:false};
global.findPath=(a,b)=>({days:b==='far'?40:5});
const PO={away:0,agendaPending:0,empire:0}; window.Politics1207={state:()=>PO};
global.G={era:'mid',y:1590,m:3,d:1,king:false,met:[],ret:[],cities:{dongnae:{id:'dongnae',name:'동래',owner:'joseon',mind:50},jinju:{id:'jinju',name:'진주',owner:'joseon',mind:50},far:{id:'far',name:'먼곳',owner:'joseon'}},
  p:{money:100,fame:0,techs:[],solved:0,battles:0,city:'dongnae',home:[],shops:{},meds:{},research:{},known:[]}};
require('../quest1209.js'); const Q=window.Quest1209;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1;};
// game screen visible stub
document.getElementById=id=>id==='game'?{hidden:false}:null;
const wait=()=>new Promise(r=>setImmediate(r));
(async()=>{
Q.tick(); const R0=Math.random; Math.random=()=>0.01; G.m=4; Q.tick(); Math.random=R0;
const E=Q.ev(); ok(E.rescue && E.rescue.c==='jinju','4월: 진주 납치 소식 생김');
ok(toasts.some(t=>t.includes('진주')),'소식 알림');
let rows=Q.active(); ok(rows[0].id==='ev_rescue' && rows[0].left===60 && rows.length===2,'띠 맨 위 구출, 60일');
G.p.city='jinju'; fightRes=false; Q.tick(); await wait(); await wait();
ok(fights===1 && lastLabel==='산적' && E.rescue,'지면 남음, 산적 라벨');
Q.tick(); await wait(); ok(fights===1,'같은 방문에 다시 안 싸움');
G.p.city='dongnae'; Q.tick(); G.p.city='jinju'; fightRes=true; const m0=G.p.money; Q.tick(); await wait(); await wait();
ok(fights===2 && !Q.ev().rescue && G.p.money===m0+600,'다시 와서 이김 → 완료·600냥');
// 기한 넘김
Math.random=()=>0.01; G.m=5; Q.tick(); Math.random=R0; ok(!!Q.ev().rescue,'5월 새 납치');
const c=G.cities[Q.ev().rescue.c]; const md=c.mind; G.m=7; G.d=10; Q.tick(); ok(!Q.ev().rescue && c.mind===md-5,'60일 넘김 → 민심 -5');
// 수도·제국
G.king=true; PO.away=12; PO.agendaPending=1; let dec=false; window.Politics1207.regentDecided=()=>dec; rows=Q.active(); ok(rows[0].id==='ev_regent' && rows[1].id==='ev_empire','맡길 사람·제국 안건'); dec=true; rows=Q.active(); ok(rows[0].id==='ev_empire','정하면 사라짐');
PO.away=0; PO.agendaPending=0; rows=Q.active(); ok(rows[0].id[0]!=='e' || !rows[0].id.startsWith('ev_'),'처리되면 사라짐');
console.log(rows.map(r=>r.id).join(','), says[0]);
})();
