/* 조선입지전 — 탑뷰 실시간 전투 (뱀서류): 주인공을 움직이면 고용한 부대가 따라다니며 싸운다.
   hrBattle(opt)과 같은 결과({win,ran,ours,theirs,rounds})를 돌려주므로 모든 전투(공략·조우·토벌)에 그대로 쓰인다. */
'use strict';
Object.assign(SND.sfx,{bt_clash1:'snd/pick/hit_armor.mp3',bt_clash2:'snd/pick/hit_flesh.mp3'/* 1127 고른 맞기 소리(갑옷·살) */});
(function(){const st=document.createElement('style');st.textContent=`
#battle.vs{display:block;padding:0;cursor:default;background:#120c08}
#vs-wrap{position:absolute;inset:0;overflow:hidden;user-select:none;touch-action:none}
#vs-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
#vs-hud{position:absolute;left:0;right:0;top:0;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 12px;background:linear-gradient(rgba(20,12,6,.9),rgba(20,12,6,0));color:#f3e7c9;font-family:var(--display,serif);pointer-events:none}
#vs-hud .side{display:flex;flex-direction:column;gap:3px;min-width:200px}
#vs-hud .vbar{height:10px;background:rgba(255,255,255,.15);border:1px solid rgba(255,230,180,.4);position:relative}
#vs-hud .vbar i{position:absolute;left:0;top:0;bottom:0;background:#c9a24a}
#vs-hud .vbar.r i{background:#c0392b}
#vs-hud .vbar.h i{background:#4caf50}
#vs-hud .mid{text-align:center;font-size:20px;text-shadow:0 2px 4px #000}
#vs-help{position:absolute;left:12px;bottom:10px;color:#f3e7c9;font-size:12px;background:rgba(20,12,6,.7);padding:5px 9px;pointer-events:none}
#vs-fbar{position:absolute;left:50%;bottom:44px;transform:translateX(-50%);display:flex;gap:3px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:94%}
#vs-fbar b{font:600 12px var(--display,serif);color:#f3e7c9;background:rgba(36,22,15,.82);border:1px solid rgba(201,162,74,.5);padding:3px 7px;cursor:pointer;white-space:nowrap}
#vs-fbar b i{font-style:normal;color:#ffd56a;margin-right:4px}#vs-fbar b.on{background:#c9a24a;color:#24160f}#vs-fbar b.on i{color:#5a2a1a}
#vs-fcard{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) scale(.85);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}
#vs-fcard.show{opacity:1;transform:translate(-50%,-50%) scale(1)}
#vs-fcard .fc-in{width:min(520px,86vw);background:#f1e6c8;border:3px solid #8a6a2a;box-shadow:0 10px 40px rgba(0,0,0,.6);padding:10px;text-align:center;color:#2a1a10;font-family:var(--display,serif)}
#vs-fcard .fc-img{width:100%;aspect-ratio:16/9;background:#d8c9a0 center/cover no-repeat;border:1px solid #8a6a2a}
#vs-fcard .fc-t{font-size:26px;font-weight:700;margin:8px 0 2px}#vs-fcard .fc-t b{display:inline-block;background:#8a2a1a;color:#ffe9c8;padding:0 9px;margin-right:6px;font-size:20px;vertical-align:middle}
#vs-fcard p{margin:4px 6px;font-size:14px;line-height:1.45}#vs-fcard small{display:block;color:#8a2a1a;font-weight:700;font-size:13px}
#vs-run{position:absolute;right:12px;bottom:10px;padding:8px 14px;font-family:var(--display,serif);background:#5a2a1a;color:#f3e7c9;border:1px solid #c9a24a;cursor:pointer}
#vs-end{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,6,4,.55);color:#f3e7c9;font-family:var(--display,serif);cursor:pointer}
#vs-end .card{background:rgba(36,22,15,.95);border:2px solid #c9a24a;padding:22px 30px;text-align:center;min-width:300px}
#vs-end h2{margin:0 0 8px;font-size:30px}#vs-end h2.win{color:#ffd56a}#vs-end h2.lose{color:#e07a6a}
#vs-end p{margin:4px 0}`;document.head.appendChild(st);})();

const VS_W=2600,VS_H=1600;
['h_guard','h_bow','h_gun','h_spear','ha_guard','ha_bow','ha_gun','ha_spear'].forEach(n=>{if(typeof loadImg==='function')loadImg(n,'img/'+n+'.webp');});
/* ---------- 진형 10종: 키보드 1~0 으로 바꾼다 ---------- */
// 군령 음성: 진형을 바꾸면 장수의 군령과 병사 복창, 싸움이 시작되면 돌격 함성(snd/cmd/chg1~5 가운데 무작위)
const VS_CMD_DIR='snd/cmd/',VS_CMD_VO={hak:'01',eo:'02',won:'03',jang:'04',chu:'05'},VS_CMD_CHARGE='09',VS_CHG_N=5,VS_CMD_VOL=1,VS_ECHO_VOL=0.7,VS_ECHO_GAP_MS=150,VS_CMD_DUCK_MS=200;
function vsCmdVo(k){try{if(typeof AUD==='undefined'||!AUD||!AUD.play)return;const chg=k==='chg';const n=chg?VS_CMD_CHARGE:VS_CMD_VO[k];if(!n)return;
  const hasSnd=typeof SND!=='undefined'&&SND;const sv=hasSnd&&SND.vol?SND.vol:null;const base=sv?(sv.vo!=null?sv.vo:(sv.sfx!=null?sv.sfx:1)):1;
  const a=AUD.play(VS_CMD_DIR+(chg?'chg'+(1+((Math.random()*VS_CHG_N)|0)):'c'+n)+'.mp3',base*VS_CMD_VOL);if(!a)return;
  if(AUD.duck)AUD.duck(a,VS_CMD_DUCK_MS,hasSnd?SND.duckVo:undefined);
  a.addEventListener('ended',()=>setTimeout(()=>{try{AUD.play(VS_CMD_DIR+'b'+'abcd'[(Math.random()*4)|0]+n+'.mp3',base*VS_ECHO_VOL);}catch(e){}},VS_ECHO_GAP_MS));}catch(e){}}
const VS_FORMS=[
 {k:'bang',n:'방진(方陣)',d:'사각형으로 병력을 배치한다. 정면 공격·방어에 유리하고 사방에서 오는 적에게 대응하기 쉽다.',fx:'받는 피해 -15%',atk:1.0,def:0.85,eng:150},
 {k:'won',n:'원진(圓陣)',d:'원형으로 배치한다. 사방 경계와 포위되었을 때의 방어, 병력 집결에 좋다.',fx:'받는 피해 -20% · 공격 -5%',atk:0.95,def:0.8,eng:120},
 {k:'chu',n:'추행진(錐行陣)',d:'송곳 모양 삼각형. 선봉에 기병·정예를 세워 적진 중앙을 돌파한다.',fx:'공격 +20% · 받는 피해 +10%',atk:1.2,def:1.1,eng:230},
 {k:'jang',n:'장사진(長蛇陣)',d:'뱀처럼 길게 늘어선다. 기동이 빠르지만 허리가 끊기면 위험하다.',fx:'이동 +25% · 받는 피해 +15%',atk:1.0,def:1.15,eng:160,spd:1.25},
 {k:'an',n:'안행진(雁行陣)',d:'기러기가 나는 모양으로 비스듬히 펼친다. 궁병의 사격에 화력을 모은다.',fx:'원거리 사거리 +25%',atk:1.0,def:1.0,eng:150,rng:1.25},
 {k:'eo',n:'어린진(魚鱗陣)',d:'물고기 비늘처럼 겹겹이 쌓은 진. 보병 위주의 강력한 돌파와 공격.',fx:'공격 +15% · 받는 피해 -5%',atk:1.15,def:0.95,eng:200},
 {k:'hak',n:'학익진(鶴翼陣)',d:'학이 날개를 편 모양. 가운데로 적을 끌어들여 양 날개로 에워싸 섬멸한다.',fx:'공격 +10% · 사거리 +10% · 넓게 교전',atk:1.1,def:1.0,eng:240,rng:1.1},
 {k:'il',n:'일자진(一字陣)',d:'병사가 일렬로 늘어선다. 넓은 정면으로 맞서 싸운다.',fx:'공격 +5%',atk:1.05,def:1.0,eng:170},
 {k:'dia',n:'마름모진',d:'장수 둘레를 다이아몬드 모양으로 감싸 장수를 지킨다.',fx:'주인공이 받는 피해 -40%',atk:0.95,def:0.9,eng:110,hero:0.6},
 {k:'eon',n:'언월진(偃月陣)',d:'초승달 모양으로 앞으로 불룩하게 펼쳐 정면의 적을 감싸 친다.',fx:'공격 +10% · 받는 피해 -5%',atk:1.1,def:0.95,eng:190}];
['fx_slash1','fx_slash2'].forEach(n=>{if(typeof loadImg==='function')loadImg(n,'img/'+n+'.webp');});
// 칼질 궤적: 그린 이펙트 그림을 휘두르는 방향으로 돌려 빠르게 쓸어내듯 그린다
function vsSlash(g,f,k,x,y,sc){const hero=f.w>=5;const im=IMG[hero?'fx_slash1':'fx_slash2'];if(!im||!im.complete||!im.naturalWidth)return;
  const w=(hero?f.r*2.7:f.r*2.2)*sc,h=w*im.naturalHeight/im.naturalWidth;const e=Math.min(1,k*1.6);
  g.save();g.translate(x,y);g.rotate(f.a+(f.flip?0.5:-0.5)*(1-e));if(f.flip)g.scale(1,-1);g.globalCompositeOperation='lighter';g.globalAlpha=(hero?1:0.55)*(1-k)*(k<0.15?k/0.15:1);
  g.drawImage(im,-w*0.55*(0.75+0.25*e),-h*0.62,w*(0.75+0.25*e),h);g.restore();g.globalAlpha=1;g.globalCompositeOperation='source-over';}
function vsFormPos(k,n){const P=[];const ok=(f,s)=>Math.hypot(f,s)>0.7;let g=0;
  if(k==='bang'){const m=Math.ceil(Math.sqrt(n+1))+1;for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++)if(ok(i,j))P.push([i,j]);P.sort((a,b)=>Math.max(Math.abs(a[0]),Math.abs(a[1]))-Math.max(Math.abs(b[0]),Math.abs(b[1]))||Math.hypot(...a)-Math.hypot(...b));}
  else if(k==='won'){for(let r=1;P.length<n;r++){const c=Math.max(6,Math.floor(2*Math.PI*r*1.05));for(let i=0;i<c;i++){const a=i/c*Math.PI*2+r*0.3;P.push([Math.cos(a)*r*1.1,Math.sin(a)*r*1.1]);}}}
  else if(k==='chu'||k==='eo'){const rows=Math.ceil(Math.sqrt(n+2))+2;const st=k==='eo'?1.35:1;for(let j=0;P.length<n+4&&j<60;j++){const c=j+1;for(let i=0;i<c;i++){const sv=(i-(c-1)/2)*st+(k==='eo'&&j%2?0.35:0);const f=(rows*0.45-j)*(k==='eo'?0.85:1);if(ok(f,sv))P.push([f,sv]);}}}
  else if(k==='jang'){for(let i=0;P.length<n;i++){const f=Math.floor(i/2)*1.0-n/4;const sv=i%2?0.55:-0.55;if(ok(f,sv))P.push([-f,sv]);}}
  else if(k==='an'){for(let i=0;P.length<n;i++){const L=i%3,m=Math.floor(i/3);const sv=(m-n/6)*1.0;const f=-sv*0.5+(1-L)*1.0;if(ok(f,sv))P.push([f,sv]);}}
  else if(k==='hak'){for(let layer=0;P.length<n;layer++){const R=4+layer*1.05;const c=Math.floor(R*3.6);for(let i=0;i<c;i++){const th=-1.95+i/(c-1)*3.9;P.push([-Math.cos(th)*R+R*0.45,Math.sin(th)*R*1.15]);}}}
  else if(k==='il'){for(let i=0;P.length<n;i++){const row=i%2,m=Math.floor(i/2);const sv=(m%2?1:-1)*Math.ceil(m/2)*0.95;const f=row?-1:0.3;if(ok(f,sv))P.push([f,sv]);}}
  else if(k==='dia'){for(let r=1;P.length<n;r++)for(let i=-r;i<=r;i++){const j=r-Math.abs(i);P.push([i*0.9,j*0.9]);if(j)P.push([i*0.9,-j*0.9]);}}
  else if(k==='eon'){for(let layer=0;P.length<n;layer++){const R=4.5+layer*1.05;const c=Math.floor(R*2.6);for(let i=0;i<c;i++){const th=-1.25+i/(c-1)*2.5;P.push([Math.cos(th)*R-R*0.75,Math.sin(th)*R*1.1]);}}}
  // 무게중심을 주인공(0,0)에 맞추되 주인공 자리는 비운다
  const Q=P.slice(0,n);const cf=Q.reduce((a,p)=>a+p[0],0)/(Q.length||1),cs=Q.reduce((a,p)=>a+p[1],0)/(Q.length||1);
  return Q.map(p=>[p[0]-(k==='hak'||k==='eon'||k==='an'||k==='chu'||k==='eo'?cf:0),p[1]-(k==='jang'?0:cs*0)]).map(p=>Math.hypot(p[0],p[1])<0.7?[p[0]-1,p[1]]:p);}
function vsBattle(opt){return new Promise(res=>{
  const ov=$('#battle');ov.hidden=false;ov.onclick=null;ov.classList.add('vs');SND.bgm.battle=pick(['snd/bgm_battle.mp3','snd/bgm_battle2.mp3']);AUD.bgm('battle');try{if(window.VSSK&&!VSSK._h1127&&typeof heroUltWeb==='function'){const c=VSSK.cast;VSSK.cast=function(){try{heroUltWeb();}catch(e){}return c.apply(this,arguments);};VSSK._h1127=1;}}catch(e){}
  ov.innerHTML=`<div id="vs-wrap"><canvas id="vs-cv"></canvas>
   <div id="vs-hud"><div class="side"><b>우리 편 <span id="vs-on"></span></b><div class="vbar"><i id="vs-ob"></i></div><small>주인공 체력</small><div class="vbar h"><i id="vs-hb"></i></div></div>
   <div class="mid"><div>${esc(opt.title||'전투')}</div><small id="vs-msg">적을 모두 쓰러뜨리거나 쫓아내면 이긴다</small></div>
   <div class="side" style="text-align:right"><b>${esc(opt.kind||'적')} <span id="vs-en"></span></b><div class="vbar r"><i id="vs-eb"></i></div><small id="vs-time"></small></div></div>
   <div id="vs-help">이동: WASD·방향키 또는 마우스를 누른 채 끌기 · 적이 다가오면 주인공이 알아서 칼질·활·총을 쏜다 · 부대는 주인공을 따라다니며 싸운다 · Space 대쉬 · E 점프(내려찍기) · 1~0 진형 · Esc 후퇴</div>
   <div id="vs-fbar">${VS_FORMS.map((f,i)=>`<b data-f="${i}"><i>${i===9?0:i+1}</i>${f.n.replace(/\(.*\)/,'')}</b>`).join('')}</div><div id="vs-fcard"></div>
   <button id="vs-run">후퇴한다 (Esc)</button></div>`;
  const cv=$('#vs-cv'),g=cv.getContext('2d');let W=0,H=0,dpr=1;
  const fit=()=>{dpr=Math.min(2,window.devicePixelRatio||1);W=ov.clientWidth;H=ov.clientHeight;cv.width=W*dpr;cv.height=H*dpr;};fit();window.addEventListener('resize',fit);
  const p=G.p;const ours=opt.ours.map(s=>({...s,men0:s.men})),theirs=opt.theirs.map(s=>({...s,men0:s.men}));
  // 능력치: 훈련·사기(armyMult) · 가신 무력·전술 · 무장(s.pow) · 수
  const am=typeof armyMult==='function'?armyMult():1;const retB=1+((typeof topRet==='function'?topRet('tac',3)+topRet('str',3):0)/600);
  /* 1207 설계3 영웅 인연: 전투력 배수(mul.power). 호출마다 계산, 없으면 1. 사기·치명타는 이 전투에 해당 변수가 없어 연결하지 않음 */
  const HMP=(()=>{try{const h=window.HeroMod1207&&HeroMod1207.get&&HeroMod1207.get('battle');const v=h&&h.mul?+h.mul.power:1;return v>0?v:1;}catch(e){return 1;}})();
  const totO=ours.reduce((a,s)=>a+s.men,0),totE=theirs.reduce((a,s)=>a+s.men,0);
  const perO=Math.max(1,Math.ceil(totO/110)),perE=Math.max(1,Math.ceil(totE/140));
  const U=[];const ranged=s=>s.cls==='bow';const isGun=s=>/gun|rifle|cannon/.test(s.key)||/총|포/.test(s.n||'');
  const hero={x:520,y:VS_H/2,hp:0,hpMax:0,cd:0,face:1,dead:false,bl:0};hero.hpMax=Math.round(120+eff('str')*1.6+(p.st.hp||50)*0.8);hero.hp=Math.round(hero.hpMax*Math.max(0.4,p.sta/Math.max(1,p.st.hp)));
  const heroDmg=8+eff('str')*0.45+eff('tac')*0.1;window.VSH=hero;
  let FI=clamp((G.settings&&G.settings.form)|0,0,9),FM=VS_FORMS[FI],FA=0,FC=1,FS=0,fN=-1;const SP=opt.naval?60:26;
  const BL=typeof ballisLv==='function'?ballisLv():0;
  const hw=opt.naval?'gun':(()=>{const e=p.equip&&p.equip.weapon&&EQ[p.equip.weapon];return !e?'sword':e.gun?'gun':e.cls==='bow'?'bow':e.cls==='spear'?'spear':'sword';})();
  const HW={sword:{rng:72,cd:Math.max(11,22-BL*2.2)},spear:{rng:92,cd:Math.max(13,26-BL*2.6)},bow:{rng:230+BL*40,cd:Math.max(12,36-BL*4.5),n:1+Math.floor(BL/2)},gun:{rng:320+BL*45,cd:Math.max(18,54-BL*7),n:1}}[hw];hero.bl=BL; // 어떤 무기든 1초에 한 번 이상, 탄도학이 오를수록 빨라진다
  const heroVeh=!opt.naval&&window.VSARM?VSARM.heroVeh():null;const heroImg=opt.naval?(opt.flag||'v_panok'):heroVeh?heroVeh:hw==='bow'?'h_bow':hw==='gun'?'h_gun':hw==='spear'?'h_spear':'h_guard'; // 주인공만 종이 테두리(디오라마)
  let R3=null;try{if(typeof b3Init==='function'&&typeof view3d==='function'&&view3d())R3=b3Init($('#vs-wrap'),{bg:opt.bg,hw,title:opt.title,naval:!!opt.naval,flag:opt.flag});}catch(e){console.error(e);R3=null;}{const hh=$('#vs-help');if(hh&&R3&&R3.yaw){const _m={"ko": "Ctrl+마우스 시점 돌리기 · 오른쪽 끌기 화면 이동 · 더블클릭 장수에게 · R 시점 되돌리기", "en": "Ctrl+mouse rotate view · right-drag pan · double-click back to hero · R reset view", "ja": "Ctrl+マウス 視点回転 · 右ドラッグ 画面移動 · ダブルクリック 主人公へ · R 視点リセット", "zh-CN": "Ctrl+鼠标 旋转视角 · 右键拖动 平移 · 双击 回到主角 · R 重置视角", "zh-TW": "Ctrl+滑鼠 旋轉視角 · 右鍵拖曳 平移 · 雙擊 回到主角 · R 重設視角", "es": "Ctrl+ratón girar vista · arrastrar con botón derecho mover · doble clic volver al héroe · R restablecer vista", "pt": "Ctrl+mouse girar visão · arrastar com botão direito mover · duplo clique voltar ao herói · R redefinir visão", "de": "Strg+Maus Ansicht drehen · Rechtsziehen verschieben · Doppelklick zurück zum Helden · R Ansicht zurücksetzen", "fr": "Ctrl+souris tourner la vue · glisser clic droit déplacer · double-clic retour au héros · R réinitialiser la vue", "ru": "Ctrl+мышь поворот обзора · правая кнопка — сдвиг · двойной щелчок — к герою · R сброс обзора", "vi": "Ctrl+chuột xoay góc nhìn · kéo chuột phải di chuyển · nhấp đúp về nhân vật · R đặt lại góc nhìn", "id": "Ctrl+mouse putar pandangan · seret klik kanan geser · klik ganda kembali ke tokoh · R atur ulang pandangan", "tr": "Ctrl+fare görüşü döndür · sağ tuşla sürükle kaydır · çift tık kahramana dön · R görüşü sıfırla", "pl": "Ctrl+mysz obrót widoku · przeciąganie prawym przesuwa · dwuklik powrót do bohatera · R reset widoku", "it": "Ctrl+mouse ruota la visuale · trascina col destro sposta · doppio clic torna all'eroe · R ripristina visuale", "uk": "Ctrl+миша поворот огляду · права кнопка — зсув · подвійний клік — до героя · R скинути огляд", "th": "Ctrl+เมาส์ หมุนมุมมอง · ลากคลิกขวา เลื่อนจอ · ดับเบิลคลิก กลับไปที่ตัวเอก · R รีเซ็ตมุมมอง", "ar": "Ctrl+الفأرة تدوير المنظور · السحب بالزر الأيمن تحريك · نقر مزدوج عودة إلى البطل · R إعادة ضبط المنظور"};hh.textContent+=' · '+(_m[window.LANG||document.documentElement.lang||'ko']||_m.en);}}{const hh=$('#vs-help');if(hh)hh.textContent+=` · 주인공 무기: ${({sword:'칼',spear:'창',bow:'활',gun:'총'})[hw]} · 탄도학 ${BL}단계 (공격 초당 ${(60/HW.cd).toFixed(1)}회)`;}
  let si=0;
  ours.forEach((s,qi)=>{if(s.key==='core')return;const n=Math.max(1,Math.round(s.men/perO));const rep=s.men/n;for(let i=0;i<n;i++){const a=(si++)*2.39996;const rr=60+Math.sqrt(si)*16;
    U.push({side:0,q:qi,rep,x:hero.x+Math.cos(a)*rr,y:hero.y+Math.sin(a)*rr,hp:rep*20,hpMax:rep*20,dmg:rep*s.pow*am*retB*HMP*0.9*(ranged(s)?1+BL*0.1:1),key:s.key,cls:s.cls,rng:ranged(s)?(isGun(s)?300+BL*35:250+BL*30):30,rcd:isGun(s)?Math.max(35,70-BL*5):Math.max(28,55-BL*4),gun:isGun(s),spd:s.cls==='cav'?2.9:2.3,spd0:s.cls==='cav'?2.9:2.3,img:s.img,cd:Math.random()*40,slot:si,face:1});}});
  let spawnQ=[];theirs.forEach((s,qi)=>{const n=Math.max(1,Math.round(s.men/perE));const rep=s.men/n;for(let i=0;i<n;i++)spawnQ.push({side:1,q:qi,rep,hp:rep*20,hpMax:rep*20,dmg:rep*s.pow*0.9,cls:s.cls,rng:ranged(s)?250:30,gun:false,spd:s.cls==='cav'?2.6:(s.beast?2.8:1.9),img:s.img,beast:!!s.beast,cd:Math.random()*40,face:-1});});
  spawnQ.sort(()=>Math.random()-0.5);
  const spawn=(n,edge)=>{for(let i=0;i<n&&spawnQ.length;i++){const u=spawnQ.pop();if(edge){const e=R(0,2);u.x=e===0?VS_W-40:R(900,VS_W-60);u.y=e===1?40:e===2?VS_H-40:R(200,VS_H-200);}else{u.x=R(1500,VS_W-120);u.y=R(250,VS_H-250);}U.push(u);}};
  // ---------- 적 장수: 덩치가 크고 체력이 많으며 호위를 거느리고 다닌다 ----------
  let boss=null;
  if(theirs.length){const s0=theirs.slice().sort((a,b)=>b.men-a.men)[0];const isT=!!s0.beast||/tiger/.test(s0.img||'');const key=(opt.kind||'');
    const bossName=isT?'산군(山君) · 호랑이 왕':/산적|도적|비적/.test(key)?key+' 두목':/왜구|해적|수적/.test(key)?key+' 대장':/여진|몽골|몽고/.test(key)?key+' 장수':/수비|관군|성/.test(key)||/garrison/.test(s0.img||'')?'수비 장수':/(러시아|영국|프랑스|독일|스페인)군/.test(key)?key+' 사령관':key+' 장수';
    const brep=Math.max(3,Math.min(60,totE/25));
    boss={side:1,q:theirs.indexOf(s0),rep:brep,hp:brep*20*7,hpMax:brep*20*7,dmg:brep*(s0.pow||1)*0.9*1.6,cls:s0.cls,rng:ranged(s0)?260:34,gun:false,spd:isT?2.5:1.7,img:s0.img,beast:isT,cd:20,face:-1,boss:true,name:bossName,x:VS_W-420,y:VS_H/2};
    U.push(boss);
    // 호위: 장수 둘레에 바로 붙여 세운다 (호랑이는 늑대 떼를 거느린다)
    if(isT){const nW=10+Math.min(14,Math.round(totE));for(let i=0;i<nW;i++){const a=i/nW*Math.PI*2;U.push({side:1,q:boss.q,rep:1,hp:14,hpMax:14,dmg:3.2,cls:s0.cls,rng:28,gun:false,spd:3.0,img:s0.img,beast:true,wolf:true,cd:Math.random()*40,face:-1,esc:true,ea:a,er:70+Math.random()*60,x:boss.x+Math.cos(a)*90,y:boss.y+Math.sin(a)*90});}}
    else{const nE=Math.min(spawnQ.length,Math.max(6,Math.round(spawnQ.length*0.35)));for(let i=0;i<nE;i++){const u=spawnQ.pop();const a=i/nE*Math.PI*2;u.esc=true;u.ea=a;u.er=55+Math.sqrt(i)*16;u.x=boss.x+Math.cos(a)*u.er;u.y=boss.y+Math.sin(a)*u.er*0.8;U.push(u);}}}
  spawn(Math.ceil(spawnQ.length*0.6),false);
  const bgKey=opt.naval?'__sea':opt.bg==='coast'?'bg_coast':opt.bg==='siege'?'bg_siege':pick(['bg_field1','bg_field2','bg_field3']);
  const fx=[],shots=[];const keys={};let ptr=null;let t0=performance.now(),last=t0,done=false,ran=false,frames=0,shake=0,fled=0,lastSpawn=0;const snd={};
  const play=(k,gap)=>{const t=performance.now();if(snd[k]&&t-snd[k]<gap)return;snd[k]=t;sfx(k);};
  play('bt_cry',0);vsCmdVo('chg');
  const kn=e=>(e.code&&/^Key[A-Z]$/.test(e.code))?e.code.slice(3).toLowerCase():e.code==='Space'?' ':e.key.toLowerCase();
  const kd=e=>{const k=kn(e);if(k==='escape'){retreat();e.preventDefault();return;}keys[k]=true;if(k===' '){hero.dashReq=true;e.preventDefault();}if(k==='e'){hero.jumpReq=true;e.preventDefault();}if(k==='r'&&!e.ctrlKey&&R3&&R3.resetView){R3.resetView();e.preventDefault();}if(k==='b'&&window.VSARM&&VSARM.keyB){VSARM.keyB(SKX);e.preventDefault();}{const dg=/^Digit[0-9]$/.test(e.code)?+e.code.slice(5):/^[0-9]$/.test(e.key)?+e.key:-1;if(dg>=0){setForm(dg===0?9:dg-1);e.preventDefault();}}if(/^arrow|^[wasd]$/.test(k))e.preventDefault();};const ku=e=>{keys[kn(e)]=false;};
  window.addEventListener('keydown',kd,true);window.addEventListener('keyup',ku,true);const vsBU=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',vsBU);
  const toWorld=(cx,cy)=>{if(R3)return R3.toWorld(cx,cy);const r=cv.getBoundingClientRect();return[cam.x+(cx-r.left)-W/2,cam.y+(cy-r.top)-H/2];};
  cv.addEventListener('pointerdown',e=>{if(e.ctrlKey||e.button!==0)return;ptr=toWorld(e.clientX,e.clientY);cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(ptr&&!e.ctrlKey)ptr=toWorld(e.clientX,e.clientY);});
  cv.addEventListener('pointerup',()=>{ptr=null;});
  $('#vs-run').addEventListener('click',()=>retreat());
  const cam={x:hero.x,y:hero.y};
  function retreat(){if(done)return;ran=true;end(false,'후퇴했다... 남은 군사를 이끌고 물러났다');}
  const alive=s=>U.filter(u=>u.side===s&&!u.dead&&!u.fled);
  const SKX={hero,U,alive,hit,fx,shots,heroDmg,play,get shake(){return shake;},set shake(v){shake=v;}};if(window.VSARM)try{VSARM.init(SKX,opt,HW);}catch(e){console.error(e);}if(window.VSSK)try{VSSK.init(SKX);}catch(e){console.error(e);}
  function nearest(u,list){let b=null,bd=1e9;for(const v of list){const d=(v.x-u.x)**2+(v.y-u.y)**2;if(d<bd){bd=d;b=v;}}return[b,Math.sqrt(bd)];}
  function hit(a,t,dmg,ranged){if(window.VSARM&&VSARM.onHit){const r=VSARM.onHit(a,t,dmg,SKX);if(r===true)return;if(typeof r==='number')dmg=r;}if(t.side===0)dmg*=FM.def;t.hp-=dmg;t.hit=performance.now()+120;if(fx.length<260)fx.push({k:'num',x:t.x,y:t.y-26,v:Math.max(1,Math.round(dmg/20)),t:performance.now(),c:t.side===0||t===hero?'#ff8a6a':'#ffe08a'});
    if(t.hp<=0&&t!==hero){t.dead=true;if(fx.length<300)for(let i=0;i<6;i++)fx.push({k:'blood',x:t.x,y:t.y,vx:(Math.random()-0.5)*3,vy:(Math.random()-0.5)*3,t:performance.now()});if(Math.random()<0.25)play('hurt',500);}}
  function vsAssign(){const A=alive(0);fN=A.length;const P=vsFormPos(FM.k,A.length).sort((a,b)=>b[0]-a[0]);
    const pr=u=>u.cls==='cav'?0:u.rng>40?2:u.cls==='shield'?0.5:1;const S=A.slice().sort((a,b)=>pr(a)-pr(b)||a.slot-b.slot);
    // 같은 줄(앞뒤 비슷한 자리)끼리는 가까운 쪽부터
    S.forEach((u,i)=>{u.fp=P[i]||[0,-1];if(u.rng0==null)u.rng0=u.rng;u.rng=u.rng0>40?u.rng0*(FM.rng||1):u.rng0;u.spd=(u.spd0||u.spd)*(FM.spd||1);});}
  function setForm(i,quiet){FI=i;FM=VS_FORMS[i];if(G.settings)G.settings.form=i;else G.settings={form:i};vsAssign();
    document.querySelectorAll('#vs-fbar b').forEach((b,j)=>b.classList.toggle('on',j===i));
    if(!quiet){play('bt_cry',800);vsCmdVo(FM.k);}const c=$('#vs-fcard');if(!c)return;c.innerHTML=`<div class="fc-in"><div class="fc-img" style="background-image:url(img/form_${FM.k}.webp)"></div><div class="fc-t"><b>${i===9?0:i+1}</b> ${FM.n}</div><p>${FM.d}</p><small>${FM.fx}</small></div>`;
    c.classList.remove('show');void c.offsetWidth;c.classList.add('show');clearTimeout(c._t);c._t=setTimeout(()=>c.classList.remove('show'),1000);}
  function step(dt){
    // 주인공 이동
    let mx=0,my=0;if(keys['w']||keys['arrowup'])my--;if(keys['s']||keys['arrowdown'])my++;if(keys['a']||keys['arrowleft'])mx--;if(keys['d']||keys['arrowright'])mx++;if(R3&&R3.yaw&&(mx||my)){const _a=R3.yaw(),_c=Math.cos(_a),_s=Math.sin(_a),_x=mx*_c+my*_s,_y=-mx*_s+my*_c;mx=_x;my=_y;}
    if(!mx&&!my&&ptr){const dx=ptr[0]-hero.x,dy=ptr[1]-hero.y;const d=Math.hypot(dx,dy);if(d>8){mx=dx/d;my=dy/d;}}
    const ml=Math.hypot(mx,my);if(ml&&!hero.dead){hero.x+=mx/ml*3.4*(hero.spdM||1)*dt;hero.y+=my/ml*3.4*(hero.spdM||1)*dt;if(mx)hero.face=mx>0?1:-1;}
    {const nw=performance.now();
     // 대쉬 (스페이스): 짧게 치고 나가며 그동안은 맞지 않는다
     if(hero.dashReq){hero.dashReq=false;if(!hero.dead&&!(hero.dashCd>nw)){const dl=ml||1;hero.dv=ml?[mx/dl,my/dl]:[hero.face,0];hero.dashUntil=nw+230;hero.dashCd=nw+1100;hero.inv=Math.max(hero.inv||0,nw+300);play('steps',200);for(let i=0;i<5;i++)fx.push({k:'smoke',x:hero.x-hero.dv[0]*i*8,y:hero.y-hero.dv[1]*i*8+6,t:nw+i*20});}}
     if(hero.dashUntil>nw){hero.x+=hero.dv[0]*13*dt;hero.y+=hero.dv[1]*13*dt;if(hero.dv[0])hero.face=hero.dv[0]>0?1:-1;if(Math.random()<0.5)fx.push({k:'smoke',x:hero.x,y:hero.y+6,t:nw});}
     // 점프 (E): 뛰어오른 동안은 피하고, 내려찍으며 주변 적을 친다
     if(hero.jumpReq){hero.jumpReq=false;if(!hero.dead&&!hero.jumpT0){hero.jumpT0=nw;hero.inv=Math.max(hero.inv||0,nw+520);play('steps',100);}}
     if(hero.jumpT0){const k=(nw-hero.jumpT0)/600;if(k>=1){hero.jumpT0=0;hero.z=0;shake=Math.max(shake,8);play(pick(['bt_clash1','bt_clash2']),100);play('hero_slash',600);
         for(const x of alive(1)){const d=Math.hypot(x.x-hero.x,x.y-hero.y);if(d<75){hit(hero,x,(heroDmg*x.rep*0.5+heroDmg)*0.7,false);x.x+=(x.x-hero.x)/(d||1)*18;x.y+=(x.y-hero.y)/(d||1)*18;}}
         for(let i=0;i<10;i++){const a=i/10*Math.PI*2;fx.push({k:'smoke',x:hero.x+Math.cos(a)*30,y:hero.y+Math.sin(a)*18,t:nw});}}
       else hero.z=Math.sin(Math.PI*k);}}
    hero.x=clamp(hero.x,30,VS_W-30);hero.y=clamp(hero.y,40,VS_H-30);
    const O=alive(0),E=alive(1);const Ot=[...O,...(hero.dead?[]:[hero])];
    // 주인공 공격
    if(!hero.dead){hero.cd-=dt;const[e,d]=nearest(hero,E);
      if(e&&hero.cd<=0&&d<=HW.rng){hero.face=e.x>hero.x?1:-1;hero.atk=performance.now()+220;const now2=performance.now();
        if(hw==='sword'||hw==='spear'){const ang=Math.atan2(e.y-hero.y,e.x-hero.x);let n=0;
          for(const x of E){const dd=Math.hypot(x.x-hero.x,x.y-hero.y);if(dd>HW.rng+12)continue;let da=Math.abs(Math.atan2(x.y-hero.y,x.x-hero.x)-ang);if(da>Math.PI)da=2*Math.PI-da;if(x!==e&&da>1.1)continue;hit(hero,x,heroDmg*x.rep*0.5+heroDmg,false);if(++n>=(hw==='spear'?3:4))break;}
          fx.push({k:'slash',x:hero.x+Math.cos(ang)*18,y:hero.y-28+Math.sin(ang)*10,a:ang,flip:(hero.sw=(hero.sw||0)+1)%2===0,r:HW.rng*0.75,t:now2,c:'#fff6c8',w:6});play(pick(['bt_clash1','bt_clash2','bt_sword']),150);}
        else{const tg=E.filter(x=>Math.hypot(x.x-hero.x,x.y-hero.y)<=HW.rng).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y)).slice(0,HW.n);
          const mul=hw==='gun'?1.5*(1+BL*0.12):0.85*(1+BL*0.15);
          for(const x of tg)shots.push({x:hero.x+hero.face*10,y:hero.y-32,tx:x,v:hw==='gun'?16:9+BL,dmg:(heroDmg*x.rep*0.5+heroDmg)*mul,from:hero,gun:hw==='gun',life:90});
          if(hw==='gun'){fx.push({k:'flash',x:hero.x+hero.face*24,y:hero.y-32,t:now2});fx.push({k:'smoke',x:hero.x+hero.face*26,y:hero.y-32,t:now2});shake=Math.max(shake,2);}
          play(hw==='gun'?'bt_gun':'bt_arrows',hw==='gun'?250:300);}
        hero.cd=HW.cd;hero.lastSw=now2;}
      // 사거리 바로 밖이라도 적이 가까우면 1초에 한 번은 무기를 휘둘러 위협한다 (피해 없음)
      else if(e&&hero.cd<=0&&d<=HW.rng*1.8&&performance.now()-(hero.lastSw||0)>950){hero.face=e.x>hero.x?1:-1;hero.atk=performance.now()+220;hero.lastSw=performance.now();hero.cd=HW.cd*0.6;}}
    // 적의 사기: 살아남은 적이 1/4 아래로 줄면 도망친다
    const eMen=E.reduce((a,u)=>a+(u.boss?u.rep:u.wolf?0:u.hp/20),0)+spawnQ.reduce((a,u)=>a+u.rep,0);if(boss&&boss.dead&&!boss.fallen){boss.fallen=true;shake=Math.max(shake,10);play('bt_cry',0);const m=$('#vs-msg');if(m)m.textContent=`${jo(boss.name,'이')} 쓰러졌다! 적이 무너진다!`;}const rout=eMen<totE*0.25||!!(boss&&boss.dead);
    {const want=hero.face>0?0:Math.PI;let dA=want-FA;while(dA>Math.PI)dA-=Math.PI*2;while(dA<-Math.PI)dA+=Math.PI*2;FA+=dA*Math.min(1,0.06*dt);FC=Math.cos(FA);FS=Math.sin(FA);
     const ours0=O;if(ours0.length!==fN)vsAssign();}
    for(const u of U){if(u.dead||u.fled)continue;u.cd-=dt;if(u.side===1&&window.VSREC&&VSREC.calm)continue;
      if(u.side===1&&rout){const dx=u.x-hero.x,dy=u.y-hero.y,d=Math.hypot(dx,dy)||1;u.x+=dx/d*u.spd*1.3*dt;u.y+=dy/d*u.spd*1.3*dt;u.face=dx>0?1:-1;if(u.x<10||u.x>VS_W-10||u.y<10||u.y>VS_H-10){u.fled=true;fled+=u.rep;}continue;}
      const foes=u.side===0?E:Ot;const[t,d]=nearest(u,foes);
      let gx,gy;
      let fast=false;
      if(u.side===0){const lead=hero;const fromHero=Math.hypot(u.x-lead.x,u.y-lead.y);
        // 진형 자리: 근접은 주인공 바로 둘레, 원거리는 그 바깥 뒤쪽
        const fp=u.fp||[0,-1];const sx=lead.x+(fp[0]*FC-fp[1]*FS)*SP,sy=lead.y+(fp[0]*FS+fp[1]*FC)*SP;const fromSlot=Math.hypot(u.x-sx,u.y-sy);
        const near=t&&Math.hypot(t.x-sx,t.y-sy)<FM.eng*0.6+40&&Math.hypot(t.x-lead.x,t.y-lead.y)<FM.eng+Math.hypot(sx-lead.x,sy-lead.y); // 자기 자리 가까이 온 적만 친다
        if(fromSlot>FM.eng*0.7+60||!near||u.rng>40){gx=sx;gy=sy;fast=fromSlot>50;} // 자리에서 너무 멀어지면 돌아온다 · 원거리는 자리를 지키며 쏜다
        else{gx=t.x;gy=t.y;}}
      else if(u.esc&&boss&&!boss.dead&&(!t||d>200)){const bd=Math.hypot(boss.x-hero.x,boss.y-hero.y);if(bd>330){gx=boss.x+Math.cos(u.ea)*u.er;gy=boss.y+Math.sin(u.ea)*u.er*0.8;fast=Math.hypot(u.x-gx,u.y-gy)>60;}else if(t){gx=t.x;gy=t.y;}}
      else if(u.boss){if(t){const dd=Math.hypot(t.x-u.x,t.y-u.y);const esc=U.filter(x=>x.esc&&!x.dead&&!x.fled).length;if(esc>3&&dd>140&&!u.rage){gx=u.x+(t.x-u.x)*0.35;gy=u.y+(t.y-u.y)*0.35;}else{gx=t.x;gy=t.y;}if(u.hp<u.hpMax*0.5)u.rage=true;}}
      else{if(t){gx=t.x;gy=t.y;if(u.rng>40&&d<u.rng*0.85){gx=u.x;gy=u.y;}}}
      if(window.VSARM&&VSARM.move){const m=VSARM.move(u,t,d,SKX);if(m){gx=m[0];gy=m[1];fast=!!m[2];}}
      if(gx!=null){const dx=gx-u.x,dy=gy-u.y,dd=Math.hypot(dx,dy);if(dd>(u.side===0?4:(u.rng>40?4:18))){const sp=(fast?Math.max(u.spd,3.6):u.spd)*dt*(dd<30?0.6:1);u.x+=dx/dd*Math.min(sp,dd);u.y+=dy/dd*Math.min(sp,dd);u.face=dx>0?1:-1;}}
      if(t&&u.cd<=0&&d<=u.rng+(t===hero?10:0)){const ed=typeof edge==='function'&&t.cls?edge(u.cls,t.cls):0;const m=ed>0?1.5:ed<0?0.67:1;const dmg=(u.side===0?FM.atk:1)*u.dmg*m*(0.8+Math.random()*0.4);
        if(u.rng>40){shots.push({x:u.x,y:u.y-10,tx:t,v:u.gun?14:8,dmg,from:u,gun:u.gun,life:90});u.cd=u.rcd||(u.gun?70:55);if(u.gun&&fx.length<240){fx.push({k:'flash',x:u.x+u.face*14,y:u.y-12,t:performance.now()});fx.push({k:'smoke',x:u.x+u.face*16,y:u.y-12,t:performance.now()});}play(u.key==='cannon'?'bt_cannon':u.gun?'bt_gun':'bt_arrows',u.key==='cannon'?900:u.gun?350:450);if(u.key==='cannon')shake=Math.max(shake,3);}
        else{if(t===hero){if(!(hero.inv>performance.now()))hero.hp-=dmg/Math.max(1,u.rep)*4*(FM.hero||1);hero.hit=performance.now()+120;shake=6;play('hurt',600);}else hit(u,t,dmg,false);u.cd=40;u.atk=performance.now()+220;if(fx.length<240&&Math.random()<0.7)fx.push({k:'slash',x:u.x,y:u.y-16,a:Math.atan2(t.y-u.y,t.x-u.x),r:u.beast?26:22,t:performance.now(),c:u.side?'#ffb0a0':'#e8f0ff',w:u.beast?4:3});play(u.beast?'tiger':u.cls==='cav'?'bt_horse':pick(['bt_sword','bt_clash1','bt_clash2']),u.cls==='cav'?900:160);}}}
    // 화살·총알
    for(const s of shots){if(s.done)continue;const t=s.tx;if(!t||t.dead||t.fled){s.done=true;continue;}const dx=t.x-s.x,dy=(t.y-10)-s.y,d=Math.hypot(dx,dy);if(d<s.v||--s.life<=0){s.done=true;if(t===hero){if(!(hero.inv>performance.now()))hero.hp-=s.dmg/Math.max(1,s.from.rep)*3*(FM.hero||1);hero.hit=performance.now()+120;shake=4;}else{hit(s.from,t,s.dmg,true);if(s.from&&s.from.art&&window.VSARM)VSARM.splash(SKX,s,t);}continue;}s.x+=dx/d*s.v*dt;s.y+=dy/d*s.v*dt;s.a=Math.atan2(dy,dx);}
    for(let i=shots.length-1;i>=0;i--)if(shots[i].done)shots.splice(i,1);
    if(window.VSSK)try{VSSK.step(SKX,dt);}catch(e){console.error(e);}
    if(window.VSARM&&VSARM.step)try{VSARM.step(SKX,dt);}catch(e){console.error(e);}
    // 서로 겹치지 않게
    const all=U.filter(u=>!u.dead&&!u.fled);for(let i=0;i<all.length;i++){const a=all[i];for(let j=i+1;j<all.length;j++){const b=all[j];const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>22||Math.abs(dy)>22)continue;const d=Math.hypot(dx,dy)||0.1;if(d<20){const push=(20-d)/2;a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push;}}a.x=clamp(a.x,5,VS_W-5);a.y=clamp(a.y,5,VS_H-5);}
    // 증원
    const now=performance.now();if(spawnQ.length&&now-lastSpawn>3500){lastSpawn=now;spawn(Math.max(3,Math.ceil(spawnQ.length/4)),true);if(Math.random()<0.5)play('bt_cry',3000);}
    if(hero.hp<=0&&!hero.dead){hero.dead=true;hero.hp=0;ran=true;end(false,'주인공이 쓰러졌다! 남은 부대가 주인공을 업고 물러났다');}
    if(!done&&!spawnQ.length&&!alive(1).length)end(true,fled>0?'적이 무너져 달아났다!':'적을 모두 쓰러뜨렸다!');
    if(!done&&(now-t0)>180000){const os=alive(0).reduce((a,u)=>a+u.hp,0),es=alive(1).reduce((a,u)=>a+u.hp,0)+spawnQ.reduce((a,u)=>a+u.hp,0);end(os>=es,os>=es?'해가 저물자 적이 물러났다':'해가 저물어 싸움을 멈추고 물러났다');}
  }
  function drawU(u,t){if(window.VSARM&&VSARM.drawUnit&&VSARM.drawUnit(g,u,t))return;const im=IMG[u.atk>t&&u.img&&u.img.startsWith('u_')?'a_'+u.img.slice(2):u.atk>t&&u.img&&u.img.startsWith('e_')?'ea_'+u.img.slice(2):u.img]||IMG[u.img];const big=/cav|mongol|jurchen|tiger/.test(u.img||'');const h=u.vh?(u.boss?u.vh*1.4:u.vh):u.boss?(u.golem?126:big?92:84):u.wolf?48:(big?44:38)*(0.85+Math.min(0.5,Math.log10(1+u.rep)*0.25));
    g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(u.x,u.y+2,h*0.32,h*0.1,0,0,7);g.fill();
    if(u.boss&&!u.vh&&window.SPRA&&SPRA.ok(u.img)){SPRA.draw(g,u.img,u,u.x,u.y,h*SPRA.M[u.img].hs,u.face,t,u.hit>t?'brightness(2) saturate(.3)':u.golem?'sepia(1) saturate(1.7) hue-rotate(-12deg) brightness(.82) contrast(1.15)':'');}
    else if(im&&im.complete&&im.naturalWidth){const w=h*im.naturalWidth/im.naturalHeight;g.save();g.translate(u.x,u.y);if(u.face<0)g.scale(-1,1);if(u.hit>t)g.filter='brightness(2) saturate(.3)';else if(u.wolf){g.filter='grayscale(1) brightness(1.5) sepia(1) hue-rotate(165deg) saturate(3.2)';g.shadowColor='rgba(120,210,255,.95)';g.shadowBlur=16;g.globalAlpha=0.92;}else if(u.golem)g.filter='sepia(1) saturate(1.7) hue-rotate(-12deg) brightness(.82) contrast(1.15)';g.drawImage(im,-w/2,-h,w,h);g.restore();g.filter='none';}
    else{g.fillStyle=u.side?'#8a2a1a':'#2a4a8a';g.fillRect(u.x-6,u.y-20,12,20);}
    if(u.boss){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(u.x-32,u.y+6,64,6);g.fillStyle='#e0402a';g.fillRect(u.x-31,u.y+7,62*Math.max(0,u.hp/u.hpMax),4);
      g.font='700 13px "Gowun Batang",serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle='#ffb090';g.strokeText('將 '+u.name,u.x,u.y-h-6);g.fillText('將 '+u.name,u.x,u.y-h-6);}
    else{g.fillStyle=u.side?'#c0392b':'#3a7ac0';g.fillRect(u.x-10,u.y+5,20*Math.max(0,u.hp/u.hpMax),3);}}
  function draw(){const t=performance.now();g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    cam.x+=(hero.x-cam.x)*0.15;cam.y+=(hero.y-cam.y)*0.15;cam.x=clamp(cam.x,W/2,Math.max(W/2,VS_W-W/2));cam.y=clamp(cam.y,H/2,Math.max(H/2,VS_H-H/2));
    const sx=shake?(Math.random()-0.5)*shake:0,sy=shake?(Math.random()-0.5)*shake:0;shake=Math.max(0,shake-0.5);
    if(R3){R3.draw(t,{U,shots,hero,shake});draw3fx(t);}else{
    g.save();g.translate(W/2-cam.x+sx,H/2-cam.y+sy);
    const bg=IMG[bgKey];if(bg&&bg.complete&&bg.naturalWidth){if(bgKey==='bg_coast'){g.save();g.translate(VS_W,0);g.scale(-1,1);g.drawImage(bg,0,0,VS_W,VS_H);g.restore();}else g.drawImage(bg,0,0,VS_W,VS_H);}/* 해안: 바다(적의 배)는 오른쪽, 우리는 왼쪽 뭍 */else{if(opt.naval&&window.VSARM)VSARM.sea(g,t);else{g.fillStyle='#6f8a4a';g.fillRect(0,0,VS_W,VS_H);}}
    g.fillStyle='rgba(20,30,10,.25)';g.fillRect(0,0,VS_W,VS_H);g.strokeStyle='rgba(60,30,10,.8)';g.lineWidth=8;g.strokeRect(0,0,VS_W,VS_H);
    for(const f of fx)if(f.k==='blood'){const k=(t-f.t)/700;if(k<1){g.fillStyle=(window.BloodAddon&&BloodAddon.enabled&&BloodAddon.color)?BloodAddon.color(0.7*(1-k)):`rgba(150,130,100,${0.6*(1-k)})`;g.beginPath();g.arc(f.x+f.vx*k*20,f.y+f.vy*k*20,2.5,0,7);g.fill();}}
    if(window.VSARM)try{VSARM.under(g,t,SKX);}catch(e){}
    const list=U.filter(u=>!u.dead&&!u.fled).concat(hero.dead?[]:[{hero:1,x:hero.x,y:hero.y}]).sort((a,b)=>a.y-b.y);
    for(const u of list){if(u.hero){const ik=hero.atk>t?'ha_'+heroImg.slice(2):heroImg;const im=(IMG[ik]&&IMG[ik].naturalWidth?IMG[ik]:IMG[heroImg]&&IMG[heroImg].naturalWidth?IMG[heroImg]:IMG.u_guard);const h=opt.naval?92:hero.veh?60:62;g.fillStyle='rgba(255,210,90,.35)';g.beginPath();g.ellipse(hero.x,hero.y+2,26,9,0,0,7);g.fill();
        if(!opt.naval&&!hero.veh&&window.SPRA&&SPRA.ok(heroImg)){SPRA.draw(g,heroImg,hero,hero.x,hero.y-(hero.z||0)*42,h*SPRA.M[heroImg].hs,hero.face,t,hero.hit>t?'brightness(1.9)':'');}
        else if(im&&im.complete&&im.naturalWidth){const w=h*im.naturalWidth/im.naturalHeight;g.save();g.translate(hero.x,hero.y-(hero.z||0)*42);if(hero.face<0)g.scale(-1,1);if(hero.atk>t){const q=1-(hero.atk-t)/220;g.translate(Math.sin(q*Math.PI)*9,0);g.rotate((q<0.35?-0.18*q/0.35:-0.18+0.34*(q-0.35)/0.65));}if(hero.hit>t)g.filter='brightness(2)';g.drawImage(im,-w/2,-h,w,h);g.restore();g.filter='none';}
        g.font='700 12px "Gowun Batang",serif';g.textAlign='center';g.fillStyle='#ffe08a';g.strokeStyle='#000';g.lineWidth=3;g.strokeText(p.name,hero.x,hero.y-h-4);g.fillText(p.name,hero.x,hero.y-h-4);}
      else drawU(u,t);}
    for(const s of shots){g.save();g.translate(s.x,s.y);g.rotate(s.a||0);if(s.from&&s.from.net){g.strokeStyle='rgba(235,225,190,.9)';g.lineWidth=1.2;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(-8,k*3);g.lineTo(8,k*3);g.stroke();g.beginPath();g.moveTo(k*3.5,-7);g.lineTo(k*3.5,7);g.stroke();}g.fillStyle='#6a5030';for(const[a,b]of[[-8,-7],[8,-7],[-8,7],[8,7]]){g.fillRect(a-1.5,b-1.5,3,3);}}else if(s.from&&s.from.art&&s.from.art.shell){g.fillStyle='#1c1a18';g.beginPath();g.arc(0,0,s.from.art.shell,0,7);g.fill();g.fillStyle='rgba(255,200,120,.6)';g.beginPath();g.arc(-s.from.art.shell,0,s.from.art.shell*0.7,0,7);g.fill();}else if(s.gun){g.fillStyle='#ffe9a0';g.fillRect(-4,-1,8,2);}else{g.strokeStyle='#3a2a1a';g.lineWidth=1.6;g.beginPath();g.moveTo(-9,0);g.lineTo(5,0);g.stroke();g.fillStyle='#ddd';g.fillRect(3,-1.5,4,3);}g.restore();}
    if(window.VSSK)try{VSSK.draw(g,t,SKX);}catch(e){console.error(e);}
    for(const f of fx){const dur=f.k==='slash'?200:f.k==='flash'?110:f.k==='smoke'?700:0;if(!dur)continue;const k=(t-f.t)/dur;if(k>=1||k<0)continue;
      if(f.k==='slash'){vsSlash(g,f,k,f.x,f.y,1);}
      else if(f.k==='flash'){g.fillStyle=`rgba(255,215,110,${1-k})`;g.beginPath();g.arc(f.x,f.y,12*(1-k)+3,0,7);g.fill();}
      else{g.fillStyle=`rgba(225,225,225,${0.55*(1-k)})`;g.beginPath();g.arc(f.x+k*12,f.y-k*16,5+k*11,0,7);g.fill();}}
    g.font='700 13px "Gowun Batang",serif';g.textAlign='center';for(const f of fx)if(f.k==='num'){const k=(t-f.t)/700;if(k<1){g.fillStyle=f.c;g.globalAlpha=1-k;g.fillText('-'+f.v,f.x,f.y-k*22);g.globalAlpha=1;}}
    for(let i=fx.length-1;i>=0;i--)if(t-fx[i].t>800)fx.splice(i,1);
    g.restore();}
    // 작은 지도
    const mw=150,mh=mw*VS_H/VS_W,mx0=W-mw-12,my0=H-mh-52;g.fillStyle='rgba(20,12,6,.7)';g.fillRect(mx0,my0,mw,mh);for(const u of U){if(u.dead||u.fled)continue;g.fillStyle=u.side?'#e05040':'#60a0ff';g.fillRect(mx0+u.x/VS_W*mw,my0+u.y/VS_H*mh,2,2);}g.fillStyle='#ffd56a';g.fillRect(mx0+hero.x/VS_W*mw-2,my0+hero.y/VS_H*mh-2,4,4);g.strokeStyle='rgba(255,230,180,.5)';g.strokeRect(mx0+(cam.x-W/2)/VS_W*mw,my0+(cam.y-H/2)/VS_H*mh,W/VS_W*mw,H/VS_H*mh);
    // HUD
    const oM=alive(0).reduce((a,u)=>a+u.hp/20,0),eM=alive(1).reduce((a,u)=>a+u.hp/20,0)+spawnQ.reduce((a,u)=>a+u.rep,0);
    $('#vs-on').textContent=fmt(Math.round(oM))+'명';$('#vs-en').textContent=fmt(Math.round(eM))+'명';$('#vs-ob').style.width=(totO?oM/totO*100:0)+'%';$('#vs-eb').style.width=(totE?eM/totE*100:0)+'%';$('#vs-hb').style.width=Math.max(0,hero.hp/hero.hpMax*100)+'%';
    $('#vs-time').textContent=`${Math.floor((t-t0)/1000)}초 · 증원 ${fmt(Math.round(spawnQ.reduce((a,u)=>a+u.rep,0)))}명`;}
  function draw3fx(t){const f0=R3.pxScale();
    for(const f of fx){const dur=f.k==='blood'?700:f.k==='slash'?200:f.k==='flash'?110:f.k==='smoke'?700:f.k==='num'?700:0;if(!dur)continue;const k=(t-f.t)/dur;if(k>=1||k<0)continue;
      const hgt=f.k==='num'?2.4:f.k==='blood'?0.9:1.3;const[x,y,vis]=R3.project(f.k==='blood'?f.x+f.vx*k*20:f.x,f.k==='blood'?f.y+f.vy*k*20:f.y,hgt);if(!vis||x<-50||y<-50||x>W+50||y>H+50)continue;
      if(f.k==='blood'){g.fillStyle=(window.BloodAddon&&BloodAddon.enabled&&BloodAddon.color)?BloodAddon.color(0.8*(1-k)):`rgba(160,140,110,${0.7*(1-k)})`;g.beginPath();g.arc(x,y,Math.min(4,Math.max(1.5,1.1*f0)),0,7);g.fill();}
      else if(f.k==='slash'){vsSlash(g,f,k,x,y,f0*1.5);}
      else if(f.k==='flash'){g.fillStyle=`rgba(255,215,110,${1-k})`;g.beginPath();g.arc(x,y,(12*(1-k)+3)*f0*1.5,0,7);g.fill();}
      else if(f.k==='smoke'){g.fillStyle=`rgba(225,225,225,${0.55*(1-k)})`;g.beginPath();g.arc(x+k*12*f0,y-k*16*f0,(5+k*11)*f0*1.5,0,7);g.fill();}
      else if(f.k==='num'){g.font='700 14px "Gowun Batang",serif';g.textAlign='center';g.fillStyle=f.c;g.globalAlpha=1-k;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=3;g.strokeText('-'+f.v,x,y-k*22);g.fillText('-'+f.v,x,y-k*22);g.globalAlpha=1;}}
    for(let i=fx.length-1;i>=0;i--)if(t-fx[i].t>800)fx.splice(i,1);
    if(!hero.dead){const[x,y,vis]=R3.project(hero.x,hero.y,2.6);if(vis){g.font='700 13px "Gowun Batang",serif';g.textAlign='center';g.fillStyle='#ffe08a';g.strokeStyle='#000';g.lineWidth=3;g.strokeText(p.name,x,y);g.fillText(p.name,x,y);}}}
  function loop(){if(done||ov.hidden)return;const now=performance.now();const TK=window.TACTKEYS;const dt=Math.min(3,(now-last)/16.67)*(TK?TK.dtMul():1);last=now;frames++;if(!(TK&&TK.paused()))step(dt);/*1207 전술 키*/if(!(window.VSREC&&VSREC.skip))draw();requestAnimationFrame(loop);}
  function end(win,msg){if(done)return;done=true;try{window.VSSK&&VSSK.end();}catch(e){}try{window.VSARM&&VSARM.end&&(msg=VSARM.end(SKX,win,msg)||msg);}catch(e){console.error(e);}draw();window.removeEventListener('keydown',kd,true);window.removeEventListener('beforeunload',vsBU);window.removeEventListener('keyup',ku,true);window.removeEventListener('resize',fit);
    // 결과를 부대별 인원으로 되돌린다
    for(const s of ours){if(s.key==='core'){s.men=hero.dead?Math.max(0,s.men-1):s.men;continue;}const us=U.filter(u=>u.side===0&&ours[u.q]===s);s.men=Math.max(0,Math.round(us.filter(u=>!u.dead).reduce((a,u)=>a+Math.max(0,u.hp)/20,0)));if(ran)s.men=Math.round(s.men*0.85);}
    theirs.forEach((s,qi)=>{const us=U.filter(u=>u.side===1&&u.q===qi&&!u.boss&&!u.wolf);const q=spawnQ.filter(u=>u.q===qi);s.men=Math.round(us.filter(u=>!u.dead).reduce((a,u)=>a+Math.max(0,u.hp)/20,0)+q.reduce((a,u)=>a+u.rep,0));});
    if(win){sfx('victory');}else play('bt_cry',0);
    const lostO=Math.round(totO-ours.reduce((a,s)=>a+s.men,0)),lostE=Math.round(totE-theirs.reduce((a,s)=>a+s.men,0));
    p.sta=Math.max(0,Math.round(p.sta*(hero.hp/hero.hpMax)));
    const box=document.createElement('div');box.id='vs-end';box.innerHTML=`<div class="card"><h2 class="${win?'win':'lose'}">${win?'승리':ran?'후퇴':'패배'}</h2><p>${esc(msg)}</p><p>우리 편 잃은 군사 ${fmt(Math.max(0,lostO))}명 · 적 쓰러뜨림 ${fmt(Math.max(0,lostE-Math.round(fled)))}명${fled?` · 달아난 적 ${fmt(Math.round(fled))}명`:''}</p><p><small>화면을 누르면 계속</small></p></div>`;$('#vs-wrap').appendChild(box);
    setTimeout(()=>{box.addEventListener('click',()=>{try{R3&&R3.dispose();}catch(e){}ov.hidden=true;ov.classList.remove('vs');ov.innerHTML='';AUD.bgm(UI.mode==='map'?'map':'town');res({win,ran:!!ran,ours,theirs,rounds:Math.round(frames/60)});});},400);}
  document.querySelectorAll('#vs-fbar b').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();setForm(+b.dataset.f);}));
  setForm(FI,true);
  requestAnimationFrame(loop);
});}
hrBattle=vsBattle;
/*MB-EMBED*/
{const MB_URL="전투실험실/index.html",MB_VER="1209f",MB_READY_MS=25000,MB_Z=99999;const _vs0=vsBattle;
 const mbCls=s=>s.beast?'beast':((/gun|rifle|cannon/.test(s.key||'')||/총|포/.test(s.n||''))?'gun':(s.cls||'sword'));
 const mbAvg=L=>{const t=L.reduce((a,s)=>a+s.men,0)||1;return L.reduce((a,s)=>a+s.men*(s.pow||1),0)/t;};
 const mbBattle=opt=>new Promise((res,rej)=>{
  const p=G.p;const ours=opt.ours.map(s=>({...s,men0:s.men})),theirs=opt.theirs.map(s=>({...s,men0:s.men}));
  const am=typeof armyMult==='function'?armyMult():1;const t0=performance.now();
  const box=document.createElement('div');box.id='mb-box';box.style.cssText='position:fixed;inset:0;z-index:'+MB_Z+';background:#000';
  const fr=document.createElement('iframe');fr.allow='autoplay; fullscreen';fr.style.cssText='width:100%;height:100%;border:0;display:block';fr.src=MB_URL+'?embed=1&v='+MB_VER;
  box.appendChild(fr);document.body.appendChild(box);
  let ok=false,done=false;
  const fin=()=>{window.removeEventListener('message',onMsg);clearTimeout(tm);box.remove();try{AUD.bgm(UI.mode==='map'?'map':'town',true);}catch(e){}};
  const tm=setTimeout(()=>{if(!ok){fin();rej(new Error('mallang battle did not load'));}},MB_READY_MS);
  function onMsg(e){if(e.source!==fr.contentWindow||!e.data)return;const d=e.data;
   if(d.type==='mb-ready'&&!ok){ok=true;try{if(AUD.cur)AUD.cur.pause();}catch(er){}
    fr.contentWindow.postMessage({type:'mb-init',historical:!!opt.historical,enemyLabel:opt.kind||'',heroName:p.name,title:opt.title||'',city:opt.city||(typeof G!=='undefined'&&G&&G.p&&G.p.city)||'',lang:window.LANG||'ko',main:1/* 1203 설계2 본게임 전투 */,snd:(typeof AUD==='undefined'||!AUD)?true:!!(AUD.on&&!(typeof SND!=='undefined'&&SND&&SND.vol&&(+SND.vol.sfx||0)<=0&&(+SND.vol.bgm||0)<=0))/* 본게임 음소거 → 전투 */,skills:Object.keys((G&&G.p&&G.p.skills)||{})/* 익힌 무술·도술만 */,dev:!!(window.DEMO_DEV||(typeof cheatOn==='function'&&cheatOn())),tong:(typeof eff==='function'?(+eff('tac')||0):-1)/* 1122m 주인공 전술 = 통솔 → 부대 지능 */,mu:(typeof eff==='function'?(+eff('str')||0):-1)/* 1122o 주인공 무력 → 공격력 */,foe:/bandit/.test((theirs[0]||{}).img||'')||/도적|산적|호랑이|bandit|tiger/i.test((opt.kind||'')+(opt.title||''))?'bandit':'wako'/* 1207 C-015 도적·호랑이를 왜군으로 표시하지 않음 */,pow:[mbAvg(ours)*am,mbAvg(theirs)],
     ours:ours.map(s=>({cls:mbCls(s),key:s.key,men:s.men})),theirs:theirs.map(s=>({cls:mbCls(s),key:s.key,enemyKey:s.enemyKey,men:s.men}))},'*');try{fr.focus();}catch(er){}}
   else if(d.type==='mb-end'&&!done){done=true;const f0=clamp(+d.f0||0,0,1),f1=clamp(+d.f1||0,0,1);
    for(const s of ours){if(s.key==='core'){s.men=d.heroDead?Math.max(0,s.men-1):s.men;continue;}s.men=Math.max(0,Math.round(s.men*f0));}
    for(const s of theirs)s.men=Math.max(0,Math.round(s.men*f1));
    p.sta=Math.max(0,Math.round(p.sta*clamp(+d.hero||0,0,1)));
    fin();res({win:!!d.win,ran:!!d.ran,ours,theirs,rounds:Math.round((performance.now()-t0)/1000)});}}
  window.addEventListener('message',onMsg);});
 hrBattle=vsBattle=function(opt){if(window.SideBattle1209&&SideBattle1209.on(opt))return SideBattle1209.run(opt);/*1209 설계8d 옆모습 전투*/if(!opt||opt.naval||window.IS_MOBILE||!(typeof view3d==='function'&&view3d()))return _vs0(opt);return mbBattle(opt).catch(e=>{console.warn(e);return _vs0(opt);});};}

