"""voice_command.py 시험 — 의도 풀이 + 실제 게임 페이지(창 없음·소리 끔)와 ws 다리 끝까지.
실행: python _tools_bangja1213/voice_command_test.py
"""
import asyncio
import functools
import http.server
import sys
import threading
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
from voice_command import Intents, Bridge, Session  # noqa: E402

fails = 0


def ok(c, m):
    global fails
    print(('ok   ' if c else 'FAIL ') + m)
    if not c:
        fails += 1


def parse_tests():
    I = Intents()
    cases = {
        '소지품 열어줘': ('inventory', {}),
        '지도 보여 줘': ('map', {}),
        '3번 칸에 저장해': ('save', {'slot': 3}),
        '저장해': ('save', {}),
        '2번 칸 불러와': ('load', {'slot': 2}),
        '다음 날로 넘겨': ('next_day', {}),
        '오늘은 쉬자': ('next_day', {}),
        '개인정보 보여줘': ('status', {}),
        '창 닫아': ('close', {}),
        '한양으로 가자': ('travel', {'city': '한양'}),
        '주막 가자': ('building', {'id': 'tavern'}),
        '두 번째': ('msg.choose', {'k': 1}),
        '1번 선택': ('msg.choose', {'k': 0}),
        '돈 얼마 있어?': ('get', {'path': 'money'}),
        '그만해': ('stop', {'text': '그만해'}),
        '방자 이름을 돌쇠로 바꿔': ('rename', {'id': 'bangja', 'name': '돌쇠'}),
        '이름 바꾸기': ('rename_menu', {}),
        '가신 보여줘': ('retainers', {}),
    }
    for t, (cmd, args) in cases.items():
        r = I.parse(t)
        ok(r is not None and r['cmd'] == cmd and r['args'] == args, f'parse "{t}" → {r}')
    ok(I.parse('오늘 날씨 좋네') is None, 'parse unknown → None')
    ok(I.is_yes('응 해줘') and I.is_no('아니 됐어') and not I.is_yes('아니'), 'yes / no')


async def e2e():
    from playwright.async_api import async_playwright
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a, **k):
            pass
    handler = functools.partial(Quiet, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    hport = httpd.server_address[1]
    logs = []
    br = Bridge(0, 'tok_test_1213', out=logs.append)
    sess = Session(br, Intents(), out=logs.append)
    async with br.serve() as server:
        wport = list(server.sockets)[0].getsockname()[1]
        br.port = wport
        async with async_playwright() as pw:
            b = await pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'])
            # 토큰이 틀리면 접속 안 됨
            pg0 = await b.new_page()
            bad = await pg0.evaluate(f"""() => new Promise(r => {{ const w = new WebSocket('ws://127.0.0.1:{wport}/?k=wrong'); w.onopen = () => r('open'); w.onerror = () => r('refused'); }})""")
            ok(bad == 'refused', 'wrong token refused')
            await pg0.close()
            pg = await b.new_page(viewport={'width': 1100, 'height': 760})
            await pg.goto(f'http://127.0.0.1:{hport}/index.html?test=bangja2&bangjaws={wport}&bk=tok_test_1213', wait_until='domcontentloaded', timeout=90000)
            await pg.wait_for_function('window.BangjaAgent && typeof startGame === "function"', timeout=60000)
            await pg.evaluate('() => { localStorage.clear(); try { startGame(); } catch (e) {} }')
            for t in range(150):
                await pg.wait_for_timeout(300)
                st = await pg.evaluate("""() => { document.querySelectorAll('.bangja-modal').forEach(x => x.remove()); const m = document.getElementById('msg'); if (m && !m.hidden) { const c = document.querySelector('#msgchoices .choice'); if (c) c.click(); else msgClick(); return 'msg'; } return UI.busy ? 'busy' : 'free'; }""")
                if st == 'free' and t > 3:
                    break
            await pg.evaluate('() => { try { closeWin(); } catch (e) {} }')
            ok(await br.connected(timeout=30), 'game page connected to bridge')
            ok(bool(br.hello) and br.hello.get('tier') == 2, f'hello tier 2 ({br.hello and br.hello.get("tier")})')

            r = await sess.handle('소지품 열어줘')
            ok(r.get('ok') and (r.get('state') or {}).get('win') == '소지품', 'voice "소지품 열어줘" → 소지품 window')
            await asyncio.sleep(0.4)
            r = await sess.handle('지도 보여줘')
            ok(r.get('ok') and r['state'].get('mode') == 'map', 'voice "지도 보여줘" → map')
            await asyncio.sleep(0.4)
            r = await sess.handle('마을로 돌아가')
            ok(r.get('ok') and r['state'].get('mode') == 'town', 'voice "마을로 돌아가" → town')
            r = await sess.handle('돈 얼마 있어')
            ok(r.get('ok') and isinstance(r.get('value'), (int, float)), f'voice get money = {r.get("value")}')
            await asyncio.sleep(0.4)
            r = await sess.handle('5번 칸에 저장해')
            ok(r.get('why') == 'confirm' and sess.pending, f'save asks confirm ({r.get("ask")})')
            r = await sess.handle('응')
            saved = await pg.evaluate("() => !!localStorage.getItem('joseon-ipjijeon-5')")
            ok(r.get('ok') and saved, 'confirm "응" → saved slot 5')
            await asyncio.sleep(0.4)
            r = await sess.handle('2번 칸에 저장')
            r = await sess.handle('아니 됐어')
            saved2 = await pg.evaluate("() => !!localStorage.getItem('joseon-ipjijeon-2')")
            ok(r.get('why') == 'cancelled' and not saved2, 'cancel "아니" → not saved')
            r = await sess.handle('방자 이름을 돌쇠로 바꿔')
            nm = await pg.evaluate("() => getNpcDisplayName('bangja')")
            ok(r.get('ok') and nm == '돌쇠', f'voice rename → 돌쇠 ({nm} {dict((k, v) for k, v in r.items() if k != "state")})')
            r = await sess.handle('아무 말이나')
            ok(r.get('why') == 'no_intent', 'unknown speech → no_intent')
            await pg.evaluate("() => localStorage.removeItem('bangjaStop1210')")
            s1 = await sess.handle('그만해')
            s2 = await sess.handle('그만해')
            s3 = await sess.handle('그만해')
            ok([s1.get('stopped'), s2.get('stopped'), s3.get('stopped')] == [False, False, True], 'voice 그만해 ×3 → stops on third')
            ev = br.events.qsize()
            ok(ev > 0, f'state change events pushed ({ev})')
            await b.close()
    httpd.shutdown()


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    parse_tests()
    asyncio.run(e2e())
    print(f'\n{fails} FAIL' if fails else '\nall ok')
    sys.exit(1 if fails else 0)
