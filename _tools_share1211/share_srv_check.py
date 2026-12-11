# 작품 나누기 1단계 화면 시험(12/11 설계4): 로컬 나눔 서버(wrangler dev --local, 127.0.0.1:8797)가 떠 있어야 함
#   python -I share_srv_check.py
# 소리 0 · 크롬 헤드리스 한 창(브라우저 하나, 맥락만 바꿈) · http.server · 가입·결제·배포 없음
# 1) 올리기 → 8자 코드 2) 같은 작품 다시 → 거절 3) 다른 기기: 코드로 받기 → 미리보기 → 불러오기, 품질 재계산, 그대로 팔기 막힘
# 4) 19금판 기기 → 다른 판 거절 5) 체험판 → 서버를 부르지 않고 거절 6) 영어판 새 글 7) 서버 꺼짐 8) 창 정중앙
import os, sys, json, time, subprocess
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계4\지형제작공유_1211'
CAP = os.path.join(OUT, '캡처'); os.makedirs(CAP, exist_ok=True)
ROOT = r'D:\ai game\web'; PORT = 8817; SRV = 'http://127.0.0.1:8797'
MUTE = "window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};"

def load_ok():
    try:
        import psutil
        return psutil.cpu_percent(interval=1.0), psutil.virtual_memory().percent
    except Exception:
        return None, None

rep = {'page_errors': [], 'http404': [], 'srv_calls_trial': 0}
c, m = load_ok(); rep['load_before'] = {'cpu': c, 'mem': m}
if c is not None and (c >= 80 or m >= 80):
    print('CPU/메모리 80% 이상 — 시험 멈춤', c, m); sys.exit(2)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
START = r"""()=>{ try{ if(window.AUD){ AUD.on=false; } }catch(e){}
  window.FILM1123 = async()=>true; randomizeCC(true); CC.era='early'; CC.name='시험'; if(!CC.items) CC.items=new Set(); if(CC.prof==='king') CC.prof='none'; CC.start='gaeseong';
  startGame(); return true; }"""
SKIP = r"""()=>{ for(let k=0;k<40;k++){ try{ if(typeof msgResolve==='function'){ const f=msgResolve; msgResolve=null; const m=document.getElementById('msg'); if(m) m.hidden=true; f(); } }catch(e){} } try{ UI.busy=false; }catch(e){} try{ refresh(); }catch(e){} return true; }"""
CLEAN = "()=>{for(const id of ['film1123','kq-film']){const e=document.getElementById(id);if(e)e.remove();}}"
WAIT = "()=>window.Share1211&&window.WordFilter1211&&window.SHARE1211_TX&&window.SaveVer1207"
CENTER = "e=>{const r=e.getBoundingClientRect();return {cx:Math.round(r.left+r.width/2),cy:Math.round(r.top+r.height/2),w:innerWidth,h:innerHeight}}"
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio'])
        def page(init='', lang='', q='?test=share1211', game=True, tag=''):
            ctx = b.new_context(viewport={'width': 1280, 'height': 720})
            pg = ctx.new_page(); pg.add_init_script(MUTE + init)
            pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
            pg.on('response', lambda r: rep['http404'].append(r.url[:200]) if r.status == 404 and ':8797' not in r.url else None)
            if tag == 'trial':
                pg.on('request', lambda r: rep.__setitem__('srv_calls_trial', rep['srv_calls_trial'] + 1) if ':8797' in r.url else None)
            pg.goto(f'http://127.0.0.1:{PORT}/index{lang}.html{q}', wait_until='commit', timeout=120000)
            pg.wait_for_function(WAIT, timeout=180000); pg.wait_for_timeout(2000)
            if game:
                pg.evaluate(START); pg.wait_for_timeout(1500)
                for _ in range(4): pg.evaluate(SKIP); pg.wait_for_timeout(400)
                pg.evaluate(CLEAN)
            return ctx, pg

        # 1) 2) 올리기 — 기기 1(안드로이드 청소년판)
        ctx, pg = page()
        rep['srv'] = pg.evaluate("Share1211.SRV")
        pg.click('#sh1211btn'); pg.wait_for_timeout(300)
        pg.select_option('#sh1211sel', '0'); pg.click('#sh1211up'); pg.wait_for_function("()=>document.getElementById('sh1211code').textContent.length>0", timeout=30000); pg.wait_for_timeout(300)
        rep['up_label'] = pg.inner_text('#sh1211code')
        pg.screenshot(path=os.path.join(CAP, '06_서버_올리기_코드.png'))
        code = rep['up_label'].split(':')[-1].strip()
        rep['code'] = code
        rep['up_again'] = pg.evaluate("Share1211.upload(Share1211.samples()[0])")
        rep['center_up'] = pg.eval_on_selector('#sh1211', CENTER)
        ctx.close()

        # 3) 다른 기기(새 계정): 코드로 받기 → 미리보기 → 불러오기
        ctx, pg = page()
        pg.click('#sh1211btn'); pg.wait_for_timeout(300)
        pg.fill('#sh1211cin', code.lower()); pg.click('#sh1211get')
        try: pg.wait_for_selector('#sh1211yes', timeout=20000)
        except Exception: pass
        rep['get_preview'] = pg.inner_text('#sh1211prev')
        if not pg.query_selector('#sh1211yes'):
            rep['get_fail'] = pg.evaluate("c=>Share1211.byCode(c).then(r=>r.why||'ok')", code); print(json.dumps(rep, ensure_ascii=False)[:3000]); raise SystemExit(3)
        rep['center_get'] = pg.eval_on_selector('#sh1211', CENTER)
        pg.screenshot(path=os.path.join(CAP, '07_코드로_받기_미리보기.png'))
        pg.click('#sh1211yes'); pg.wait_for_timeout(400)
        rep['recv'] = pg.evaluate("""(()=>{const r=G.p.share1211.recv; const x=r[r.length-1].d; const q=Share1211.calc(x).q;
           const y=JSON.parse(JSON.stringify(x)); y.pt[0][1]=2;
           return {n:r.length, rcode:x.rcode, q:x.q, qCalc:q, recv:x.recv, sold:x.sold, canSellAsIs:Share1211.canSell(x), canSellRenamed:Share1211.canSell(Object.assign({},x,{nm:'새 이름',q:100})), canSellChanged:Share1211.canSell(y)}})()""")
        rep['get_again_dup'] = pg.evaluate("c=>Share1211.byCode(c).then(r=>r.ok?Share1211.keep(r):r.why)", code)
        rep['get_bad'] = pg.evaluate("Share1211.byCode('ZZZZZZZZ').then(r=>r.why)")
        ctx.close()

        # 4) 19금판 기기
        ctx, pg = page(init="window.AdultGate1211={verified:()=>true,set(){},clear(){}};", game=False)
        rep['adult'] = pg.evaluate("c=>Share1211.byCode(c).then(r=>({ed:Share1211.edition(),why:r.why||'ok'}))", code); ctx.close()

        # 5) 체험판 흉내: 서버를 부르지 않음
        ctx, pg = page(init='window.DEMO=true;', game=False, tag='trial')
        rep['trial'] = pg.evaluate("c=>Promise.all([Share1211.byCode(c),Share1211.upload(Share1211.samples()[0])]).then(a=>a.map(r=>r.why))", code)
        rep['trial_btn'] = pg.evaluate("!!document.getElementById('sh1211btn')"); ctx.close()

        # 6) 영어판
        ctx, pg = page(lang='_en', game=False); pg.click('#sh1211btn'); pg.wait_for_timeout(300)
        rep['en_panel'] = pg.inner_text('#sh1211'); rep['en_hangul'] = pg.evaluate("/[\\uAC00-\\uD7A3]/.test(document.getElementById('sh1211').innerText)")
        pg.screenshot(path=os.path.join(CAP, '08_영어판_서버단추.png')); ctx.close()

        # 7) 서버 꺼짐(없는 주소)
        ctx, pg = page(q='?test=share1211&shsrv=http%3A%2F%2F127.0.0.1%3A9', game=False)
        rep['srv_off'] = pg.evaluate("Share1211.byCode('ABCD1234').then(r=>r.why)"); ctx.close()

        # 8) ?test 없음: 서버 안 부름
        ctx, pg = page(q='', game=False)
        rep['no_test'] = pg.evaluate("Share1211.byCode('ABCD1234').then(r=>({why:r.why,btn:!!document.getElementById('sh1211btn')}))"); ctx.close()
        b.close()
finally:
    srv.terminate()
c, m = load_ok(); rep['load_after'] = {'cpu': c, 'mem': m}
json.dump(rep, open(os.path.join(OUT, '시험결과_1단계_화면_raw.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(rep, ensure_ascii=False)[:5000])
