import os, re
D = r'C:\시간여행조선전데모\체험판'
src = open(os.path.join(D, 'game_ko.js'), encoding='utf-8', errors='replace').read()
out = []
for pat in ['풀무질', '무기·갑옷 구입', '병사 무장', 'function bActions']:
    for m in list(re.finditer(re.escape(pat), src))[:4]:
        out.append('#### ' + pat + ' @' + str(m.start()) + '\n' + src[max(0, m.start() - 700):m.start() + 500])
open(r'C:\Users\Administrator\Downloads\ws_src.txt', 'w', encoding='utf-8').write('\n\n'.join(out))
# 다른 언어 파일에도 같은 자리 표시가 있는지 (언어와 상관없이 쓸 수 있는 실마리)
for lg in ['en', 'ja']:
    s = open(os.path.join(D, 'game_' + lg + '.js'), encoding='utf-8', errors='replace').read()
    i = s.find('function bActions'); print(lg, i, len(s))
