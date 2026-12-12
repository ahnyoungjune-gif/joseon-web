# item1212(새 물건·약방 빚기·장터 갈래·가게별 팔기)을 모든 index*.html 에 넣는다. 여러 번 돌려도 같은 결과.
# 넣는 자리: quest731_1211.js 바로 뒤. 바뀐 파일(quest_sys1209.js, wood1201.js)은 ?v= 를 올려 캐시를 새로 받게 한다.
import glob, os, re, sys
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = 'it1212d'
TAG = ('<!--it1212 새 물건·장터 갈래: _tools_item1212/it_index_sync.py 가 넣음, 손으로 고치지 말 것-->'
       '<script src="item1212_txt.js?v=%s" charset="utf-8"></script><script src="item1212_more.js?v=%s" charset="utf-8"></script><script src="item1212.js?v=%s" charset="utf-8"></script><!--/it1212-->' % (V, V, V))
ANCHOR = re.compile(r'(<script src="quest731_1211\.js\?v=[^"]*" charset="utf-8"></script>)')
BUMP = [(re.compile(r'(src="quest_sys1209\.js\?v=)([^"]*)"'), '1212it'), (re.compile(r'(src="wood1201\.js\?v=)([^"]*)"'), '1212it')]
n = 0
for f in sorted(glob.glob(os.path.join(web, 'index*.html'))):
    b = os.path.basename(f)
    if b.startswith('index_before') or b == 'index_ko.html': continue
    s = open(f, encoding='utf-8').read(); o = s
    s = re.sub(r'<!--it1212 .*?<!--/it1212-->', '', s, flags=re.S)
    if not ANCHOR.search(s): print('! 자리 없음', b); continue
    s = ANCHOR.sub(lambda m: m.group(1) + TAG, s, count=1)
    for rx, suf in BUMP:
        s = rx.sub(lambda m: m.group(1) + (m.group(2) if m.group(2).endswith('_' + suf) else m.group(2) + '_' + suf) + '"', s)
    if s != o: open(f, 'w', encoding='utf-8', newline='').write(s); n += 1
print('고친 파일', n)
