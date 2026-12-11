# 공통 시스템 코딩 1차 4단계 — D2 금지어 필터·신고 누적 / D1 무효+경고·확정 정지 브라우저 확인
# 헤드리스 크롬 한 창, 소리 0, CPU·메모리 80% 규칙, 02~04시 KST 안 함
# python -I common1211_step4_check.py
import os, sys, json, time, subprocess, datetime
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211\공통시스템1_캡처'; os.makedirs(OUT, exist_ok=True)
ROOT = r'D:\ai game\web'; PORT = 8793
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
CLOSE = "()=>{document.querySelectorAll('.lv-modal button.main').forEach(b=>b.click())}"
URL = f'http://127.0.0.1:{PORT}/index_ko.html?test=labvs_android&test=labvs_pay&p=' + str(int(time.time()))

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.add_init_script(MUTE)
        pg.add_init_script("try{localStorage.removeItem('chatmod1211');localStorage.removeItem('fair1211')}catch(e){}")
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
        pg.goto(URL, wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
        ev(pg, 'mods', "()=>({cf:!!window.ChatFilter1211,wf:!!window.WordFilter1211,fair:!!window.Fair1211,lv:LabVs1211.version})")
        pg.evaluate("()=>{try{startGame()}catch(e){}LabVs1211.open()}"); pg.wait_for_timeout(1200)
        pg.evaluate(CLOSE); pg.wait_for_timeout(400)
        # D2 대기실 대화: 걸린 말 → 안내 창 · 깨끗한 말 → 보임
        pg.evaluate("()=>{LabVs1211.dbg.lobby();return 1}"); pg.wait_for_timeout(600); pg.evaluate(CLOSE); pg.wait_for_timeout(300)
        pg.evaluate("()=>{const i=document.querySelector('#lv-chat-in');i.value='좋은 싸움이었소';document.querySelector('#labvs1211 [data-a=chat]').click();return 1}"); pg.wait_for_timeout(300)
        pg.evaluate("()=>{const i=document.querySelector('#lv-chat-in');i.value='씨 1 발 뭐야';document.querySelector('#labvs1211 [data-a=chat]').click();return 1}"); pg.wait_for_timeout(500)
        ev(pg, 'd2_blocked', "()=>({last:LabVs1211.dbg.st.chatLast,modal:(document.querySelector('.lv-modal')||{}).innerText||'',lines:[...document.querySelectorAll('#lv-chat > div')].map(d=>d.innerText)})")
        shot(pg, '20_D2_금지어_막힘.png')
        pg.evaluate(CLOSE); pg.wait_for_timeout(300)
        # 신고 단추(가짜 상대) → 신고 접수 창
        pg.evaluate("()=>{const r=document.querySelector('#lv-chat [data-rep]');if(r)r.click();return 1}"); pg.wait_for_timeout(400)
        ev(pg, 'd2_report', "()=>({modal:(document.querySelector('.lv-modal')||{}).innerText||'',n:JSON.parse(localStorage.getItem('chatmod1211')||'{}').fake7})")
        pg.evaluate(CLOSE); pg.wait_for_timeout(300)
        # 신고 누적: 내 계정을 서로 다른 3명이 신고 → 24시간 채팅 금지(대전은 됨)
        ev(pg, 'd2_mute', "()=>{const id=localStorage.getItem('acct1211');const M=ChatFilter1211.mod;M.report(id,'r1');M.report(id,'r1');const a=M.report(id,'r1');M.report(id,'r2');const b=M.report(id,'r3');return {sameAcct3:a,distinct3:b,muted:M.muted(id)}}")
        pg.evaluate("()=>{LabVs1211.dbg.lobby();return 1}"); pg.wait_for_timeout(600); pg.evaluate(CLOSE); pg.wait_for_timeout(300)
        ev(pg, 'd2_muted_ui', "()=>{const i=document.querySelector('#lv-chat-in');return {disabled:i.disabled,ph:i.placeholder,btn:document.querySelector('#labvs1211 [data-a=chat]').disabled,matchBtns:[...document.querySelectorAll('#labvs1211 [data-a]')].filter(b=>!b.disabled).map(b=>b.dataset.a)}}")
        shot(pg, '21_D2_신고누적_채팅금지.png')
        # D1 무효+경고: 무결성 fail 흉내로 한 판 → 결과 무효 · 경고 창 · 순위 점수 안 바뀜
        ev(pg, 'd1_before', "()=>({bal:LabVs1211.dbg.Rank.load().bal.elo,warn:Fair1211.log.count30()})")
        pg.evaluate("()=>{window.LABVS_INTEGRITY1211='fail';LabVs1211.dbg.manual(true);LabVs1211.dbg.quick({mode:'balance',ai:1,seed:1211});return 1}"); pg.wait_for_timeout(400)
        pg.evaluate("()=>{const s=LabVs1211.dbg.sim;for(let i=0;i<400&&!s.done;i++)LabVs1211.dbg.adv(30);return s.done}")
        pg.evaluate("()=>{if(LabVs1211.dbg.phase!=='result')LabVs1211.dbg.end();return 1}"); pg.wait_for_timeout(900)
        ev(pg, 'd1_void', "()=>({voided:LabVs1211.dbg.st.voided,modal:(document.querySelector('.lv-modal')||{}).innerText||'',bal:LabVs1211.dbg.Rank.load().bal.elo,warn:Fair1211.log.count30(),banned:Fair1211.log.banned(),replay:(()=>{const r=LabVs1211.dbg.lastReplay();return r&&{voided:r.voided,hash:!!r.hash}})()})")
        shot(pg, '19_D1_무효경고.png')
        pg.evaluate(CLOSE); pg.wait_for_timeout(400)
        ev(pg, 'd1_result_panel', "()=>(document.querySelector('#labvs1211')||{}).innerText||''")
        # 정상 판(무결성 통과)은 무효 아님
        pg.evaluate("()=>{window.LABVS_INTEGRITY1211=null;LabVs1211.dbg.quick({mode:'balance',ai:1,seed:1212});const s=LabVs1211.dbg.sim;for(let i=0;i<400&&!s.done;i++)LabVs1211.dbg.adv(30);return 1}")
        ev(pg, 'd1_clean', "()=>LabVs1211.dbg.fairCheck()")
        # D1 확정 정지(서버 재계산 어긋남 흉내) → 대전 들어가기 막힘 안내
        pg.evaluate("()=>{Fair1211.log.ban('server-recalc');LabVs1211.dbg.mode();return 1}"); pg.wait_for_timeout(500)
        pg.evaluate("()=>{document.querySelector('#labvs1211 [data-a=go]').click();return 1}"); pg.wait_for_timeout(500)
        ev(pg, 'd1_ban', "()=>({modal:(document.querySelector('.lv-modal')||{}).innerText||'',phase:LabVs1211.dbg.phase,banned:Fair1211.log.banned()})")
        shot(pg, '22_D1_확정정지_안내.png')
        pg.evaluate("()=>{document.querySelectorAll('.lv-modal button.main').forEach(b=>b.click());Fair1211.log.unban();localStorage.removeItem('chatmod1211');localStorage.removeItem('fair1211');return 1}")
        b.close()
finally:
    srv.terminate()
json.dump(rep, open(os.path.join(OUT, 'common1211_step4_check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('page_errors', len(rep['page_errors']), rep['page_errors'][:3])
