# -*- coding: utf-8 -*-
"""1123 사용자: 세계 도시 1,000곳 이상 · 명소 카드 약 1,000장 — 후보 고르기
입력: cand_raw.json·whs_raw.json(wd_fetch.py), ../harvest/wcities_full.json·citydef_full.json(게임 표)
출력: sel_cities.json (새 세계 도시), sel_lm.json (새 명소 후보, 이름 받은 뒤 줄임)"""
import json, math, os, statistics, sys, collections
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
H = os.path.dirname(os.path.abspath(__file__)); HV = os.path.join(H, '..', 'harvest')
W = json.load(open(os.path.join(HV, 'wcities_full.json'), encoding='utf-8'))['W']
CD = json.load(open(os.path.join(HV, 'citydef_full.json'), encoding='utf-8'))
cand = json.load(open(os.path.join(H, 'cand_raw.json'), encoding='utf-8'))
whs = json.load(open(os.path.join(H, 'whs_raw.json'), encoding='utf-8'))
EXCL_COUNTRY = {'Q148', 'Q17', 'Q423', 'Q884', 'Q865', 'Q711', 'Q8646', 'Q14773'}   # 중국·일본·북한·한국·대만·몽골·홍콩·마카오 — 동아시아 159곳이 맡음
COLONIAL = {'namerica', 'camerica', 'samerica', 'australia', 'safrica', 'wsib', 'csib', 'esib'}   # 세운 해를 모르면 근대 도시일 수 있어 뺌
LAST_YEAR = 1905
QUOTA = {'europe': 170, 'mideast': 60, 'india': 100, 'sea': 70, 'central': 30, 'russia': 60, 'wsib': 15, 'csib': 12, 'esib': 12,
         'nafrica': 45, 'cafrica': 50, 'safrica': 30, 'namerica': 85, 'camerica': 45, 'samerica': 75, 'australia': 25}
MIN_SEP = {'europe': 0.45}; MIN_SEP_DEF = 0.6
NEAR_EXIST = 0.5
NEW_POP_MUL = 0.8
LM_SEP = 0.3; LM_EXIST_SEP = 0.15; LM_LAST = 1910
def dist(a, b):  # 도 단위 근사
    dl = (a[1] - b[1] + 540) % 360 - 180
    return math.hypot(a[0] - b[0], dl * math.cos(math.radians((a[0] + b[0]) / 2)))
EX = [(w['lat'], w['lon']) for w in W] + [(c[2], c[3]) for c in CD]
# 지도 물빛으로 항구 고르기
IM = Image.open(os.path.join(H, '..', '..', 'img', 'cc_world.webp')).convert('RGB'); IW, IH = IM.size
LAT1, LAT0 = 80, -58.5640646055102
def px(lat, lon): return IM.getpixel((min(IW - 1, max(0, int((lon + 180) / 360 * IW))), min(IH - 1, max(0, int((LAT1 - lat) / (LAT1 - LAT0) * IH)))))
def water(p): r, g, b = p; return b > r + 40 and b > g + 15
PORT_RAD, PORT_K, PORT_N = 0.7, 5, 24   # port_tune.py: 원래 137곳과 114곳 일치 (틀린 것은 주로 강 항구)
def is_port(lat, lon, rad=PORT_RAD):
    n = sum(water(px(lat + rad * math.sin(a * 2 * math.pi / PORT_N), lon + rad * math.cos(a * 2 * math.pi / PORT_N))) for a in range(PORT_N))
    return n >= PORT_K
ok = sum(is_port(w['lat'], w['lon']) == bool(w.get('port')) for w in W); print(f'port 맞음 {ok}/{len(W)}')
# 원래 세계 도시의 나라(가장 가까운 후보로)
for w in W:
    best = min(cand, key=lambda c: dist((w['lat'], w['lon']), (c['lat'], c['lon'])))
    w['country'] = best['country'] if dist((w['lat'], w['lon']), (best['lat'], best['lon'])) < 0.35 else []
    w['modern'] = best['pop'] if dist((w['lat'], w['lon']), (best['lat'], best['lon'])) < 0.35 else 0
rat = [w['pop'] / math.sqrt(w['modern']) for w in W if w['modern'] > 0]; RATIO = statistics.median(rat); POPMAX = max(w['pop'] for w in W)
print('pop ratio', round(RATIO, 4), 'n', len(rat))
def nearest_w(c, same_country=False):
    L = [w for w in W if (not same_country or set(w['country']) & set(c['country']))]
    return min(L, key=lambda w: dist((w['lat'], w['lon']), (c['lat'], c['lon']))) if L else None
pool = collections.defaultdict(list); skip = collections.Counter()
for c in cand:
    if set(c['country']) & EXCL_COUNTRY: skip['east asia'] += 1; continue
    if any(dist((c['lat'], c['lon']), e) < NEAR_EXIST for e in EX): skip['near existing'] += 1; continue
    nw = nearest_w(c); rg = nw['rg']
    inc = c['inc']
    if inc is not None and inc > LAST_YEAR: skip['too new'] += 1; continue
    if inc is None and rg in COLONIAL: skip['unknown age (colonial)'] += 1; continue
    c['rg'] = rg; c['f'] = inc if inc is not None and inc > 1400 else 0
    pool[rg].append(c)
print('skip', dict(skip))
sel = []
for rg, L in pool.items():
    L.sort(key=lambda c: -c['pop']); got = []; sep = MIN_SEP.get(rg, MIN_SEP_DEF)
    for c in L:
        if len(got) >= QUOTA.get(rg, 30): break
        if any(dist((c['lat'], c['lon']), (g['lat'], g['lon'])) < sep for g in got): continue
        got.append(c)
    print(rg, 'pool', len(L), 'sel', len(got)); sel += got
out = []
for c in sel:
    o = nearest_w(c, True) or nearest_w(c); r = nearest_w(c)
    if o['rg'] != c['rg']: o = r
    out.append({'q': c['q'], 'lat': round(c['lat'], 3), 'lon': round(c['lon'], 3), 'rg': c['rg'], 'f': c['f'],
                'pop': int(max(3, min(POPMAX, round(RATIO * math.sqrt(c['pop']) * NEW_POP_MUL)))), 'port': 1 if is_port(c['lat'], c['lon']) else 0,
                'o': o['o'], 'g': r['g'], 'dm': r['dm'], 'from': o['id'], 'modern': int(c['pop'])})
json.dump(out, open(os.path.join(H, 'sel_cities.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('new cities', len(out), 'ports', sum(x['port'] for x in out), 'founded>0', sum(1 for x in out if x['f']))
# 명소: 세계유산 — 이미 있는 84곳 곁 제외, 같은 유산의 여러 조각은 하나로
import re
js = open(os.path.join(H, '..', '..', 'memo1123.js'), encoding='utf-8').read(); m = js[js.index('const LM = ['):]
LMX = [(float(a), float(b)) for a, b in re.findall(r"\['[a-z0-9]+','[^']*',(-?[\d.]+),(-?[\d.]+)", m[:m.index('];')])]
print('existing LM', len(LMX))
lm = []
for c in sorted(whs, key=lambda c: (c['inc'] is None, c['q'])):
    if c['inc'] is not None and c['inc'] > LM_LAST: continue
    if any(dist((c['lat'], c['lon']), e) < LM_EXIST_SEP for e in LMX): continue
    if any(dist((c['lat'], c['lon']), (g['lat'], g['lon'])) < LM_SEP for g in lm): continue
    lm.append(c)
json.dump([{'q': c['q'], 'lat': round(c['lat'], 3), 'lon': round(c['lon'], 3), 'y': c['inc'] if c['inc'] and c['inc'] > 0 else (c['inc'] or 0)} for c in lm],
          open(os.path.join(H, 'sel_lm.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('lm candidates', len(lm))

