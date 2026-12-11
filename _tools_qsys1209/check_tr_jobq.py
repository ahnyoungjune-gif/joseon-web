# -*- coding: utf-8 -*-
# 직업 일감 번역(jobdraft_tr/<언어>/<직업>.json 과 _bundles.json) 검사: 구조가 한국어 원본과 같은지, {a}·{n} 자리, 괄호·이모지·빈칸, 한글 남음, 길이 비율.
# 사용: python -I check_tr_jobq.py <언어> [직업id ...]   (직업 생략하면 그 언어 폴더 전부)
import json, glob, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
lang = sys.argv[1]; want = sys.argv[2:]
SRC = os.path.join(here, 'jobdraft'); DST = os.path.join(here, 'jobdraft_tr', lang)
BAD = re.compile(r'[()（）\[\]]|[\U0001F300-\U0001FAFF☀-➿]')
HANGUL = re.compile(r'[가-힣]')
CJK = lang in ('ja', 'zh-CN', 'zh-TW', 'th')
bad = 0; checked = 0
def err(w, m):
    global bad; bad += 1; print('X', lang, w, m)
def walk(a, b, path, w):
    """한국어 원본 a 와 번역 b 의 구조·자리표 비교"""
    if isinstance(a, dict):
        if not isinstance(b, dict): err(w, path + ' 모양 다름(dict)'); return
        if set(a) != set(b): err(w, path + ' 키 다름 ' + str(set(a) ^ set(b))); return
        for k in a:
            if k in ('id', 'stat', 'm', 'job', 'n'):
                if a[k] != b[k]: err(w, path + '.' + k + ' 값이 바뀜 ' + str(b[k])[:20])
            else: walk(a[k], b[k], path + '.' + k, w)
    elif isinstance(a, list):
        if not isinstance(b, list) or len(a) != len(b): err(w, path + ' 길이 다름 %s/%s' % (len(a), len(b) if isinstance(b, list) else '-')); return
        for i, (x, y) in enumerate(zip(a, b)): walk(x, y, '%s[%d]' % (path, i), w)
    elif isinstance(a, str):
        if not isinstance(b, str) or not b.strip(): err(w, path + ' 비어 있음'); return
        for ph in ('{a}', '{n}'):
            if (ph in a) != (ph in b): err(w, path + ' ' + ph + ' 자리 다름')
        if BAD.search(b): err(w, path + ' 금지 글 ' + BAD.search(b).group(0))
        if lang != 'ko' and HANGUL.search(b): err(w, path + ' 한글 남음: ' + b[:20])
        la, lb = len(a), len(b)
        lo, hi = (0.25, 2.2) if CJK else (0.35, 5.0)
        if la >= 8 and not (lo <= lb / la <= hi * (1 if not CJK else 2.5)): err(w, path + ' 길이 이상 %d→%d' % (la, lb))
    else:
        if a != b: err(w, path + ' 값 다름')
files = sorted(glob.glob(os.path.join(SRC, '[a-z]*.json')))
for f in files:
    job = os.path.basename(f)[:-5]
    if want and job not in want: continue
    g = os.path.join(DST, job + '.json')
    if not os.path.exists(g): continue
    try: b = json.load(open(g, encoding='utf-8'))
    except Exception as e: err(job, 'JSON 오류 ' + str(e)); continue
    a = json.load(open(f, encoding='utf-8')); checked += 1; walk(a, b, job, job)
    seen = set()
    for t in b['templates']:
        for v in t['ladder']:
            if v in seen: err(job + ':' + t['id'], 'ladder 값이 템플릿 안에서 중복')
            seen.add(v)
bf = os.path.join(DST, '_bundles.json')
if (not want or '_bundles' in want) and os.path.exists(bf):
    a = json.load(open(os.path.join(SRC, '_bundles.json'), encoding='utf-8')); b = json.load(open(bf, encoding='utf-8')); checked += 1; walk(a, b, 'bundles', '_bundles')
print('언어', lang, '검사한 파일', checked, '오류', bad); sys.exit(1 if bad else 0)
