# savever 6→7 시험(12/11 설계4): 옛 저장(v6) 3개를 만들어 불러오기 → 깨짐 없이 열리고 v7 로 다시 저장되는지. 소리 0·헤드리스 한 창
#   python -I save_check.py
# v6 저장 = 서로 다른 시작(초기·중기·후기, 다른 고을)으로 새 게임 → 몇 달 진행 → schemaVersion 6 으로 내리고 p.share1211 을 지운 JSON(12/11 이 키가 생기기 전 꼴)
import os, sys, json, time, subprocess
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계4\지형제작공유_1211'
ROOT = r'D:\ai game\web'; PORT = 8818
MUTE = "window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};"
SKIP = r"""()=>{ for(let k=0;k<40;k++){ try{ if(typeof msgResolve==='function'){ const f=msgResolve; msgResolve=null; const m=document.getElementById('msg'); if(m) m.hidden=true; f(); } }catch(e){} } try{ UI.busy=false; }catch(e){} try{ refresh(); }catch(e){} return true; }"""
try:
    import psutil; c, m = psutil.cpu_percent(interval=1.0), psutil.virtual_memory().percent
except Exception: c, m = None, None
if c is not None and (c >= 80 or m >= 80): print('CPU/메모리 80% 이상', c, m); sys.exit(2)
rep = {'load_before': {'cpu': c, 'mem': m}, 'page_errors': [], 'cases': []}
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
CASES = [('early', 'gaeseong', 21), ('mid', 'dongnae', 22), ('end', 'hanyang', 23)]
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}); pg = ctx.new_page(); pg.add_init_script(MUTE)
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='commit', timeout=120000)
        pg.wait_for_function("()=>window.SaveVer1207&&typeof startGame==='function'&&typeof loadSlot==='function'", timeout=180000); pg.wait_for_timeout(2500)
        # 1) v6 저장 3개 만들기
        for era, start, slot in CASES:
            pg.evaluate("""([era,start])=>{ try{ if(window.AUD){AUD.on=false;} }catch(e){} window.FILM1123=async()=>true; randomizeCC(true); CC.era=era; CC.name='저장시험'; if(!CC.items) CC.items=new Set(); if(CC.prof==='king') CC.prof='none'; CC.start=start; startGame(); return true; }""", [era, start])
            pg.wait_for_timeout(1500)
            for _ in range(4): pg.evaluate(SKIP); pg.wait_for_timeout(400)
            pg.evaluate("""(slot)=>{ const g=JSON.parse(JSON.stringify(G)); g.schemaVersion=6; delete g.p.share1211; g.savedAt=Date.now();
                 localStorage.setItem(SKEY+slot, JSON.stringify(g)); localStorage.removeItem(SKEY+slot+'_bak'); return true; }""", slot)
        # 2) 하나씩 불러오기 → 확인 → 다시 저장 → 저장된 글 확인
        for era, start, slot in CASES:
            r = pg.evaluate("""(slot)=>{ const raw0=localStorage.getItem(SKEY+slot); const v0=JSON.parse(raw0).schemaVersion; const had=('share1211' in JSON.parse(raw0).p);
                 const ok=loadSlot(slot); let ref=true; try{ refresh(); }catch(e){ ref=String(e); }
                 const after={ok, v:G.schemaVersion, share:JSON.stringify(G.p.share1211), city:G.p.city, y:G.y, m:G.m, terra:!!G.p.terra1211, eng:!!G.p.eng_bld1211};
                 const bak=localStorage.getItem(SKEY+slot+'_bak'); const bakV=bak?JSON.parse(bak).schemaVersion:null;
                 G.savedAt=Date.now(); const saved=lsSet(SKEY+slot, JSON.stringify(G)); const re=JSON.parse(localStorage.getItem(SKEY+slot));
                 return { slot, v0, had, ...after, refresh:ref, bakV, saved, resavedV:re.schemaVersion, resavedShare:JSON.stringify(re.p.share1211), mig:(re.migrations1207||[]).slice(-1)[0] }; }""", slot)
            r['era'] = era; r['start'] = start
            for _ in range(2): pg.evaluate(SKIP); pg.wait_for_timeout(300)
            rep['cases'].append(r)
        # 3) 다시 저장한 v7 을 또 불러오면 그대로(이주 없음)
        rep['reload_v7'] = pg.evaluate("""()=>{ const n=(JSON.parse(localStorage.getItem(SKEY+21)).migrations1207||[]).length; const ok=loadSlot(21); return {ok, v:G.schemaVersion, migSame:(G.migrations1207||[]).length===n}; }""")
        pg.screenshot(path=os.path.join(OUT, '캡처', '05_옛저장_불러오기.png'))
        b.close()
finally:
    srv.terminate()
try:
    import psutil; rep['load_after'] = {'cpu': psutil.cpu_percent(interval=1.0), 'mem': psutil.virtual_memory().percent}
except Exception: pass
json.dump(rep, open(os.path.join(OUT, '저장시험_raw.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(rep, ensure_ascii=False)[:4000])
