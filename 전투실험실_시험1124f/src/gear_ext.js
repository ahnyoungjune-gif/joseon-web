
// ===== 도술 부채 · 장창 · 구멍 난 무기 판매 · 도술 글자새김 =====
(function(){
STN.mag=['도술 공격력','+','%'];
BASES.wpn.push(['장창',{dmg:14,reach:15},4],['부채',{mag:10},4],['합죽선',{mag:14},4],['태극선',{mag:18},4]);
AFX.push(['mag',8,18,'신묘한','wpn amu']);
RNB.wpn.push('부채','깃','바람결');
const FANS=new Set(['부채','합죽선','태극선']);
// 도술(불·번개·얼음·소환·풍우·매혹) 피해에 도술 공격력이 붙는다
{const _sd=skDmg;skDmg=function(i,s){let d=_sd.apply(this,arguments);try{if(i===heroIdx&&s&&DOSUL.has(s.cat)&&GS&&GS.mag)d*=1+GS.mag/100;}catch(e){}return d;};}
// 도술 글자새김 (부채에 박으면 좋다 — 무기 칸이면 어디든)
WORDS.push(
 {n:'술',rd:'술',r:'ㅅㅜㄹ',s:'wpn',st:{mag:120,mpr:4},sp:'술법 — 도술 공격력이 크게 오르고 마나가 빨리 찬다'},
 {n:'품',rd:'품',r:'ㅍㅜㅁ',s:'wpn',st:{mag:90,mhp:30,mpr:3},sp:'바람을 품다 — 도술 공격력과 몸이 함께 단단해진다'});
// 부채 그림
const FIC={};
function fanIcon(it){const k=it.base+'|'+it.g+'|'+it.so+'|'+(it.ru||[]).join('');if(FIC[k])return FIC[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const col={부채:'#e8dcc0',합죽선:'#d8c08a',태극선:'#e8e4da'}[it.base]||'#e8dcc0';g.translate(64,104);
  for(let q=0;q<13;q++){const a=-Math.PI*0.85+q*(Math.PI*0.7/12);g.strokeStyle='#5a3a20';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*78,Math.sin(a)*78);g.stroke();}
  g.beginPath();g.moveTo(0,0);g.arc(0,0,82,-Math.PI*0.85,-Math.PI*0.15);g.closePath();g.fillStyle=col;g.globalAlpha=0.95;g.fill();g.globalAlpha=1;
  g.beginPath();g.arc(0,0,30,-Math.PI*0.85,-Math.PI*0.15);g.lineTo(0,0);g.closePath();g.fillStyle='#7a5030';g.fill();
  if(it.base==='태극선'){g.save();g.translate(0,-52);g.beginPath();g.arc(0,0,16,0,7);g.fillStyle='#c02828';g.fill();g.beginPath();g.arc(0,0,16,0,Math.PI);g.fillStyle='#2848a8';g.fill();g.restore();}
  if(it.base==='합죽선'){g.strokeStyle='#8a6a3a';g.lineWidth=1;for(let r=40;r<82;r+=8){g.beginPath();g.arc(0,0,r,-Math.PI*0.85,-Math.PI*0.15);g.stroke();}}
  g.fillStyle='#3a2410';g.beginPath();g.arc(0,0,6,0,7);g.fill();
  if(it.so){for(let q=0;q<it.so;q++){const a=-Math.PI*0.75+q*(Math.PI*0.5/Math.max(1,it.so-1||1));const x=Math.cos(a)*58,y=Math.sin(a)*58;g.beginPath();g.arc(x,y,7,0,7);g.fillStyle=(it.ru||[])[q]?'#ff8c1a':'#222';g.fill();g.strokeStyle='#999';g.stroke();}}
  return FIC[k]=c.toDataURL('image/png');}
{const _ii=itemIcon;itemIcon=function(it){if(it&&it.slot==='wpn'&&FANS.has(it.base))return fanIcon(it);return _ii.apply(this,arguments);};}
// 일반 상점: 장창·부채 / 구멍 난 무기
SHOPN.push(['wpn',3,90000],['wpn',4,40000],['wpn',5,70000],['wpn',6,110000]);
const SOCK=[['월도',1],['장창',3],['환도',0],['사인검',2],['부채',4],['태극선',6]];
const sockPrice=(bi,n)=>Math.round((60000+bi*15000)*(0.8+n*0.6));
{const _sw=shopWin;shopWin=function(){const r=_sw.apply(this,arguments);try{const d=document.getElementById('shopdlg').querySelector('.sh');
  const h=[...d.querySelectorAll('h4')].find(x=>x.textContent.startsWith('장비 가게'));if(!h||d.querySelector('#sock_h'))return r;
  let grid=h.nextElementSibling;
  grid.insertAdjacentHTML('afterend',`<h4 id="sock_h">구멍 난 무기 — 운석불똥을 박아 글자새김을 만든다 (부채에 「술」「품」을 새기면 도술이 세진다)</h4><div class="grid">${SOCK.map(([nm,bi])=>[2,3,4].map(n=>{const B=BASES.wpn[bi];return `<div class="it"><b>구멍 ${n}개 난 ${nm}</b><small>${stLine(Object.fromEntries(Object.entries(B[1]).map(([k,v])=>[k,r1(v*1.6)])))}</small><button data-sbuy="${bi}|${n}">${fmtN(sockPrice(bi,n))}냥에 산다</button></div>`;}).join('')).join('')}</div>`);
  d.querySelectorAll('[data-sbuy]').forEach(b=>b.addEventListener('click',()=>{const [bi,n]=b.dataset.sbuy.split('|').map(Number);const p=sockPrice(bi,n);if(BAG.gold<p)return flash('돈이 모자란다');BAG.gold-=p;const B=BASES.wpn[bi];
    const it={id:BAG.iid++,slot:'wpn',base:B[0],g:'s',st:{},so:n,ru:[],name:`구멍 ${n}개 난 ${B[0]}`};for(const k in B[1])it.st[k]=r1(B[1][k]*1.6);BAG.items.push(it);bagSave();flash(it.name+' 을(를) 샀다 — 운석불똥 추천에서 바로 새길 수 있다');shopWin();}));}catch(e){console.error(e);}return r;};}
})();
// ===== 매혹: 내 둘레 10m 적이 모두 아군 · 여의: 내 둘레 30m 적이 모두 아군 =====
(function(){SKS.ch_charm.allR=10;SKS.ch_yeoui.allR=30;
  SKS.ch_charm.rng=0.1;SKS.ch_yeoui.rng=0.1;
  const _cs=castSkill;castSkill=function(i,id,x,z){if((id==='ch_charm'||id==='ch_yeoui')&&i>=0){x=ux[i];z=uz[i];}return _cs.call(this,i,id,x,z,...[].slice.call(arguments,4));};
  for(const id of ['ch_charm','ch_yeoui']){const s=SKS[id];if(FLY_T.has('charm')){} }
})();
// ===== 총대장 기본 무기에 부채 =====
(function(){HWPN.fan={n:'부채',w:'sword',dmg:45,reach:2.2,cd:0.4,aoe:1,kb:4,mag:25};WPRICE.fan=15000;
  const sel=document.getElementById('o_wpn');if(sel&&!sel.querySelector('option[value="fan"]')){const o=document.createElement('option');o.value='fan';o.textContent=BAG.own.fan?'무기: 부채 (도술 +25%)':`무기: 부채 (${fmtN(WPRICE.fan)}냥 · 상점)`;sel.appendChild(o);}
  try{if(localStorage.getItem('arena_wpn')==='fan'&&BAG.own.fan){HWEP='fan';sel.value='fan';setup();}}catch(e){}
  const _sd=skDmg;skDmg=function(i,s){let d=_sd.apply(this,arguments);try{if(i===heroIdx&&HWEP==='fan'&&s&&DOSUL.has(s.cat))d*=1.25;}catch(e){}return d;};
  {const _sw=shopWin;shopWin=function(){const r=_sw.apply(this,arguments);try{const it=[...document.querySelectorAll('#shopdlg .it')].find(e=>e.querySelector('b')&&e.querySelector('b').textContent==='부채'&&e.innerHTML.includes('data-use="fan"')||e.innerHTML.includes('data-buy="fan"'));if(it){const sm=it.querySelector('small');if(sm)sm.textContent+=' · 도술 공격력 +25%';}}catch(e){}return r;};}
})();
// 총대장이 부채를 들면 손에 부채 모양을 쥔다
(function(){setInterval(()=>{try{if(!GEN3||!GEN3.G||!GEN3.G.setWeapon)return;const want=HWEP==='fan';const G=GEN3.G;
  if(want&&!G.__fan){G.setWeapon('fan');G.__fan=1;}else if(!want&&G.__fan){G.__fan=0;}}catch(e){}},500);
 const _ra=rideApply;rideApply=function(){const r=_ra.apply(this,arguments);try{if(GEN3&&GEN3.G){GEN3.G.__fan=0;}}catch(e){}return r;};})();
// ===== 권법 무기: 권갑·철권갑·호조수 (일반·레어·구멍 난 것) · 권법 글자새김 · 총대장 권갑 =====
(function(){
STN.fist=['권법 공격력','+','%'];
const I0=BASES.wpn.length;
BASES.wpn.push(['권갑',{fist:10,aspd:5},4],['철권갑',{fist:14,def:2},4],['호조수',{fist:18,crit:3},4]);
AFX.push(['fist',8,18,'굳센','wpn glove']);
RNB.wpn.push('주먹','범발톱','쇠마디');
const FISTS=new Set(['권갑','철권갑','호조수']);
// 권법(호조권·용미각·화염권·봉황격…) 피해에 권법 공격력이 붙는다
{const _sd=skDmg;skDmg=function(i,s){let d=_sd.apply(this,arguments);try{if(i===heroIdx&&s&&s.cat==='fist'){if(GS&&GS.fist)d*=1+GS.fist/100;if(HWEP==='gauntlet')d*=1.25;}}catch(e){}return d;};}
WORDS.push(
 {n:'팔',rd:'팔',r:'ㅍㅏㄹ',s:'wpn',st:{fist:120,dmg:15},sp:'팔심 — 권법 공격력이 크게 오르고 주먹이 무거워진다'},
 {n:'범',rd:'범',r:'ㅂㅓㅁ',s:'wpn',st:{fist:90,crit:8,aspd:10},sp:'범의 발톱 — 권법 공격력과 치명타, 손빠르기가 함께 오른다'});
// 권갑 그림
const FIC={};
function fistIcon(it){const k=it.base+'|'+it.g+'|'+it.so+'|'+(it.ru||[]).join('');if(FIC[k])return FIC[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const col={권갑:'#7a4a28',철권갑:'#6a6e78',호조수:'#8a5a20'}[it.base]||'#7a4a28';
  g.fillStyle=col;g.beginPath();g.roundRect(30,52,68,58,14);g.fill();
  g.fillStyle='#3a3a40';g.beginPath();g.roundRect(26,28,76,32,10);g.fill();
  for(let q=0;q<4;q++){g.fillStyle='#c9a040';g.beginPath();const x=36+q*19;
    if(it.base==='호조수'){g.moveTo(x-5,30);g.quadraticCurveTo(x,6,x+7,12);g.lineTo(x+4,30);}else{g.moveTo(x-6,30);g.lineTo(x,14);g.lineTo(x+6,30);}g.closePath();g.fill();}
  g.strokeStyle='#c9a040';g.lineWidth=4;for(let y=72;y<108;y+=14){g.beginPath();g.moveTo(32,y);g.lineTo(96,y);g.stroke();}
  if(it.so){for(let q=0;q<it.so;q++){const x=40+q*(48/Math.max(1,it.so-1||1)),y=92;g.beginPath();g.arc(it.so===1?64:x,y,7,0,7);g.fillStyle=(it.ru||[])[q]?'#ff8c1a':'#222';g.fill();g.strokeStyle='#999';g.lineWidth=1;g.stroke();}}
  return FIC[k]=c.toDataURL('image/png');}
{const _ii=itemIcon;itemIcon=function(it){if(it&&it.slot==='wpn'&&FISTS.has(it.base))return fistIcon(it);return _ii.apply(this,arguments);};}
// 일반 상점에 권갑 셋
SHOPN.push(['wpn',I0,45000],['wpn',I0+1,75000],['wpn',I0+2,120000]);
// 구멍 난 권갑도 판다
const sockPrice=(bi,n)=>Math.round((60000+bi*15000)*(0.8+n*0.6));
{const _sw=shopWin;shopWin=function(){const r=_sw.apply(this,arguments);try{const d=document.getElementById('shopdlg').querySelector('.sh');const h=d.querySelector('#sock_h');if(!h||d.querySelector('[data-fbuy]'))return r;
  const grid=h.nextElementSibling;
  grid.insertAdjacentHTML('beforeend',[[I0,'권갑'],[I0+2,'호조수']].map(([bi,nm])=>[2,3,4].map(n=>{const B=BASES.wpn[bi];return `<div class="it"><b>구멍 ${n}개 난 ${nm}</b><small>${stLine(Object.fromEntries(Object.entries(B[1]).map(([k,v])=>[k,r1(v*1.6)])))} · 「팔」「범」을 새기면 권법이 세진다</small><button data-fbuy="${bi}|${n}">${fmtN(sockPrice(bi,n))}냥에 산다</button></div>`;}).join('')).join(''));
  d.querySelectorAll('[data-fbuy]').forEach(b=>b.addEventListener('click',()=>{const [bi,n]=b.dataset.fbuy.split('|').map(Number);const p=sockPrice(bi,n);if(BAG.gold<p)return flash('돈이 모자란다');BAG.gold-=p;const B=BASES.wpn[bi];
    const it={id:BAG.iid++,slot:'wpn',base:B[0],g:'s',st:{},so:n,ru:[],name:`구멍 ${n}개 난 ${B[0]}`};for(const k in B[1])it.st[k]=r1(B[1][k]*1.6);BAG.items.push(it);bagSave();flash(it.name+' 을(를) 샀다');shopWin();}));}catch(e){console.error(e);}return r;};}
// 총대장 기본 무기에 권갑
HWPN.gauntlet={n:'권갑',w:'sword',dmg:70,reach:1.9,cd:0.32,aoe:1,kb:12};WPRICE.gauntlet=15000;
const sel=document.getElementById('o_wpn');if(sel&&!sel.querySelector('option[value="gauntlet"]')){const o=document.createElement('option');o.value='gauntlet';o.textContent=BAG.own.gauntlet?'무기: 권갑 (권법 +25%)':`무기: 권갑 (${fmtN(WPRICE.gauntlet)}냥 · 상점)`;sel.appendChild(o);}
try{if(localStorage.getItem('arena_wpn')==='gauntlet'&&BAG.own.gauntlet){HWEP='gauntlet';sel.value='gauntlet';setup();}}catch(e){}
setInterval(()=>{try{if(!GEN3||!GEN3.G||!GEN3.G.setWeapon)return;const G=GEN3.G;const want=HWEP==='gauntlet';if(want&&!G.__gnt){G.setWeapon('gauntlet');G.__gnt=1;}else if(!want&&G.__gnt){G.__gnt=0;}}catch(e){}},500);
{const _ra=rideApply;rideApply=function(){const r=_ra.apply(this,arguments);try{if(GEN3&&GEN3.G)GEN3.G.__gnt=0;}catch(e){}return r;};}
})();
