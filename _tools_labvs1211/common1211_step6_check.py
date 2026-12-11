# 공통 시스템 코딩 1차 6단계 — 대국 5종 멀티 틀 브라우저 확인(헤드리스 크롬 하나, 탭 둘 = 같은 기기 두 창, 소리 0, CPU·메모리 80% 규칙, 02~04시 KST 안 함)
# python -I common1211_step6_check.py
#  A 체스: 창 1 = 가짜 서버 주인 + 나(playGame, 시계), 창 2 = 상대(BroadcastChannel, 시드 AI 중수) → 돌 던지기 → 두 창 판 같음 · 수 기록 재생 = 같은 판
#  B 오목 시간 6초(시험용) — 한 수 두고 기다림 → 시간패 화면 · 재생 같은 결과
#  C 브라우저에서 시드 AI 고수 같은 수 · 한 수 생각 시간(5종)
import os, sys, json, time, subprocess, datetime
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211\공통시스템1_캡처'; os.makedirs(OUT, exist_ok=True)
ROOT = r'D:\ai game\web'
PORT = 8787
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
def shot(pg, name):
    pg.screenshot(path=os.path.join(OUT, name)); rep['shots'].append(name); print('캡처', name, flush=True)
def ev(pg, k, js, arg=None):
    try: rep['checks'][k] = pg.evaluate(js, arg) if arg is not None else pg.evaluate(js)
    except Exception as e: rep['checks'][k] = 'ERR ' + str(e)[:300]
    print(k, json.dumps(rep['checks'][k], ensure_ascii=False)[:600], flush=True)
    return rep['checks'][k]

# 창 2: 상대(채널 손님, 시드 AI) — 모든 수를 받아 자기 판도 따라 둠
OPP = """()=>{const c=BoardMp1211.joinChannel('bm-chess',1),g=Board1207.ENGINES.chess;let st=g.init(),n=0;window.__b={moves:0,end:null,key:null};
c.on(d=>{if(d.t!=='ev')return;if(d.k==='move'){st=g.play(st,d.m);n++;window.__b.moves=n;window.__b.key=BoardMp1211.stKey(st);
  if(st.turn===1&&g.result(st)===null){const m=Board1207.aiMoveSeeded('chess',st,2,4242,n);setTimeout(()=>c.submit(m).then(r=>{if(!r.ok)window.__b.rej=r.err}),300)}}
  if(d.k==='end')window.__b.end={winner:d.winner,reason:d.reason};});return 1}"""
# 창 1: 방 + 나
HOST = """(o)=>{const BM=BoardMp1211,M=Minigame1207;const room=BM.createRoom(o.key,o.tc?{tc:o.tc}:{});window.__room=room;
if(o.channel)window.__host=BM.hostChannel(room,o.channel);if(o.ai)BM.seatAI(room,1,o.ai.lv,o.ai.seed,o.ai.ms);room.start();
const s=M.session({title:M.L('bm_title')+' · '+M.L(o.key==='chess'?'g_chess':'g_omok')});window.__s=s;window.__bmr=null;
const tc=document.createElement('div');tc.className='bm-tc';tc.style.cssText='font-size:14px;font-weight:700;margin:2px 0';tc.textContent=M.L('bm_tc_'+o.key)+' · '+M.L('bm_rule');s.body.appendChild(tc);
Board1207.playGame(s,o.key,2,0,null,BM.mpForRoom(room)).then(r=>{window.__bmr=r||{none:1};
  const d=document.createElement('div');d.className='bm-res';d.style.cssText='font-size:20px;font-weight:700;text-align:center;margin:8px 0;color:#7a2a1a';d.textContent=M.L(BM.resultKey(room.rec.result,0,o.key));s.body.appendChild(d);});return 1}"""
# 내 수: 시드 AI 하수가 고른 수를 판 칸 누르기로(사람 손 흉내)
HUMAN = """(o)=>{const room=window.__room,st=room.state(),g=Board1207.ENGINES[o.key];if(room.rec.result)return 'over';if(st.turn!==0)return 'wait';
const m=Board1207.aiMoveSeeded(o.key,st,0,7,room.rec.moves.length);const cell=i=>document.querySelector('.mg1207 .bg1207-cell[data-i="'+i+'"]');
if(typeof m==='object'&&m&&'f' in m){const a=cell(m.f),b=cell(m.t);if(!a||!b)return 'nocell';a.click();cell(m.t).click();}else{const a=cell(m);if(!a)return 'nocell';a.click();}
return 'moved '+room.rec.moves.length}"""
CHECK = """()=>{const room=window.__room,BM=BoardMp1211,rp=BM.replay(JSON.parse(JSON.stringify(room.rec)));
return {moves:room.rec.moves.length,result:room.rec.result,replayOk:rp.ok,replaySame:rp.ok&&rp.key===BM.stKey(room.state())&&JSON.stringify(rp.result)===JSON.stringify(room.rec.result),
  clock:document.querySelector('.mg1207 .bg1207-clock')&&document.querySelector('.mg1207 .bg1207-clock').textContent,res:document.querySelector('.mg1207 .bm-res')&&document.querySelector('.mg1207 .bm-res').textContent,
  flags:room.flags.length,recBytes:JSON.stringify(room.rec).length,bmr:window.__bmr&&{result:window.__bmr.result,reason:window.__bmr.reason},key:BM.stKey(room.state())}}"""
UI = """()=>{const q=s=>document.querySelector('.mg1207 '+s);const top=q('.bg1207-clock').parentNode,ins=top.nextElementSibling,fs=e=>e?parseFloat(getComputedStyle(e).fontSize):null;
const r=q('.bg1207-resign'),rr=r.getBoundingClientRect(),box=document.querySelector('.mg1207').getBoundingClientRect();
return {top:fs(top),ins:fs(ins),clock:fs(q('.bg1207-clock')),resignFont:fs(r),resignH:Math.round(rr.height),resignLeftOfBox:Math.round(rr.left-box.left),resignInLeftHalf:rr.right<box.left+box.width/2,scale:+(top.getBoundingClientRect().height/top.offsetHeight).toFixed(3)}}"""
ASK = """()=>{const a=document.querySelector('.bg1207-ask');if(!a)return null;const no=a.querySelector('[data-bg=cancel]').getBoundingClientRect(),yes=a.querySelector('[data-bg=resign-yes]').getBoundingClientRect(),w=a.firstChild.getBoundingClientRect();
return {text:a.innerText.replace(/\\n+/g,' / '),cancelLeft:no.right<=yes.left,centered:Math.abs((w.left+w.right)/2-innerWidth/2)<40&&Math.abs((w.top+w.bottom)/2-innerHeight/2)<60,btnFont:parseFloat(getComputedStyle(a.querySelector('button')).fontSize)}}"""
CLK = """()=>{const c=document.querySelector('.mg1207 .bg1207-clock'),a=c.querySelector('.bg1207-ck0'),b=c.querySelector('.bg1207-ck1');return {text:c.textContent,font:parseFloat(getComputedStyle(c).fontSize),me:getComputedStyle(a).color,opp:getComputedStyle(b).color,meMs:Math.round(window.__room.clock.remaining(0))}}"""
SEED = """()=>{const out={};for(const k of ['omok','othello','janggi','chess','baduk']){const g=Board1207.ENGINES[k];let st=g.init();const t=[];let same=true;
  for(let n=0;n<(k==='baduk'?3:6)&&g.result(st)===null;n++){const t0=performance.now();const a=Board1207.aiMoveSeeded(k,st,3,31+st.turn,n);t.push(performance.now()-t0);const b=Board1207.aiMoveSeeded(k,st,3,31+st.turn,n);if(JSON.stringify(a)!==JSON.stringify(b))same=false;st=g.play(st,a);}
  out[k]={same,maxMs:Math.round(Math.max(...t))};}return out}"""

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}); ctx.add_init_script(MUTE)   # 한 크롬 · 한 문맥 · 탭 둘(BroadcastChannel 은 같은 문맥 안에서만)
        def page(lang='ko'):
            pg = ctx.new_page()
            pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
            pg.goto(f'http://127.0.0.1:{PORT}/index_{lang}.html?p={int(time.time())}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
            pg.evaluate("()=>{try{startGame()}catch(e){}}"); pg.wait_for_timeout(1000)
            pg.evaluate("()=>{const f=document.getElementById('film1123');if(f){const v=f.querySelector('video');if(v)v.pause();f.remove()}return 1}"); pg.wait_for_timeout(200)
            return pg
        # A 체스 두 창
        pa = page(); pb = page()
        ev(pa, 'mods', "()=>({bm:!!window.BoardMp1211,v:window.BoardMp1211&&BoardMp1211.v,seeded:!!(window.Board1207&&Board1207.aiMoveSeeded),txt:Minigame1207.L('bm_tc_chess')})")
        pb.evaluate(OPP)
        pa.bring_to_front()
        pa.evaluate(HOST, {'key': 'chess', 'channel': 'bm-chess'}); pa.wait_for_timeout(800)
        shot(pa, '39_대국멀티_체스_시작_시계.png')
        log = []
        for i in range(60):
            r = pa.evaluate(HUMAN, {'key': 'chess'}); log.append(r)
            if r == 'over': break
            pa.wait_for_timeout(700)
            if pa.evaluate("()=>window.__room.rec.moves.length") >= 24: break
        rep['checks']['human_log'] = log[-8:]
        pa.wait_for_timeout(1200); ev(pa, 'chess_mid', CHECK); shot(pa, '40_대국멀티_체스_중간_두창.png')
        pa.evaluate("()=>{document.querySelector('.mg1207 .bg1207-resign').click();return 1}"); pa.wait_for_timeout(400)
        ev(pa, 'ui_sizes', UI)
        ev(pa, 'ask', ASK); shot(pa, '43_대국멀티_체스_기권_확인창.png')
        pa.evaluate("()=>{document.querySelector('.bg1207-ask [data-bg=cancel]').click();return 1}"); pa.wait_for_timeout(300)
        ev(pa, 'ask_cancel', "()=>({open:!!document.querySelector('.bg1207-ask'),result:window.__room.rec.result})")
        pa.evaluate("()=>{document.querySelector('.mg1207 .bg1207-resign').click();return 1}"); pa.wait_for_timeout(300)
        pa.evaluate("()=>{document.querySelector('.bg1207-ask [data-bg=resign-yes]').click();return 1}"); pa.wait_for_timeout(1000)
        ev(pa, 'chess_end', CHECK); ev(pb, 'chess_opp_window', "()=>window.__b")
        a, bb = rep['checks']['chess_end'], rep['checks']['chess_opp_window']
        rep['checks']['two_windows_same_board'] = isinstance(a, dict) and isinstance(bb, dict) and a['key'] == bb['key'] and bb['end'] == a['result']
        print('two_windows_same_board', rep['checks']['two_windows_same_board'], flush=True)
        shot(pa, '41_대국멀티_체스_던짐_결과.png')
        pa.evaluate("()=>{window.__host.close();window.__s.close();return 1}"); pb.close()
        # B2 오목 시계 30초 아래 붉게(시험용 40초 시계)
        pa.evaluate(HOST, {'key': 'omok', 'tc': {'base': 40, 'inc': 0}, 'ai': {'lv': 1, 'seed': 5, 'ms': 200}}); pa.wait_for_timeout(500)
        pa.evaluate(HUMAN, {'key': 'omok'}); pa.wait_for_timeout(1500); pa.evaluate(HUMAN, {'key': 'omok'})
        pa.wait_for_function("()=>window.__room.clock.remaining(0)<27000", timeout=30000); pa.wait_for_timeout(300)
        ev(pa, 'omok_clock', CLK); shot(pa, '44_대국멀티_오목_시계_30초아래_붉게.png')
        pa.evaluate("()=>{window.__s.close();return 1}"); pa.wait_for_timeout(300)
        # B 오목 시간패(시험용 6초)
        pa.evaluate(HOST, {'key': 'omok', 'tc': {'base': 6, 'inc': 0}, 'ai': {'lv': 1, 'seed': 5, 'ms': 200}}); pa.wait_for_timeout(500)
        ev(pa, 'omok_first', HUMAN, {'key': 'omok'})
        pa.wait_for_function("()=>window.__bmr", timeout=30000); pa.wait_for_timeout(400)
        ev(pa, 'omok_time', CHECK); shot(pa, '42_대국멀티_오목_시간패.png')
        pa.evaluate("()=>{window.__s.close();return 1}")
        # C 시드 AI 같은 수 · 생각 시간(브라우저)
        ev(pa, 'seed_browser', SEED)
        pa.close(); ctx.close(); b.close()
finally:
    srv.terminate()
rep['checks']['page_errors_n'] = len(rep['page_errors'])
print('page_errors', len(rep['page_errors']), rep['page_errors'][:5])
json.dump(rep, open(os.path.join(OUT, 'common1211_step6_browser.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
