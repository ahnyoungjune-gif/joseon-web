// 설계15 퀘스트 로직 시험(노드, 화면 없음)
const toasts=[], unl=[];
global.window={LANG:'ko',Achv1207:{register:d=>{global.REG=d;return d.length},unlock:a=>unl.push(a)}};
global.document={getElementById:()=>null,addEventListener(){},createElement:()=>({}),querySelectorAll:()=>[],head:{appendChild(){}}};
global.setInterval=()=>0;global.setTimeout=()=>0;
global.toast=t=>toasts.push(t);
global.G={era:'mid',y:1590,m:3,d:1,met:[],ret:[],cities:{dongnae:{name:'동래',mind:50},jinju:{name:'진주',mind:50},hanyang:{name:'한양'}},
  p:{money:100,fame:0,techs:[],solved:0,battles:0,city:'dongnae',home:[],shops:{},meds:{},research:{},known:[]}};
require('../quest1209.js'); const Q=window.Quest1209;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1;};
Q.tick(); ok(G.qs1209.st.m1 && G.qs1209.st.m2,'m1·m2 켜짐');
G.p.money+=2500; Q.tick(); ok(G.qs1209.done.m1==='ok','m1 벌기 완료'); ok(G.p.meds.ssang===1,'약 보상');
G.ret.push(1,2); Q.tick(); ok(G.qs1209.done.m2==='ok','m2 가신 완료');
Q.tick(); ok(!!G.qs1209.st.m3 && !!G.qs1209.st.m4,'m3·m4 켜짐');
const f0=G.p.fame; G.y=1592; G.m=11; Q.tick(); ok(G.qs1209.done.m4==='fail' && G.p.fame===f0-10,'m4 기한 넘김 → 명성 -10');
// 나머지 다 하기
G.p.battles+=3; Q.tick(); Q.tick(); ok(G.qs1209.done.m3==='ok','m3 전투');
G.p.techs.push('a'); Q.tick(); Q.tick(); G.p.solved+=3; Q.tick(); Q.tick(); G.met.push(1,2,3); Q.tick(); Q.tick();
G.y=1593; G.m=3; G.p.city='hanyang'; Q.tick(); Q.tick(); Q.tick();
ok(['m5','m6','m7','m8'].every(k=>G.qs1209.done[k]==='ok'),'m5~m8 완료');
ok(G.qs1209.ach===true && unl.length===0,'실패가 있어 업적 없음, 줄기 끝 표시');
// early 완주 → 업적
G.era='early'; G.y=1432; G.m=3; G.p.city='gaeseong'; Q.tick();
for(let i=0;i<30;i++){ G.p.city='hanyang'; G.met.push(0); G.p.techs.push('t'+i); G.p.solved++; G.p.battles++; G.ret.push(0); G.p.fame+=50; Q.tick(); }
ok(G.qs1209.ach && unl.includes('ACH_Q_ERA_EARLY'),'초기 완주 → 시대 업적');
ok(REG && REG.length===8 && REG[0].name.split('|').length===18,'업적 8개 18언어 등록');
window.LANG='ar'; G.era='late'; Q.tick(); console.log(JSON.stringify(Q.active()));
console.log(toasts.slice(0,3).join('\n---\n'));
