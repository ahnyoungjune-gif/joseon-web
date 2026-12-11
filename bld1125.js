/* 1125 대장간 정리 */
{const _ba1125=bActions;
 // 대장간으로 옮길 단추: 무기·갑옷 상점, 풀무질 일, 병사 무장 (언어마다 이름이 달라 동작으로 찾는다)
 const toSmith=a=>{const s=String(a&&a.fn);return /shopWin\(\s*'smith'\s*\)/.test(s)||/eff\(\s*'cra'\s*\)\s*\/\s*12/.test(s)||/armWin\s*\(/.test(s);};
 bActions=function(id,c){
  if(id==='smith'){let moved=[];try{moved=_ba1125('workshop',c).filter(toSmith);}catch(e){}const own=_ba1125('smith',c);return moved.concat(own);}
  const A=_ba1125(id,c);return id==='workshop'?A.filter(a=>!toSmith(a)):A;};}
;/* 1125 겹치는 건물 정리 */
{const _bo1125=bActions,_T1125=["약재 팔기", "가죽·약재 팔기", "무기·갑옷 · 병사 무장", "발명품 제조 · 대량생산", "기차 · 먼 고을로"];
 const src=a=>String(a&&a.fn), has=(a,re)=>re.test(src(a));
 let _herbOnly=null;
 // 약방: 약재만 파는 창 (사냥꾼 매입 창을 열고 약재 줄만 남긴다)
 {const _ow=openWin;openWin=function(title,html,bind){_ow.apply(this,arguments);if(!_herbOnly)return;try{const w=document.getElementById('win');w.querySelectorAll('.win-body p.sub').forEach(e=>e.remove());
   w.querySelectorAll('.win-body tr').forEach(tr=>{if(_herbOnly==='herb'&&!tr.querySelector('[data-s="약재"]'))tr.remove();});const s=w.querySelector('.win-title span');if(s)s.textContent=_herbOnly==='herb'?_T1125[0]:_T1125[1];}catch(e){}};}
 {const _cw=closeWin;closeWin=function(){_herbOnly=null;return _cw.apply(this,arguments);};}
 bActions=function(id,c){
  let A=_bo1125(id,c);
  try{
   const p=G.p,herb=(p.goods['약재']||0);
   if(id==='home')A=A.filter(a=>!has(a,/researchWin\s*\(/));
   if(id==='hunt')A=A.filter(a=>!has(a,/pelterWin\s*\(/));
   if(id==='market'){A=A.filter(a=>!has(a,/\btalk\s*\(\s*c\s*\)/));
     const pn=Object.keys(PELTS).reduce((s,g)=>s+(p.goods[g]||0),0)+(p.goods['모피']||0);
     A.push({l:_T1125[1]+((pn||herb)?' · '+pn+' · '+herb:''),fn:()=>{_herbOnly='pelt';pelterWin(c);},dis:!(pn||herb)});}
   if(id==='pharmacy')A.push({l:_T1125[0]+(herb?' · '+herb:''),fn:()=>{_herbOnly='herb';pelterWin(c);},dis:!herb});
   if(id==='port'&&c&&c.bld&&c.bld.includes('shipyard'))A=A.filter(a=>!has(a,/boardWin\s*\(/));
   if(id==='shipyard')A=A.filter(a=>!has(a,/seaWin\s*\(/));
  }catch(e){}
  return A;};
 const _bd1125=bDesc;bDesc=function(id,c){if(id==='smith')return _T1125[2];if(id==='workshop')return _T1125[3];if(id==='station')return _T1125[4];return _bd1125.apply(this,arguments);};
}
;/* 1125 자택 투자 글 */
{const _if1125=invFxText,_h1125="이 고을 연구 기간 -{a}% · 매달 체력 +{b}";invFxText=function(id,lv){if(id==='home')return _h1125.replace('{a}',lv*4).replace('{b}',lv*3);return _if1125.apply(this,arguments);};}
;/* 1125 건물 특별 행동 */
{const _ba1125a=bActions,T1125={"l": ["농기구 주문", "무기 벼리기", "옷 맞추기", "비단 짜기 일", "역 짐꾼 일", "무대 서기", "광대 고용", "현상수배범 잡기", "순검 일", "하수도 공사", "청소 일", "첩자 보내기", "진료 받기", "신학문 수업", "아이들 가르치기", "공장 일"], "w": ["농업", "위생", "민심", "명성", "체력"], "nm": "돈이 모자란다.", "mx": "더 맞출 옷이 없다.", "cur": "냥"};
 const L=T1125.l,W=T1125.w,cur=T1125.cur,fc=n=>fmt(n)+cur,cl=v=>Math.max(0,Math.min(100,v));
 const SNk=k=>{try{return (typeof SN!=='undefined'&&SN[k])||k}catch(e){return k}};
 const pay=async n=>{const p=G.p;if(p.money<n){await say(T1125.nm);return false;}p.money-=n;try{sfx('coins')}catch(e){}return true;};
 const tell=async m=>{try{refresh()}catch(e){}try{toast(m)}catch(e){await say(m)}};
 const study=async(cost,k)=>{const p=G.p;if(p.money<cost){await say(T1125.nm);return;}if(!(await useDay()))return;p.money-=cost;grow(k);await spend(1,10);};
 bActions=function(id,c){const A=_ba1125a(id,c);try{const p=G.p;if(!p||!c)return A;const add=(l,fn,o={})=>{const m=/^(.*?)\s*[(（]([^()（）]*)[)）]\s*(.*)$/.exec(String(l));if(m&&m[1].trim()){l=(m[1]+' '+m[3]).trim();o={...o,note:o.note?m[2]+' · '+o.note:m[2]};}A.push({l,fn,...o});};   /* 괄호 설명은 단추 글이 아니라 아래 설명줄(note)로 (12/09 설계6) */
  if(id==='smith'){
   add(`${L[0]} (${fc(400)} · ${W[0]} +3)`,async()=>{if(!(await pay(400)))return;c.agri=cl((c.agri||0)+3);await tell(`${L[0]} · ${W[0]} +3`);});
   add(`${L[1]} (${fc(30)})`,()=>study(30,'str'),{day:1});}
  if(id==='cloth'){const n=p.tailor1125||0;
   add(`${L[2]} (${fc(300)} · ${SNk('cha')} +1 · ${n}/5)`,async()=>{if((p.tailor1125||0)>=5)return say(T1125.mx);if(!(await pay(300)))return;p.tailor1125=(p.tailor1125||0)+1;p.st.cha=Math.min(100,p.st.cha+1);await tell(`${L[2]} · ${SNk('cha')} +1`);try{if(typeof openBuilding==='function')openBuilding('cloth');}catch(e){}},{dis:n>=5,reopen:true});
   add(L[3],()=>work(L[3],6+eff('cra')/15,hasProf('parttime')?1.5:1,'cra'),{day:1});}
  if(id==='station')add(L[4],()=>work(L[4],10+p.st.hp/10,hasProf('porter')?1.5:1,'hp'),{day:1});
  if(id==='theater'){
   add(`${L[5]} (${W[3]} +3)`,async()=>{if(!(await useDay()))return;grow('cha');p.fame=(p.fame||0)+3;p.money+=Math.round(20*(c.size||1));await spend(1,10);},{day:1});
   add(`${L[6]} (${fc(500)} · ${W[2]} +4)`,async()=>{if(!(await pay(500)))return;c.mind=cl((c.mind||0)+4);await tell(`${L[6]} · ${W[2]} +4`);});}
  if(id==='police'){if(typeof bountyWin==='function')add(L[7],()=>bountyWin());add(L[8],()=>work(L[8],9+p.st.str/12,1,'str'),{day:1});}
  if(id==='clean'){
   add(`${L[9]} (${fc(2000)} · ${W[1]} +8)`,async()=>{if(!(await pay(2000)))return;c.san=cl((c.san||0)+8);await tell(`${L[9]} · ${W[1]} +8`);});
   add(L[10],()=>work(L[10],7+p.st.hp/12,1,'hp'),{day:1});}
  if(id==='intel'&&typeof fogHear==='function')add(`${L[11]} (${fc(300)} · 2)`,async()=>{if(p.money<300)return say(T1125.nm);if(!(await useDay()))return;p.money-=300;fogHear(1);fogHear(1);await spend(1,10);},{day:1});
  if(id==='hospital')add(`${L[12]} (${fc(60)} · ${W[4]})`,async()=>{if(p.sta>=p.st.hp)return;if(!(await pay(60)))return;p.sta=p.st.hp;await tell(`${L[12]} · ${W[4]} ${p.sta}`);},{dis:p.sta>=p.st.hp});
  if(id==='school'){add(`${L[13]} (${fc(100)} · ${SNk('int')})`,()=>study(100,'int'),{day:1});add(L[14],()=>work(L[14],6+eff('int')/12,1,'int'),{day:1});}
  if(id==='factory')add(L[15],()=>work(L[15],9+eff('cra')/14,hasProf('parttime')?1.5:1,'cra'),{day:1});
 }catch(e){console.error(e)}return A;};}
