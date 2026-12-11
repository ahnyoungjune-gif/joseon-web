# 작품 나누기 0단계 시험(12/11 설계4): 소리 0 · 크롬 헤드리스 한 창 · http.server · 가입·결제·배포 없음
#   python -I share_check.py
# 1) 새 크롬(압축 있음) 2) 압축 없는 옛 WebView 흉내(CompressionStream·DecompressionStream 지움) — 1의 압축 글을 2가 작은 inflate 로 읽는지
# 3) ?test 없으면 단추 없음 4) 체험판(trial) 거절 5) 다른 판(adult) 거절 6) 금칙어 7) savever 7 8) 화면 캡처(정중앙)
import os, sys, json, time, subprocess
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계4\지형제작공유_1211'
CAP = os.path.join(OUT, '캡처'); os.makedirs(CAP, exist_ok=True)
ROOT = r'D:\ai game\web'; PORT = 8817
MUTE = "window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};"
OLD = "delete window.CompressionStream;delete window.DecompressionStream;window.CompressionStream=undefined;window.DecompressionStream=undefined;"

def load_ok():
    try:
        import psutil
        return psutil.cpu_percent(interval=1.0), psutil.virtual_memory().percent
    except Exception:
        return None, None

rep = {'page_errors': [], 'http404': []}
c, m = load_ok(); rep['load_before'] = {'cpu': c, 'mem': m}
if c is not None and (c >= 80 or m >= 80):
    print('CPU/메모리 80% 이상 — 시험 멈춤', c, m); sys.exit(2)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
START = r"""()=>{ try{ if(window.AUD){ AUD.on=false; } }catch(e){}
  window.FILM1123 = async()=>true; randomizeCC(true); CC.era='early'; CC.name='시험'; if(!CC.items) CC.items=new Set(); if(CC.prof==='king') CC.prof='none'; CC.start='gaeseong';
  startGame(); return true; }"""
SKIP = r"""()=>{ for(let k=0;k<40;k++){ try{ if(typeof msgResolve==='function'){ const f=msgResolve; msgResolve=null; const m=document.getElementById('msg'); if(m) m.hidden=true; f(); } }catch(e){} } try{ UI.busy=false; }catch(e){} try{ refresh(); }catch(e){} return true; }"""
WAIT ="()=>window.Share1211&&window.WordFilter1211&&window.SHARE1211_TX&&window.SaveVer1207"
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio'])
        def page(init='', lang='', q='?test=share1211'):
            ctx = b.new_context(viewport={'width': 1280, 'height': 720})
            pg = ctx.new_page(); pg.add_init_script(MUTE + init)
            pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
            pg.on('response', lambda r: rep['http404'].append(r.url[:200]) if r.status == 404 else None)
            pg.goto(f'http://127.0.0.1:{PORT}/index{lang}.html{q}', wait_until='commit', timeout=120000)
            pg.wait_for_function(WAIT, timeout=180000); pg.wait_for_timeout(2500)
            return ctx, pg

        # 1) 새 크롬
        ctx, pg = page()
        rep['new'] = pg.evaluate("Share1211.selfTest()")
        texts = pg.evaluate("Promise.all(Share1211.samples().map(b=>Share1211.encode(b,{by:'test'}).then(r=>r.text)))")
        rep['btn_with_test'] = pg.evaluate("!!document.getElementById('sh1211btn')")
        rep['savever'] = pg.evaluate("(()=>{const g={p:{}};const r=SaveVer1207.migrate(g);return {SCHEMA:SaveVer1207.SCHEMA,share:g.p.share1211,log:r.log.includes('p.share1211')}})()")
        rep['word'] = pg.evaluate("""(()=>{const t=['섹 스 수레','s3x cart','tprtm','ㅅㅔㄱㅅㅡ','sexxxx','좋은 수레','증기 펌프','Essex 수레','보지 못한 수레','카톡 수레'];
           return t.map(s=>({s,adult:WordFilter1211.check(s).ok,teen:WordFilter1211.check(s,{teen:true}).ok}))})()""")
        rep['word_encode'] = pg.evaluate("Share1211.encode(Object.assign(Share1211.samples()[0],{nm:'섹.스 수레'})).then(r=>r.why||'ok')")
        rep['bad_text'] = pg.evaluate("Promise.all(['', 'abc', 'zz'+'A'.repeat(40)].map(t=>Share1211.decode(t).then(r=>r.why)))")
        # 화면: 단추 → 창 → 증기 펌프 만들기 → 붙여넣기 → 찾기(미리보기) → 캡처 → 불러오기
        pg.evaluate(START); pg.wait_for_timeout(1500)
        for _ in range(4): pg.evaluate(SKIP); pg.wait_for_timeout(500)
        pg.evaluate("()=>{for(const id of ['film1123','kq-film']){const e=document.getElementById(id);if(e)e.remove();}}")
        has_g = pg.evaluate("typeof G!=='undefined'&&!!G&&!!G.p")
        rep['has_G'] = has_g
        pg.screenshot(path=os.path.join(CAP, '01_시험단추.png'))
        pg.click('#sh1211btn'); pg.wait_for_timeout(400)
        pg.select_option('#sh1211sel', '1'); pg.click('#sh1211make'); pg.wait_for_timeout(600)
        out = pg.eval_on_selector('#sh1211out', 'e=>e.value'); rep['ui_text_len'] = len(out)
        pg.screenshot(path=os.path.join(CAP, '02_나눔글_만들기.png'))
        pg.fill('#sh1211in', out); pg.click('#sh1211find'); pg.wait_for_timeout(600)
        rep['ui_preview'] = pg.eval_on_selector('#sh1211prev', 'e=>e.innerText')
        pg.screenshot(path=os.path.join(CAP, '03_미리보기.png'))
        box = pg.eval_on_selector('#sh1211', 'e=>{const r=e.getBoundingClientRect();return {cx:r.left+r.width/2,cy:r.top+r.height/2,w:innerWidth,h:innerHeight}}'); rep['center'] = box
        if has_g:
            pg.click('#sh1211yes'); pg.wait_for_timeout(400)
            rep['recv'] = pg.evaluate("G.p.share1211&&G.p.share1211.recv.map(x=>({h:x.h,q:x.d.q,recv:x.d.recv}))")
            pg.fill('#sh1211in', out); pg.click('#sh1211find'); pg.wait_for_timeout(400); pg.click('#sh1211yes'); pg.wait_for_timeout(300)
            rep['recv_after_dup'] = pg.evaluate("G.p.share1211.recv.length")
        ctx.close()

        # 영어판 글
        ctx, pg = page(lang='_en'); pg.click('#sh1211btn'); pg.wait_for_timeout(400)
        rep['en_title'] = pg.eval_on_selector('#sh1211 h3', 'e=>e.innerText'); rep['en_hangul'] = pg.evaluate("/[\\uAC00-\\uD7A3]/.test(document.getElementById('sh1211').innerText)")
        pg.screenshot(path=os.path.join(CAP, '04_영어판.png')); ctx.close()

        # 2) 옛 WebView 흉내
        ctx, pg = page(init=OLD)
        rep['old'] = pg.evaluate("Share1211.selfTest()")
        rep['old_reads_new'] = pg.evaluate("ts=>Promise.all(ts.map(t=>Share1211.decode(t).then(r=>r.ok?r.q:r.why)))", texts)
        ctx.close()

        # 3) ?test 없음
        ctx, pg = page(q='')
        rep['btn_without_test'] = pg.evaluate("!!document.getElementById('sh1211btn')"); ctx.close()

        # 4) 체험판 흉내
        ctx, pg = page(init='window.DEMO=true;')
        rep['trial'] = pg.evaluate("(async()=>({pf:Share1211.platform(),enc:(await Share1211.encode(Share1211.samples()[0])).why,btn:!!document.getElementById('sh1211btn')}))()")
        rep['trial_dec'] = pg.evaluate("t=>Share1211.decode(t).then(r=>r.why)", texts[0]); ctx.close()

        # 5) 다른 판(adult)
        ctx, pg = page(init="window.AdultGate1211={verified:()=>true,set(){},clear(){}};")
        rep['adult'] = pg.evaluate("t=>({ed:Share1211.edition(),dec:null})", texts[0])
        rep['adult']['dec'] = pg.evaluate("t=>Share1211.decode(t).then(r=>r.why||'ok')", texts[0]); ctx.close()
        b.close()
finally:
    srv.terminate()
c, m = load_ok(); rep['load_after'] = {'cpu': c, 'mem': m}
rep['texts_sample'] = [t[:60] + '...' for t in texts]
json.dump(rep, open(os.path.join(OUT, '시험결과_raw.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(rep, ensure_ascii=False)[:6000])
