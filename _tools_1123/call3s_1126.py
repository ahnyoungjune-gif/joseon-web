# 생물 울음소리 3초로 (사용자 11/26 02:39 「생물소리3초로 해」). 원본은 C:\이전판_보관\소리\1126call3s 로 옮겨 둠(지우지 않음).
# 인자 없이: 세 곳 전부. 3.1초 이하는 그대로.
import os, sys, subprocess, shutil
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
LEN, FADE = 2.0, 0.4   # 1126 02:46 「짐승소리는 2초로 하자 3초도 길다」
DIRS = [r'C:\ai game\web\snd\sp_call', r'C:\game project\조선입지전\snd\sp_call',
        r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\sp_call']
BK = r'C:\이전판_보관\소리\1126call3s'
def dur(f):
    try: return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    except Exception: return 0
n = 0
for d in DIRS:
    if not os.path.isdir(d): print('no dir', d); continue
    bkd = os.path.join(BK, d.replace(':', '').replace('\\', '_')[-40:]); os.makedirs(bkd, exist_ok=True)
    for fn in os.listdir(d):
        if not fn.endswith('.mp3'): continue
        f = os.path.join(d, fn)
        if os.path.getsize(f) < 2000 or dur(f) <= LEN + 0.1: continue
        orig = os.path.join(bkd, fn)
        if not os.path.exists(orig): shutil.copy2(f, orig)
        tmp = f + '.t.mp3'
        r = subprocess.run([FF, '-loglevel', 'error', '-y', '-i', orig, '-t', str(LEN), '-af', f'afade=t=out:st={LEN - FADE}:d={FADE}',
                            '-ac', '1', '-ar', '44100', '-b:a', '96k', tmp])
        if r.returncode == 0 and os.path.getsize(tmp) > 2000: os.replace(tmp, f); n += 1
        else: print('FAIL', f)
print('trimmed', n)
