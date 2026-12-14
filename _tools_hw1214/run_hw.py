# item 401 키 150~230 · 몸무게 35~185 시험 (헤드리스 크롬, 소리 없음)
# 사용: python run_hw.py web|trial <주소 .../index_ko.html> <결과 폴더>
import sys, json, asyncio, os
from playwright.async_api import async_playwright
NOSOUND = """HTMLMediaElement.prototype.play=function(){return Promise.resolve()};
try{window.speechSynthesis&&(window.speechSynthesis.speak=function(){})}catch(e){}"""
# 키몸무게_계획.md 9.1 표
KG = [35, 50, 65, 80, 100, 125, 185]
TABLE = {150: [1.06, 1.00, 0.86, 0.73, 0.70, 0.70, 0.70], 175: [1.10, 1.06, 1.01, 0.92, 0.79, 0.70, 0.70], 230: [1.10, 1.10, 1.10, 1.07, 1.03, 0.97, 0.74]}
async def main():
    kind, url, out = sys.argv[1:4]; web = kind == 'web'; os.makedirs(out, exist_ok=True); R = {'kind': kind, 'fail': []}
    def ok(name, cond, info=None):
        R[name] = info if info is not None else bool(cond)
        if not cond: R['fail'].append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--autoplay-policy=user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1536, 'height': 864}); await ctx.add_init_script(NOSOUND); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(url, wait_until='load', timeout=180000); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{initCC(); CC.sex='m'; showScreen('create'); renderCreate();}"); await pg.wait_for_timeout(1500)
        if web:
            await pg.evaluate("()=>{document.getElementById('m26-next').click()}"); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>{document.getElementById('m26-next').click()}")
        else: await pg.evaluate("()=>M27.go(3)")
        await pg.wait_for_timeout(2500)
        pre = '' if web else '#m27 '
        btn = (lambda k, d: f'.s27-hw[data-r="{k}"] button[data-d="{d}"]') if web else (lambda k, d: f'#m27 button[data-d="{k}"][data-v="{d}"]')
        val = lambda k: pg.evaluate("k=>CC[k]", k)
        async def setn(k, v):
            n = pg.locator(f'{pre}input[data-hwn="{k}"]').first; await n.click(); await n.fill(str(v)); await n.press('Enter'); await pg.wait_for_timeout(500)
        # 1) 숫자 칸: 범위 밖 → 끝값
        for k, lo, hi, a, z in (('height', 150, 230, 100, 300), ('weight', 35, 185, 10, 400)):
            await setn(k, a); v1 = await val(k); await setn(k, z); v2 = await val(k); ok(f'clamp_{k}', (v1, v2) == (lo, hi), [v1, v2])
        # 2) ± 단추: 누르는 순간 1 · 0.6초 뒤부터 0.25초마다 5 · 손 떼면 멈춤 · 끝값에서 멈춤 · 자판(Enter)으로도 1 (세 판 같은 규칙)
        want = lambda t: 1 if t < 600 else 1 + 5 * (int((t - 600) // 250) + 1)
        for k, start in (('height', 170), ('weight', 70)):
            await setn(k, start); q = pg.locator(btn(k, 1)).first; await q.click(); await pg.wait_for_timeout(300); one = await val(k)
            await pg.locator(btn(k, 1)).first.focus(); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); kb = await val(k)
            # 누르고 있는 동안 값이 바뀐 때를 화면 안에서 적음(바깥 대기 시간에 흔들리지 않게)
            await setn(k, start); bb = await pg.locator(btn(k, 1)).first.bounding_box(); await pg.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
            await pg.evaluate("""k=>{window.__h=[];let last=CC[k],t0=0;window.addEventListener('pointerdown',()=>{t0=performance.now()},{capture:true,once:true});
              window.__hi=setInterval(()=>{if(CC[k]!==last){__h.push([Math.round(performance.now()-t0),CC[k]-last]);last=CC[k]}},4)}""", k)
            await pg.mouse.down(); await pg.wait_for_timeout(2500); await pg.mouse.up(); await pg.wait_for_timeout(400); e1 = await val(k); await pg.wait_for_timeout(600); e2 = await val(k)
            ev = await pg.evaluate("()=>{clearInterval(__hi);return __h}")
            good = one == start + 1 and kb == start + 2 and e1 == e2 and ev[0][1] == 1 and ev[0][0] < 100 and all(d == 5 for _, d in ev[1:]) and 590 <= ev[1][0] <= 750 and all(240 <= y[0] - x[0] <= 340 for x, y in zip(ev[1:], ev[2:])) and len(ev) >= 7
            ok(f'hold_{k}', good, {'한 번': one - start, '자판': kb - one, '[누른 뒤 ms, 더해진 값]': ev, '뗀 뒤': [e1, e2]})
        await setn('weight', 178); bb = await pg.locator(btn('weight', 1)).first.bounding_box(); await pg.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.mouse.down(); await pg.wait_for_timeout(1800); await pg.mouse.up(); await pg.wait_for_timeout(400); ok('hold_end', await val('weight') == 185, await val('weight'))
        # 3) 끝값 캡처
        for h, w in ((150, 35), (230, 185)):
            await setn('height', h); await setn('weight', w); await pg.mouse.move(20, 600); await pg.wait_for_timeout(5000)   # 고침 확대 상자가 사라질 때까지
            ok(f'end_{h}_{w}', (await val('height'), await val('weight')) == (h, w))
            await pg.screenshot(path=os.path.join(out, f'{kind}_{h}cm_{w}kg.png'))
            if web:
                await pg.locator('[data-b1208-open]').first.click(); await pg.wait_for_timeout(400); await pg.screenshot(path=os.path.join(out, f'{kind}_{h}cm_{w}kg_신체창.png'))
                R[f'bars_{h}_{w}'] = await pg.evaluate("()=>Object.fromEntries(['height','weight','build'].map(k=>[k,document.querySelector('#b1208-pn #b1208-'+k+'-v').textContent]))"); await pg.locator('[data-b1208-x]').first.click()
        if web:
            # 4) 체격 막대 ↔ 몸무게
            r = await pg.evaluate("""()=>{const q=s=>document.querySelector('#b1208-pn '+s),put=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};const o={};
              Body1208.setHW('height',175); put(q('[data-b1208w]'),65); o.kg65_build=+q('[data-b1208="build"]').value; put(q('[data-b1208w]'),125); o.kg125_build=+q('[data-b1208="build"]').value;
              put(q('[data-b1208="build"]'),-100); o.bm100_kg=CC.weight; put(q('[data-b1208="build"]'),0); o.b0_kg=CC.weight; put(q('[data-b1208="build"]'),100); o.b100_kg=CC.weight; return o}""")
            ok('link', r == {'kg65_build': 9, 'kg125_build': 100, 'bm100_kg': 40, 'b0_kg': 62, 'b100_kg': 98}, r)
            # 5) 속도 배율 = 계획 9.1 표 = 격투(fist1211) 식
            sp = await pg.evaluate("a=>a[0].map(h=>a[1].map(k=>[Body1208.speedOf(h,k),window.Fist1211?Fist1211.spdOf(h,k):null]))", [list(TABLE), KG])
            ok('speed', all(abs(sp[i][j][0] - t) <= 0.0051 and (sp[i][j][1] is None or abs(sp[i][j][0] - sp[i][j][1]) < 0.001) for i, h in enumerate(TABLE) for j, t in enumerate(TABLE[h])), {h: [x[0] for x in sp[i]] for i, h in enumerate(TABLE)})
            ok('speed_none', await pg.evaluate("()=>Body1208.speedOf(0,70)===1&&Body1208.speedOf(170,0)===1"))
            ok('lang26', await pg.evaluate("()=>Object.fromEntries([window.TJ_LANG_ORDER1210.length,Body1208.tx.weight.split('|').length].map((v,i)=>[i?'글':'언어',v]))") == {'언어': 26, '글': 26})
            # 6) 게임 시작 → 저장 몸 값
            await pg.evaluate("()=>{Body1208.setHW('height',230);Body1208.setHW('weight',185);window.say=async()=>{};window.ask=async()=>0;startGame()}"); await pg.wait_for_timeout(4000)
            bd = await pg.evaluate("()=>({h:G.p.height,w:G.p.weight,body:G.p.body})"); ok('start', bd['h'] == 230 and bd['w'] == 185 and bd['body'] and bd['body']['h'] == 230 and abs(bd['body']['speedFactor'] - 0.741) < 0.002, bd)
        # 7) 옛 세이브 끝값 보정(진짜 loadSlot 길은 감싼 함수가 같은 자르기를 부른다)
        js = "g=>{const o=JSON.parse(JSON.stringify(g));const f=o=>%s;f(o);const a=JSON.stringify(o);f(o);return [o.p,a===JSON.stringify(o)]}" % ('Body1208.clampSave(o)' if web else 'M27.hwClampSave(o)')
        lo = await pg.evaluate(js, {'p': {'height': 140, 'weight': 20, 'body': {'h': 137, 'sex': 'f'}}}); hi = await pg.evaluate(js, {'p': {'height': 260, 'weight': 300, 'body': {'h': 260, 'w': 300}}}); md = await pg.evaluate(js, {'p': {'height': 177, 'weight': 68}})
        ok('save', lo[0]['height'] == 150 and lo[0]['weight'] == 35 and lo[0]['body']['h'] == 150 and hi[0]['height'] == 230 and hi[0]['weight'] == 185 and hi[0]['body']['w'] == 185 and md[0] == {'height': 177, 'weight': 68} and lo[1] and hi[1], [lo[0], hi[0], md[0]])
        if not web:
            await pg.evaluate("()=>{window.say=async()=>{};window.ask=async()=>0;startGame()}"); await pg.wait_for_timeout(4000)
        ld = await pg.evaluate("""()=>{const o=JSON.parse(JSON.stringify(G)),r=[];o.savedAt=Date.now();
          for(const [h,w] of [[140,20],[260,300],[177,68]]){o.p.height=h;o.p.weight=w;if(o.p.body){o.p.body.h=h;o.p.body.w=w;delete o.p.body.speedFactor}
            localStorage.setItem(SKEY+24,JSON.stringify(o));const k=loadSlot(24);r.push([k,G.p.height,G.p.weight,G.p.body?[G.p.body.h,G.p.body.w,G.p.body.speedFactor]:null])}localStorage.removeItem(SKEY+24);return r}""")
        ok('loadSlot', [x[1:3] for x in ld] == [[150, 35], [230, 185], [177, 68]] and all(x[0] for x in ld) and (not web or all(x[3] and x[3][:2] == x[1:3] and x[3][2] for x in ld)), ld)
        R['errs'] = errs; open(os.path.join(out, f'{kind}.json'), 'w', encoding='utf-8').write(json.dumps(R, ensure_ascii=False, indent=1)); await b.close()
    print('FAIL ' + ','.join(R['fail']) if R['fail'] else 'PASS')
asyncio.run(main())
