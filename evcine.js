/* ===== 역사 사건 화면 (사용자 요청 11/19): 사건 그림이 코지클레이 연출 영상으로 움직이고, 연호 도장·날짜·붓글씨 제목·한지 상자에 글과 선택지
   video/ev/<사건>.mp4 가 있으면 영상, 없으면 그림판(EV_ATLAS)을 천천히 당긴다. 선택(ask)·대사(say)도 사건이 끝날 때까지 이 화면 안에서 한다. */
const EV_VID=new Set(['hangeul','hwaseong','imjin_h','hansan','noryang','byeongja_h','hamel','sinmi','dh_gobu','gapsin','gen_king','sinhae','harbin']);
(function(){const st=document.createElement('style');st.textContent=`
#evs{position:fixed;inset:0;z-index:8800;background:#000;display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang",var(--body),serif}
#evs .stg{position:relative;width:min(100vw,177.78vh);height:min(100vh,56.25vw);overflow:hidden;container-type:size;contain:paint;background:#000}
#evs .pic{position:absolute;inset:0;overflow:hidden}
#evs video,#evs .atl{position:absolute;left:50%;top:50%;transform-origin:50% 45%;animation:evskb 16s ease-out forwards}
#evs video{width:100%;height:100%;left:0;top:0;object-fit:cover}
@keyframes evskb{from{scale:1.12}to{scale:1}}
#evs .vig{position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,rgba(10,6,3,.82) 0%,rgba(10,6,3,.5) 30%,transparent 52%),radial-gradient(ellipse at 50% 40%,transparent 50%,rgba(0,0,0,.6) 100%),linear-gradient(transparent 50%,rgba(10,6,3,.88) 100%)}
#evs .bars:before,#evs .bars:after{content:"";position:absolute;left:0;right:0;height:5%;background:#000;z-index:3}#evs .bars:before{top:0}#evs .bars:after{bottom:0}
#evs .hdr{position:absolute;left:3.2%;top:8%;z-index:4;display:flex;gap:2.4cqh;align-items:flex-start;max-width:70%}
#evs .hdr>div{display:flex;flex-direction:column;gap:1cqh;min-width:0}
#evs .seal{flex:none;writing-mode:vertical-rl;font-family:"Noto Serif KR",serif;font-weight:900;font-size:4.4cqh;color:#fff3e0;background:#a8321f;padding:2cqh 1.3cqh;border-radius:.8cqh;box-shadow:0 .8cqh 2cqh #0009;letter-spacing:.2em;opacity:0;animation:evspop .6s .3s forwards}
#evs .date{font-size:2.6cqh;color:#ecd9ae;text-shadow:0 0 .8cqh #000;opacity:0;animation:evsfade .8s .6s forwards}
#evs .ttl{font-family:"Nanum Brush Script","Do Hyeon",var(--display),serif;font-size:11cqh;line-height:1.05;color:#fff6df;text-shadow:0 .5cqh 2.4cqh #000,0 0 4cqh #c27a2c66;white-space:nowrap;clip-path:inset(0 100% 0 0);animation:evswipe 1.4s .8s cubic-bezier(.6,0,.2,1) forwards}
#evs .ttl.chars{clip-path:none;animation:none}#evs .ttl.chars span{display:inline-block;opacity:0;transform:translateX(-1.6cqh) scale(1.3);filter:blur(1cqh);animation:evsink .55s cubic-bezier(.2,.8,.3,1) forwards}
#evs .brief{font-size:3cqh;line-height:1.4;color:#f3e2bb;text-shadow:0 0 1cqh #000,0 0 .3cqh #000;opacity:0;animation:evsfade .8s 1.8s forwards;max-width:62cqw}
@keyframes evswipe{to{clip-path:inset(0 0 0 0)}}@keyframes evsfade{to{opacity:1}}@keyframes evspop{from{opacity:0;transform:scale(1.6)}to{opacity:1;transform:none}}@keyframes evsink{60%{opacity:1;filter:blur(0)}to{opacity:1;transform:none;filter:blur(0)}}
#evs .box{position:absolute;left:4%;right:4%;bottom:7%;z-index:4;padding:3cqh 3.6cqh;background:linear-gradient(#f3e7ccf4,#e6d3a8f4);color:#2a1a10;border-radius:.8cqh;box-shadow:0 1.2cqh 3.6cqh #000c,inset 0 0 0 .35cqh #8a6438,inset 0 0 3cqh #a0784066;opacity:0;transform:translateY(2cqh);animation:evsup .6s 2.2s forwards;max-height:52%;overflow:auto}
@keyframes evsup{to{opacity:1;transform:none}}
#evs .who{font-weight:700;font-size:2.6cqh;color:#7a2b18;margin-bottom:.6cqh}
#evs .txt{font-size:3.1cqh;line-height:1.55;white-space:pre-wrap}
#evs .ch{display:flex;gap:1.6cqh;margin-top:2cqh;flex-wrap:wrap}
#evs .ch button{flex:1 1 30%;min-width:28%;text-align:left;font-family:inherit;font-size:2.7cqh;font-weight:700;color:#2a1608;padding:1.6cqh 2cqh;border:0;border-radius:.6cqh;cursor:pointer;background:linear-gradient(90deg,#d4a065,#e8c48c);box-shadow:0 .5cqh 1cqh #0005,inset 0 0 0 .25cqh #7a4b22;opacity:0;transform:translateY(1cqh)}
#evs .ch button.on{animation:evsup .35s forwards}#evs .ch button:hover:not([disabled]){filter:brightness(1.1)}#evs .ch button[disabled]{filter:grayscale(.8) brightness(.8);cursor:default}
#evs .ch small{display:block;font-weight:400;font-size:2.1cqh;color:#5a3417;margin-top:.4cqh}
#evs .go{display:none;margin:1.6cqh 0 0 auto;font-family:inherit;font-size:2.6cqh;font-weight:700;padding:1cqh 3cqh;border:0;border-radius:.6cqh;background:#2a1a10;color:#f3e7cc;cursor:pointer;opacity:0}
#evs .go.on{display:block;animation:evsfade .3s forwards}
#evs.hide{visibility:hidden}`;document.head.appendChild(st);})();
function evsGZ(y){return '甲乙丙丁戊己庚辛壬癸'[((y-4)%10+10)%10]+'子丑寅卯辰巳午未申酉戌亥'[((y-4)%12+12)%12];}
let EVS=null;
function evsOpen(o){evsClose(true);const w=document.createElement('div');w.id='evs';const id=o.img;const y=(String(o.date||'').match(/(\d{3,4})년/)||[])[1];
  const fx=id&&[...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0)%2?'chars':'wipe';
  const tt=evEsc(o.title||'');
  w.innerHTML=`<div class="stg"><div class="pic"></div><div class="vig"></div><div class="bars"></div>
   <div class="hdr">${y?`<div class="seal">${evsGZ(+y)}</div>`:''}<div><div class="date">${evEsc(o.date||'')}</div>
   <div class="ttl${fx==='chars'?' chars':''}">${fx==='chars'?[...(o.title||'')].map((c,k)=>`<span style="animation-delay:${0.8+k*0.28}s">${c===' '?'&nbsp;':evEsc(c)}</span>`).join(''):tt}</div>
   ${o.brief?`<div class="brief">${evEsc(o.brief)}</div>`:''}</div></div>
   <div class="box"><div class="who" hidden></div><div class="txt"></div><div class="ch"></div><button class="go">계속 ▶</button></div></div>`;
  document.body.appendChild(w);const pic=w.querySelector('.pic');
  const atlas=()=>{if(!id||!window.EV_ATLAS||!EV_ATLAS[id])return;const[n,cx,cy]=EV_ATLAS[id];const s=w.querySelector('.stg');const k=Math.max(s.clientWidth/800,s.clientHeight/600)*1.001;const cw=800*k,ch=600*k;
    const d=document.createElement('div');d.className='atl';d.style.cssText=n==='S'?`width:${cw}px;height:${ch}px;margin:${-ch/2}px 0 0 ${-cw/2}px;background:url(img/ev_${cx}.webp) center/cover`:`width:${cw}px;height:${ch}px;margin:${-ch/2}px 0 0 ${-cw/2}px;background:url(img/ev_${n}.webp) ${-cx*cw}px ${-cy*ch}px/${cw*4}px ${ch*(n===3?5:4)}px`;pic.appendChild(d);};
  /* 1207 C-022 영상이 아직 없는 사건 9개 — 요청하지 않고 바로 그림판으로(404 방지). 영상을 넣으면 이 목록에서 뺀다 */
  const EV_NOVID_1207=['dh_hwangto','dh_jeonju','dh_hwayak','dh_war','seonghwan','pyeongyang','dh_second','dh_ugeumchi','dh_end'];
  if(id&&EV_NOVID_1207.indexOf(id)<0&&id.indexOf('pic_')!==0){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.autoplay=true;v.loop=true;/* 11/27 설계3: 해설(외국어 최대 37초)이 끝날 때까지 영상 반복 */v.src=`video/ev/${id}.mp4`;v.addEventListener('error',()=>{v.remove();atlas();});pic.appendChild(v);}else atlas();
  EVS={w,box:w.querySelector('.box'),t0:performance.now(),hideT:null};return EVS;}
function evsClose(now){const w=document.getElementById('evs');if(!w)return;clearTimeout(EVS&&EVS.hideT);w.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();});w.remove();EVS=null;}
// 상자에 글을 찍고(타자), 선택지가 있으면 단추를, 없으면 「계속」을 띄운다. 누른 값으로 끝난다
function evsWrite(text,who,options,delay){return new Promise(res=>{const E=EVS;if(!E){res(null);return;}clearTimeout(E.hideT);E.w.classList.remove('hide');
  const b=E.box,t=b.querySelector('.txt'),ch=b.querySelector('.ch'),go=b.querySelector('.go'),wh=b.querySelector('.who');
  wh.hidden=!who;wh.textContent=who&&who.n?who.n:'';ch.innerHTML='';go.classList.remove('on');t.textContent='';let i=0,tm=null,done=false;
  const end=v=>{if(done)return;done=true;clearInterval(tm);document.removeEventListener('keydown',kd,true);b.onclick=null;E.hideT=setTimeout(()=>{if(EVS===E)E.w.classList.add('hide');},200);res(v);};
  const finish=()=>{clearInterval(tm);tm=null;t.textContent=text;
    if(options){ch.innerHTML=options.map((o,k)=>{const oo=typeof o==='string'?{l:o}:o;return`<button data-k="${k}"${oo.dis?' disabled':''}>${evEsc(oo.l)}${oo.note?`<small>${evEsc(oo.note)}</small>`:''}</button>`;}).join('');
      ch.querySelectorAll('button').forEach((x,j)=>{setTimeout(()=>x.classList.add('on'),j*150);x.addEventListener('click',e=>{e.stopPropagation();if(!x.disabled)end(+x.dataset.k);});});}
    else go.classList.add('on');};
  const kd=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(tm)finish();else if(!options)end(undefined);}};
  b.onclick=e=>{if(e.target.closest('.ch'))return;if(tm)finish();else if(!options)end(undefined);};document.addEventListener('keydown',kd,true);
  setTimeout(()=>{if(UI.reduce)finish();else tm=setInterval(()=>{i+=2;t.textContent=text.slice(0,i);if(i>=text.length)finish();},28);},delay||0);});}
// 사건 카드 → 사건 화면 (호외는 예전 신문 카드 그대로)
{const _ec=evCard;evCard=function(o){if(!o||o.hoe)return _ec.apply(this,arguments);try{evsOpen(o);const snd=evSound(o.snd);
  return evsWrite(o.desc||o.brief||'',null,null,2600).then(()=>{if(snd){try{AUD.fade(snd,0,600,()=>snd.pause());}catch(e){}}if(!EVS_KEEP)evsClose();});}catch(e){console.error(e);return _ec.apply(this,arguments);}};}
// 사건 진행 중의 대사·선택은 사건 화면 안에서
let EVS_KEEP=false;
{const _s=say,_a=ask;say=function(text,who,still){if(EVS&&typeof text==='string'&&!still)return evsWrite(text,who&&who.n?who:null,null,0);return _s.apply(this,arguments);};
 ask=function(text,options,who){if(EVS&&typeof text==='string'&&Array.isArray(options))return evsWrite(text,who&&who.n?who:null,options,0);return _a.apply(this,arguments);};}
{const _re=runEvents;runEvents=async function(){EVS_KEEP=true;try{while(HEV_Q.length){const e=HEV_Q.shift();try{await evShow(e);const n0=G.news.length;await e.fx();
   const out=[];for(let i=n0;i<G.news.length;i++){const l=G.news[i];if(typeof l==='string'&&l.startsWith('!')){G.news[i]='※ '+l.slice(1);out.push(l.slice(1));}}
   evsClose();if(out.length)toast('📜 '+out.join('  ·  '),11000);}catch(err){console.error(err);evsClose();}}}finally{EVS_KEEP=false;evsClose();}};}
// 사건 중에 전투·창이 열리면 사건 화면은 잠깐 숨긴다
{const _ow=openWin;openWin=function(){if(EVS)EVS.w.classList.add('hide');return _ow.apply(this,arguments);};}
