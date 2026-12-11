# Pixabay(크롬에서 찾은 cdn 주소) 울음소리 받아 2초로 다듬어 세 곳에 넣기. 옛것은 C:\이전판_보관\소리\1126pixcall 로.
# 인자: id=url id=url ...   (Pixabay 라이선스: 무료, 출처 표기 필요 없음 — credits 에 남김)
import os, sys, json, shutil, subprocess, urllib.request
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
DIRS = [r'C:\ai game\web\snd\sp_call', r'C:\game project\조선입지전\snd\sp_call',
        r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\sp_call']
BK = r'C:\이전판_보관\소리\1126pixcall'; RAW = os.path.join(BK, 'raw'); os.makedirs(RAW, exist_ok=True)
LEN, FADE = 2.0, 0.4
CRED = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pixcall_credits.json')
cred = json.load(open(CRED, encoding='utf-8')) if os.path.exists(CRED) else {}
for a in sys.argv[1:]:
    k, u = a.split('=', 1)
    raw = os.path.join(RAW, k + '_' + u.rsplit('/', 1)[-1])
    if not os.path.exists(raw):
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://pixabay.com/'})
        open(raw, 'wb').write(urllib.request.urlopen(req, timeout=60).read())
    out = os.path.join(RAW, k + '_2s.mp3')
    subprocess.run([FF, '-loglevel', 'error', '-y', '-i', raw, '-af', f'silenceremove=start_periods=1:start_threshold=-35dB,atrim=0:{LEN},afade=t=out:st={LEN - FADE}:d={FADE},loudnorm=I=-16:TP=-1.5:LRA=11',
                    '-ac', '1', '-ar', '44100', '-b:a', '96k', out], check=True)
    for d in DIRS:
        f = os.path.join(d, k + '.mp3'); bkd = os.path.join(BK, d.replace(':', '').replace('\\', '_')[-40:]); os.makedirs(bkd, exist_ok=True)
        if os.path.exists(f): shutil.move(f, os.path.join(bkd, k + '.mp3'))
        shutil.copy2(out, f)
        lj = os.path.join(d, 'list.json')
        if os.path.exists(lj):
            ids = json.load(open(lj, encoding='utf-8'))
            if k not in ids: ids.append(k); ids.sort(); json.dump(ids, open(lj, 'w', encoding='utf-8'))
    cred[k] = {'src': 'Pixabay', 'url': u}; print('ok', k)
json.dump(cred, open(CRED, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
