# -*- coding: utf-8 -*-
"""11/26 직업 일대기 더빙: lines_ko.tsv (열쇠<TAB>글) → ko\<열쇠>.mp3, 6번 노인 목소리.
키는 환경변수 FISH_KEY 만 (파일에 적지 않음). python life_dub_1126.py [최대줄수] [일꾼수]"""
import os, sys, json, time, urllib.request, concurrent.futures as cf
KEY = os.environ['FISH_KEY']; MODEL = 's2.1-pro'; VOICE = 'd7ae98bb52d74c3796208c6d390c5372'
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, 'ko'); os.makedirs(O, exist_ok=True)
L = [l.split('\t', 1) for l in open(os.path.join(H, 'lines_ko.tsv'), encoding='utf-8').read().split('\n') if '\t' in l]
MAX = int(sys.argv[1]) if len(sys.argv) > 1 else len(L); W = int(sys.argv[2]) if len(sys.argv) > 2 else 4
def tts(k, text):
    dst = os.path.join(O, k + '.mp3')
    if os.path.exists(dst) and os.path.getsize(dst) > 1000: return k, 'skip'
    err = ''
    for t in range(3):
        try:
            req = urllib.request.Request('https://api.fish.audio/v1/tts', data=json.dumps({'text': text, 'reference_id': VOICE, 'format': 'mp3'}).encode(),
                                         headers={'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'model': MODEL})
            b = urllib.request.urlopen(req, timeout=180).read()
            if len(b) < 1000: raise Exception('short %d' % len(b))
            open(dst, 'wb').write(b); return k, 'ok'
        except Exception as e:
            err = str(e)[:120]; time.sleep(5 * (t + 1))
    return k, 'FAIL ' + err
ok = fail = 0
with cf.ThreadPoolExecutor(W) as ex:
    for k, r in ex.map(lambda x: tts(*x), L[:MAX]):
        if r.startswith('FAIL'): fail += 1; print(k, r, flush=True)
        else: ok += 1
        if (ok + fail) % 50 == 0: print('진행', ok + fail, '/', MAX, 'fail', fail, flush=True)
print('끝 ok', ok, 'fail', fail, flush=True)
