# 전투실험실 대전 1차 — 화면 캡처 + 1대1 균형전·붕괴전 영상(mp4 H.264 yuv420p +faststart, 소리 트랙 없음)
# 규칙: 소리 0 · 크롬 한 창(끝나면 닫음) · http.server · CPU/메모리 80% 넘으면 기다림 · 02~04시(한국 시간) 무거운 일 안 함
# python -I make_labvs_video.py [all|shots|video|fist]
import os, sys, json, time, base64, shutil, subprocess, datetime
from playwright.sync_api import sync_playwright
OUT = os.path.join(r'D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211', sys.argv[2] if len(sys.argv) > 2 else '영상_대전2차'); os.makedirs(OUT, exist_ok=True)
ROOT = r'D:\ai game\web'; PORT = 8797
WHICH = sys.argv[1] if len(sys.argv) > 1 else 'all'
MUTE = "window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};"

def load_ok():
    try:
        r = subprocess.run(['powershell', '-NoProfile', '-Command', "$c=(Get-CimInstance Win32_Processor|Measure-Object -Property LoadPercentage -Average).Average;$o=Get-CimInstance Win32_OperatingSystem;$m=100-($o.FreePhysicalMemory/$o.TotalVisibleMemorySize*100);Write-Output ('{0} {1}' -f $c,[math]::Round($m,1))"], capture_output=True, text=True, timeout=60)
        c, m = [float(x) for x in r.stdout.split()]; return c, m
    except Exception as e:
        return 0.0, 0.0
def wait_load(tag):
    h = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).hour
    if 2 <= h < 4: print('02~04시 KST — 멈춤'); sys.exit(2)
    for i in range(40):
        c, m = load_ok()
        if c <= 80 and m <= 80: return c, m
        print(f'[{tag}] CPU {c}% MEM {m}% — 80% 넘음, 30초 기다림', flush=True); time.sleep(30)
    raise SystemExit('CPU/메모리 80% 넘는 상태가 20분 이어짐 — 무거운 캡처 보류(진행하지 않음)')

rep = {'page_errors': [], 'console_errors': [], 'shots': [], 'videos': {}, 'fist': None, 'checks': {}, 'load': []}
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print('http.server PID', srv.pid, flush=True); time.sleep(1.5)

def shot(pg, name):
    p = os.path.join(OUT, name); pg.screenshot(path=p); rep['shots'].append(p); print('캡처', name, flush=True)

def click(pg, sel):
    pg.locator(sel).first.click(); pg.wait_for_timeout(350)

def encode(tmp, mp4, n):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, '%05d.jpg'), '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22',
                    '-vf', 'scale=960:540:out_range=tv,format=yuv420p', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], check=True)
    pr = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,pix_fmt:format=duration,size', '-of', 'json', mp4], capture_output=True, text=True)
    info = json.loads(pr.stdout)
    order = []
    with open(mp4, 'rb') as f:
        while True:
            h = f.read(8)
            if len(h) < 8: break
            sz = int.from_bytes(h[:4], 'big'); typ = h[4:8].decode('latin1'); order.append(typ)
            if sz == 1: sz = int.from_bytes(f.read(8), 'big'); f.seek(sz - 16, 1)
            elif sz < 8: break
            else: f.seek(sz - 8, 1)
    return {'mp4': mp4, 'frames': n, 'sec': round(float(info['format']['duration']), 2), 'bytes': int(info['format']['size']),
            'streams': [(s.get('codec_type'), s.get('codec_name'), s.get('pix_fmt')) for s in info['streams']],
            'boxes': order, 'moov_before_mdat': ('moov' in order and 'mdat' in order and order.index('moov') < order.index('mdat'))}

try:
    with sync_playwright() as pw:
        rep['load'].append(wait_load('시작'))
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.add_init_script(MUTE + "window.LABVS_PLATFORM1211='android';window.LABVS_FOUND1211=40;")   # 안드로이드판 표시(게임이 주소값을 지워서 변수로)
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
        rep['http404'] = []; pg.on('response', lambda r: rep['http404'].append(r.url[:200]) if r.status == 404 else None)
        pg.on('console', lambda m: rep['console_errors'].append(m.text[:300]) if m.type == 'error' else None)
        q = '?test=labvs_android&test=labvs_found=40&p=%d' % int(time.time())
        pg.goto(f'http://127.0.0.1:{PORT}/index_ko.html{q}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
        rep['checks']['loaded'] = pg.evaluate("()=>({labvs:!!window.LabVs1211,sim:!!window.LabVsSim1211,txt:!!window.LABVS_TXT1211,bActions:typeof bActions==='function'&&!!bActions.__lv1211,G:typeof G!=='undefined'&&!!(G&&G.p)})")
        # 병영 단추: 게임이 차려져 있으면 bActions('barracks') 목록 끝에 붙는지
        rep['checks']['barracks_btn'] = pg.evaluate("""()=>{try{if(typeof G==='undefined'||!G||!G.cities)return 'G 없음(타이틀 화면) — 감싸기만 확인';const c=Object.values(G.cities)[0];const A=bActions('barracks',c);return A.map(a=>a.l).slice(-3);}catch(e){return 'err '+e;}}""")

        if WHICH in ('all', 'fist'):
            # 격투: 같은 시드 두 번 → 같은 결과(브라우저, 자동 대 자동, 수동 진행)
            res = []
            for k in range(3):
                seed = 1211 if k < 2 else 999
                pg.evaluate("""(sd)=>{try{localStorage.setItem('fist1211_help','1')}catch(e){};window.RATING1211='teen';const s=Minigame1207.session({title:'fist'});window.__fs=s;
                  Fist1211.play(s,{auto:true,help:false,grade:3,seed:sd,oppName:'시험',str:50,job:'',meHeight:175,oppHeight:175,meWeight:70,oppWeight:70}).then(()=>{});__fist1211.dbg.manual(true);return 1}""", seed)
                pg.wait_for_timeout(300)
                for _ in range(80):
                    if pg.evaluate("()=>{for(let i=0;i<10&&!__fist1211.dbg.done();i++)__fist1211.dbg.adv(60);return __fist1211.dbg.done()}"): break
                st = pg.evaluate("()=>{const S=__fist1211.S;return {seed:S.seed,frame:S.frame,rounds:S.rounds,me:[__fist1211.me.hp,__fist1211.me.wins],opp:[__fist1211.opp.hp,__fist1211.opp.wins],log:S.log.map(n=>n.frame+':'+n.key).join(',')}}")
                pg.evaluate("()=>{try{__fs.close()}catch(e){}}"); pg.wait_for_timeout(200)
                res.append(st)
            rep['fist'] = {'same_seed_same': json.dumps(res[0], sort_keys=True) == json.dumps(res[1], sort_keys=True), 'diff_seed_diff': json.dumps(res[0], sort_keys=True) != json.dumps(res[2], sort_keys=True), 'runs': res}
            print('fist', rep['fist']['same_seed_same'], rep['fist']['diff_seed_diff'], flush=True)

        if WHICH in ('all', 'game', 'shots'):   # 새 게임부터(실제 길: 게임 안 병영 — 타이틀 화면 없음)
            # 새 게임을 차려 병영 행동 목록 끝에 「전투실험실 대전」이 붙는지
            rep['checks']['game'] = pg.evaluate("""()=>{try{startGame();}catch(e){return 'startGame err '+e;}
              try{const c=G.cities[G.p.loc]||Object.values(G.cities).find(x=>x.owner==='player')||Object.values(G.cities)[0];const A=bActions('barracks',c);const last=A[A.length-1];
              return {city:c.name||c.id,n:A.length,tail:A.slice(-3).map(a=>a.l),hasBtn:A.filter(a=>a.lv1211).length,outer:!!bActions.__lv1211};}catch(e){return 'err '+e;}}""")
            print('game', rep['checks']['game'], flush=True)
            rep['checks']['title_after_start'] = pg.evaluate("()=>{const t=document.getElementById('title');if(!t)return 'none';const v=getComputedStyle(t).display!=='none'&&t.offsetParent!==null;if(v)t.style.display='none';return v?'visible->hidden(test)':'hidden';}")
            pg.wait_for_timeout(1500)
            rep['checks']['intro_video_hidden'] = pg.evaluate("()=>{let n=0;document.querySelectorAll('video').forEach(v=>{if(v.offsetParent!==null||getComputedStyle(v).position==='fixed'){try{v.pause()}catch(e){}v.style.display='none';n++;}});return n;}")   # 새 게임 시작 영상(시험에서만 가림 — 실제 사용자는 영상 뒤 병영에서 누름)
            pg.evaluate("""()=>{try{const c=G.cities[G.p.loc]||Object.values(G.cities)[0];const b=bActions('barracks',c).find(a=>a.lv1211);localStorage.removeItem('labvs1211_fakepay');b.fn();}catch(e){}}""")
            pg.wait_for_timeout(2500)
            rep['checks']['top19'] = pg.evaluate("()=>{const f=e=>e?(e.tagName+'#'+e.id+'.'+String(e.className).slice(0,40)+' z'+getComputedStyle(e).zIndex+' bg'+getComputedStyle(e).backgroundColor+' op'+getComputedStyle(e).opacity):'-';const m=document.querySelector('.lv-modal');return {center:f(document.elementFromPoint(640,360)),corner:f(document.elementFromPoint(20,20)),modal:m?f(m)+' txt:'+m.innerText.slice(0,60):'none',root:f(document.getElementById('labvs1211'))};}")
            print('top19', rep['checks']['top19'], flush=True)
            shot(pg, '19_병영단추로_열기_자격안내.png')
            pg.evaluate("()=>{document.querySelectorAll('.lv-modal').forEach(m=>m.remove());try{LabVs1211.close()}catch(e){}}")

        if WHICH in ('all', 'shots'):
            rep['load'].append(wait_load('캡처'))
            pg.evaluate("()=>{['labvs1211','labvs1211_fakepay','labvs1211_rp'].forEach(k=>localStorage.removeItem(k));}")
            pg.evaluate("()=>{LabVs1211.open()}"); pg.wait_for_timeout(600)
            shot(pg, '01_자격없음_안내.png'); click(pg, '.lv-modal button.main')
            shot(pg, '02_시험용_가짜결제.png'); click(pg, '.lv-modal button.main'); pg.wait_for_timeout(400)
            shot(pg, '03_모드고르기_균형전_속도.png'); click(pg, '.lv-card[data-m=collapse]'); shot(pg, '04_모드고르기_붕괴전.png'); click(pg, '.lv-card[data-m=balance]')
            click(pg, '[data-a=go]'); pg.wait_for_timeout(400); shot(pg, '05_대기실_공지.png'); click(pg, '.lv-modal button.main'); shot(pg, '06_대기실.png')
            click(pg, '[data-a=human]'); pg.wait_for_timeout(12500); shot(pg, '07_짝짓기_같은등급.png')
            pg.wait_for_timeout(19000); shot(pg, '08_30초_AI제안.png'); click(pg, '.lv-modal button:not(.main):not([data-lv])')   # 계속 기다리기
            pg.wait_for_timeout(10500); shot(pg, '09_가짜상대_편성30초.png')
            rep['checks']['fake_found'] = pg.evaluate("()=>({phase:LabVs1211.dbg.phase,opp:LabVs1211.dbg.st.opp})")
            click(pg, '[data-a=quit]'); shot(pg, '10_기권확인.png'); click(pg, '.lv-modal button.main'); pg.wait_for_timeout(400); shot(pg, '11_기권결과.png')
            click(pg, '[data-a=again]'); pg.wait_for_timeout(400); click(pg, '[data-a=ai]'); pg.wait_for_timeout(300)
            click(pg, '.lv-modal [data-lv="2"]'); shot(pg, '12_AI고르기_고수.png'); click(pg, '.lv-modal button.main'); pg.wait_for_timeout(500)
            for i in range(3): click(pg, '[data-d="5"][data-i="2"]')
            for i in range(3): click(pg, '[data-d="-5"][data-i="0"]')
            click(pg, '[data-f="6"]'); shot(pg, '13_AI_편성30초.png')
            click(pg, '[data-a=ready]'); pg.wait_for_timeout(1200); shot(pg, '14_둘다준비_3초.png'); pg.wait_for_timeout(2600)
            pg.wait_for_timeout(6000); shot(pg, '15_전투_시작.png')
            click(pg, '[data-o=adv]'); pg.wait_for_timeout(8000); shot(pg, '16_전투_맞붙음.png')
            pg.evaluate("()=>{LabVs1211.dbg.manual(true);for(let i=0;i<400&&!LabVs1211.dbg.sim.done;i++)LabVs1211.dbg.adv(30);LabVs1211.dbg.end();}"); pg.wait_for_timeout(500)
            shot(pg, '17_결과_AI판_절반.png')
            rep['checks']['ai_result'] = pg.evaluate("()=>LabVs1211.dbg.st.lastResult")
            # 하루 5판 뒤: 연습 기록
            pg.evaluate("()=>{const R=LabVs1211.Rank,d=R.load();d.aiDay={d:new Date(Date.now()+9*3600e3).toISOString().slice(0,10),n:5};R.save(d);LabVs1211.dbg.manual(true);LabVs1211.dbg.quick({mode:'balance',ai:0,meAi:1,seed:55});for(let i=0;i<400&&!LabVs1211.dbg.sim.done;i++)LabVs1211.dbg.adv(30);LabVs1211.dbg.end();}")
            pg.wait_for_timeout(500); shot(pg, '18_결과_6판째_연습기록.png')
            rep['checks']['practice'] = pg.evaluate("()=>LabVs1211.dbg.st.lastResult.rk")
            pg.evaluate("()=>{LabVs1211.close()}")

        if WHICH in ('all', 'video'):
            # 2차(12/11): 0.7배속·1배속 각 1판. 우리 편은 사람처럼 진형 바꾸기·호령을 계획대로 누르고(아래 PLAN), 상대는 고수 AI(진형 바꾸기·호령을 스스로 씀)
            PLAN = [[0.3, 'form', 5], [0.3, 'order', 'adv'], [14, 'rally', None], [22, 'form', 2], [27, 'rally', None], [40, 'form', 1], [41, 'rally', None], [55, 'form', 9], [56, 'rally', None], [70, 'rally', None], [72, 'form', 5], [84, 'rally', None], [98, 'rally', None]]
            MV = {'pow': 1.3, 'job': 1.15, 'tong': 72, 'mu': 64, 'hpS': 1, 'kt': {'horse': True, 'paper': True, 'shield': True, 'warcry': False, 'hbow': False, 'mounted': True, 'ram': False}, 'comp': [36, 24, 30, 36, 24]}
            VIDS = [   # (이름, 모드, 시드, 속도, 붕괴전 값, 노드에서 미리 본 끝 걸음·확인값)
                ('1배속_균형전', 'balance', 121201, 1, None, 2246, 3040754663),
                ('0.7배속_붕괴전', 'collapse', 121308, 0.7, MV, 2263, 572241438)]
            for tag, mode, seed, speed, mv, end_step, end_hash in VIDS:
                rep['load'].append(wait_load('영상 ' + tag))
                pg.evaluate("()=>{['labvs1211'].forEach(k=>localStorage.removeItem(k));}")
                info = pg.evaluate("""(a)=>{LabVs1211.dbg.manual(true);const s=LabVs1211.dbg.quick({mode:a[0],ai:2,seed:a[1],speed:a[2],mv:a[3],comp:a[3]?null:[30,30,30,30,30],form:0});return {seed:s.seed,mode:s.mode,speed:LabVs1211.dbg.st.cfg.speed,sides:s.sides.map(x=>({comp:x.comp,form:x.form,pow:x.pow,job:x.job,tong:x.tong,mu:x.mu,kt:Object.keys(x.kt).filter(k=>x.kt[k]),ai:x.ai}))}}""", [mode, seed, speed, mv])
                pg.wait_for_timeout(300)
                tmp = os.path.join(OUT, '_f_' + mode); shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
                plan = [(round(p[0] * 30), p[1], p[2]) for p in PLAN]; k = 0; i = 0; zshot = None; zstep = end_step - 20 * 30
                while i < 30 * 600:
                    st = pg.evaluate("()=>LabVs1211.dbg.sim.done?-1:LabVs1211.dbg.sim.step")
                    if st < 0: break
                    while k < len(plan) and plan[k][0] <= st:
                        if plan[k][0] == st: pg.evaluate("(a)=>LabVs1211.dbg.input(0,a[0],a[1])", [plan[k][1], plan[k][2]])
                        k += 1
                    if zshot is None and st >= zstep:   # 끝나기 20초 전 장면 4배 확대
                        zshot = '%s_끝20초전_4배확대.png' % tag; u = pg.evaluate("()=>LabVs1211.dbg.zoom(4,1280,0.95)")
                        open(os.path.join(OUT, zshot.replace('.png', '.jpg')), 'wb').write(base64.b64decode(u.split(',', 1)[1])); zshot = zshot.replace('.png', '.jpg'); print('확대', zshot, st, flush=True)
                    u = pg.evaluate("()=>LabVs1211.dbg.vframe(960,0.85)")
                    open(os.path.join(tmp, '%05d.jpg' % i), 'wb').write(base64.b64decode(u.split(',', 1)[1])); i += 1
                    if i % 900 == 0: print(tag, i, flush=True)
                u = pg.evaluate("()=>LabVs1211.dbg.frame(960,0.85)")
                for kk in range(60): open(os.path.join(tmp, '%05d.jpg' % i), 'wb').write(base64.b64decode(u.split(',', 1)[1])); i += 1   # 끝 장면 2초
                r = pg.evaluate("()=>{const S=LabVs1211.dbg.sim,r=S.result;const c=(k,sd)=>S.ev.filter(e=>e.k===k&&e.side===sd).length;r.skills={form:[c('form',0),c('form',1)],rally:[c('rally',0),c('rally',1)],lead:S.ev.filter(e=>e.k==='lead').length,inputs0:S.inputs.filter(e=>e.side===0).length};LabVs1211.dbg.end();return r}")
                pg.wait_for_timeout(500)
                rtag = '승리' if r['win'] == 0 else '패배' if r['win'] == 1 else '무승부'
                shot(pg, '결과창_%s_%s.png' % (rtag, tag))
                r['why_text'] = pg.evaluate("()=>[...document.querySelectorAll('#labvs1211 .lv-box div')].map(d=>d.textContent).slice(0,4)")
                name = '대전2차_%s_%s.mp4' % (tag, rtag)
                v = encode(tmp, os.path.join(OUT, name), i)
                for qd in (1, 2, 3, 4):
                    kq = max(0, (i - 60) * qd // 5 - 1); shutil.copy(os.path.join(tmp, '%05d.jpg' % kq), os.path.join(OUT, '%s_장면%d.jpg' % (tag, qd)))
                shutil.rmtree(tmp)
                v['setup'] = info; v['result'] = r; v['zoom'] = zshot; v['same_as_node'] = (r['step'] == end_step and r['hash'] == end_hash); rep['videos'][tag] = v
                print(tag, json.dumps({kk: v[kk] for kk in ('sec', 'bytes', 'streams', 'moov_before_mdat', 'same_as_node')}, ensure_ascii=False), r, flush=True)
                pg.evaluate("()=>{LabVs1211.close()}")
        if WHICH in ('zoom',):
            # 3차(12/11): 우리 편 옷 틴트 확인 — 끝나기 20초 전 4배 확대 2장(균형전 1배속 · 붕괴전 0.7배속). 계산은 1211b(원래 전투 계산)
            PLAN = [[0.3, 'form', 5], [0.3, 'order', 'adv'], [14, 'rally', None], [22, 'form', 2], [27, 'rally', None], [40, 'form', 1], [41, 'rally', None], [55, 'form', 9], [56, 'rally', None], [70, 'rally', None], [72, 'form', 5], [84, 'rally', None], [98, 'rally', None]]
            MV = {'pow': 1.3, 'job': 1.15, 'tong': 72, 'mu': 64, 'hpS': 1, 'kt': {'horse': True, 'paper': True, 'shield': True, 'warcry': False, 'hbow': False, 'mounted': True, 'ram': False}, 'comp': [36, 24, 30, 36, 24]}
            rep['zoom'] = []
            for tag, mode, seed, speed, mv in (('1배속_균형전', 'balance', 121201, 1, None), ('0.7배속_붕괴전', 'collapse', 121308, 0.7, MV)):
                rep['load'].append(wait_load('확대 ' + tag))
                js = """(a)=>{const D=LabVs1211.dbg,P=a[4];D.manual(true);const go=(stop)=>{D.quick({mode:a[0],ai:2,seed:a[1],speed:a[2],mv:a[3],comp:a[3]?null:[30,30,30,30,30],form:0});let k=0;
                  while(!D.sim.done&&D.sim.step<stop){while(k<P.length&&Math.round(P[k][0]*30)===D.sim.step){D.input(0,P[k][1],P[k][2]);k++;}D.adv(1);}return D.sim;};
                  const s1=go(1e9),end=s1.step,res=JSON.parse(JSON.stringify(s1.result));return {end,res};}"""
                info = pg.evaluate(js, [mode, seed, speed, mv, PLAN])
                # 가장 많이 맞붙은 때(15걸음마다 3m 안에 적이 있는 병사 수가 가장 많은 걸음)를 찾음
                js2 = js.replace("const s1=go(1e9),end=s1.step,res=JSON.parse(JSON.stringify(s1.result));return {end,res};", "D.quick({mode:a[0],ai:2,seed:a[1],speed:a[2],mv:a[3],comp:a[3]?null:[30,30,30,30,30],form:0});let k=0,best=0,bs=0;while(!D.sim.done){while(k<P.length&&Math.round(P[k][0]*30)===D.sim.step){D.input(0,P[k][1],P[k][2]);k++;}D.adv(1);if(D.sim.step%15===0){let c=0;const U=D.sim.U.filter(u=>u.alive);for(const u of U){if(u.side!==0)continue;for(const v of U)if(v.side===1&&(u.x-v.x)**2+(u.y-v.y)**2<9){c++;break;}}if(c>best){best=c;bs=D.sim.step;}}}return {clash:bs,close:best};")
                info.update(pg.evaluate(js2, [mode, seed, speed, mv, PLAN]))
                for kind, stop in (('맞붙음', info['clash']), ('끝20초전', info['end'] - 600)):
                    pg.evaluate(js.replace("const s1=go(1e9),end=s1.step,res=JSON.parse(JSON.stringify(s1.result));return {end,res};", "go(a[5]);return 1;"), [mode, seed, speed, mv, PLAN, stop])
                    u = pg.evaluate("()=>LabVs1211.dbg.zoom(4,1280,0.95)")
                    name = '%s_%s_4배확대_틴트.jpg' % (tag, kind)
                    open(os.path.join(OUT, name), 'wb').write(base64.b64decode(u.split(',', 1)[1])); rep['shots'].append(name)
                    info[kind] = name
                rep['zoom'].append(info); print('확대', tag, json.dumps(info, ensure_ascii=False)[:400], flush=True)
                pg.evaluate("()=>{LabVs1211.close()}")
        b.close(); print('크롬 닫음', flush=True)
finally:
    srv.terminate(); print('http.server 끔', srv.pid, flush=True)
json.dump(rep, open(os.path.join(OUT, 'labvs_report_%s.json' % WHICH), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
print('page_errors', rep['page_errors'][:6]); print('console_errors', rep['console_errors'][:6])
