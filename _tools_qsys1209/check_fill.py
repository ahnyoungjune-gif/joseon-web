# -*- coding: utf-8 -*-
# 값 끼우기 검사: 템플릿 문장의 {a} 자리에 ladder 값을 끼운 완성 문장에서 (A) 같은 낱말이 연달아 나오는지 (B) 끼운 값의 낱말을 문장의 다른 곳에서 또 쓰는지 찾는다.
# 사용: python -I check_fill.py [직업id ...]   (인수 없으면 jobdraft 전체). 0건이어야 통과. 조사봇이 초안 쓴 뒤 스스로 돌린다.
import json, glob, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(here, 'jobdraft')
JOSA = sorted(['이', '가', '은', '는', '을', '를', '의', '에', '에서', '로', '으로', '와', '과', '도', '만', '까지', '부터', '처럼', '보다', '에게', '께', '한테', '이다', '이며', '이고', '인', '라', '며', '고', '다', '들', '들이', '들은', '들을', '들의', '이나', '나'], key=len, reverse=True)
STOP = {'한', '두', '세', '네', '분', '명', '채', '곳', '개', '그', '이', '저', '더', '다', '큰', '작은', '새', '온', '모든', '여러', '또', '곧', '막', '저마다', '하나', '둘', '셋', '사람', '일', '것', '수'}
def stem(w):
    w = re.sub(r'[^가-힣0-9]', '', w)
    for j in JOSA:
        if w.endswith(j) and len(w) - len(j) >= 2: return w[:-len(j)]
    return w
def stems(s): return [stem(w) for w in s.split() if stem(w)]
def key(st): return st[:2] if len(st) >= 2 else st
want = sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(os.path.join(D, '[a-z]*.json')))]
total = 0
for j in want:
    d = json.load(open(os.path.join(D, j + '.json'), encoding='utf-8')); per = 0
    for t in d['templates']:
        texts = {'title': t['title']}
        if t.get('scene'):
            texts['setup'] = t['scene']['setup']
            for i, o in enumerate(t['scene']['opts']): texts['t%d' % i] = o['t']; texts['ok%d' % i] = o['ok']; texts['ko%d' % i] = o['ko']
        flagged = []
        for c, val in enumerate(t['ladder']):
            vs = [x for x in stems(val) if x not in STOP]; vk = {key(x) for x in vs}
            for name, tmpl in texts.items():
                if '{a}' not in tmpl: continue
                filled = tmpl.replace('{a}', val); st = stems(filled)
                for i in range(len(st) - 1):
                    if st[i] == st[i + 1] and st[i] not in STOP: flagged.append((c, name, 'A 연달아 ' + st[i]))
                rest = [x for x in stems(tmpl.replace('{a}', ' ')) if x not in STOP]
                for x in rest:
                    if key(x) in vk and len(x) >= 2: flagged.append((c, name, 'B 겹침 ' + x + ' / 값 ' + val)); break
        if flagged:
            per += len(flagged)
            c, name, why = flagged[0]; print('X %s %s %d건: 장%d %s %s' % (j, t['id'], len(flagged), c + 1, name, why))
    print('==', j, '템플릿 %d개 중 건수 %d' % (len(d['templates']), per)); total += per
print('총', total); sys.exit(1 if total else 0)
