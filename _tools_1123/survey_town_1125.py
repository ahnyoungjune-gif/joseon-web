import os, re, glob, json
D = r'C:\시간여행조선전데모\체험판'
print('== top'); print(sorted(os.listdir(D))[:80])
vb = os.path.join(D, 'video', 'bld')
if os.path.isdir(vb):
    fs = sorted(os.listdir(vb)); print('== video/bld', len(fs)); print(fs[:200])
# 고을 그림 폴더 찾기
for sub in ['img', 'town', 'img/town', 'img/bld', 'bld']:
    p = os.path.join(D, sub)
    if os.path.isdir(p): print('==', sub, len(os.listdir(p)), sorted(os.listdir(p))[:60])
# game_ko.js 에서 건물 그림·영상 쓰는 곳
src = open(os.path.join(D, 'game_ko.js'), encoding='utf-8', errors='replace').read()
for pat in ['video/bld', 'bld_', 'town_bg', 'BLD_IMG', 'bldImg', 'TOWN_BLD', 'drawTown', 'sprPerson']:
    idx = [m.start() for m in re.finditer(re.escape(pat), src)][:5]
    print('##', pat, len(re.findall(re.escape(pat), src)))
    for i in idx[:3]: print('   ', src[max(0, i-200):i+250].replace('\n', ' ')[:450])
print('size', len(src))
