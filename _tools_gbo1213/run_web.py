# 헤드리스 크롬(창 없음·소리 없음)으로 안드로이드판을 열고 공방 주인 공방 회사 화면을 시험한다.
# 사용: python _tools_gbo1213/run_web.py <url> <out_dir>   (url 예: http://127.0.0.1:8765/index.html)
import sys, json, asyncio, os
from playwright.async_api import async_playwright
NOSOUND = """
HTMLMediaElement.prototype.play=function(){return Promise.resolve()};
try{window.AudioContext=function(){return new Proxy({},{get:(t,k)=>k==='state'?'suspended':(k==='currentTime'?0:function(){return new Proxy({},{get:()=>function(){}})})})};window.webkitAudioContext=window.AudioContext;}catch(e){}
try{window.speechSynthesis&&(window.speechSynthesis.speak=function(){})}catch(e){}
"""
JS = r"""
(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};
try{ window.say=async()=>{}; window.ask=async()=>0; initCC(); CC.prof='lender'; rollStats(); startGame(); for(let i=0;i<40&&!(G&&G.p);i++)await sl(250); await sl(2000);
 try{closeWin&&closeWin();}catch(e){}
 const p=G.p; R.prof=p.prof; R.profName=(PROFS.find(x=>x.id==='lender')||{}).n;
 for(const id of ['soap','lye']) if(TECH[id]&&!p.techs.includes(id)) p.techs.push(id);
 p.money=5000; p.prods[TECH.soap.prod.n]=50;
 craftWin(null,false); await sl(300);
 const b=document.querySelector('#win .gbo-btn2 button'); R.btn=b&&b.textContent;
 if(b) b.click(); await sl(300);
 const ov=document.getElementById('gbo-co'); R.ov=!!ov; R.title=ov&&ov.querySelector('#gbo-full')&&ov.querySelector('#gbo-full').textContent;
 R.offers=ov?ov.querySelectorAll('[data-take]').length:0;
 const t=ov&&ov.querySelector('[data-take]'); if(t){t.click(); await sl(200);}
 const ov2=document.getElementById('gbo-co'); R.acc=ov2?ov2.querySelectorAll('[data-give]').length:0;
 const g=ov2&&ov2.querySelector('[data-give]:not([disabled])'); const m0=p.money; if(g){g.click(); await sl(200);} R.paid=p.money-m0;
 const mn=document.querySelector('#gbo-mn'); if(mn){mn.click(); await sl(200);} R.msg=(document.querySelector('#gbo-msg')||{}).textContent||'';
 R.text=(document.getElementById('gbo-co')||{}).innerText; R.text=R.text&&R.text.slice(0,600);
 R.news=G.news.slice(-4);
 return R;
}catch(e){R.err=e.message+' '+e.stack;return R;}})()
"""
async def main():
    url, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--autoplay-policy=user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
        await ctx.add_init_script(NOSOUND)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text[:300]) if m.type == 'error' else None)
        await pg.goto(url, wait_until='load', timeout=120000)
        await pg.wait_for_timeout(2500)
        res = await pg.evaluate(JS)
        await pg.wait_for_timeout(500)
        tag = url.rsplit('/', 1)[-1].split('?')[0].replace('.html', '')
        el = await pg.query_selector('#gbo-co > div')
        if el: await el.screenshot(path=os.path.join(out, tag + '_co.png'))
        res['errs'] = errs
        open(os.path.join(out, tag + '.json'), 'w', encoding='utf-8').write(json.dumps(res, ensure_ascii=False, indent=1))
        print(json.dumps(res, ensure_ascii=False)[:1500])
        await b.close()
asyncio.run(main())
