# 공통 시스템 코딩 1차 5단계 — 승경도 싱글 브라우저 확인(헤드리스 크롬 한 창, 소리 0, CPU·메모리 80% 규칙, 02~04시 KST 안 함)
# python -I common1211_step5_check.py quick   → 캡처(판 시작·판 중간·칸 풍선·결과·좁은 화면 en) · start() 돈 계산 · page errors
# python -I common1211_step5_check.py real20  → 실제 화면 시계로 20판(내 차례 1초 뒤 누름 흉내) 판 길이 평균·최대 기록(약 1시간)
import os, sys, json, time, subprocess, datetime
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211\공통시스템1_캡처'; os.makedirs(OUT, exist_ok=True)
ROOT = r'D:\ai game\web'
WHICH = sys.argv[1] if len(sys.argv) > 1 else 'quick'
PORT = 8791 if WHICH == 'real20' else 8788
MUTE = "window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};"

def load():
    r = subprocess.run(['powershell', '-NoProfile', '-Command', "$c=(Get-CimInstance Win32_Processor|Measure-Object -Property LoadPercentage -Average).Average;$o=Get-CimInstance Win32_OperatingSystem;$m=100-($o.FreePhysicalMemory/$o.TotalVisibleMemorySize*100);\"$c $m\""], capture_output=True, text=True)
    try: c, m = [float(x) for x in r.stdout.split()]
    except Exception: c, m = 0.0, 0.0
    return c, m
def kst_bad():
    h = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).hour
    return 2 <= h < 4
if kst_bad(): print('02~04시 KST — 안 함'); sys.exit(2)
c, m = load()
if c > 80 or m > 80: print(f'CPU {c}% MEM {m}% — 80% 넘음, 안 함'); sys.exit(3)

rep = {'which': WHICH, 'load': [c, m], 'page_errors': [], 'checks': {}, 'shots': [], 'games': []}
def shot(pg, name):
    pg.screenshot(path=os.path.join(OUT, name)); rep['shots'].append(name); print('캡처', name, flush=True)
def ev(pg, k, js, arg=None):
    try: rep['checks'][k] = pg.evaluate(js, arg) if arg is not None else pg.evaluate(js)
    except Exception as e: rep['checks'][k] = 'ERR ' + str(e)[:300]
    print(k, json.dumps(rep['checks'][k], ensure_ascii=False)[:500], flush=True)
    return rep['checks'][k]
def save():
    json.dump(rep, open(os.path.join(OUT, f'common1211_step5_{WHICH}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 판 하나를 세션에 띄움(결과는 window.__sgr 에)
PLAY = """(o)=>{window.__sgr=null;const M=Minigame1207;const s=M.session({title:M.L('sg_title')});window.__sgs=s;
Yuram1208.play(s,o.fee,o).then(r=>{window.__sgr=r||{aborted:true};});return 1}"""
STATE = "()=>{const g=window.__sg1211;if(!g)return null;const S=g.S;return {t:Math.round(g.now()),P:S.P.map(p=>({c:p.c,st:p.st,o:p.origin,gong:p.gong})),turn:S.turn}}"
RES = "()=>{const r=window.__sgr;return r?{place:r.place,win:r.win,draw:r.draw,t:r.t,how:r.how,seed:r.seed,rolls:r.rolls,ev:r.ev,aborted:!!r.aborted}:null}"

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
        def page(lang='ko', w=1280, h=720):
            pg = b.new_page(viewport={'width': w, 'height': h}); pg.add_init_script(MUTE)
            pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
            pg.goto(f'http://127.0.0.1:{PORT}/index_{lang}.html?p={int(time.time())}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
            pg.evaluate("()=>{try{startGame()}catch(e){}}"); pg.wait_for_timeout(1000)
            pg.evaluate("()=>{const f=document.getElementById('film1123');if(f){const v=f.querySelector('video');if(v)v.pause();f.remove()}return 1}"); pg.wait_for_timeout(200)   # 시작 영상 걷기(캡처 가림)
            return pg
        if WHICH == 'font':   # 12/11 master: 칸·품계 글자 최소 14px — 세 크기 캡처 + 계산된 글자 크기·잘림 잼
            FONT = """()=>{const cs=[...document.querySelectorAll('.mg1207 [data-c] b')],ls=[...document.querySelectorAll('.mg1207 [data-c]')].map(c=>c.parentNode.parentNode.firstChild).filter(x=>x&&x.textContent&&x.offsetParent);
              const fs=e=>parseFloat(getComputedStyle(e).fontSize);const cut=cs.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);
              const rows=[...new Set(ls)];return {cellMin:Math.min(...cs.map(fs)),labMin:rows.length?Math.min(...rows.map(fs)):null,labs:rows.length,cut,box:document.querySelector('.mg1207 > div').getBoundingClientRect().height,scroll:document.querySelector('.mg1207 > div').scrollHeight}}"""
            for (w, h, name) in [(1280, 720, '34_승경도_글14px_1280x720.png'), (1024, 600, '35_승경도_글14px_1024x600.png'), (844, 390, '36_승경도_글14px_폰가로_844x390.png')]:
                pg = page('ko', w, h)
                pg.evaluate(PLAY, {'fee': 30, 'seed': 20261211, 'auto': True, 'clockScale': 30})
                pg.wait_for_function("()=>window.__sg1211&&window.__sg1211.now()>95", timeout=60000)
                pg.evaluate("()=>{document.querySelector('[data-c=seungji]').click();return 1}"); pg.wait_for_timeout(150)
                ev(pg, f'font_{w}x{h}', FONT); shot(pg, name)
                pg.evaluate("()=>{window.__sgs.close();return 1}"); pg.close()
            ev_ok = all(isinstance(rep['checks'][k], dict) and rep['checks'][k]['cellMin'] >= 14 and (rep['checks'][k]['labMin'] or 14) >= 14 for k in rep['checks'] if k.startswith('font_'))
            rep['checks']['font_all_14'] = ev_ok; print('font_all_14', ev_ok, flush=True)
        if WHICH == 'scroll':   # 12/11 master: 폰 가로 844x390 — 판 안 세로 스크롤, 내 말 따라가기, 위·아래 그림자, 출발 줄 고정
            SCR = """()=>{const sc=document.querySelector('.mg1207 [data-sg=scroll]');if(!sc)return null;const g=window.__sg1211,me=g&&g.S.P.find(p=>!p.ai);
              const loc=me?(!me.origin?'yuhak':me.st==='pajik'?'pajik':me.st==='yubae'?'yubae':me.st==='out'?'sayak':me.st==='done'?'bongjoha':me.c):null;
              const vr=sc.getBoundingClientRect(),c=loc&&document.querySelector('.mg1207 [data-c='+loc+']'),cr=c&&c.getBoundingClientRect();
              const inSc=c?sc.contains(c):false,vis=cr?(inSc?(cr.top>=vr.top-1&&cr.bottom<=vr.bottom+1):(cr.top>=0&&cr.bottom<=innerHeight)):null;
              const bot=['yuhak','mungwa','mugwa','euniil','namhaeng','pajik','yubae','sayak'].map(i=>document.querySelector('.mg1207 [data-c='+i+']').getBoundingClientRect());
              const op=k=>+getComputedStyle(document.querySelector('.mg1207 [data-sg='+k+']')).opacity;
              const fs=Math.min(...[...document.querySelectorAll('.mg1207 [data-c] b')].map(b=>parseFloat(getComputedStyle(b).fontSize)));
              return {loc,inSc,meVisible:vis,scrollH:sc.scrollHeight,clientH:sc.clientHeight,top:Math.round(sc.scrollTop),shadeT:op('shadeT'),shadeB:op('shadeB'),
                botAllVisible:bot.every(r=>r.top>=0&&r.bottom<=innerHeight+0.5&&r.height>=20),botBottom:Math.round(Math.max(...bot.map(r=>r.bottom))),innerH:innerHeight,fontMin:fs,pageScrollY:document.documentElement.scrollHeight>innerHeight+1}}"""
            pg = page('ko', 844, 390)
            pg.evaluate(PLAY, {'fee': 30, 'seed': 20261211, 'auto': True, 'clockScale': 8})
            pg.wait_for_timeout(700); ev(pg, 'scroll_start', SCR); shot(pg, '37_승경도_폰가로_스크롤_처음.png')
            samples = []
            for _ in range(80):   # 판 도는 동안 내 말 칸이 늘 보이는지(움직인 뒤 0.9초 = 부드러운 스크롤 끝). 판이 위로 스크롤되면 중간 캡처
                pg.wait_for_timeout(900)
                if pg.evaluate("()=>!!window.__sgr"): break
                x = pg.evaluate(SCR)
                if not x: break
                samples.append([x['loc'], x['meVisible'], x['top'], x['shadeT'], x['shadeB']])
                if x['top'] < 100 and x['meVisible']: break
            rep['checks']['scroll_samples'] = samples; print('samples', samples, flush=True)
            ev(pg, 'scroll_mid', SCR); shot(pg, '38_승경도_폰가로_스크롤_중간.png')
            rep['checks']['scroll_me_always_visible'] = all(s[1] is not False for s in samples)
            rep['checks']['scroll_shade_seen'] = {'top': any(s[3] > 0.5 for s in samples), 'bottom': any(s[4] > 0.5 for s in samples)}
            print('always', rep['checks']['scroll_me_always_visible'], rep['checks']['scroll_shade_seen'], flush=True)
            pg.evaluate("()=>{window.__sgs.close();return 1}"); pg.close()
            # 큰 창은 스크롤 없이 다 들어가는지(회귀)
            pg = page('ko', 1280, 720)
            pg.evaluate(PLAY, {'fee': 30, 'seed': 20261211, 'auto': True, 'clockScale': 30}); pg.wait_for_timeout(1500)
            ev(pg, 'scroll_1280', SCR); pg.evaluate("()=>{window.__sgs.close();return 1}"); pg.close()
        if WHICH == 'quick':
            pg = page()
            ev(pg, 'mods', "()=>({sg:!!window.SG1211,sgv:window.SG1211&&SG1211.v,ui:!!window.Seunggyeong1211,npc:!!window.AINpc1211,menu:(()=>{try{return bActions('gamble',{}).map(a=>a.l)}catch(e){return 'ERR '+e}})()})")
            # 판 시작 · 판 중간(시계 30배 빠르게 — 그림 확인용, 판 길이 기록은 real20)
            pg.evaluate(PLAY, {'fee': 30, 'seed': 20261211, 'auto': True, 'clockScale': 30})
            pg.wait_for_timeout(700); shot(pg, '26_승경도_판_시작.png')
            pg.wait_for_function("()=>window.__sg1211&&window.__sg1211.now()>95", timeout=60000)
            ev(pg, 'mid', STATE); shot(pg, '27_승경도_판_중간.png')
            pg.evaluate("()=>{const c=document.querySelector('[data-c=seungji]');c.click();return 1}"); pg.wait_for_timeout(150)
            shot(pg, '28_승경도_칸풍선_승지.png')
            pg.wait_for_function("()=>window.__sgr", timeout=120000)
            ev(pg, 'quick_game', RES); shot(pg, '29_승경도_판_끝.png')
            pg.evaluate("()=>{window.__sgs.close();return 1}")
            # start(): 참가비 30 → 돈 계산(시계 30배)
            ev(pg, 'money_before', "()=>{G.p.money=100;G.p.sgDay=null;return G.p.money}")
            pg.evaluate("()=>{window.__st=null;Yuram1208.start({auto:true,clockScale:30,seed:4242}).then(r=>{window.__st=r||{none:1}});return 1}"); pg.wait_for_timeout(600)
            ev(pg, 'fee_btns', "()=>[...document.querySelectorAll('.mg1207 [data-fee]')].map(b=>b.textContent)")
            shot(pg, '30_승경도_참가비_고르기.png')
            pg.evaluate("()=>{document.querySelector('.mg1207 [data-fee=\"30\"]').click();return 1}")
            pg.wait_for_function("()=>document.getElementById('mg1207-done')", timeout=150000)
            ev(pg, 'result_text', "()=>document.querySelector('.mg1207').innerText")
            shot(pg, '31_승경도_결과_정산.png')
            pg.evaluate("()=>{document.getElementById('mg1207-done').click();return 1}"); pg.wait_for_timeout(500)
            ev(pg, 'money_after', "()=>{const r=window.__st;return {money:G.p.money,place:r&&r.place,draw:r&&r.draw,expect:100-30+SG1211.payout(30,r),sgDay:G.p.sgDay}}")
            ev(pg, 'once_a_day', "()=>{const before=document.querySelectorAll('.mg1207').length;Yuram1208.start();return {opened:document.querySelectorAll('.mg1207').length-before}}")
            pg.close()
            # 좁은 화면(폰 세로 360) · en — 칸 글자가 칸 밖으로 안 넘침
            for (lang, w, h, name) in [('en', 360, 740, '32_승경도_폰세로_en_360.png'), ('ko', 360, 740, '33_승경도_폰세로_ko_360.png')]:
                pg = page(lang, w, h)
                pg.evaluate(PLAY, {'fee': 10, 'seed': 7, 'auto': True, 'clockScale': 30}); pg.wait_for_timeout(2500)
                ev(pg, 'overflow_' + lang, "()=>{const bad=[];document.querySelectorAll('.mg1207 [data-c]').forEach(c=>{const r=c.getBoundingClientRect();if(r.right>innerWidth+1||r.width<20)bad.push(c.dataset.c)});const box=document.querySelector('.mg1207 > div');return {bad,boxW:box.getBoundingClientRect().width,scrollX:document.documentElement.scrollWidth>innerWidth}}")
                shot(pg, name)
                pg.evaluate("()=>{window.__sgs.close();return 1}"); pg.close()
        elif WHICH == 'real20':
            pg = page()
            for k in range(20):
                if kst_bad(): rep['checks']['stopped'] = '02시 KST'; break
                c2, m2 = load()
                while c2 > 80 or m2 > 80: time.sleep(20); c2, m2 = load()
                pg.evaluate(PLAY, {'fee': 30, 'seed': 1211 + k, 'auto': True, 'autoMs': 1000})
                pg.wait_for_function("()=>window.__sgr", timeout=330000, polling=1000)
                r = pg.evaluate(RES); r['wall'] = None; rep['games'].append(r); print(k + 1, json.dumps(r, ensure_ascii=False), flush=True)
                pg.evaluate("()=>{window.__sgs.close();return 1}"); pg.wait_for_timeout(300); save()
            T = [g['t'] for g in rep['games']]
            if T: rep['checks']['len'] = {'n': len(T), 'mean': round(sum(T) / len(T), 1), 'max': max(T), 'min': min(T), 'in_2_5min': all(120 <= t <= 300 or g['how'] == 'draw' for t, g in zip(T, rep['games']))}
            print('len', rep['checks'].get('len'), flush=True)
        b.close()
finally:
    srv.terminate()
save()
print('page_errors', len(rep['page_errors']), rep['page_errors'][:3])
