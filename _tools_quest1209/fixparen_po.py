# politics1207.js 식민지 반출 글의 괄호 빼기(설계15 12/09, 마스터봇 지시)
import re, os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'politics1207.js')
s = open(p, encoding='utf-8').read()
n = 0
def fix(m):
    global n
    key, val = m.group(1), m.group(2)
    v2 = re.sub(r"\s*[（(]\s*([^()（）]*?)\s*[）)]", lambda mm: ' · ' + mm.group(1), val)
    if v2 != val: n += 1
    return key + ": '" + v2 + "'"
s = re.sub(r"(colonyBtn|giftOn): '((?:[^'\\]|\\.)*)'", fix, s)
old = "body: t.colonyAsk + ' (' + s.exportPct + '%)'"
if old in s:
    s = s.replace(old, "body: t.colonyAsk + ' ' + t.colonyBtn(s.exportPct)")
    print('agenda body fixed')
open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('fixed', n)
q = re.findall(r"(?:colonyBtn|giftOn|colonyAsk|colonySet|spy|coupOk|coupBad|agenda|empire|rescue|exportNews|sent|notSent|yes|later|giftOff): '((?:[^'\\]|\\.)*)'", s)
print('strings', len(q), 'left with paren', [x for x in q if re.search('[()（）]', x)][:3])
