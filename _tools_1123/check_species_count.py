# 웹·체험판 species1124.js 종 수·내용 검사: python check_species_count.py
# 기준: 체험판 1007종, 웹 = 체험판 전부 + 웹 전용(현재 +50 = 1057). 열매나무 6종이 둘 다 있어야 함. 이상 있으면 종료코드 1.
import json, re, sys
FILES = {'web': r'D:\ai game\web\species1124.js', 'demo': r'D:\시간여행조선전데모\체험판\species1124.js'}
TREES = ('persimmon', 'jujube', 'chestnut', 'pear', 'peach', 'apricot')
def arr(txt, name):
    m = re.search(r'^\s*const %s = ' % name, txt, re.M); v, _ = json.JSONDecoder().raw_decode(txt[m.end():]); return v
R = {}
for k, p in FILES.items():
    t = open(p, encoding='utf-8').read(); ids = [x[0] for x in arr(t, 'SP')]; ko = arr(t, 'SPN').get('ko', {})
    R[k] = dict(ids=ids, dup=len(ids) - len(set(ids)), miss=[i for i in ids if i not in ko], trees=[i for i in TREES if i not in ids])
    print('%s: %d종, 중복 %d, ko 글 없음 %d, 빠진 열매나무 %s' % (k, len(ids), R[k]['dup'], len(R[k]['miss']), R[k]['trees']))
ok = all(not r['dup'] and not r['miss'] and not r['trees'] for r in R.values())
extra = set(R['demo']['ids']) - set(R['web']['ids']); print('체험판에만 있는 종:', sorted(extra))
ok = ok and len(R['demo']['ids']) == 1007 and not extra
print('결과:', 'OK' if ok else 'NG'); sys.exit(0 if ok else 1)
