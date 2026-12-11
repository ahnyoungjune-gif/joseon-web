# 생물 울음소리 1000종: Commons 검색 → 고르기 → transcoded mp3 받기 → 7초 다듬기. 컨테이너에서(PC는 429).
import re, json, os, time, subprocess, urllib.parse, urllib.request, sys
src = open('orig.py', encoding='utf-8').read()
ns = {}
pre = src.split('def do_search')[0].replace("HERE = os.path.dirname(os.path.abspath(__file__))", "HERE='.'")
exec(pre, ns)
SCI, SKIP, search, score = ns['SCI'], ns['SKIP'], ns['search'], ns['score']
BAD, OKL = ns['BAD_TITLE'], ns['OK_LIC']
for x in json.load(open('sp_pick.json', encoding='utf-8')):
    if x.get('k') == 'p': SKIP.add(x['id'])
    SCI.setdefault(x['id'], (x['sci'], x['en'].lower()))
old = json.load(open('old_credits.json', encoding='utf-8'))
os.makedirs('out', exist_ok=True); os.makedirs('raw', exist_ok=True)
cred = json.load(open('credits.json', encoding='utf-8')) if os.path.exists('credits.json') else {}
done = json.load(open('done.json', encoding='utf-8')) if os.path.exists('done.json') else {}
UA = 'JoseonGameDev/1.0 (game sound credits)'
def tc_url(u):
    if u.lower().endswith('.mp3'): return u
    m = re.match(r'(https://upload\.wikimedia\.org/wikipedia/commons)/(\w)/(\w\w)/(.+)$', u)
    return f'{m.group(1)}/transcoded/{m.group(2)}/{m.group(3)}/{m.group(4)}/{m.group(4)}.mp3' if m else u
def get(u, dst):
    req = urllib.request.Request(u, headers={'User-Agent': UA})
    for k in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r: open(dst, 'wb').write(r.read()); return True
        except Exception as e:
            time.sleep(5 + 10 * k)
    return False
ids = list(SCI)
PRI = 'reddeer andescondor cheetah chimp emu formosamonkey gibbon goldeagle hippo otter toucan walrus wolf grizzly'.split()
ids = [b for b in PRI if b in SCI] + [i for i in ids if i not in PRI]
for n, k in enumerate(ids):
    if k in SKIP or k in done or k in old: continue
    sci, en = SCI[k]; seen, cands = set(), []
    for term in [f'"{sci}"', f'{en} call']:
        for c in search(term):
            if c['title'] in seen: continue
            seen.add(c['title'])
            if BAD.search(c['title']) or not OKL.search(c['lic'] or ''): continue
            if c['dur'] and (c['dur'] < 0.8 or c['dur'] > 900): continue
            c['s'] = score(c, sci, en); cands.append(c)
        time.sleep(6.0)
    cands.sort(key=lambda c: -c['s'])
    best = cands[0] if cands and cands[0]['s'] >= 6 else None
    done[k] = best['title'] if best else None
    if best:
        raw = f'raw/{k}.mp3'
        if get(tc_url(best['url']), raw) or get(best['url'], raw):
            r = subprocess.run([r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe', '-loglevel', 'error', '-y', '-i', raw, '-t', '2', '-af', 'silenceremove=start_periods=1:start_threshold=-40dB,afade=t=out:st=1.6:d=0.4,loudnorm=I=-18:TP=-2:LRA=11',
                                '-ac', '1', '-ar', '44100', '-b:a', '96k', f'out/{k}.mp3'])
            if os.path.exists(f'out/{k}.mp3') and os.path.getsize(f'out/{k}.mp3') > 3000:
                cred[k] = {'file': best['title'], 'page': best['page'], 'artist': best['artist'], 'license': best['lic']}
            else: done[k] = None
        else: done[k] = None
    if n % 5 == 0 or k in PRI:
        json.dump(done, open('done.json', 'w', encoding='utf-8'), ensure_ascii=False); json.dump(cred, open('credits.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print(n, len(ids), 'got', len(cred), flush=True)
json.dump(done, open('done.json', 'w', encoding='utf-8'), ensure_ascii=False); json.dump(cred, open('credits.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ALL DONE', len(cred), flush=True)
