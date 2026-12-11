import json, re
s = open(r'C:\ai game\web\lm1124.js', encoding='utf-8').read()
AMB = json.loads(re.search(r'const AMB = (\{.*?\});', s, re.S).group(1))
d = json.load(open(r'C:\Users\Administrator\Downloads\wl_cards_lm_1126.json', encoding='utf-8'))
L = [x[0] for x in d['lm'][:84]]
from collections import Counter
print(Counter(AMB.get(k) for k in L))
print(' | '.join(f"{k}:{d['i18'][k][0]}={AMB.get(k)}" for k in L))
print('sp keys', sum(1 for k in AMB if k.startswith('sp_')), 'world hQ', sum(1 for k in AMB if k.startswith('hQ')), 'total', len(AMB))
