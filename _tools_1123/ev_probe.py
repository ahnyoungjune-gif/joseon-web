# 11/26 노량 다시: 사건 영상을 게임이 어떻게 트는지(영상 소리 켜는지, 해설 mp3 와 자막)
import re, os
W = r'C:\ai game\web'
s = open(os.path.join(W, 'game_ko.js'), encoding='utf-8', errors='ignore').read() if os.path.exists(os.path.join(W, 'game_ko.js')) else ''
for f in [x for x in os.listdir(W) if x.endswith('.js')]:
    t = open(os.path.join(W, f), encoding='utf-8', errors='ignore').read()
    for m in re.finditer(r'.{0,160}video/ev/.{0,260}', t):
        print(f, '|', m.group(0).replace('\n', ' ')[:420]); print()
        break
    for m in re.finditer(r".{0,120}(nar6/[^'\"`]*ev_|'ev_'\+|`ev_).{0,200}", t):
        print(f, 'NAR |', m.group(0).replace('\n', ' ')[:330]); print(); break
