# 11/25 체험판 파일 수 분석: 폴더별 개수·용량 + 묶을 수 있는 후보
import os, collections, sys
R = r'C:\시간여행조선전데모\체험판'
DEPTH = int(sys.argv[1]) if len(sys.argv) > 1 else 2
c = collections.Counter(); s = collections.Counter()
for dp, dn, fn in os.walk(R):
    rel = os.path.relpath(dp, R).split(os.sep)
    k = '/'.join(rel[:DEPTH])
    for f in fn:
        c[k] += 1; s[k] += os.path.getsize(os.path.join(dp, f))
for k, n in sorted(c.items(), key=lambda x: -x[1])[:60]:
    print(n, round(s[k] / 1e6, 1), k)
print('total', sum(c.values()))
