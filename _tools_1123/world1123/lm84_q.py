# -*- coding: utf-8 -*-
"""원래 명소 84곳의 위키데이터 번호 — QLever 에서 영어 이름(괄호 뺀 것 포함)이 같고 좌표가 가장 가까운 것 → lm84_q.json"""
import json, os, re, sys, math
sys.stdout.reconfigure(encoding='utf-8')
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
sys.argv = [sys.argv[0], 'none']
import importlib.util
spec = importlib.util.spec_from_file_location('wf', os.path.join(H, 'wd_fetch.py'))
src = open(os.path.join(H, 'wd_fetch.py'), encoding='utf-8').read(); src = src[:src.index("mode = sys.argv[1]")]
ns = {'__file__': os.path.join(H, 'wd_fetch.py')}; exec(compile(src, 'wd_fetch', 'exec'), ns)
js = open(os.path.join(H, '..', '..', 'memo1123.js'), encoding='utf-8').read(); m = js[js.index('const LM = ['):]; m = m[:m.index('];')]
LM = re.findall(r"\['([a-z0-9]+)','([^']*)',(-?[\d.]+),(-?[\d.]+)", m)
terms = {}
for id_, names, lat, lon in LM:
    v = names.split('|'); en = v[1]
    for t in {en, re.sub(r'\s*\(.*?\)', '', en).strip(), en.split(',')[0].strip(), re.sub(r'\s*\(.*?\)', '', en).split(' & ')[0].strip()}:
        terms.setdefault(t, set()).add(id_)
vals = ' '.join(json.dumps(t, ensure_ascii=False) + '@en' for t in terms)
for id_, names, lat, lon in LM:   # 한국어·일본어 이름도 (괄호 뺀 것)
    v = names.split('|')
    for k, lg in ((0, 'ko'), (2, 'ja')):
        for t in {v[k], re.sub(r'\s*[\(（].*?[\)）]', '', v[k]).strip(), v[k].split('·')[0].strip(), v[k].split('・')[0].strip()}:
            if t: terms.setdefault(t, set()).add(id_); vals += ' ' + json.dumps(t, ensure_ascii=False) + '@' + lg
b = ns['sparql'](f"""SELECT ?c ?l ?coord WHERE {{ VALUES ?l {{ {vals} }} ?c rdfs:label ?l . ?c wdt:P625 ?coord . }}""")
pos = {id_: (float(lat), float(lon)) for id_, _, lat, lon in LM}; best = {}
for x in b:
    q = ns['qid'](x['c']['value']); la, lo = ns['point'](x['coord']['value']); t = x['l']['value']
    for id_ in terms.get(t, ()):
        d = math.hypot(la - pos[id_][0], lo - pos[id_][1])
        if d < 1.5 and (id_ not in best or d < best[id_][1]): best[id_] = (q, d)
out = [{'id': id_, 'q': best[id_][0] if id_ in best else None} for id_, *_ in LM]
json.dump(out, open(os.path.join(H, 'lm84_q.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('found', sum(1 for x in out if x['q']), '/', len(out), 'missing', [x['id'] for x in out if not x['q']])
