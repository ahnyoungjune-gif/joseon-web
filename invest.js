/* 조선입지전 — 발명품 투자: 만든 발명품을 고을에 풀어 고을을 키운다 */
'use strict';
const INV_STAT={agri:['agri'],animal:['agri'],med:['san'],bio:['san'],chem:['san','biz'],phys:['edu'],eng:['road','biz'],craft:['biz'],biz:['biz'],adm:['mind','safe'],edu:['edu'],cul:['mind'],mil:['wall','safe'],sea:['biz'],food:['agri','mind']};
const STAT_N={agri:'농업',san:'위생',biz:'상업',road:'도로',edu:'교육',mind:'민심',safe:'치안',wall:'성벽'};
// 분야마다 풀리는 민원
const INV_ISSUE={agri:['famine','poverty'],animal:['famine'],med:['disease','sanit'],bio:['disease'],chem:['sanit','disease'],eng:['road','sprawl'],craft:['poverty'],biz:['poverty'],adm:['corrupt','taxevade','tyranny'],edu:['absurd'],cul:['absurd'],mil:['gang','thug','tiger','raider'],sea:['poverty'],phys:['sprawl']};
function invTechOf(n){return TECHS.find(t=>t.prod&&t.prod.n===n);}
function invPreview(c,n,qty){const t=invTechOf(n);if(!t)return null;const val=qty*t.prod.price;const own=c.owner==='player'?1:0.6;const base=val/(60+c.pop/POPK/100)*own;const st=INV_STAT[t.lane]||['biz'];
  const fx={};for(const s of st){const cur=c[s]||0;fx[s]=Math.min(100-cur,base/st.length*Math.max(0.15,(100-cur)/100));}
  const out={val,fx,soldiers:t.lane==='mil'?Math.round(val/6*own):0,fert:(t.lane==='agri'||t.id==='fertilizer')?val/2500*(t.id==='fertilizer'?3:1):0,lane:t.lane};return out;}
function investGoods(c,n,qty){const p=G.p;qty=Math.min(qty,p.prods[n]||0);if(qty<=0)return null;const pv=invPreview(c,n,qty);if(!pv)return null;
  p.prods[n]-=qty;if(!p.prods[n])delete p.prods[n];for(const[s,v]of Object.entries(pv.fx))c[s]=clamp((c[s]||0)+v,0,100);if(pv.soldiers)c.soldiers+=pv.soldiers;
  if(pv.fert)c.fertile=Math.min(24,(c.fertile||0)+pv.fert);
  c.invested=(c.invested||0)+pv.val;
  // 쌓인 투자로 민원이 풀린다
  c.invPts=c.invPts||{};c.invPts[pv.lane]=(c.invPts[pv.lane]||0)+pv.val;const solved=[];
  for(const is of c.issues.slice()){if(!(INV_ISSUE[pv.lane]||[]).includes(is.type))continue;const need=400*(is.sev||1);if(c.invPts[pv.lane]>=need){c.invPts[pv.lane]-=need;c.issues.splice(c.issues.indexOf(is),1);c.mind=clamp(c.mind+5,0,100);p.solved++;p.fame+=3;solved.push(ISSUES[is.type].n);}}
  if(c.owner!=='player')p.fame+=Math.round(pv.val/1500);else p.fame+=Math.round(pv.val/4000);
  return{pv,solved};}
function investWin(c){const p=G.p;const draw=(msg)=>{const list=Object.entries(p.prods).filter(([n,v])=>v>0&&invTechOf(n));const own=c.owner==='player';
  openWin(`${c.name} 관아 · 발명품 투자`,`<p class="sub">만든 발명품을 ${c.name}에 풀어 고을을 키운다. 발명품마다 분야에 맞는 쪽이 오른다 (농학→농업, 의학·화학→위생, 공학→도로·상업, 교육·물리→교육, 행정·문화→민심·치안, 군사→성벽·치안·병력). 시세가 비쌀수록, 고을이 작을수록 크게 오른다.${own?'':' <b>내 영지가 아니라 효과가 60%지만 명성이 오른다.</b>'}</p>
   <p>${Object.entries(STAT_N).map(([k,n])=>`${n} <b>${Math.round(c[k]||0)}</b>`).join(' · ')} · 병력 ${fmt(c.soldiers)}${c.fertile>0?` · <span style="color:#2e6b2e">비옥 ${Math.ceil(c.fertile)}달 (논·농장 수확 1.5배)</span>`:''}${c.issues.length?`<br>민원: ${c.issues.map(i=>ISSUES[i.type].n).join(', ')}`:''}</p>
   ${msg?`<p class="note" style="color:#2e6b2e">${msg}</p>`:''}
   ${list.length?`<div class="tscroll"><table class="tbl"><tr><th>발명품</th><th>가진 수</th><th>10개 넣으면</th><th></th></tr>${list.map(([n,v])=>{const pv=invPreview(c,n,Math.min(10,v));const t=invTechOf(n);const fx=Object.entries(pv.fx).map(([s,x])=>`${STAT_N[s]} +${x.toFixed(1)}`).join(' ');
     const iss=c.issues.filter(i=>(INV_ISSUE[t.lane]||[]).includes(i.type)).map(i=>ISSUES[i.type].n);
     return`<tr><td><b>${n}</b><br><small>${FIELD_N[t.lane]} · 시세 ${t.prod.price}냥</small></td><td>${fmt(v)}</td><td><small>${fx}${pv.soldiers?` · 병력 +${pv.soldiers}`:''}${pv.fert?` · 비옥 +${pv.fert.toFixed(1)}달`:''}${iss.length?`<br><span style="color:#a33">풀 수 있는 민원: ${iss.join(', ')}</span>`:''}</small></td><td class="tb" style="white-space:nowrap"><button data-i="${n}" data-n="10">투자 10</button><button data-i="${n}" data-n="100">투자 100</button><button data-i="${n}" data-n="999999">전부</button></td></tr>`;}).join('')}</table></div>`:'<p>투자할 발명품이 없다. 연구를 하거나 공방·제작부대에서 만들자.</p>'}
   <p class="note">이 고을에 지금까지 투자한 값: ${fmt(c.invested||0)}냥어치. 같은 분야 발명품을 민원 하나당 400냥어치(심하면 더) 넣으면 그 민원이 풀린다.</p>`,w=>{
   w.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{const r=investGoods(c,b.dataset.i,+b.dataset.n);if(!r)return;sfx('coins');const fx=Object.entries(r.pv.fx).map(([s,x])=>`${STAT_N[s]} +${x.toFixed(1)}`).join(', ');
     const m=`「${b.dataset.i}」 ${fmt(r.pv.val)}냥어치를 풀었다. ${fx}${r.pv.soldiers?`, 병력 +${r.pv.soldiers}`:''}${r.pv.fert?`, 비옥 +${r.pv.fert.toFixed(1)}달`:''}${r.solved.length?` · 민원 해결: ${r.solved.join(', ')}!`:''}`;G.news.push(`투자: ${c.name}에 ${m}`);draw(m);refresh();}));});};draw();}
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);if(id==='gwana')A.push({l:'발명품 투자',note:'고을 키우기',fn:()=>investWin(c)});return A;};}
// 비옥한 고을은 논·농장 수확이 1.5배 (달마다 하나씩 줄어든다)
{const _io=impOut;impOut=function(im,j){const o=_io(im,j);const c=G.cities[im.cid];if(o&&c&&c.fertile>0&&(im.k==='paddy'||im.k==='farm')){const r={};for(const[g,n]of Object.entries(o))r[g]=Math.round(n*1.5);return r;}return o;};}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.cities)for(const c of Object.values(G.cities))if(c.fertile>0)c.fertile=Math.max(0,c.fertile-1);};}
