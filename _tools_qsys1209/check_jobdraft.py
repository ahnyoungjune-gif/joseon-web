# -*- coding: utf-8 -*-
# 조사봇 초안(jobdraft/<직업>.json) 형식·겹침 검사. 사용: python -I check_jobdraft.py [직업id ...]
import json, glob, os, re, sys, itertools
here = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(here, 'jobdraft')
STATS = {'int', 'str', 'cha', 'tac', 'biz', 'spe', 'cra'}
BAD = re.compile(r'[()（）\[\]]|[\U0001F300-\U0001FAFF☀-➿]|\d+\s*(시간|분|초)|몇\s*(시간|분)|(시간|분)\s*(걸|뒤|후)')
want = sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(os.path.join(D, '[a-z]*.json')))]
bad = 0; docs = {}
def err(j, m):
    global bad; bad += 1; print('X', j, m)
for j in want:
    f = os.path.join(D, j + '.json')
    if not os.path.exists(f): err(j, '파일 없음'); continue
    try: d = json.load(open(f, encoding='utf-8'))
    except Exception as e: err(j, 'JSON 오류 ' + str(e)); continue
    docs[j] = d
    if d.get('job') != j: err(j, 'job 키가 파일명과 다름')
    ch = d.get('chapters') or []
    if len(ch) != 10: err(j, 'chapters 가 10개가 아님(%d)' % len(ch))
    T = d.get('templates') or []
    if len(T) < 25: err(j, '템플릿 %d개(<25)' % len(T))
    ids, titles, scenes = set(), set(), set()
    for i, t in enumerate(T):
        w = '%s#%d' % (j, i + 1)
        if t.get('id') in ids: err(w, 'id 중복')
        ids.add(t.get('id')); m = t.get('m', 'scene')
        if '{a}' not in t.get('title', ''): err(w, 'title 에 {a} 없음')
        if t.get('title') in titles: err(w, 'title 중복')
        titles.add(t.get('title'))
        L = t.get('ladder') or []
        if len(L) != 10: err(w, 'ladder %d개(!=10)' % len(L))
        if len(set(L)) < len(L): err(w, 'ladder 안 중복')
        if m == 'scene':
            sc = t.get('scene') or {}; o = sc.get('opts') or []
            if not sc.get('setup'): err(w, 'setup 없음')
            if not 2 <= len(o) <= 3: err(w, 'opts %d개' % len(o))
            for k in o:
                if k.get('stat') not in STATS: err(w, 'stat 잘못 ' + str(k.get('stat')))
                if not (k.get('t') and k.get('ok') and k.get('ko')): err(w, '선택지 칸 비어 있음')
            if len({k.get('stat') for k in o}) < len(o): err(w, '선택지 능력치가 같음')
            if sc.get('setup') in scenes: err(w, 'setup 중복')
            scenes.add(sc.get('setup'))
        else:
            n = t.get('n') or []
            if len(n) != 10: err(w, 'n 이 10개가 아님')
        def strs(x):
            if isinstance(x, str): yield x
            elif isinstance(x, dict):
                for v in x.values(): yield from strs(v)
            elif isinstance(x, list):
                for v in x: yield from strs(v)
        for z in strs(t):
            mm = BAD.search(z)
            if mm: err(w, '금지 글 ' + mm.group(0) + ' : ' + z[:30]); break
            if '당신' in z: err(w, '당신 호칭: ' + z[:30]); break
    for k in ch:
        if BAD.search(k): err(j, '장 이름 금지 글 ' + k)
# 직업 사이 겹침: 제목(ladder 값 제외)과 장면 setup 의 글자 3-gram 겹침
def grams(s): s = re.sub(r'\s+', '', s); return {s[i:i + 3] for i in range(len(s) - 2)}
print('--- 직업 사이 제목 유사(3-gram 자카드 0.5 이상) ---')
hits = 0
for a, b in itertools.combinations(docs, 2):
    GA = [(t.get('title', ''), grams(t.get('title', '').replace('{a}', ''))) for t in docs[a].get('templates', [])]
    GB = [(t.get('title', ''), grams(t.get('title', '').replace('{a}', ''))) for t in docs[b].get('templates', [])]
    for ta, ga in GA:
        for tb, gb in GB:
            if ga and gb and len(ga & gb) / len(ga | gb) >= 0.5: hits += 1; print('~', a, ta, '|', b, tb)
print('제목 유사 쌍', hits, '/ 검사 직업', len(docs), '/ 오류', bad)
sys.exit(1 if bad else 0)
