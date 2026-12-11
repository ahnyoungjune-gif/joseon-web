# 공통 시스템 코딩 1차 1단계 — 브라우저 확인(헤드리스 크롬 한 창, 소리 0) + 캡처
# 치트 꼬리표(보이기만 → 안 붙음 · 켠 순간 확인 창 · 취소 · 켬 · 끔 뒤 그대로) · 붕괴전 막힘 · 우체통 꺼내기 · 짝짓기 폭 표시 · AI 판 결과(냥)
# python -I common1211_check.py
import os, sys, json, time, subprocess, datetime
from playwright.sync_api import sync_playwright
OUT = r'D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211\공통시스템1_캡처'; os.makedirs(OUT, exist_ok=True)
ROOT = r'D:\ai game\web'; PORT = 8796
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
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--directory', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
def shot(pg, name):
    p = os.path.join(OUT, name); pg.screenshot(path=p); rep['shots'].append(name); print('캡처', name, flush=True)
def ev(pg, k, js):
    try: rep['checks'][k] = pg.evaluate(js)
    except Exception as e: rep['checks'][k] = 'ERR ' + str(e)[:300]
    print(k, json.dumps(rep['checks'][k], ensure_ascii=False)[:400], flush=True)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); pg.add_init_script(MUTE)
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)[:300]))
        pg.goto(f'http://127.0.0.1:{PORT}/index_ko.html?test=labvs_android&test=labvs_pay&p={int(time.time())}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(8000)
        ev(pg, 'loaded', "()=>({mq:!!window.MatchQ1211,ww:!!window.WarWallet1211,ct:!!window.CheatTag1211,lv:LabVs1211.version,markCheat:typeof markCheat,cheatTagged:typeof cheatTagged})")
        ev(pg, 'startGame', "()=>{try{startGame();}catch(e){return 'err '+e}try{localStorage.removeItem('warwallet1211');localStorage.removeItem('cheatsrv1211');localStorage.removeItem('labvs1211');}catch(e){}return {G:!!(G&&G.p),money:G.p.money,tag:G.cheatTag||null,cheat:!!(G.settings&&G.settings.cheat)}}")
        pg.wait_for_timeout(1500)
        # 1) 치트 상자 보이기만
        ev(pg, 'cheat_show_only', "async()=>{const m0=G.p.money;UI.cheatShow=true;settingsWin();await new Promise(r=>setTimeout(r,1200));const box=document.getElementById('st-cheatbox');return {boxVisible:!!(box&&box.offsetParent),tag:G.cheatTag||null,moneySame:G.p.money===m0,cheat:!!(G.settings&&G.settings.cheat)}}")
        shot(pg, '01_치트상자_보이기만_꼬리표없음.png')
        # 2) 치트 칸 켬 → 확인 창 → 취소(왼쪽)
        pg.evaluate("()=>document.querySelector('#st-cheat').click()"); pg.wait_for_timeout(500)
        ev(pg, 'cheat_modal', "()=>{const o=document.getElementById('ct1211-modal');if(!o)return null;const bs=[...o.querySelectorAll('button')];const r=bs.map(b=>({k:b.dataset.k,t:b.textContent,x:Math.round(b.getBoundingClientRect().x)}));return {text:o.querySelector('p').textContent,btns:r}}")
        shot(pg, '02_치트_켤때_확인창.png')
        pg.evaluate("()=>document.querySelector('#ct1211-modal button[data-k=no]').click()"); pg.wait_for_timeout(400)
        ev(pg, 'cheat_cancel', "()=>({checked:document.getElementById('st-cheat').checked,tag:G.cheatTag||null,cheat:!!(G.settings&&G.settings.cheat)})")
        # 3) 다시 켬 → 치트 쓰기(오른쪽)
        pg.evaluate("()=>{window.__m0=G.p.money}")
        pg.evaluate("()=>document.querySelector('#st-cheat').click()"); pg.wait_for_timeout(500); pg.evaluate("()=>document.querySelector('#ct1211-modal button[data-k=ok]').click()"); pg.wait_for_timeout(700)
        ev(pg, 'cheat_on', "()=>({checked:document.getElementById('st-cheat').checked,tag:G.cheatTag||null,cheat:!!G.settings.cheat,moneyUp:G.p.money-window.__m0,saveId:G.saveId,srv:JSON.parse(localStorage.getItem('cheatsrv1211')||'[]').length})")
        # 4) 끔 → 꼬리표 그대로, 저장·불러오기 흉내
        pg.evaluate("()=>document.querySelector('#st-cheat').click()"); pg.wait_for_timeout(400)
        ev(pg, 'cheat_off', "()=>{const s=JSON.parse(JSON.stringify(G));return {checked:document.getElementById('st-cheat').checked,cheat:!!G.settings.cheat,tagged:cheatTagged(),savedTag:!!s.cheatTag}}")
        pg.evaluate("()=>{try{closeWin&&closeWin()}catch(e){}const w=document.getElementById('win');if(w)w.style.display='none';UI.cheatShow=false;}")
        # 5) 붕괴전 막힘 · 균형전 됨
        pg.evaluate("()=>{LabVs1211.open()}"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{document.querySelectorAll('.lv-modal button').forEach(b=>{if(b.classList.contains('main'))b.click()})}"); pg.wait_for_timeout(500)
        pg.evaluate("()=>{LabVs1211.dbg.mode()}"); pg.wait_for_timeout(500)
        pg.evaluate("()=>document.querySelector('#labvs1211 .lv-card[data-m=collapse]').click()"); pg.wait_for_timeout(400)
        pg.evaluate("()=>document.querySelector('#labvs1211 [data-a=go]').click()"); pg.wait_for_timeout(500)
        ev(pg, 'collapse_blocked', "()=>({modal:!!document.getElementById('ct1211-modal'),text:(document.querySelector('#ct1211-modal p')||{}).textContent,phase:LabVs1211.dbg.phase})")
        shot(pg, '03_꼬리표저장_붕괴전_막힘.png')
        pg.evaluate("()=>document.querySelector('#ct1211-modal button').click()"); pg.wait_for_timeout(300)
        pg.evaluate("()=>document.querySelector('#labvs1211 .lv-card[data-m=balance]').click()"); pg.wait_for_timeout(400)
        pg.evaluate("()=>document.querySelector('#labvs1211 [data-a=go]').click()"); pg.wait_for_timeout(900)
        pg.evaluate("()=>{document.querySelectorAll('.lv-modal button').forEach(b=>{if(b.classList.contains('main'))b.click()})}"); pg.wait_for_timeout(400)
        ev(pg, 'balance_ok', "()=>({phase:LabVs1211.dbg.phase})")
        # 6) 짝짓기 폭: 내 점수+150, 15초 먼저 들어온 가짜 1명 → 내 폭 ±100(0초) 안 됨, 15초 ±200 에 잡힘
        pg.evaluate("()=>{window.LABVS_FAKEQ1211=[{elo:LabVs1211.Rank.load().bal.elo+150,t0:-15,name:'7'}];LabVs1211.dbg.search()}"); pg.wait_for_timeout(3000)
        ev(pg, 'search_3s', "()=>({box:document.getElementById('lv-mm').textContent,phase:LabVs1211.dbg.phase})")
        shot(pg, '04_짝짓기_폭100.png')
        pg.wait_for_timeout(13000)
        ev(pg, 'search_found', "()=>({phase:LabVs1211.dbg.phase,last:LabVs1211.dbg.st.lastMatch,opp:LabVs1211.dbg.st.opp})")
        pg.evaluate("()=>{delete window.LABVS_FAKEQ1211;LabVs1211.dbg.lobby()}"); pg.wait_for_timeout(600)
        # 7) AI 고르기 창(냥 표시)
        pg.evaluate("()=>document.querySelector('#labvs1211 [data-a=ai]').click()"); pg.wait_for_timeout(600)
        ev(pg, 'ai_pick', "()=>({text:[...document.querySelectorAll('.lv-modal p')].map(p=>p.textContent),btns:[...document.querySelectorAll('.lv-modal [data-lv]')].map(b=>b.textContent)})")
        shot(pg, '05_AI고르기_냥.png')
        pg.evaluate("()=>document.querySelector('.lv-modal button[data-k=x]').click()"); pg.wait_for_timeout(300)
        # 8) AI 하수 한 판 → 결과(순위 점수 없음 · 냥)
        ev(pg, 'ai_game', "()=>{const d=LabVs1211.dbg;d.manual(true);d.quick({ai:0,seed:121201});let n=0;while(!d.sim.done&&n<20000){d.adv(50);n+=50}const r=d.end();return {res:r&&r.r&&r.r.win,rk:r&&r.rk,wallet:WarWallet1211.balance()}}")
        pg.wait_for_timeout(600)
        ev(pg, 'ai_result_text', "()=>[...document.querySelectorAll('#labvs1211 .lv-box div')].map(x=>x.textContent).slice(0,9)")
        shot(pg, '06_AI판_결과_냥.png')
        pg.evaluate("()=>{LabVs1211.close()}"); pg.wait_for_timeout(500)
        # 9) 장터 우체통 → 꺼내기
        ev(pg, 'mailbox_btn', "()=>{const c=G.cities[G.p.loc]||Object.values(G.cities)[0];const A=bActions('market',c);const a=A.find(x=>x&&x.ww1211);return a?{l:a.l,note:a.note}:null}")
        pg.evaluate("()=>{window.__m1=G.p.money;const c=G.cities[G.p.loc]||Object.values(G.cities)[0];bActions('market',c).find(x=>x&&x.ww1211).fn()}"); pg.wait_for_timeout(500)
        shot(pg, '07_우체통_꺼내기창.png')
        pg.evaluate("()=>{const a=document.querySelectorAll('button[data-k=ok]');a[a.length-1].click()}"); pg.wait_for_timeout(500)
        ev(pg, 'mailbox_take', "()=>({got:G.p.money-window.__m1,wallet:WarWallet1211.balance(),inSave:G.warWalletIn1211})")
        b.close()
finally:
    srv.terminate()
mine = [e for e in rep['page_errors'] if any(k in e for k in ('matchq1211', 'warwallet1211', 'cheattag1211', 'labvs1211', 'memo1123', 'WarWallet', 'CheatTag', 'MatchQ'))]
rep['page_errors_mine'] = mine
json.dump(rep, open(os.path.join(OUT, 'common1211_check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('page_errors', len(rep['page_errors']), 'mine', len(mine))
