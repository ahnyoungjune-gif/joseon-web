# 사용: python3 -I _tools_riftquest1212/build.py   (저장소 맨 위에서)
#  1) 검사: 형식·금지 글·조건 종류·고을 id·events.js 사건 id·기존 운명 과제와 겹침
#  2) riftquest1212.src.js + rq_data.json → riftquest1212.js
#  3) kq_add.json 의 운명 과제를 kingquest1201.js 의 KQ 표에 (해·달 순서로) 넣거나 같은 id 면 바꾼다
import json, re, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.join(ROOT, '_tools_riftquest1212')
rd = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()

BAD = re.compile(r'[()（）\[\]]|[\U0001F300-\U0001FAFF☀-➿]|\d+\s*(시간|분|초)\b|몇\s*(시간|분)')
MODERN = ['타이밍', '시스템', '미션', '팀', '체크', '일제', '군홧발', '파스', '메모', '스트레스']
KQ_S = {'sold', 'mind', 'wall', 'edu', 'agri', 'safe', 'tech', 'money', 'fame', 'sta', 'ret', 'own', 'bld'}
KQ_PEN = {'mind', 'depose', 'death', 'north', 'south', 'west', 'imjin', 'samjeondo', 'famine', 'eulmi', 'eulsa', 'lost'}
RQ_S = {'dmoney', 'dfame', 'ret', 'sta', 'at', 'ncity', 'battles', 'tech'}
RQ_PEN = {'fame', 'weak', 'mind'}

cities = set(re.findall(r"\['(\w+)','[^']+',[\d.]+,[\d.]+,'", rd('data.js')))
hev = set(re.findall(r"\{id:'(\w+)',y:\d+,m:\d+,reg:", rd('events.js')))
kqs = rd('kingquest1201.js')
m = re.search(r'const KQ = (\[.*?\]);\n', kqs, re.S)
KQ = json.loads(m.group(1))
kings = set(re.findall(r"id: '(\w+)', n: '[^']+'.{0,300}?roleType: 'drifter_king'", rd('timeheroes1130.js'), re.S)) | {'danjong'}

ADD = json.load(open(os.path.join(HERE, 'kq_add.json'), encoding='utf-8'))
RQ = json.load(open(os.path.join(HERE, 'rq_data.json'), encoding='utf-8'))
bad = 0
def err(w, msg):
    global bad; bad += 1; print('X', w, msg)
def strs(x):
    if isinstance(x, str): yield x
    elif isinstance(x, dict):
        for v in x.values(): yield from strs(v)
    elif isinstance(x, list):
        for v in x: yield from strs(v)
def text_check(q):
    for k in ('t', 'd', 'ng', 'ok'):
        z = q.get(k) or ''
        if not z: err(q.get('id'), k + ' 비어 있음')
        mm = BAD.search(z)
        if mm: err(q['id'], '금지 글 ' + mm.group(0) + ' : ' + z[:30])
        if '당신' in z: err(q['id'], '당신 호칭')
        for w in MODERN:
            if w in z: err(q['id'], '시대에 안 맞는 말 ' + w)
def cond_check(q, allowed):
    for g in q.get('g') or []:
        if g.get('s') not in allowed: err(q['id'], '없는 조건 ' + str(g.get('s')))
        for c in g.get('c') or []:
            if c not in cities: err(q['id'], '없는 고을 ' + c)
        if g.get('s') == 'at' and g.get('v') not in cities: err(q['id'], '없는 고을 ' + str(g.get('v')))
    if not q.get('g'): err(q['id'], '조건 없음')
    ev = q.get('ev') or []
    for e in ([ev] if isinstance(ev, str) else ev):
        if e not in hev: err(q['id'], 'events.js 에 없는 사건 ' + e)

old_ids = {q['id'] for q in KQ}
for q in ADD:
    for k in ('id', 'k', 'y', 'm', 't', 'd', 'g', 'pen', 'ng', 'ok'):
        if k not in q: err(q.get('id'), k + ' 없음')
    if q['k'] not in kings: err(q['id'], '없는 왕 ' + q['k'])
    if q['pen'] not in KQ_PEN: err(q['id'], '없는 벌 ' + q['pen'])
    cond_check(q, KQ_S); text_check(q)
    for o in KQ:
        if o['id'] != q['id'] and o['k'] == q['k'] and (o['y'], o['m']) == (q['y'], q['m']): err(q['id'], '같은 왕 같은 달 과제 있음 ' + o['id'])
        if o['id'] != q['id'] and o['t'] == q['t']: err(q['id'], '제목 겹침 ' + o['id'])
for q in RQ:
    for k in ('id', 'y', 'm', 't', 'd', 'g', 'pen', 'ng', 'ok'):
        if k not in q: err(q.get('id'), k + ' 없음')
    if q['pen'] not in RQ_PEN: err(q['id'], '없는 벌 ' + q['pen'])
    cond_check(q, RQ_S); text_check(q)
if len({q['id'] for q in RQ}) != len(RQ): err('rq', 'id 겹침')
if bad:
    print('X %d — 만들지 않음' % bad); sys.exit(1)

# 2) riftquest1212.js
src = rd('riftquest1212.src.js')
RQs = sorted(RQ, key=lambda q: (q['y'], q['m']))
out = src.replace('__DATA__', json.dumps(RQs, ensure_ascii=False))
open(os.path.join(ROOT, 'riftquest1212.js'), 'w', encoding='utf-8').write(out)

# 3) kingquest1201.js 의 KQ 표
byid = {q['id']: q for q in KQ}
for q in ADD: byid[q['id']] = q
order = [q['id'] for q in KQ] + [q['id'] for q in ADD if q['id'] not in old_ids]
NEW = sorted((byid[i] for i in order), key=lambda q: (q['y'], q['m']))
kqs2 = kqs[:m.start(1)] + json.dumps(NEW, ensure_ascii=False) + kqs[m.end(1):]
open(os.path.join(ROOT, 'kingquest1201.js'), 'w', encoding='utf-8').write(kqs2)
print('OK — 구국 과제 %d개, 운명 과제 %d개(새 %d)' % (len(RQs), len(NEW), len([q for q in ADD if q['id'] not in old_ids])))
