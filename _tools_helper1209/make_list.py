# 설계16: 있는 도우미 더빙 파일 목록 → snd/helper1209/helper_list1209.js (helper1209.js 가 읽음, 목록에 없는 줄은 글만)
# 더빙을 넣거나 뺀 뒤 한 번 돌린다: python make_list.py
import os, json
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'snd', 'helper1209')
out = {}
for who in sorted(os.listdir(ROOT)) if os.path.isdir(ROOT) else []:
    wd = os.path.join(ROOT, who)
    if not os.path.isdir(wd): continue
    for lg in sorted(os.listdir(wd)):
        ld = os.path.join(wd, lg)
        if not os.path.isdir(ld): continue
        ids = sorted(f[:-4] for f in os.listdir(ld) if f.endswith('.mp3') and os.path.getsize(os.path.join(ld, f)) > 0)
        if ids: out.setdefault(who, {})[lg] = ids
os.makedirs(ROOT, exist_ok=True)
js = '/* snd/helper1209/helper_list1209.js — 있는 도우미 더빙(인물·언어별 id). _tools_helper1209/make_list.py 가 만든다. */\nwindow.HELPER_AUDIO1209 = ' + json.dumps(out, ensure_ascii=False) + ';\n'
p = os.path.join(ROOT, 'helper_list1209.js'); open(p + '.tmp', 'w', encoding='utf-8').write(js); os.replace(p + '.tmp', p)
print('who', {w: {l: len(v) for l, v in d.items()} for w, d in out.items()})
