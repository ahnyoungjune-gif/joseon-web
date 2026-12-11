# 전투실험실(3D) 페이지 확인: 시드 난수·쪽별 테크 함수가 붙었는지, 오류 없이 뜨는지. 소리 0 · 크롬 한 창 · http.server
# python -I lab_check.py
import os, sys, json, time, subprocess
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211\영상_대전1차'
ROOT = r'D:\ai game\web'; PORT = 8798
MUTE = "window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};"
rep = {'page_errors': []}
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.add_init_script(MUTE + "try{sessionStorage.setItem('jw_lab_ses','1')}catch(e){}")   # 시험장 잠금(jw_lab_ok) 통과 — 치트 모드로 연 것과 같음
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300])); rep['http404'] = []; pg.on('response', lambda r: rep['http404'].append(r.url[:200]) if r.status == 404 else None)
        res = []
        for k in range(2):
            pg.goto(f'http://127.0.0.1:{PORT}/%EC%A0%84%ED%88%AC%EC%8B%A4%ED%97%98%EC%8B%A4/index.html?seed=4242&p={time.time()}', wait_until='commit', timeout=120000)
            pg.wait_for_function("()=>typeof LRN==='function'&&typeof KTS_SET==='function'&&typeof KT==='function'", timeout=180000)
            pg.wait_for_timeout(3000)
            res.append(pg.evaluate("""()=>{const o={seed:LAB_SEED};LAB_SEED_SET(4242);o.first=[LRN(),LRN(),LRN()].map(v=>v.toFixed(6)).join(',');
              o.KT_legacy={me_paper:(KTECH.paper=true,KT(PS,'paper')),foe_paper:KT(1-PS,'paper'),foe_horse:(KTECH.horse=true,KT(1-PS,'horse'))};
              KTS_SET([{paper:true},{paper:true,shield:true}]);o.KT_pvp={p0:KT(0,'paper'),p1:KT(1,'paper'),s0:KT(0,'shield'),s1:KT(1,'shield')};KTS_SET(null);KTECH.paper=false;KTECH.horse=false;
              o.mathRandomLeft=(document.documentElement.outerHTML.match(/Math\\.random/g)||[]).length;return o;}"""))
        pg.screenshot(path=os.path.join(OUT, '20_전투실험실3D_시드4242_로드.png'))
        rep['runs'] = res; rep['same_seed_same_stream'] = res[0]['first'] == res[1]['first']
        b.close()
finally:
    srv.terminate()
json.dump(rep, open(os.path.join(OUT, 'lab_check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(rep, ensure_ascii=False)[:1500])
