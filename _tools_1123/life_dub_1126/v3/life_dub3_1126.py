# -*- coding: utf-8 -*-
r"""11/26 인물 목소리: lines3.json [{key, segs:[[목소리id, 글], …]}] — 해설은 6번 노인, 따옴표 대사는 인물(스승·맞수·의뢰인) 목소리.
seg\<key>_<n>.mp3 를 만들고 0.25초 쉼을 넣어 이어 ko3\<key>.mp3. 키는 FISH_KEY 환경변수로만.
python life_dub3_1126.py gen [일꾼] | deploy"""
import os, sys, json, time, subprocess, urllib.request, concurrent.futures as cf
H = os.path.dirname(os.path.abspath(__file__)); MODEL = 's2.1-pro'
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
S = os.path.join(H, 'seg'); O = os.path.join(H, 'ko3'); os.makedirs(S, exist_ok=True); os.makedirs(O, exist_ok=True)
L = json.load(open(os.path.join(H, 'lines3.json'), encoding='utf-8'))
GAP = 0.25
def tts(dst, voice, text):
    if os.path.exists(dst) and os.path.getsize(dst) > 1000: return 'skip'
    K = os.environ['FISH_KEY']; err = ''
    for t in range(3):
        try:
            req = urllib.request.Request('https://api.fish.audio/v1/tts', data=json.dumps({'text': text, 'reference_id': voice, 'format': 'mp3'}).encode(),
                                         headers={'Authorization': 'Bearer ' + K, 'Content-Type': 'application/json', 'model': MODEL})
            b = urllib.request.urlopen(req, timeout=180).read()
            if len(b) < 1000: raise Exception('short %d' % len(b))
            open(dst, 'wb').write(b); return 'ok'
        except Exception as e:
            err = str(e)[:120]; time.sleep(5 * (t + 1))
    return 'FAIL ' + err
def one(item):
    k = item['key']; fs = []
    for i, (v, txt) in enumerate(item['segs']):
        f = os.path.join(S, f'{k}_{i}_{v[:8]}.mp3'); r = tts(f, v, txt)
        if r.startswith('FAIL'): return k, r
        fs.append(f)
    out = os.path.join(O, k + '.mp3')
    if os.path.exists(out) and all(os.path.getmtime(out) >= os.path.getmtime(f) for f in fs): return k, 'skip'
    inp = []; flt = []
    for i, f in enumerate(fs): inp += ['-i', f]; flt.append(f'[{i}:a]aresample=24000,aformat=channel_layouts=mono,apad=pad_dur={GAP}[a{i}]')
    flt.append(''.join(f'[a{i}]' for i in range(len(fs))) + f'concat=n={len(fs)}:v=0:a=1[o]')
    subprocess.run([FF, '-loglevel', 'error', '-y'] + inp + ['-filter_complex', ';'.join(flt), '-map', '[o]', '-b:a', '64k', out], check=True)
    return k, 'ok'
if sys.argv[1] == 'gen':
    W = int(sys.argv[2]) if len(sys.argv) > 2 else 4; ok = fail = 0
    with cf.ThreadPoolExecutor(W) as ex:
        for k, r in ex.map(one, L):
            if r.startswith('FAIL'): fail += 1; print(k, r, flush=True)
            else: ok += 1
            if (ok + fail) % 25 == 0: print('진행', ok + fail, '/', len(L), 'fail', fail, flush=True)
    print('끝 ok', ok, 'fail', fail, flush=True)
else:   # deploy: 인물 목소리판으로 life2_ 덮어쓰기 (6번만 있던 판은 life_dub_1126\ko 에 그대로 남음)
    DST = [(r'C:\ai game\web\snd\life', '32k'), (r'C:\game project\조선입지전\snd\life', '32k'),
           (r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Nar6Data\nar6\ko', '48k')]
    n = 0
    for it in L:
        f = os.path.join(O, it['key'] + '.mp3')
        if not os.path.exists(f): continue
        for d, br in DST: subprocess.run([FF, '-loglevel', 'error', '-y', '-i', f, '-ac', '1', '-ar', '24000', '-b:a', br, os.path.join(d, it['key'] + '.mp3')])
        n += 1
    print('넣음', n)
