# -*- coding: utf-8 -*-
"""11/24 사용자: 「84장·120장을 한 번에 몰아넣으면 어떻게 확인하니」 — 한 장씩 크게 보고 「다시 그리기」를 표시하는 확인 페이지
python make_review.py  →  gem\review\index.html (+ 줄인 그림 gem\review\img\<종류>_<id>.jpg) — 크롬으로 연다.
· 위: 종류(명소/업적/영상) 고르기, 작은 그림 목록  · 그림을 누르면 크게, ← → 로 넘기기
· 각 그림에 「다시 그리기」 표시 → 맨 위 「다시 그릴 목록」 (복사해서 Claude 에게 주면 그 카드만 다시 그린다)
· 표시는 이 PC 브라우저에 저장된다."""
import os, re, json, sys
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
T = r'C:\ai game\web\_tools_1123'; G = os.path.join(T, 'gem'); H = os.path.join(G, 'harvest')
OUT = os.path.join(G, 'review'); IMG = os.path.join(OUT, 'img'); os.makedirs(IMG, exist_ok=True)
W = 960   # 줄인 그림 폭

items = []
# 명소
js = open(r'C:\ai game\web\memo1123.js', encoding='utf-8').read(); m = js[js.index('const LM = ['):]; m = m[:m.index('];')]
desc = {l.split('\t')[0]: l.rstrip('\n').split('\t') for l in open(os.path.join(T, 'cards', 'lm_cards.tsv'), encoding='utf-8') if l.strip() and not l.startswith('#')}
for i, (lid, names) in enumerate(re.findall(r"\['([a-z0-9]+)','([^']+)'", m)):
    d = desc.get(lid, ['', '', '', ''])
    items.append({'k': 'lm', 'id': lid, 'n': names.split('|')[0], 'sub': d[2] if len(d) > 2 else '', 'ask': d[1] if len(d) > 1 else '', 'no': i + 1})
# 업적
for i, l in enumerate(x for x in open(os.path.join(T, 'ach', 'ach_cards.tsv'), encoding='utf-8') if x.strip() and not x.startswith('#')):
    a = l.rstrip('\n').split('\t')
    items.append({'k': 'ach', 'id': a[0], 'n': a[3], 'sub': f'[{a[1]}] {a[5]}', 'ask': a[-1], 'no': i + 1})
# 영상 장면 후보
for f in sorted(os.listdir(os.path.join(H, 'wl'))) if os.path.isdir(os.path.join(H, 'wl')) else []:
    if f.startswith('film_') and f.endswith('.png'):
        items.append({'k': 'wl', 'id': f[:-4], 'n': f[5:-4], 'sub': '시작 영상 장면 후보', 'ask': '', 'no': 0})

sys.path.insert(0, G); from unmark import unmark
have = 0
for it in items:
    src = os.path.join(H, it['k'], it['id'] + '.png'); dst = os.path.join(IMG, f"{it['k']}_{it['id']}.jpg")
    it['has'] = os.path.exists(src)
    if not it['has']: continue
    have += 1
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        im = unmark(Image.open(src)).convert('RGB'); im = im.resize((W, round(W * im.height / im.width)), Image.LANCZOS); im.save(dst, quality=84)
    it['src'] = f"img/{it['k']}_{it['id']}.jpg"

html = r'''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>카드 그림 확인</title>
<style>
body{margin:0;background:#1c140c;color:#f3e6cc;font-family:'Malgun Gothic',sans-serif}
header{position:sticky;top:0;background:#2b1e11;padding:10px 16px;z-index:5;border-bottom:1px solid #5a4024}
h1{font-size:18px;margin:0 0 8px}
.tabs button{background:#4a3520;color:#f3e6cc;border:0;padding:6px 14px;margin-right:6px;border-radius:6px;cursor:pointer;font-size:14px}
.tabs button.on{background:#c8913a;color:#1c140c;font-weight:bold}
#redo{margin-top:8px;font-size:13px;color:#ffb38a}
#redo button{margin-left:8px;background:#7a3b22;color:#fff;border:0;border-radius:5px;padding:3px 10px;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;padding:14px}
.c{background:#2b1e11;border-radius:8px;overflow:hidden;cursor:pointer;border:2px solid transparent;position:relative}
.c img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}
.c .t{padding:6px 8px;font-size:13px}
.c.miss{opacity:.45}.c.miss .ph{aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;color:#a08a66;font-size:13px}
.c.red{border-color:#ff6a3d}.c.red::after{content:'다시';position:absolute;top:6px;right:6px;background:#ff6a3d;color:#fff;font-size:12px;padding:2px 6px;border-radius:4px}
#big{position:fixed;inset:0;background:rgba(10,6,2,.94);display:none;z-index:10;align-items:center;justify-content:center;flex-direction:column}
#big img{max-width:92vw;max-height:72vh;border-radius:8px}
#big .info{max-width:92vw;width:1100px;margin-top:12px}
#big .n{font-size:22px;font-weight:bold}#big .s{font-size:15px;margin-top:4px;color:#e0cfa8}#big .a{font-size:12px;margin-top:6px;color:#a08a66}
#big .bar{margin-top:12px;display:flex;gap:10px;align-items:center}
#big .bar button{font-size:16px;padding:8px 18px;border:0;border-radius:8px;cursor:pointer;background:#4a3520;color:#f3e6cc}
#big .bar button.rd{background:#7a3b22}#big .bar button.rd.on{background:#ff6a3d;color:#fff;font-weight:bold}
#big .pos{color:#a08a66;font-size:14px}
</style></head><body>
<header><h1>카드 그림 확인 — 그림을 누르면 크게 보입니다 (← → 넘기기, R 다시 그리기 표시, Esc 닫기)</h1>
<div class="tabs" id="tabs"></div><div id="redo"></div></header>
<div class="grid" id="grid"></div>
<div id="big"><img id="bi"><div class="info"><div class="n" id="bn"></div><div class="s" id="bs"></div><div class="a" id="ba"></div>
<div class="bar"><button id="bp">◀ 이전</button><button id="bx">✕ 닫기</button><button id="bnx">다음 ▶</button><button class="rd" id="br">다시 그리기</button><span class="pos" id="bpos"></span></div></div></div>
<script>
const D = __DATA__;
const KN = {lm:'명소 카드', ach:'업적 카드', wl:'영상 장면'};
let kind = 'lm', cur = 0, view = [];
const R = new Set(JSON.parse(localStorage.review_redo || '[]'));
const save = () => { localStorage.review_redo = JSON.stringify([...R]); redo(); };
const key = x => x.k + ':' + x.id;
function tabs(){ const t=document.getElementById('tabs'); t.innerHTML=''; for(const k of ['lm','ach','wl']){ const all=D.filter(x=>x.k===k); if(!all.length) continue; const b=document.createElement('button'); b.textContent=`${KN[k]} (${all.filter(x=>x.has).length}/${all.length})`; b.className=k===kind?'on':''; b.onclick=()=>{kind=k;tabs();grid();}; t.appendChild(b);} }
function redo(){ const r=[...R]; const el=document.getElementById('redo'); el.innerHTML = r.length ? `다시 그릴 목록 ${r.length}장: ${r.map(k=>{const x=D.find(y=>key(y)===k);return x?x.n:k}).join(', ')} <button id="cp">목록 복사</button> <button id="cl">비우기</button>` : '「다시 그리기」 표시한 그림이 없습니다.'; if(r.length){ document.getElementById('cp').onclick=()=>{navigator.clipboard.writeText('다시 그려 줘: '+r.join(', '));}; document.getElementById('cl').onclick=()=>{R.clear();save();grid();}; } }
function grid(){ view=D.filter(x=>x.k===kind); const g=document.getElementById('grid'); g.innerHTML=''; view.forEach((x,i)=>{ const c=document.createElement('div'); c.className='c'+(x.has?'':' miss')+(R.has(key(x))?' red':''); c.innerHTML=(x.has?`<img loading="lazy" src="${x.src}">`:`<div class="ph">아직 안 그림</div>`)+`<div class="t">${x.no?x.no+'. ':''}${x.n}</div>`; if(x.has) c.onclick=()=>open(i); g.appendChild(c); }); }
function open(i){ cur=i; const x=view[i]; document.getElementById('bi').src=x.src; document.getElementById('bn').textContent=(x.no?x.no+'. ':'')+x.n; document.getElementById('bs').textContent=x.sub; document.getElementById('ba').textContent=x.ask?('Gemini 에게 준 장면 설명: '+x.ask):''; const b=document.getElementById('br'); b.className='rd'+(R.has(key(x))?' on':''); b.textContent=R.has(key(x))?'다시 그리기 ✔':'다시 그리기'; document.getElementById('bpos').textContent=`${i+1} / ${view.length}`; document.getElementById('big').style.display='flex'; }
function step(d){ let i=cur; do { i=(i+d+view.length)%view.length; } while(!view[i].has && i!==cur); open(i); }
function close(){ document.getElementById('big').style.display='none'; grid(); }
function toggle(){ const k=key(view[cur]); R.has(k)?R.delete(k):R.add(k); save(); open(cur); }
document.getElementById('bp').onclick=()=>step(-1); document.getElementById('bnx').onclick=()=>step(1); document.getElementById('bx').onclick=close; document.getElementById('br').onclick=toggle;
document.addEventListener('keydown',e=>{ if(document.getElementById('big').style.display!=='flex') return; if(e.key==='ArrowLeft')step(-1); else if(e.key==='ArrowRight')step(1); else if(e.key==='Escape')close(); else if(e.key==='r'||e.key==='R')toggle(); });
tabs(); grid(); redo();
</script></body></html>'''
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html.replace('__DATA__', json.dumps(items, ensure_ascii=False)))
print('items', len(items), 'pictures', have, '->', os.path.join(OUT, 'index.html'))
