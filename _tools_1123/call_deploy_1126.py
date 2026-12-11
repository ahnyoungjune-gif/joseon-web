# spcall_pc\out\*.mp3 (Commons 울음 2초) → 세 곳 snd/sp_call + list.json. 이미 있는 것(Pixabay로 넣은 범·사자 등)은 건드리지 않음. 출처는 spcall_pc\credits.json
import os, json, shutil
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'spcall_pc', 'out')
DIRS = [r'C:\ai game\web\snd\sp_call', r'C:\game project\조선입지전\snd\sp_call',
        r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\sp_call']
KEEP = {'tiger', 'lion', 'asianlion', 'cat'}
n = 0
for d in DIRS:
    if not os.path.isdir(d): continue
    for fn in os.listdir(OUT):
        k = fn[:-4]
        if not fn.endswith('.mp3') or k in KEEP or os.path.getsize(os.path.join(OUT, fn)) < 3000: continue
        t = os.path.join(d, fn)
        if os.path.exists(t): continue
        shutil.copy2(os.path.join(OUT, fn), t); n += 1
    lj = os.path.join(d, 'list.json')
    if os.path.exists(lj) or 'Resources' not in d:
        json.dump(sorted(f[:-4] for f in os.listdir(d) if f.endswith('.mp3')), open(lj, 'w', encoding='utf-8'))
print('deployed', n)
