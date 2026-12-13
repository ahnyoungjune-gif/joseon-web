# 이순신 구국영웅전 그림 프롬프트 100개 합치기: 원본 22개(그대로) + Gemini가 쓴 78개
import json, os
H = os.path.dirname(os.path.abspath(__file__))
P = '16:9 handmade carved and painted wooden miniature diorama, realistic adult body proportions 1:7.5. '
S = ' No text, no hanja, no blood.'
src = json.load(open(os.path.join(H, 'yi_sun_sin_image_prompts.json'), encoding='utf-8'))
keep = json.load(open(os.path.join(H, 'prompt_keep.json'), encoding='utf-8'))
qs = json.load(open(os.path.join(H, 'yi_sun_sin_100_quests-v2.json'), encoding='utf-8'))
quests = {}
for a in qs['acts']:
    for q in a['quests']:
        quests[q['id']] = (a.get('act'), q.get('t'))
by_q = {}
for p in src['prompts']:
    if p['id'] in keep:
        by_q[keep[p['id']]] = {'prompt': p['prompt'], 'from': 'original:' + p['id']}
for line in open(os.path.join(H, 'gemini_78_mid.txt'), encoding='utf-8').read().splitlines():
    if not line.strip():
        continue
    i, m = line.split('|', 1)
    assert i not in by_q, i
    by_q[i] = {'prompt': P + m + S, 'from': 'gemini'}
ids = ['yi_%03d' % n for n in range(1, 101)]
missing = [i for i in ids if i not in by_q]
assert not missing, missing
assert set(by_q) == set(ids)
out = {'hero': src.get('hero'), 'style': src.get('style'),
       'note': 'one picture per quest; file img/yss1213/<id>.webp',
       'prompts': [dict(id=i, act=quests[i][0], title=quests[i][1], file='img/yss1213/%s.webp' % i, **by_q[i]) for i in ids]}
json.dump(out, open(os.path.join(H, 'yi_sun_sin_image_prompts_100.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('100 prompts:', sum(1 for i in ids if by_q[i]['from'] == 'gemini'), 'gemini +', sum(1 for i in ids if by_q[i]['from'] != 'gemini'), 'original')
