# 11/26: ffx 에 묶인 소리를 게임이 <audio>/new Audio 로도 쓰는지 확인 (그렇다면 낱 파일을 지우면 안 됨)
import os, re, json, glob
R = r'C:\시간여행조선전데모\체험판'
s = open(os.path.join(R, 'ffx.js'), encoding='utf-8').read()
i = s.find('var IDX = ') + 10; j = s.find('};', i)
idx = json.loads(s[i:j + 1])
names = {}
for k in idx:
    if k.endswith('.mp3'): names.setdefault(os.path.basename(k)[:-4], []).append(k)
srcs = {os.path.relpath(f, R): open(f, encoding='utf-8', errors='ignore').read() for f in glob.glob(os.path.join(R, '*.js')) + glob.glob(os.path.join(R, '*.html')) + glob.glob(os.path.join(R, '전투실험실', '*.html')) + glob.glob(os.path.join(R, '전투실험실', '*.js'))}
for f, t in srcs.items():
    if f.startswith('game_') and f != 'game_ko.js': continue
    if f.startswith('index_') : continue
    for m in re.finditer(r'.{0,120}(new Audio|\.src\s*=|<audio).{0,140}', t):
        seg = m.group(0)
        if 'snd' in seg or 'mp3' in seg or 'vo' in seg:
            print(f, '|', seg.replace('\n', ' ')[:260])
print('mp3 in idx', sum(len(v) for v in names.values()))
print([k for k in idx if k.startswith('snd/') and k.count('/') == 1])
