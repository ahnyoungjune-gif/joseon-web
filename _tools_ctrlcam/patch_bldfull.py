# -*- coding: utf-8 -*-
"""건물 영상이 있는 건물(시장·관아·대장간·서원·나루·무술도장)도 주막처럼 화면 가득 실내 영상 + 현판 메뉴로 연다.
글자는 건물 창에 이미 있는 것(제목·설명·행동 단추)을 그대로 가져다 쓰므로 언어판마다 따로 번역할 것이 없다(「나가기」 한 마디만 18개 언어 표)."""
import sys, json
EXIT={'ko':'나가기','en':'Leave','ja':'出る','zh-CN':'离开','zh-TW':'離開','es':'Salir','pt':'Sair','de':'Verlassen','fr':'Sortir','ru':'Выйти',
 'vi':'Rời đi','id':'Keluar','tr':'Çık','pl':'Wyjdź','it':'Esci','uk':'Вийти','th':'ออก','ar':'خروج'}
A1="if(id==='tavern'&&!(G.settings&&G.settings.plainTavern))tvnOpen(G.cities[G.p.city]);"
B1="if(!(G.settings&&G.settings.plainTavern)){if(id==='tavern')tvnOpen(G.cities[G.p.city]);else if(k&&BLD_FULL[k])bldOpen(k,G.cities[G.p.city]);}"
A2="{const _cw=closeWin;closeWin=function(){tvnClose();return _cw.apply(this,arguments);};}"
NEW=r"""/*BLD-FULL*/const BLD_FULL={market:['場市','市'],gwana:['官衙','官'],smith:['冶匠','冶'],academy:['書院','院'],port:['津渡','津'],dojo:['武館','武']};
const BLD_EXIT=__EXIT__;const BLD_TAIL_MIN=14;
function bldOpen(k,c){tvnClose();const w=$('#win');if(!w||w.hidden)return;const F=BLD_FULL[k];if(!F||!c)return;const btns=[...w.querySelectorAll('.act')];const p=G.p;
  const ttl=((w.querySelector('.win-title span')||{}).textContent||'').trim();const sub=((w.querySelector('.win-body .sub')||{}).textContent||'').trim();
  const o=document.createElement('div');o.id='tvn';o.className='bld';
  o.innerHTML=`<div class="vbox" style="position:absolute;inset:0;background:#000 url(img/in_${k}.webp) center/cover"></div><div class="vig"></div>
  <div class="hud"><span class="t">${esc(ttl)}</span><span>${esc(c.name)}</span><span>💰 <b>${fmt(p.money)}</b></span><span>♥ <b>${p.sta}</b>/${p.st.hp}</span></div>
  <div class="ttl"><div class="h">${F[0]}</div><div class="s">${esc(sub||(c.name+' · '+ttl))}</div></div><div class="menu"></div>`;
  document.body.appendChild(o);bvCycle(o.querySelector('.vbox'),k,null);
  const menu=o.querySelector('.menu');
  btns.forEach(b=>{const l=(b.querySelector('span')||b).textContent;const sm=b.querySelector('small,em');const cut=l.indexOf(' (');const long=cut>0&&l.length>BLD_TAIL_MIN;const head=long?l.slice(0,cut):l;const tail=long?l.slice(cut+2).replace(/\)$/,''):'';
    const s=document.createElement('button');s.className='sign';s.disabled=b.disabled;s.innerHTML=`<span class="hj">${F[1]}</span>${esc(head)}${(tail||sm)?`<small>${esc(tail||sm.textContent)}</small>`:''}`;
    s.addEventListener('click',()=>{if(s.disabled||UI.busy)return;tvnClose();b.click();});menu.appendChild(s);});
  const x=document.createElement('button');x.className='sign exit';x.innerHTML=`<span class="hj">出</span>${esc(BLD_EXIT[window.LANG||'ko']||BLD_EXIT.en)}`;x.addEventListener('click',()=>{tvnClose();closeWin();});menu.appendChild(x);}
""".replace('__EXIT__',json.dumps(EXIT,ensure_ascii=False))
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8').read()
    if '/*BLD-FULL*/' in s: print('이미',f); continue
    if s.count(A1)!=1 or s.count(A2)!=1: print('못찾음',s.count(A1),s.count(A2),f); continue
    s=s.replace(A1,B1).replace(A2,NEW+A2)
    open(f,'w',encoding='utf-8',newline='').write(s); print('넣음',f)
