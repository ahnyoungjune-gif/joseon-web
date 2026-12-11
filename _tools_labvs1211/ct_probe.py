# 치트 확인 창 본문 DOM 확인(글자 강조 모듈이 무엇을 칠하는지) — 헤드리스 한 창, 소리 0
import sys, time, subprocess, json
from playwright.sync_api import sync_playwright
ROOT = r'D:\ai game\web'; PORT = 8795
MUTE = "window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};"
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio'])
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.add_init_script(MUTE)
        pg.goto(f'http://127.0.0.1:{PORT}/index_ko.html?p={int(time.time())}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
        pg.evaluate("()=>{startGame();CheatTag1211.confirmCheat()}"); pg.wait_for_timeout(1500)
        r = pg.evaluate("()=>{const p=document.querySelector('#ct1211-modal p');return {html:p.innerHTML.slice(0,1500),cls:[...new Set([...p.querySelectorAll('*')].map(e=>e.tagName+'.'+e.className))]}}")
        print(json.dumps(r, ensure_ascii=False))
        print(json.dumps(pg.evaluate("()=>{const p=document.querySelector('#ct1211-modal p');const c=getComputedStyle(p);const w=p.parentElement;const cw=getComputedStyle(w);return {color:c.color,fill:c.webkitTextFillColor,bg:c.backgroundImage,clip:c.backgroundClip,filter:c.filter,anim:c.animationName,ts:c.textShadow,font:c.fontFamily,mix:c.mixBlendMode,wbg:cw.backgroundImage,wfilter:cw.filter,overlays:[...document.querySelectorAll('body > *')].filter(e=>{const z=+getComputedStyle(e).zIndex;return z>2147483300}).map(e=>e.tagName+'#'+e.id+'.'+e.className+' z'+getComputedStyle(e).zIndex+' '+getComputedStyle(e).mixBlendMode)}}"), ensure_ascii=False))
        pg.screenshot(path='ct_probe.png', clip={'x':360,'y':320,'width':560,'height':60})
        pg.evaluate("()=>{document.querySelector('#ct1211-modal > div').style.willChange='transform'}"); pg.wait_for_timeout(300)
        pg.screenshot(path='ct_probe2.png', clip={'x':360,'y':320,'width':560,'height':60})
        b.close()
finally:
    srv.terminate()
