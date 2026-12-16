# yss1213(이순신 구국영웅전 100 퀘스트)을 모든 index*.html 에 넣는다. 여러 번 돌려도 같은 결과.
# 넣는 자리: item1212 묶음(<!--/it1212-->) 바로 뒤. 한국어 글(yss1213/ko.js)은 늘 싣고, 다른 언어 글은 엔진이 필요할 때 불러온다.
import glob, os, re
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = 'yss1213a'
TAG = ('<!--yss1213 이순신 구국영웅전 100 퀘스트: _tools_yss1213/yss_index_sync.py 가 넣음, 손으로 고치지 말 것-->'
       '<script src="yss1213_data.js?v=%s" charset="utf-8"></script><script src="yss1213/ko.js?v=%s" charset="utf-8"></script><script src="yss1213.js?v=%s" charset="utf-8"></script><!--/yss1213-->' % (V, V, V))
ANCHOR = re.compile(r'(<!--/it1212-->)')
n = 0; bad = []
for f in sorted(glob.glob(os.path.join(web, 'index*.html'))):
    b = os.path.basename(f)
    if b.startswith('index_before') or b == 'index_ko.html': continue
    s = open(f, encoding='utf-8').read(); o = s
    s = re.sub(r'<!--yss1213 .*?<!--/yss1213-->', '', s, flags=re.S)
    if not ANCHOR.search(s): bad.append(b); continue
    s = ANCHOR.sub(lambda m: m.group(1) + TAG, s, count=1)
    if s != o: open(f, 'w', encoding='utf-8', newline='').write(s); n += 1
print('고친 파일', n, '· 자리 없음', bad or '없음')
