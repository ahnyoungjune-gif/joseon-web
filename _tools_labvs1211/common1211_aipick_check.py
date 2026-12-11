# AI 고르기 창 줄바꿈 수정 확인 — 1280x720 · 1024x600 · 폰 세로 390x844 캡처, 이름·상금 줄이 한 줄인지 잼
# 헤드리스 크롬 한 창(크기만 바꿈), 소리 0, CPU·메모리 80% 규칙, 02~04시 KST 안 함
import os, sys, json, time, subprocess, datetime
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211\공통시스템1_캡처'; os.makedirs(OUT, exist_ok=True)
ROOT = r'D:\ai game\web'; PORT = 8792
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
rep = {'load': [c, m], 'page_errors': [], 'sizes': {}}
MEASURE = """()=>[...document.querySelectorAll('.lv-modal .lv-lv .nm, .lv-modal .lv-lv .py')].map(e=>{const r=document.createRange();r.selectNodeContents(e);const lines=new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size;return {t:e.textContent,lines,fs:getComputedStyle(e).fontSize,cut:e.scrollWidth>e.clientWidth+1}})"""
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
        for (w, hh, name) in [(1280, 720, '23_AI고르기_1280x720.png'), (1024, 600, '24_AI고르기_1024x600.png'), (390, 844, '25_AI고르기_폰세로_390x844.png')]:
            pg = b.new_page(viewport={'width': w, 'height': hh}); pg.add_init_script(MUTE)
            pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
            pg.goto(f'http://127.0.0.1:{PORT}/index_ko.html?test=labvs_android&test=labvs_pay&p={int(time.time())}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
            pg.evaluate("()=>{try{startGame()}catch(e){}LabVs1211.open()}"); pg.wait_for_timeout(1200)
            pg.evaluate("()=>{document.querySelectorAll('.lv-modal button.main').forEach(b=>b.click())}"); pg.wait_for_timeout(400)
            pg.evaluate("()=>{LabVs1211.dbg.lobby();return 1}"); pg.wait_for_timeout(500)
            pg.evaluate("()=>{document.querySelectorAll('.lv-modal button.main').forEach(b=>b.click())}"); pg.wait_for_timeout(300)
            pg.evaluate("()=>{document.querySelector('#labvs1211 [data-a=ai]').click();return 1}"); pg.wait_for_timeout(700)
            r = pg.evaluate(MEASURE); rep['sizes'][f'{w}x{hh}'] = {'ver': pg.evaluate("()=>LabVs1211.version"), 'rows': r, 'allOneLine': all(x['lines'] == 1 and not x['cut'] for x in r) and len(r) == 6}
            print(w, hh, json.dumps(rep['sizes'][f'{w}x{hh}'], ensure_ascii=False), flush=True)
            pg.screenshot(path=os.path.join(OUT, name)); print('캡처', name, flush=True)
            pg.close()
        b.close()
finally:
    srv.terminate()
json.dump(rep, open(os.path.join(OUT, 'common1211_aipick_check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('page_errors', len(rep['page_errors']), rep['page_errors'][:3])
