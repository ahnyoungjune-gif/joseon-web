#!/usr/bin/env python3
"""voice_command.py (12/13) — 방자·방년이 음성조작(2단계) 로컬 다리.

말(또는 친 글) → 의도 사전(intents_ko.json) → {cmd, args} → WebSocket → 게임 페이지(bangja_agent1213.js)
→ 페이지가 'bangja:cmd' CustomEvent 로 쏘아 BangjaAgent.run() 이 실행 → 결과를 돌려받아 출력.

  python _tools_bangja1213/voice_command.py                # 글자 입력(기본). 게임 주소를 출력해 줌
  python _tools_bangja1213/voice_command.py --stt whisper  # 마이크 + faster-whisper (설치돼 있을 때만)
  python _tools_bangja1213/voice_command.py --parse "3번 칸에 저장해"   # 의도 풀이만 보기

게임 쪽 접속: index.html?bangjaws=<port>&bk=<token>  (2단계 이용권이 있을 때만 페이지가 접속)
안전: 127.0.0.1 에만 묶음 · 토큰이 맞아야 접속 · Origin 은 localhost/127.0.0.1/file(null)/--origin 만.
소리를 내지 않는다(대답은 게임 화면 글자와 이 창 출력).
"""
import argparse
import asyncio
import json
import os
import re
import secrets
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_PORT = 47213


# ---------------- 의도 사전 ----------------
class Intents:
    def __init__(self, path=HERE / 'intents_ko.json'):
        self.d = json.loads(Path(path).read_text(encoding='utf-8'))
        self.yes = [re.compile(p) for p in self.d.get('yes', [])]
        self.no = [re.compile(p) for p in self.d.get('no', [])]
        self.rules = [(it, [re.compile(p) for p in it['re']]) for it in self.d['intents']]

    @staticmethod
    def norm(text):
        return re.sub(r'[\s.,!?~…"\'“”‘’]+', '', str(text or '')).lower()

    def is_yes(self, text):
        t = self.norm(text)
        return any(r.search(t) for r in self.yes)

    def is_no(self, text):
        t = self.norm(text)
        return any(r.search(t) for r in self.no)

    def parse(self, text):
        """글 → {'cmd':…, 'args':{…}} 또는 None"""
        t = self.norm(text)
        if not t:
            return None
        for it, regs in self.rules:
            for r in regs:
                m = r.search(t)
                if not m:
                    continue
                args = {k: v for k, v in m.groupdict().items() if v}
                cmd = it['cmd']
                if it.get('keep_text'):
                    args = {'text': str(text)}
                if it.get('path'):
                    args['path'] = it['path']
                if 'slot' in args:
                    args['slot'] = int(args['slot'])
                if cmd == 'msg.choose':
                    if 'k' in args:
                        args['k'] = int(args['k']) - 1
                    elif 'ord' in args:
                        args = {'k': self.d['ord'][args['ord']]}
                if cmd == 'building' and 'name' in args:
                    args = {'id': self.d['building_id'].get(args['name'], args['name'])}
                if cmd == 'rename':
                    who = self.d['who_id'].get(args.pop('who', ''), '')
                    args = {'name': args.get('name', '')}
                    if who:
                        args['id'] = who
                return {'cmd': cmd, 'args': args}
        return None


# ---------------- 다리(WebSocket 서버) ----------------
class Bridge:
    def __init__(self, port, token, origins=(), out=print):
        self.port, self.token, self.out = port, token, out
        self.origins = set(origins)
        self.conn = None
        self.hello = None
        self.wait = {}
        self.seq = 0
        self.events = asyncio.Queue()

    def origin_ok(self, origin):
        if not origin or origin == 'null':
            return True   # file:// 로 연 게임
        if origin in self.origins:
            return True
        return bool(re.match(r'^https?://(localhost|127\.0\.0\.1)(:\d+)?$', origin))

    async def process_request(self, connection, request):
        from urllib.parse import urlparse, parse_qs
        q = parse_qs(urlparse(request.path).query)
        if (q.get('k') or [''])[0] != self.token:
            return connection.respond(403, 'bad token\n')
        if not self.origin_ok(request.headers.get('Origin')):
            return connection.respond(403, 'bad origin\n')
        return None

    async def handler(self, conn):
        if self.conn is not None:
            try:
                await self.conn.close()
            except Exception:
                pass
        self.conn = conn
        try:
            async for raw in conn:
                try:
                    msg = json.loads(raw)
                except Exception:
                    continue
                t = msg.get('t')
                if t == 'hello':
                    self.hello = msg
                    self.out(f'[연결] 게임 {msg.get("v")} · 단계 {msg.get("tier")} · 명령 {len(msg.get("cmds") or [])}개')
                elif t == 'result' and msg.get('id') in self.wait:
                    fut = self.wait.pop(msg['id'])
                    if not fut.done():
                        fut.set_result(msg)
                elif t == 'event':
                    await self.events.put(msg)
        finally:
            if self.conn is conn:
                self.conn = None
                self.out('[끊김] 게임 페이지 연결이 끊겼다')

    async def send(self, obj, timeout=30):
        if self.conn is None:
            return {'ok': False, 'why': 'no_game'}
        if 'id' not in obj:
            self.seq += 1
            obj['id'] = f'v{self.seq}'
        fut = asyncio.get_running_loop().create_future()
        self.wait[obj['id']] = fut
        await self.conn.send(json.dumps(obj, ensure_ascii=False))
        try:
            return await asyncio.wait_for(fut, timeout)
        except asyncio.TimeoutError:
            self.wait.pop(obj['id'], None)
            return {'id': obj['id'], 'ok': False, 'why': 'timeout'}

    async def connected(self, timeout=60):
        for _ in range(int(timeout * 10)):
            if self.conn is not None and self.hello:
                return True
            await asyncio.sleep(0.1)
        return False

    def serve(self):
        from websockets.asyncio.server import serve
        return serve(self.handler, '127.0.0.1', self.port, process_request=self.process_request, max_size=2 ** 20)


# ---------------- 말 한 마디 처리(확인 흐름 포함) ----------------
class Session:
    def __init__(self, bridge, intents, out=print):
        self.b, self.i, self.out = bridge, intents, out
        self.pending = None   # 확인 기다리는 명령

    async def handle(self, text):
        text = str(text or '').strip()
        if not text:
            return None
        if self.pending:   # "3번 칸에 저장할깝쇼?" 다음 말
            p, self.pending = self.pending, None
            if self.i.is_yes(text):
                r = await self.b.send({'t': 'cmd', 'id': p['id'], 'cmd': p['cmd'], 'args': p['args'], 'confirm': True, 'from': 'voice'})
                self.report(r)
                return r
            if self.i.is_no(text):
                self.out('[취소]')
                return {'ok': False, 'why': 'cancelled'}
        intent = self.i.parse(text)
        if not intent:
            self.out(f'[모름] "{text}"')
            return {'ok': False, 'why': 'no_intent'}
        if intent['cmd'] == 'get':
            r = await self.b.send({'t': 'get', 'path': intent['args'].get('path')})
        else:
            r = await self.b.send({'t': 'cmd', 'cmd': intent['cmd'], 'args': intent['args'], 'from': 'voice'})
        if r.get('why') == 'confirm':
            self.pending = {'id': r['id'], 'cmd': intent['cmd'], 'args': intent['args']}
            self.out(f'[확인] {r.get("ask")} (응/아니)')
        else:
            self.report(r, intent)
        return r

    def report(self, r, intent=None):
        if 'value' in r and r.get('ok'):
            self.out(f'[답] {json.dumps(r["value"], ensure_ascii=False)}')
        elif r.get('ok'):
            s = r.get('state') or {}
            self.out(f'[됨] {r.get("cmd")}' + (f' · 창 {s.get("win")}' if s.get('win') else '') + (f' · {s.get("money")}냥' if 'money' in s else ''))
        else:
            self.out(f'[안 됨] {r.get("cmd") or (intent or {}).get("cmd")} · {r.get("why")}')


# ---------------- 입력: 글자 / 음성(선택) ----------------
async def text_lines():
    loop = asyncio.get_running_loop()
    while True:
        line = await loop.run_in_executor(None, sys.stdin.readline)
        if not line:
            return
        yield line.strip()


async def whisper_lines(model_size='small', secs=4.0):
    try:
        import numpy as np  # noqa
        import sounddevice as sd
        from faster_whisper import WhisperModel
    except ImportError as e:
        raise SystemExit(f'음성 인식 모듈이 없다({e.name}). pip install faster-whisper sounddevice  — 또는 글자 입력으로 쓰자.')
    model = WhisperModel(model_size, device='auto', compute_type='auto')
    loop = asyncio.get_running_loop()
    print(f'[듣기] {secs:.0f}초씩 듣는다. Ctrl+C 로 끝.')
    while True:
        audio = await loop.run_in_executor(None, lambda: sd.rec(int(secs * 16000), samplerate=16000, channels=1, dtype='float32', blocking=True))
        segs, _ = await loop.run_in_executor(None, lambda: model.transcribe(audio[:, 0], language='ko', vad_filter=True))
        t = ''.join(s.text for s in segs).strip()
        if t:
            print(f'> {t}')
            yield t


async def main_async(a):
    intents = Intents(a.intents)
    if a.parse:
        print(json.dumps(intents.parse(a.parse), ensure_ascii=False))
        return
    token = a.token or os.environ.get('BANGJA_WS_TOKEN') or secrets.token_urlsafe(16)
    bridge = Bridge(a.port, token, a.origin)
    sess = Session(bridge, intents)
    async with bridge.serve():
        print(f'[다리] ws://127.0.0.1:{a.port}  토큰 {token}')
        print(f'[게임] index.html?test=bangja2&bangjaws={a.port}&bk={token}   (실제 판은 2단계 이용권 필요, test=bangja2 는 시험용)')
        if not await bridge.connected(timeout=a.wait):
            print('[다리] 게임 페이지 연결을 기다리는 중… 입력은 연결된 뒤 보낸다')
        src = whisper_lines(a.model) if a.stt == 'whisper' else text_lines()
        async for t in src:
            if t in ('/q', '/quit', '끝'):
                break
            await sess.handle(t)


def main():
    ap = argparse.ArgumentParser(description='방자·방년이 음성조작 다리')
    ap.add_argument('--port', type=int, default=DEFAULT_PORT)
    ap.add_argument('--token')
    ap.add_argument('--origin', action='append', default=[], help='추가로 허용할 게임 출처(예: https://example.com)')
    ap.add_argument('--stt', choices=['text', 'whisper'], default='text')
    ap.add_argument('--model', default='small')
    ap.add_argument('--wait', type=float, default=1.0, help='시작할 때 게임 연결을 기다리는 초')
    ap.add_argument('--intents', default=str(HERE / 'intents_ko.json'))
    ap.add_argument('--parse', help='의도 풀이만 출력하고 끝')
    a = ap.parse_args()
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    try:
        asyncio.run(main_async(a))
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
