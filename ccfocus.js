/* ===== 주인공 만들기: 고른 것이 바뀔 때마다 그 선택을 화면 가운데 크게 확대해 보여 준다 · 기억하는 기술은 2개까지 (사용자 요청 11/19) ===== */
// 사용자 요청(11/19): 학자(과학자 줄 직업)는 10개, 나머지는 2개
ccTechMax=function(){if(ccCheat())return 6+CC.know*3;const p=profById(CC.prof);return p&&p.g==='과학자'?10:2;};
{const _th=ccTechHTML;ccTechHTML=function(){const h=_th.apply(this,arguments);const msg=(profById(CC.prof)||{}).g==='과학자'?'학자라서 현대 기술을 <b>10개</b>까지 기억해 간다.':'현대 기술은 <b>2개</b>까지만 또렷이 기억해 간다 (학자는 10개).';
  // 「지식 수준이 높을수록 더 많이 고른다」 문장(마지막 </b> 와 ★ 사이)을 어느 언어에서든 바꿔 끼운다
  return h.replace(/(<p class="note">[\s\S]*<\/b>)([^<★]*)(★)/,(m,a,b,c)=>a+'. '+msg+' '+c);};}
(function(){const st=document.createElement('style');st.textContent=`
#ccz{position:fixed;left:auto;right:2.5%;top:46%;z-index:9500;pointer-events:none;transform:translate(0,-50%) scale(.55);opacity:0;transition:transform .35s cubic-bezier(.2,1.4,.4,1),opacity .25s}
#ccz.on{transform:translate(0,-50%) scale(1);opacity:1}/* 1201 오너: 가운데 창이 능력치 +- 를 가려서 오른쪽으로 */
#ccz .cz{min-width:min(420px,86vw);max-width:min(560px,92vw);display:flex;gap:18px;align-items:center;padding:20px 24px;border-radius:14px;background:linear-gradient(#2b1c12f2,#1a110bf2);border:2px solid #d9b46a;box-shadow:0 20px 60px #000c,0 0 0 6px #d9b46a22;color:#f3e7cc;font-family:var(--body)}
#ccz .ci{flex:none;width:118px;height:140px;border-radius:10px;background:#3a2414 center/cover;border:2px solid #d9b46a;display:grid;place-items:center;font-size:54px;font-family:var(--display);color:#ffe3a6}
#ccz .ci canvas{width:100%;height:100%}
#ccz .ck{font-size:13px;color:#d9b46a;letter-spacing:.12em}
#ccz .cv{font-family:var(--display);font-size:34px;line-height:1.15;margin:4px 0 6px;color:#fff3d6}
#ccz .cd{font-size:14px;line-height:1.5;color:#e6d6b4}
@media (max-width:600px){#ccz .ci{width:80px;height:96px;font-size:36px}#ccz .cv{font-size:26px}}`;document.head.appendChild(st);})();
function ccSnap(){try{return{name:CC.name,sex:CC.sex,age:CC.age,height:CC.height,weight:CC.weight,looks:CC.looks,life:CC.life,wealth:CC.wealth,know:CC.know,techLimit:CC.techLimit,prof:CC.prof,era:CC.era,start:CC.start,pt:CC.pt||'',diff:CC.diff||'',items:[...(CC.items||[])],techs:[...(CC.techs||[])],bonus:{...(CC.bonus||{})},base:JSON.stringify(CC.base||{})};}catch(e){return null;}}
let CCZ_T=null;
function ccZoom(icon,k,v,d){let o=document.getElementById('ccz');if(!o){o=document.createElement('div');o.id='ccz';document.body.appendChild(o);}
  o.innerHTML=`<div class="cz"><div class="ci">${icon||''}</div><div><div class="ck">${k}</div><div class="cv">${v}</div>${d?`<div class="cd">${d}</div>`:''}</div></div>`;
  const cv=o.querySelector('canvas[data-me]');if(cv)try{drawPortrait(cv,{sex:CC.sex,pt:CC.pt||(CC.sex==='f'?'f_modern':'m_modern')});}catch(e){}
  o.classList.remove('on');void o.offsetWidth;o.classList.add('on');clearTimeout(CCZ_T);CCZ_T=setTimeout(()=>o.classList.remove('on'),1500);}
function ccZoomDiff(a,b){if(!a||!b)return;const me='<canvas data-me width="132" height="160"></canvas>';const L=(arr,i)=>arr[i]?arr[i][0]:'';
  const nch=['name','sex','age','height','weight','looks','life','wealth','know','techLimit','prof','era'].filter(k=>a[k]!==b[k]).length;
  if(nch>=3){const p=profById(b.prof);return ccZoom(me,'전부 무작위',`${esc(b.name)}`,`${p.n} · ${b.sex==='m'?'남':'여'} · ${b.age}세`);}
  if(a.prof!==b.prof){const p=profById(b.prof);return ccZoom(me,'직업',p.n,`${p.d}<br><small>전문 분야: ${p.fields.length?p.fields.map(f=>f==='all'?'전 분야':FIELD_N[f]).join(', '):'없음'}</small>`);}
  if(a.pt!==b.pt)return ccZoom(b.pt?`<span style="display:block;width:100%;height:100%;border-radius:8px;background:url(img/pt_${b.pt}.webp) center/cover"></span>`:me,'초상',b.pt?'이 얼굴로':'자동','옷차림·신분에 따라 얼굴이 바뀐다');
  if(a.sex!==b.sex)return ccZoom(me,'성별',b.sex==='m'?'남':'여');
  if(a.name!==b.name)return ccZoom(me,'이름',esc(b.name));
  const num={age:['나이','세'],height:['키','cm'],weight:['몸무게','kg'],looks:['외모','/10'],life:['수명','세']};
  for(const k in num)if(a[k]!==b[k])return ccZoom(me,num[k][0],`${b[k]}<small style="font-size:.5em">${num[k][1]}</small>`);
  if(a.wealth!==b.wealth)return ccZoom('錢','재산',L(WEALTH,b.wealth),`시작 자금이 달라진다`);
  if(a.know!==b.know)return ccZoom('學','지식 수준',L(KNOW,b.know));
  if(a.techLimit!==b.techLimit)return ccZoom('技','테크 제한',`${b.techLimit}단계`,`${ERA_N[Math.min(8,b.techLimit*2)]||''} 기술까지 기억해 갈 수 있다`);
  if(a.era!==b.era){const e=ERAS.find(x=>x.id===b.era);return ccZoom('時','떨어질 시대',`${e.n}`,`${e.y}년 · ${e.desc}`);}
  if(a.start!==b.start){const c=CITY_DEF.find(x=>x[0]===b.start);return ccZoom('地','도착 지점',c?c[1]:'무작위',c?c[4]:'');}
  if(a.diff!==b.diff)return ccZoom('難','난이도',esc(String(b.diff)));
  const ai=b.items.find(x=>!a.items.includes(x)),ri=a.items.find(x=>!b.items.includes(x));
  if(ai||ri){const it=MODERN.find(m=>m.id===(ai||ri));return ccZoom('物',ai?'가지고 갈 물건':'내려놓은 물건',it?it.n:'',it&&ai?it.d:'');}
  const at=b.techs.find(x=>!a.techs.includes(x)),rt=a.techs.find(x=>!b.techs.includes(x));
  if(at||rt){const t=TECH[at||rt];const i=typeof TECH_ICON!=='undefined'?TECH_ICON[at||rt]:null;const ic=i!=null?`<i class="tci" style="display:block;transform:scale(2.4);background-position:${-(i%TECH_ICON_C)*42}px ${-Math.floor(i/TECH_ICON_C)*31}px"></i>`:'技';
    return ccZoom(ic,at?`기억하는 기술 ${b.techs.length}/${ccTechMax()}`:'잊은 기술',t?t.n:'',t&&at?`${ERA_N[t.t]||''} · 조선에서 연구 비용 30%, 기간 절반`:'');}
  for(const k in b.bonus)if(a.bonus[k]!==b.bonus[k]){const s=ABIL.find(x=>x.k===k);return ccZoom('力',s?s.n:k,`${ccFinal(k)}`,`보너스 ${b.bonus[k]} · 남은 보너스 ${ccBonusLeft()}`);}
  if(a.base!==b.base)return ccZoom(me,'능력치 다시 굴림',ABIL.map(s=>`${s.n} ${ccFinal(s.k)}`).slice(0,3).join(' · '),ABIL.map(s=>`${s.n} ${ccFinal(s.k)}`).slice(3).join(' · '));}
(function(){const hook=()=>{const el=document.getElementById('create');if(!el||el._ccz)return;el._ccz=1;
  const on=e=>{if(e.target&&e.target.id==='cc-go')return;const a=ccSnap();setTimeout(()=>{try{ccZoomDiff(a,ccSnap());}catch(x){}},0);};
  ['click','change','input'].forEach(t=>el.addEventListener(t,on,true));};
  hook();document.addEventListener('DOMContentLoaded',hook);setTimeout(hook,500);})();
