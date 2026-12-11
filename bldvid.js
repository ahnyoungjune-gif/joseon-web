/* ===== 코지클레이 영상: 움직이는 건물 실내(등신대 사람들이 오가는 2D 영상) · 주막 전용 화면 · 대표 기술 영상 =====
   video/bld/<건물>.mp4 (5초 반복) · video/tech_cz/<기술>.mp4 (대표 기술만) */
const BLD_VID=['tavern','market','gwana','smith','academy','port','dojo','cloth','pharmacy','workshop','camp','mansion','home','gamble','hunt','hospital','school','police','store','bakery','snack','cafe','conv','theater','factory','station','shipyard','ranch','myfarm','clean','intel'];
// 사용자 요청(11/19): 5초 영상 여러 편을 섞은 순서로 이어 튼다 (넘어갈 때 0.8초 겹쳐 흐리게) — video/bld/<건물>_<번호>.mp4
const BLD_VN={tavern:5,market:5,gwana:5,smith:5,academy:5,port:5,dojo:5,cloth:5,pharmacy:5,workshop:5,camp:5,mansion:5,home:5,gamble:5,hunt:5,hospital:5,school:5,police:5,store:5,bakery:5,snack:5,cafe:5,conv:5,theater:5,factory:5,station:5,shipyard:5,ranch:5,myfarm:5,clean:5,intel:5};
function bvCycle(box,id,poster){const n=BLD_VN[id]||1;const L=[...Array(n)].map((_,i)=>`video/bld/${id}_${i+1}.mp4`);let bad=new Set(),order=[],last=-1,cur=0,busy=false;
  const mk=()=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';if(poster)v.poster=poster;v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .8s;opacity:0';box.appendChild(v);return v;};
  const V=[mk(),mk()];
  const next=()=>{if(!order.length){order=[...Array(n).keys()].filter(i=>!bad.has(i)).sort(()=>Math.random()-.5);if(order.length>1&&order[0]===last)order.push(order.shift());}return order.shift();};
  const play=(k)=>{if(k==null)return;const v=V[cur];last=k;v.src=L[k];v.currentTime=0;const go=()=>{v.play().catch(()=>{});v.style.opacity=1;V[1-cur].style.opacity=0;busy=false;};v.addEventListener('loadeddata',go,{once:true});};
  V.forEach((v,j)=>{v.addEventListener('error',()=>{if(!v.getAttribute('src'))return;bad.add(L.indexOf(v.getAttribute('src')));if(bad.size>=n){V.forEach(x=>x.remove());return;}if(j===cur){busy=false;play(next());}});
    v.addEventListener('timeupdate',()=>{if(j!==cur||busy||!v.duration)return;if(v.currentTime>v.duration-0.85){busy=true;cur=1-cur;play(next());}});});
  play(next());return V;}
const TECH_CZ=['edu_1_0','sea_2_0','craft_3_2','mil_4_1','eng_2_2','smallpox','phys_2_0','agri_1_2','biz_2_1','cul_1_0','n_sat','n_guardian'];
(function(){const st=document.createElement('style');st.textContent=`
.win-art{position:relative;overflow:hidden}.win-art>video.bv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#tvn{position:fixed;inset:0;z-index:8500;background:#000;overflow:hidden;font-family:'Gowun Batang',serif;color:#f3e7cc}body.tvn-on #msg{z-index:8600!important}

#tvn .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(0,0,0,.55) 100%)}
#tvn .hud{position:absolute;left:0;right:0;top:0;padding:8px 16px;display:flex;gap:18px;align-items:center;font-size:15px;background:linear-gradient(#2b1a10ee,#2b1a1099);border-bottom:1px solid #6b4a2a}
#tvn .hud b{color:#d9b46a}#tvn .hud .t{background:#a8321f;color:#fff;padding:2px 8px;border-radius:4px;font-weight:700}
#tvn .ttl{position:absolute;top:7%;left:50%;transform:translateX(-50%);text-align:center;pointer-events:none}
#tvn .ttl .h{font-weight:900;font-size:clamp(28px,5.2vh,56px);letter-spacing:.5em;padding-left:.5em;color:#fff3d6;text-shadow:0 3px 12px #000,0 0 20px #c27a2c88}
#tvn .ttl .s{font-size:clamp(12px,1.7vh,18px);color:#e6cf9f;text-shadow:0 0 6px #000}
#tvn .menu{position:absolute;right:1.6%;top:9%;bottom:2%;display:flex;flex-direction:column;gap:1vh;overflow-y:auto;padding:14px 10px 6px 14px}
#tvn .sign{position:relative;width:min(240px,34vw);padding:9px 12px 9px 46px;cursor:pointer;color:#2a1608;font-weight:700;font-size:clamp(13px,1.8vh,19px);text-align:left;border:0;
 background:linear-gradient(90deg,#c8955a,#e2b57c 30%,#d4a065 70%,#b9844d);border-radius:5px;box-shadow:0 5px 10px #0009,inset 0 0 0 3px #7a4b22,inset 0 0 14px #6b3d1a66;transform-origin:50% -20px;animation:tvsway 5s ease-in-out infinite;font-family:inherit}
#tvn .sign:nth-child(2n){animation-delay:-1.7s}#tvn .sign:nth-child(3n){animation-delay:-3.1s}
#tvn .sign::before{content:"";position:absolute;left:50%;top:-12px;width:3px;height:12px;background:#3a2412}
#tvn .sign .hj{position:absolute;left:9px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:50%;background:#7a2b18;color:#ffe8b8;font-size:15px;display:grid;place-items:center}
#tvn .sign small{display:block;font-weight:400;font-size:.72em;color:#5a3417}
#tvn .sign:hover:not([disabled]){filter:brightness(1.12);translate:-8px 0}#tvn .sign[disabled]{filter:grayscale(.8) brightness(.7);cursor:default}
#tvn .sign.exit{background:linear-gradient(90deg,#6b4a32,#8a6446);color:#f3e7cc}#tvn .sign.exit small{color:#e2cfae}
@keyframes tvsway{0%,100%{rotate:-.6deg}50%{rotate:.6deg}}
#tvn .dlg{position:absolute;left:2%;right:calc(min(240px,34vw) + 5%);bottom:3%;min-height:110px;padding:14px 18px 14px 130px;background:linear-gradient(#1c120bf2,#120b07f2);border:2px solid #8a6438;border-radius:8px;box-shadow:0 6px 20px #000c}
#tvn .face{position:absolute;left:12px;bottom:12px;width:104px;height:104px;border-radius:6px;border:2px solid #d9b46a;background:#3a2414 center/cover}
#tvn .who{color:#d9b46a;font-size:17px;margin-bottom:6px;font-weight:700}#tvn .txt{font-size:clamp(14px,2vh,20px);line-height:1.55}
@media (max-width:700px){#tvn .dlg{right:2%;bottom:auto;top:62%;padding-left:96px;min-height:80px}#tvn .face{width:72px;height:72px}#tvn .menu{top:auto;bottom:2%;left:2%;right:2%;flex-direction:row;flex-wrap:wrap;max-height:34%}#tvn .sign{width:46%}}
`;document.head.appendChild(st);})();
const TVN_HJ=[[/투자|증설|늘리기/,'投'],[/잔치|음식/,'宴'],[/대화|이야기/,'談'],[/휴식|쉬/,'休'],[/허드렛|일$/,'役'],[/의뢰/,'榜'],[/호위/,'護'],[/인재/,'賢'],[/의병|부대/,'義'],[/사기/,'詐'],[/소문/,'聞'],[/술|주안/,'酒']];
const TVN_SAY=['어서 오시오, 나그네 양반. 바람이 차지요? 일단 앉으시구려.','국밥 한 그릇에 막걸리 한 사발이면 세상 시름 다 잊는다오.','장날이라 사람이 많구려. 귀 열어 두면 쓸 만한 소문도 들릴 게요.','요새 고을마다 흉흉한 이야기가 돌던데, 몸조심하시구려.'];
function tvnClose(){document.body.classList.remove('tvn-on');const o=document.getElementById('tvn');if(!o)return;o.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();});o.remove();}
function tvnOpen(c){tvnClose();const w=$('#win');if(!w||w.hidden)return;const btns=[...w.querySelectorAll('.act')];const p=G.p;
  const o=document.createElement('div');o.id='tvn';
  o.innerHTML=`<div class="vbox" style="position:absolute;inset:0;background:#000 url(img/in_tavern.webp) center/cover"></div><div class="vig"></div>
  <div class="hud"><span class="t">주막</span><span>${c.name}</span><span>소지금 <b>${fmt(p.money)}</b>냥</span><span>체력 <b>${p.sta}</b>/${p.st.hp}</span></div>
  <div class="ttl"><div class="h">酒幕</div><div class="s">${c.name} 주막 · 소문과 사람이 모이는 곳</div></div>
  <div class="menu"></div><div class="dlg"><div class="face" style="background-image:url(img/jumo_face.jpg)"></div><div class="who">주모</div><div class="txt"></div></div>`;
  document.body.appendChild(o);document.body.classList.add('tvn-on');bvCycle(o.querySelector('.vbox'),'tavern',null);
  const menu=o.querySelector('.menu');
  btns.forEach(b=>{const l=(b.querySelector('span')||b).textContent;const hj=(TVN_HJ.find(([r])=>r.test(l))||[0,'酒'])[1];const sm0=[b.querySelector('small'),b.querySelector('em')].filter(Boolean).map(x=>x.textContent.trim()).filter(Boolean).join(' · ');const sm=sm0?{textContent:sm0}:null;/* 12/09 설계7b: 설명줄(small)+걸리는 날(em) 함께 — 전엔 em(1일)만 보여 괄호에서 옮긴 설명이 사라졌음 */const cut=l.indexOf(' (');const head=cut>0&&l.length>14?l.slice(0,cut):l;const tail=cut>0&&l.length>14?l.slice(cut+2).replace(/\)$/,''):'';
    const s=document.createElement('button');s.className='sign';s.disabled=b.disabled;s.innerHTML=`<span class="hj">${hj}</span>${esc(head)}${(tail||sm)?`<small>${esc(tail||sm.textContent)}</small>`:''}`;
    s.addEventListener('click',()=>{if(s.disabled||UI.busy)return;tvnClose();b.click();});menu.appendChild(s);});
  const x=document.createElement('button');x.className='sign exit';x.innerHTML='<span class="hj">出</span>주막 나가기<small>고을로</small>';x.addEventListener('click',()=>{tvnClose();closeWin();});o.appendChild(x);   /* 12/09 오너 UI 규칙: 나가기(닫기)는 왼쪽 아래 */
  const t=o.querySelector('.txt');const line=pick(TVN_SAY);let i=0;const tm=setInterval(()=>{if(!o.isConnected)return clearInterval(tm);t.textContent=line.slice(0,++i);if(i>=line.length)clearInterval(tm);},28);}
{const _ob=openBuilding;openBuilding=function(id,quiet){const r=_ob.apply(this,arguments);try{const w=$('#win');if(!w||w.hidden)return r;
  const art=w.querySelector('.win-art');const m=art&&/in_([a-z_0-9]+)\.webp/.exec(art.style.backgroundImage||'');const k=m&&m[1];
  if(k&&BLD_VID.includes(k)&&!art.querySelector('video'))bvCycle(art,k,null);
  if(!(G.settings&&G.settings.plainTavern)){if(id==='tavern')tvnOpen(G.cities[G.p.city]);else if(k&&BLD_FULL[k])bldOpen(k,G.cities[G.p.city]);}}catch(e){console.warn(e);}return r;};}
/*BLD-FULL*/const BLD_FULL={market:['場市','市'],gwana:['官衙','官'],smith:['冶匠','冶'],academy:['書院','院'],port:['津渡','津'],dojo:['武館','武'],cloth:['布木','布'],pharmacy:['藥房','藥'],workshop:['工房','工'],camp:['兵營','兵'],mansion:['兩班家','班'],home:['自宅','宅'],gamble:['賭場','賭'],hunt:['獵場','獵'],hospital:['病院','醫'],school:['學校','學'],police:['警察署','警'],store:['商店','商'],bakery:['製菓店','餠'],snack:['粉食店','食'],cafe:['茶房','茶'],conv:['便宜店','便'],theater:['劇場','劇'],factory:['工場','場'],station:['驛','驛'],shipyard:['造船所','船'],ranch:['牧場','牧'],myfarm:['農場','農'],clean:['淸掃','淸'],intel:['情報部','探']};
const BLD_EXIT={"ko": "나가기", "en": "Leave", "ja": "出る", "zh-CN": "离开", "zh-TW": "離開", "es": "Salir", "pt": "Sair", "de": "Verlassen", "fr": "Sortir", "ru": "Выйти", "vi": "Rời đi", "id": "Keluar", "tr": "Çık", "pl": "Wyjdź", "it": "Esci", "uk": "Вийти", "th": "ออก", "ar": "خروج"};const BLD_TAIL_MIN=14;
function bldOpen(k,c){tvnClose();const w=$('#win');if(!w||w.hidden)return;const F=BLD_FULL[k];if(!F||!c)return;const btns=[...w.querySelectorAll('.act')];const p=G.p;
  const ttl=((w.querySelector('.win-title span')||{}).textContent||'').trim();const sub=(()=>{const e=w.querySelector('.win-body .sub');if(!e)return '';const ps=e.innerHTML.split(/<br\s*\/?>/i).map(h=>{const d=document.createElement('div');d.innerHTML=h;return (d.textContent||'').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,'').replace(/(\S+[+-]\d+)\s+(?=\S+[+-]\d+)/g,'$1 · ').replace(/\s+/g,' ').trim();}).filter(Boolean);return ps.length>1?ps[0]+'\n'+ps.slice(1).join(' · '):(ps[0]||'');})();   /* 12/09: 설명 줄은 두 줄 — 첫 줄 고을·종류, 둘째 줄 효과·시너지(항목 사이 ' · ') */
  const o=document.createElement('div');o.id='tvn';o.className='bld';
  o.innerHTML=`<div class="vbox" style="position:absolute;inset:0;background:#000 url(img/in_${k}.webp) center/cover"></div><div class="vig"></div>
  <div class="hud"><span class="t">${esc(ttl)}</span><span>${esc(c.name)}</span><span>💰 <b>${fmt(p.money)}</b></span><span>♥ <b>${p.sta}</b>/${p.st.hp}</span></div>
  <div class="ttl"><div class="h">${F[0]}</div><div class="s">${esc(sub||(c.name+' · '+ttl)).replace(/\n/g,'<br>')}</div></div><div class="menu"></div>`;
  document.body.appendChild(o);document.body.classList.add('tvn-on');bvCycle(o.querySelector('.vbox'),k,null);
  const menu=o.querySelector('.menu');
  btns.forEach(b=>{const l=(b.querySelector('span')||b).textContent;const sm0=[b.querySelector('small'),b.querySelector('em')].filter(Boolean).map(x=>x.textContent.trim()).filter(Boolean).join(' · ');const sm=sm0?{textContent:sm0}:null;/* 12/09 설계7b: 설명줄(small)+걸리는 날(em) 함께 — 전엔 em(1일)만 보여 괄호에서 옮긴 설명이 사라졌음 */const cut=l.indexOf(' (');const long=cut>0&&l.length>BLD_TAIL_MIN;const head=long?l.slice(0,cut):l;const tail=long?l.slice(cut+2).replace(/\)$/,''):'';
    const s=document.createElement('button');s.className='sign';s.disabled=b.disabled;s.innerHTML=`<span class="hj">${F[1]}</span>${esc(head)}${(tail||sm)?`<small>${esc(tail||sm.textContent)}</small>`:''}`;
    s.addEventListener('click',()=>{if(s.disabled||UI.busy)return;tvnClose();b.click();});menu.appendChild(s);});
  const x=document.createElement('button');x.className='sign exit';x.innerHTML=`<span class="hj">出</span>${esc(BLD_EXIT[window.LANG||'ko']||BLD_EXIT.en)}`;x.addEventListener('click',()=>{tvnClose();closeWin();});o.appendChild(x);   /* 12/09 오너 UI 규칙: 나가기(닫기)는 왼쪽 아래 */}
{const _cw=closeWin;closeWin=function(){tvnClose();return _cw.apply(this,arguments);};}
if(typeof techVidShow==='function'){const _tv=techVidShow;techVidShow=function(id){if(!TECH_CZ.includes(id))return _tv(id);_tv(id);const o=document.getElementById('techvid');
  const v=o?o.querySelector('video'):null;if(v){v.src=`video/tech_cz/${id}.mp4`;return;}
  // 인터넷 판(주소가 없는 기술)도 대표 기술은 같은 자리에 띄운다
  const t=TECH[id];if(!t)return;const d=document.createElement('div');d.id='techvid';d.style.cssText='position:fixed;right:24px;bottom:24px;width:min(560px,46vw);z-index:9000;background:#1d140c;border:2px solid #b0773a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden;visibility:hidden';
  d.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-family:'Gowun Batang',serif;font-size:15px"><b>${t.n}</b><button style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div><video style="display:block;width:100%;background:#000" playsinline controls></video>`;
  document.body.appendChild(d);const vv=d.querySelector('video');d.querySelector('button').addEventListener('click',e=>{e.stopPropagation();techVidClose();});
  vv.addEventListener('loadeddata',()=>{d.style.visibility='visible';vv.play().catch(()=>{});},{once:true});/*vo10*/try{vv.volume=SND.vol.vo;}catch(e){}vv.addEventListener('play',tvDuckOn);vv.addEventListener('ended',tvDuckOff);vv.addEventListener('error',()=>d.remove());vv.src=`video/tech_cz/${id}.mp4`;};}

/* 12/09: 건물 창 「나가기」는 왼쪽 아래(오너 UI 규칙: 뒤로·취소·닫기는 왼쪽). 오른쪽 단추 목록에서는 뺌 */
(function(){try{const st=document.createElement('style');st.id='tvn-exit-css';st.textContent='#tvn>.sign.exit{position:absolute;left:2%;bottom:3%;width:min(200px,34vw);z-index:4;animation:none;transform-origin:50% 50%}#tvn>.sign.exit::before{display:none}#tvn .dlg{left:calc(2% + min(215px,36vw))}#tvn .ttl .s{line-height:1.5;white-space:normal}@media (max-width:700px){#tvn>.sign.exit{bottom:auto;top:56px}#tvn .dlg{left:2%}}';document.head.appendChild(st);}catch(e){}})();
