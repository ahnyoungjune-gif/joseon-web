# -*- coding: utf-8 -*-
# ComfyUI 대기열 보기 · 카드 그림(lm_/ach_ 접두)만 지우기: python comfy_queue.py [del]
import json, sys, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
B = 'http://127.0.0.1:8188'
q = json.loads(urllib.request.urlopen(B + '/queue').read())
def tag(item):
    s = json.dumps(item[2], ensure_ascii=False)
    for k in ('"filename_prefix": "', '"filename_prefix":"'):
        i = s.find(k)
        if i >= 0: return s[i + len(k):s.index('"', i + len(k))]
    return '?'
run = [(x[1], tag(x)) for x in q['queue_running']]; pend = [(x[1], tag(x)) for x in q['queue_pending']]
print('running', run); print('pending', pend)
if len(sys.argv) > 1 and sys.argv[1] == 'del':
    ids = [i for i, t in pend if t.startswith('lm_') or t.startswith('ach_')]
    if ids:
        urllib.request.urlopen(urllib.request.Request(B + '/queue', data=json.dumps({'delete': ids}).encode(), headers={'Content-Type': 'application/json'}))
    if any(t.startswith('lm_') or t.startswith('ach_') for _, t in run):
        urllib.request.urlopen(urllib.request.Request(B + '/interrupt', data=b'{}', headers={'Content-Type': 'application/json'}))
    print('deleted pending', ids, 'interrupt running card', any(t.startswith(('lm_', 'ach_')) for _, t in run))
