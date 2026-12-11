# 빈 울음소리(2000바이트 미만) 때문에 해설이 8초 늦게/안 나오던 것 고침: 빈 파일은 보관 폴더로 옮기고 list.json 에서 뺌. 웹 두 곳 + 유니티.
import os, json, shutil
DIRS = [r'C:\ai game\web\snd\sp_call', r'C:\game project\조선입지전\snd\sp_call',
        r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\sp_call']
BK = r'C:\이전판_보관\소리\1126callbad'
for d in DIRS:
    if not os.path.isdir(d): print('no', d); continue
    bk = os.path.join(BK, d.replace(':', '').replace('\\', '_')[-40:]); os.makedirs(bk, exist_ok=True)
    bad = []
    for fn in os.listdir(d):
        f = os.path.join(d, fn)
        if fn.endswith('.mp3') and os.path.getsize(f) < 2000:
            shutil.move(f, os.path.join(bk, fn)); bad.append(fn[:-4])
            if os.path.exists(f + '.meta'): shutil.move(f + '.meta', os.path.join(bk, fn + '.meta'))
    lj = os.path.join(d, 'list.json')
    ids = sorted(fn[:-4] for fn in os.listdir(d) if fn.endswith('.mp3'))
    if os.path.exists(lj) or 'Resources' not in d:
        if os.path.exists(lj): shutil.copy2(lj, os.path.join(bk, 'list.json'))
        json.dump(ids, open(lj, 'w', encoding='utf-8'))
    print(d, 'bad', bad, 'left', len(ids))
