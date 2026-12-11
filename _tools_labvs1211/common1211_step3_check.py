# 공통 시스템 코딩 1차 3단계 — 브라우저 확인(헤드리스 크롬 한 창, 소리 0, CPU·메모리 80% 규칙)
# E6: 같은 시드 두 번 = 같은 결과(히트스톱 포함) · 궤적 3색 캡처 / E1·E2·E4: labvs 편성·AI 이름·정해진 문구 캡처
# python -I common1211_step3_check.py [e6|lab|all]
import os, sys, json, time, base64, subprocess, datetime
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211\공통시스템1_캡처'; os.makedirs(OUT, exist_ok=True)
ROOT = r'D:\ai game\web'; PORT = 8794
WHICH = sys.argv[1] if len(sys.argv) > 1 else 'all'
MUTE = "window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};"

def load():
    r = subprocess.run(['powershell', '-NoProfile', '-Command', "$c=(Get-CimInstance Win32_Processor|Measure-Object -Property LoadPercentage -Average).Average;$o=Get-CimInstance Win32_OperatingSystem;$m=100-($o.FreePhysicalMemory/$o.TotalVisibleMemorySize*100);\"$c $m\""], capture_output=True, text=True)
    try: c, m = [float(x) for x in r.stdout.split()]
    except Exception: c, m = 0.0, 0.0
    return c, m
h = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).hour
if 2 <= h < 4: print('02~04시 KST — 안 함'); sys.exit(2)
c, m = load()
if c > 80 or m > 80: print(f'CPU {c}% MEM {m}% — 80% 넘음, 안 함'); sys.exit(3)

rep = {'load': [c, m], 'page_errors': [], 'checks': {}, 'shots': []}
def save_url(u, name):
    p = os.path.join(OUT, name); open(p, 'wb').write(base64.b64decode(u.split(',', 1)[1])); rep['shots'].append(name); print('캡처', name, flush=True)
def shot(pg, name):
    pg.screenshot(path=os.path.join(OUT, name)); rep['shots'].append(name); print('캡처', name, flush=True)
def ev(pg, k, js, arg=None):
    try: rep['checks'][k] = pg.evaluate(js, arg) if arg is not None else pg.evaluate(js)
    except Exception as e: rep['checks'][k] = 'ERR ' + str(e)[:300]
    print(k, json.dumps(rep['checks'][k], ensure_ascii=False)[:600], flush=True)
    return rep['checks'][k]

FIST_START = """(sd)=>{try{localStorage.setItem('fist1211_help','1')}catch(e){};window.RATING1211='teen';const s=Minigame1207.session({title:'fist'});
Fist1211.play(s,{auto:true,help:false,grade:3,seed:sd,oppName:'시험',str:50,job:'',meHeight:175,oppHeight:175,meWeight:70,oppWeight:70}).then(()=>{});__fist1211.dbg.manual(true);return 1}"""
# 궤적이 새로 생긴 걸음까지 진행(kind 없으면 끝까지). 돌려주는 값: 찾음 여부
FIST_TO = """(kinds)=>{const F=__fist1211;for(let i=0;i<60*400;i++){if(F.dbg.done())return null;F.dbg.adv(1);if(kinds){const e=F.S.fx.find(e=>e.k==='trail'&&kinds.indexOf(e.kind)>=0&&e.t<=0.05);if(e)return e.kind;}}return null}"""
FIST_STATE = """()=>{const F=__fist1211,S=F.S;return {seed:S.seed,frame:S.frame,rounds:S.rounds,me:[F.me.hp,F.me.wins],opp:[F.opp.hp,F.opp.wins],hitstops:S.hitstops||0,trails:S.trails||null,log:(S.log||[]).map(n=>n.frame+':'+n.key).join(',')}}"""

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.add_init_script(MUTE)
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
        pg.goto(f'http://127.0.0.1:{PORT}/index_ko.html?test=labvs_android&test=labvs_pay&p={int(time.time())}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
        pg.evaluate("()=>{try{startGame()}catch(e){}}"); pg.wait_for_timeout(1000)
        if WHICH in ('e6', 'all'):
            runs = []
            for k in range(2):
                pg.evaluate(FIST_START, 20261211); pg.wait_for_timeout(600)
                if k == 0:
                    names = {'hit': '10_E6_궤적_타격_붉은.png', 'grab': '11_E6_궤적_잡기_노란.png', 'parry': '12_E6_궤적_흘리기_푸른.png'}
                    while names:
                        got = pg.evaluate(FIST_TO, list(names.keys()))
                        if not got: break
                        rep['checks']['trail_' + got] = True
                        save_url(pg.evaluate("()=>__fist1211.dbg.adv(0,1280,0.92)"), names.pop(got))
                pg.evaluate(FIST_TO, None)
                runs.append(ev(pg, 'fist_run%d' % k, FIST_STATE))
                pg.evaluate("()=>{const c=document.querySelector('#mg1207 button, .mg-close');}")
            rep['checks']['fist_same_seed_same'] = runs[0] == runs[1]
            rep['checks']['fist_hitstop_used'] = isinstance(runs[0], dict) and runs[0].get('hitstops', 0) > 0
            print('same', rep['checks']['fist_same_seed_same'], 'hitstops', runs[0].get('hitstops') if isinstance(runs[0], dict) else None, flush=True)
        if WHICH in ('lab', 'all') and os.path.exists(os.path.join(ROOT, 'taunt1211_txt.js')):
            pg.goto(f'http://127.0.0.1:{PORT}/index_ko.html?test=labvs_android&test=labvs_pay&p={int(time.time())}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
            pg.evaluate("()=>{try{startGame()}catch(e){}LabVs1211.open()}"); pg.wait_for_timeout(1200)
            pg.evaluate("()=>{document.querySelectorAll('.lv-modal button.main').forEach(b=>b.click())}"); pg.wait_for_timeout(400)
            # E2 AI 이름(고르기 창)
            pg.evaluate("()=>{LabVs1211.dbg.lobby();document.querySelectorAll('.lv-modal button.main').forEach(b=>b.click());return 1}"); pg.wait_for_timeout(500)
            pg.evaluate("()=>document.querySelector('#labvs1211 [data-a=ai]').click()"); pg.wait_for_timeout(500)
            ev(pg, 'e2_ai_pick', "()=>[...document.querySelectorAll('.lv-modal [data-lv]')].map(b=>b.textContent)")
            shot(pg, '13_E2_AI이름_고르기.png')
            pg.evaluate("()=>document.querySelector('.lv-modal [data-lv=\"2\"]').click()"); pg.wait_for_timeout(200)
            pg.evaluate("()=>document.querySelector('.lv-modal button[data-k=go]').click()"); pg.wait_for_timeout(700)
            # E1 편성: 프리셋 · 대기 모션 · 15초 실루엣 · 10초 북(빛 박동)
            ev(pg, 'e1_prep', "()=>({phase:LabVs1211.dbg.phase,presets:[...document.querySelectorAll('#labvs1211 [data-ps]')].map(b=>b.textContent),sil:LabVs1211.dbg.prep.sil||0})")
            pg.evaluate("()=>{const P=LabVs1211.dbg.prep;P.t0=Date.now()-14000;}"); pg.wait_for_timeout(500)
            ev(pg, 'e1_before15', "()=>({sil:LabVs1211.dbg.prep.silRows||0,known:!!LabVs1211.dbg.prep.oppFront})")
            shot(pg, '14_E1_편성_프리셋_실루엣전.png')
            pg.evaluate("()=>{const P=LabVs1211.dbg.prep;P.t0=Date.now()-15200;}"); pg.wait_for_timeout(500)
            ev(pg, 'e1_at15', "()=>({silRows:LabVs1211.dbg.prep.silRows||0,known:!!LabVs1211.dbg.prep.oppFront,n:(LabVs1211.dbg.prep.oppFront||[]).length,ys:[...new Set((LabVs1211.dbg.prep.oppFront||[]).map(u=>Math.round(u.y)))]})")
            shot(pg, '15_E1_15초_상대앞줄_실루엣.png')
            pg.evaluate("()=>{const P=LabVs1211.dbg.prep;P.t0=Date.now()-24000;}"); pg.wait_for_timeout(700)
            ev(pg, 'e1_drum', "()=>({drum:LabVs1211.dbg.prep.drumN||0})")
            shot(pg, '16_E1_남은6초_북박동.png')
            # E4 정해진 문구(전투 중)
            pg.evaluate("()=>{LabVs1211.dbg.manual(true);const P=LabVs1211.dbg.prep;P.t0=Date.now()-31000;LabVs1211.dbg.prepTick()}"); pg.wait_for_timeout(500)
            pg.evaluate("()=>LabVs1211.dbg.adv(300)"); pg.wait_for_timeout(200)
            pg.evaluate("()=>{const b=document.querySelector('#labvs1211 [data-a=taunt]');if(b)b.click()}"); pg.wait_for_timeout(300)
            ev(pg, 'e4_list', "()=>[...document.querySelectorAll('.lv-modal [data-tn]')].map(b=>b.textContent)")
            shot(pg, '17_E4_정해진문구_고르기.png')
            pg.evaluate("()=>{const b=document.querySelector('.lv-modal [data-tn=\"1\"]');if(b)b.click()}"); pg.wait_for_timeout(300)
            pg.evaluate("()=>LabVs1211.dbg.adv(10)"); pg.wait_for_timeout(200)
            ev(pg, 'e4_sent', "()=>({taunts:LabVs1211.dbg.st.taunts,simInputsTaunt:LabVs1211.dbg.sim.inputs.filter(e=>e.k==='taunt').length,cool:LabVs1211.dbg.taunt(0,2)})")
            shot(pg, '18_E4_정해진문구_말풍선.png')
        b.close()
finally:
    srv.terminate()
json.dump(rep, open(os.path.join(OUT, 'common1211_step3_check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('page_errors', len(rep['page_errors']), rep['page_errors'][:3])
