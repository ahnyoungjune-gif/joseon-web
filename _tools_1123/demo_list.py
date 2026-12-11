# 11/26 체험판 줄이기 분석: 폴더별 파일 이름 앞부분 무리
import os, collections, re, sys
R = r'C:\시간여행조선전데모\체험판'
for sub in sys.argv[1:]:
    d = os.path.join(R, sub); fs = sorted(f for f in os.listdir(d) if os.path.isfile(os.path.join(d, f)))
    c = collections.Counter(re.sub(r'[\d_\-]*\..*$', '', re.split(r'[_\-]', f)[0]) + '*' + os.path.splitext(f)[1] for f in fs)
    print('==', sub, len(fs), round(sum(os.path.getsize(os.path.join(d, f)) for f in fs) / 1e6, 1), 'MB')
    print('  ', ', '.join(f'{k}:{v}' for k, v in c.most_common(40)))
