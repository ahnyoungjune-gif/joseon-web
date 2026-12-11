# -*- coding: utf-8 -*-
"""1123: 세계 도시·명소 후보를 위키데이터(CC0)에서 받는다 — QLever 공개 미러(query.wikidata.org 가 장애로 1분 1번 제한이라)
python wd_fetch.py cities  → cand_raw.json   (Q515 하위 갈래 도시, 인구 MIN_POP 이상, 좌표·나라·대륙·세운 해)
python wd_fetch.py whs     → whs_raw.json    (세계유산 Q9259, 좌표·나라·세운 해)
python wd_fetch.py labels <in.json> <out.json>  → 18개 언어 이름(+설명)"""
import json, os, sys, time, urllib.parse, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
H = os.path.dirname(os.path.abspath(__file__))
EP = 'https://qlever.dev/api/wikidata'   # (옛 주소 qlever.cs.uni-freiburg.de 는 POST 를 여기로 돌림)
UA = {'User-Agent': 'JoseonGameBuilder/1.0 (offline game data build)', 'Accept': 'application/sparql-results+json'}
PFX = """PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> PREFIX schema: <http://schema.org/> """
MIN_POP = 40000
LANGS = {'ko': ['ko'], 'en': ['en'], 'ja': ['ja'], 'zh-CN': ['zh-hans', 'zh-cn', 'zh'], 'zh-TW': ['zh-hant', 'zh-tw', 'zh-hk', 'zh'], 'es': ['es'], 'pt': ['pt-br', 'pt'],
         'de': ['de'], 'fr': ['fr'], 'ru': ['ru'], 'vi': ['vi'], 'id': ['id'], 'tr': ['tr'], 'pl': ['pl'], 'it': ['it'], 'uk': ['uk'], 'th': ['th'], 'ar': ['ar']}
def sparql(q):
    for t in range(4):
        try:
            body = urllib.parse.urlencode({'query': PFX + q}).encode()   # POST: 긴 질의(한글 이름 등)도 된다
            r = urllib.request.urlopen(urllib.request.Request(EP, data=body, headers=dict(UA, **{'Content-Type': 'application/x-www-form-urlencoded'})), timeout=300)
            return json.loads(r.read())['results']['bindings']
        except Exception as e:
            print('retry', t, e, flush=True); time.sleep(15)
    raise SystemExit('failed')
def qid(u): return u.rsplit('/', 1)[1]
def year(v):
    try: return int(v[:5]) if v.startswith('-') else int(v[:4])
    except Exception: return None
def point(v):   # "Point(lon lat)"
    a = v[v.index('(') + 1:v.index(')')].split(); return float(a[1]), float(a[0])
def collect(b):
    rows = {}
    for x in b:
        c = qid(x['c']['value'])
        try: lat, lon = point(x['coord']['value'])
        except Exception: continue
        R = rows.setdefault(c, {'q': c, 'lat': lat, 'lon': lon, 'pop': 0, 'country': set(), 'inc': None, 'cont': set()})
        if 'pop' in x:
            try: R['pop'] = max(R['pop'], float(x['pop']['value']))
            except Exception: pass
        if 'country' in x: R['country'].add(qid(x['country']['value']))
        if 'cont' in x: R['cont'].add(qid(x['cont']['value']))
        if 'inc' in x:
            y = year(x['inc']['value'])
            if y is not None and (R['inc'] is None or y < R['inc']): R['inc'] = y
    return [dict(r, country=sorted(r['country']), cont=sorted(r['cont'])) for r in rows.values()]
mode = sys.argv[1]
if mode == 'cities':
    b = sparql(f"""SELECT ?c ?coord ?pop ?country ?cont ?inc WHERE {{
  ?c wdt:P1082 ?pop . FILTER(?pop >= {MIN_POP})
  ?c wdt:P31/wdt:P279* wd:Q515 .
  ?c wdt:P625 ?coord . ?c wdt:P17 ?country . OPTIONAL {{ ?country wdt:P30 ?cont }}
  OPTIONAL {{ ?c wdt:P571 ?inc }}
}}""")
    out = collect(b); json.dump(out, open(os.path.join(H, 'cand_raw.json'), 'w', encoding='utf-8'), ensure_ascii=False); print('cities', len(b), 'rows', len(out))
elif mode == 'whs':
    b = sparql("""SELECT ?c ?coord ?country ?inc WHERE {
  ?c wdt:P1435 wd:Q9259 . ?c wdt:P625 ?coord .
  OPTIONAL { ?c wdt:P17 ?country } OPTIONAL { ?c wdt:P571 ?inc }
}""")
    out = collect(b); json.dump(out, open(os.path.join(H, 'whs_raw.json'), 'w', encoding='utf-8'), ensure_ascii=False); print('whs', len(b), 'rows', len(out))
elif mode == 'labels':
    src = json.load(open(os.path.join(H, sys.argv[2]), encoding='utf-8')); ids = [r['q'] for r in src]
    want = sorted({c for v in LANGS.values() for c in v}); res = {}
    for i in range(0, len(ids), 300):
        vals = ' '.join('wd:' + q for q in ids[i:i + 300])
        flt = ','.join(f'"{c}"' for c in want)
        b = sparql(f"""SELECT ?c ?l ?d WHERE {{ VALUES ?c {{ {vals} }}
  {{ ?c rdfs:label ?l . FILTER(LANG(?l) IN ({flt})) }} UNION {{ ?c schema:description ?d . FILTER(LANG(?d) IN ({flt})) }} }}""")
        for x in b:
            R = res.setdefault(qid(x['c']['value']), {'l': {}, 'd': {}})
            if 'l' in x: R['l'][x['l']['xml:lang']] = x['l']['value']
            if 'd' in x: R['d'][x['d']['xml:lang']] = x['d']['value']
        print('labels', i, len(b), flush=True)
    def pick(m, codes):
        for c in codes:
            if c in m: return m[c]
        return None
    out = {}
    for q, R in res.items():
        out[q] = {'n': {g: pick(R['l'], cs) for g, cs in LANGS.items()}, 'd': {g: pick(R['d'], cs) for g, cs in LANGS.items()}}
    json.dump(out, open(os.path.join(H, sys.argv[3]), 'w', encoding='utf-8'), ensure_ascii=False); print('labelled', len(out))
