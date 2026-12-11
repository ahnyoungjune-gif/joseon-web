# 시대 퀘스트 띠 헤드리스 시험 (설계15 12/09) — 소리 0·창 없음. python shot.py [era ...] [--lang xx] [--w 1600 --h 900]
import sys, os, json, threading, http.server, socketserver, functools, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = os.environ.get('QS_ROOT') or os.path.dirname(HERE)
OUT = os.path.join(HERE, 'shots_trial' if os.environ.get('QS_ROOT') else 'shots'); os.makedirs(OUT, exist_ok=True)
args = sys.argv[1:]; lang = 'ko'; W, H = 1600, 900; eras = []
i = 0
while i < len(args):
    a = args[i]
    if a == '--lang': lang = args[i + 1]; i += 2; continue
    if a == '--w': W = int(args[i + 1]); i += 2; continue
    if a == '--h': H = int(args[i + 1]); i += 2; continue
    eras.append(a); i += 1
eras = eras or ['early']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Hd = functools.partial(Q, directory=WEB)
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), Hd); srv.daemon_threads = True; port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
MUTE = "()=>{ try{ HTMLMediaElement.prototype.play=function(){this.muted=true;this.volume=0;return Promise.resolve();}; }catch(e){} try{ const AC=window.AudioContext||window.webkitAudioContext; if(AC){ AC.prototype.resume=function(){return Promise.resolve();}; } }catch(e){} }"
START = r"""async (era)=>{
  try{ if(window.AUD){ AUD.on=false; } }catch(e){}
  window.FILM1123 = async()=>true;
  randomizeCC(true); CC.era = era==='allstar' ? 'mid' : era; CC.name = '시험'; if(!CC.items) CC.items=new Set(); if(CC.prof==='king') CC.prof='none';
  CC.start = era==='mid' ? 'dongnae' : 'gaeseong';
  startGame();
  if(era==='rift'){ G.era='rift'; }
  if(era==='allstar'){ G.era='allstar'; G.p.prof='king'; G.p.heroId='seonjo'; }
  return true;
}"""
SKIP = r"""()=>{ for(let k=0;k<40;k++){ try{ if(typeof msgResolve==='function'){ const f=msgResolve; msgResolve=null; const m=document.getElementById('msg'); if(m) m.hidden=true; f(); } }catch(e){} } try{ UI.busy=false; }catch(e){} try{ refresh(); }catch(e){} return true; }"""
INFO = r"""()=>{ const b=document.getElementById('qs1209'); const r=b&&b.getBoundingClientRect();
  const tb=document.getElementById('town-act-bar'); const t=tb&&tb.getBoundingClientRect();
  return { era:G.era, y:G.y, m:G.m, rows: Quest1209.active(), box: r?{l:r.left,t:r.top,r:r.right,b:r.bottom,hidden:b.hidden}:null, bar: t&&tb.getClientRects().length?{l:t.left,t:t.top,r:t.right,b:t.bottom}:null, errs: window.__errs||[] }; }"""
with sync_playwright() as p:
    A = ['--mute-audio', '--autoplay-policy=user-gesture-required']
    try: br = p.chromium.launch(headless=True, args=A)
    except Exception:
        try: br = p.chromium.launch(headless=True, channel='chrome', args=A)
        except Exception: br = p.chromium.launch(headless=True, channel='msedge', args=A)
    res = {}
    for era in eras:
        ctx = br.new_context(viewport={'width': W, 'height': H}, locale='ko-KR')
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.add_init_script("window.__errs=[];" + "(" + MUTE + ")();" + f"try{{localStorage.setItem('lang','{lang}');}}catch(e){{}}")
        page = 'index.html' if lang == 'ko' else f'index_{lang}.html'
        pg.goto(f'http://127.0.0.1:{port}/{page}', wait_until='load'); pg.wait_for_timeout(2500)
        pg.evaluate(MUTE)
        if os.environ.get('QS_FORCE'):
            pg.evaluate("()=>{window.__QUEST1209=false;window.Quest1209=null;document.querySelectorAll('#qs1209,#qs1209-css').forEach(e=>e.remove());}")
        if not pg.evaluate("()=>!!window.Quest1209"):
            pg.add_script_tag(path=os.environ.get('QS_INJECT', os.path.join(WEB, 'quest1209.js')))
        pg.evaluate(START, era); pg.wait_for_timeout(1500)
        for _ in range(4): pg.evaluate(SKIP); pg.wait_for_timeout(600)
        pg.evaluate("()=>{try{Quest1209.tick();}catch(e){}}"); pg.wait_for_timeout(2500)
        for _ in range(3):
            pg.evaluate(SKIP); pg.evaluate("()=>{for(const id of ['film1123','kq-film']){const e=document.getElementById(id);if(e)e.remove();}}"); pg.wait_for_timeout(700)
        pg.evaluate("()=>{try{Quest1209.tick();}catch(e){}}"); pg.wait_for_timeout(1200)
        if os.environ.get('QS_EVAL'):
            for part in open(os.environ['QS_EVAL'], encoding='utf-8').read().split('//--STEP--'):
                if part.strip():
                    try: info_steps = pg.evaluate(part); print('STEP', json.dumps(info_steps, ensure_ascii=False))
                    except Exception as e: print('STEPERR', str(e)[:300])
                    pg.wait_for_timeout(1500)
        info = pg.evaluate(INFO); info['pageErrors'] = errs[:8]
        fn = os.path.join(OUT, f'{era}_{lang}_{W}x{H}.png'); pg.screenshot(path=fn)
        info['shot'] = fn; res[era] = info
        ctx.close()
    br.close()
print(json.dumps(res, ensure_ascii=False, indent=1))
