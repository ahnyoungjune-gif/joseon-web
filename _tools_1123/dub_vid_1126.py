# -*- coding: utf-8 -*-
"""11/26 사용자: 「권일 목소리 다 바꿔」「모든 영상에서 6번 할배 더빙」 — nar6 에 해설이 없는 영상(도술 22, 재해 7)을 Fish 6번(노인)으로 새로 더빙.
대본 = 영상에 박힌 자막 글(dub_lines_1126.json). 줄마다 따로 만들고, 화면 자막이 바뀌는 때(자막 칸 화면 차이)에 맞춰 놓는다.
옛 파일은 C:\\이전판_보관\\영상\\1126nar6. 키는 환경변수 FISH_KEY 만.
사용: python dub_vid_1126.py [키...]  (--new dis_quake=경로.mp4 : 새로 만든 영상에 자막 굽고 더빙)"""
import os, sys, json, re, shutil, subprocess, urllib.request
import numpy as np
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
T = r'C:\ai game\web\_tools_1123'; O = os.path.join(T, 'dub1126'); os.makedirs(O, exist_ok=True)
BK = r'C:\이전판_보관\영상\1126nar6'; os.makedirs(BK, exist_ok=True)
L = json.load(open(os.path.join(T, 'dub_lines_1126.json'), encoding='utf-8'))
ROOTS = [r'C:\ai game\web\video', r'C:\game project\조선입지전\video']
NAR_OUT = [r'C:\ai game\web\snd\nar6\ko', r'C:\game project\조선입지전\snd\nar6\ko']   # 재해 해설은 dis_<id>.mp3 로도 남김
VOICE, MODEL = 'd7ae98bb52d74c3796208c6d390c5372', 's2.1-pro'
def dur(f): return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
def tts(text, dst):
    if os.path.exists(dst) and os.path.getsize(dst) > 2000: return
    req = urllib.request.Request('https://api.fish.audio/v1/tts', data=json.dumps({'text': text, 'reference_id': VOICE, 'format': 'mp3'}).encode(),
                                 headers={'Authorization': 'Bearer ' + os.environ['FISH_KEY'], 'Content-Type': 'application/json', 'model': MODEL})
    for k in range(3):
        try: open(dst, 'wb').write(urllib.request.urlopen(req, timeout=180).read()); return
        except Exception as e: print('tts retry', e, flush=True)
    raise RuntimeError('tts fail ' + dst)
def trim(src, dst):   # 앞뒤 무음 자르기
    subprocess.run([FF, '-loglevel', 'error', '-y', '-i', src, '-af',
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                    '-ar', '44100', '-ac', '1', dst])
def sub_changes(v, n):
    """자막 칸이 바뀌는 때 n개(초)."""
    d = dur(v); w, h = 64, 16
    raw = subprocess.run([FF, '-loglevel', 'error', '-i', v, '-vf', f'fps=10,crop=iw*0.6:ih*0.16:iw*0.2:ih*0.80,scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
    df = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2)); ts = (np.arange(len(df)) + 1) / 10.0
    pick = []
    for i in np.argsort(-df):
        t = ts[i]
        if t < 3.5 or t > d - 2.0: continue
        if any(abs(t - p) < 2.0 for p in pick): continue
        pick.append(float(t))
        if len(pick) == n: break
    return sorted(pick), d
def layout(lines, starts, vd):
    """줄 시작 시각과 필요한 빠르기(atempo)."""
    out = []; t_prev_end = 0.0
    for i, f in enumerate(lines):
        s = max(starts[i] + 0.15, t_prev_end + 0.25); ln = dur(f)
        nxt = (starts[i + 1] if i + 1 < len(starts) else vd - 0.3)
        room = nxt - s - 0.1; tempo = 1.0
        if ln > room > 0: tempo = min(1.3, ln / room)
        out.append((s, tempo)); t_prev_end = s + ln / tempo
    return out, t_prev_end
def make_audio(key, starts, vd, dst):
    raw = [os.path.join(O, f'{key}_{i}.mp3') for i in range(3)]
    tr = [os.path.join(O, f'{key}_{i}_t.wav') for i in range(3)]
    for i, line in enumerate(L[key]):
        tts(line, raw[i]); trim(raw[i], tr[i])
    lay, end = layout(tr, starts, vd)
    ins = sum([['-i', f] for f in tr], [])
    fc = ';'.join(f'[{i}:a]atempo={tp:.3f},adelay={int(s*1000)}[s{i}]' for i, (s, tp) in enumerate(lay))
    fc += ';[s0][s1][s2]amix=inputs=3:normalize=0,loudnorm=I=-16:TP=-1.5,apad[a]'
    subprocess.run([FF, '-loglevel', 'error', '-y'] + ins + ['-filter_complex', fc, '-map', '[a]', '-t', f'{max(vd, end + 0.5):.2f}', '-ar', '44100', '-ac', '1', dst])
    return lay, end
def put(v, wav, end):
    vd = dur(v); ext = max(0.0, end + 0.5 - vd); tmp = v + '.dubtmp.mp4'
    cmd = [FF, '-loglevel', 'error', '-y', '-i', v, '-i', wav]
    if ext > 0.05: cmd += ['-filter_complex', f'[0:v]tpad=stop_mode=clone:stop_duration={ext:.2f}[v]', '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-crf', '22', '-pix_fmt', 'yuv420p']
    else: cmd += ['-map', '0:v:0', '-map', '1:a', '-c:v', 'copy']
    cmd += ['-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', tmp]
    subprocess.run(cmd)
    if os.path.exists(tmp) and dur(tmp) > 1:
        b = os.path.join(BK, v.replace(':', '').replace('\\', '_')[-120:])
        if not os.path.exists(b): shutil.copy2(v, b)
        os.replace(tmp, v); return True
    print('FAIL put', v); return False
def vid_paths(key):
    sub, name = ('tech', key) if key.startswith('do_') else ('disaster', key[4:])
    return [os.path.join(R, sub, name + '.mp4') for R in ROOTS if os.path.exists(os.path.join(R, sub, name + '.mp4'))]
new = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a and not a.startswith('--'))
keys = [a for a in sys.argv[1:] if not a.startswith('--') and '=' not in a]
if not keys and not new: keys = list(L)
for key in keys:
    ps = vid_paths(key)
    if not ps: print('no video', key); continue
    ref = os.path.join(BK, ps[0].replace(':', '').replace('\\', '_')[-120:])
    ref = ref if os.path.exists(ref) else ps[0]
    starts, vd = sub_changes(ref, 2); starts = [0.15] + starts
    OVR = {'do_ls_storm': [5.3, 10.1], 'do_ls_tele': [5.5, 10.6]}   # 자동 감지가 틀린 것(화면 확인)
    if key in OVR: starts = [0.15] + OVR[key]
    wav = os.path.join(O, key + '_mix.wav')
    lay, end = make_audio(key, starts, vd, wav)
    print(key, 'subs', [round(s, 1) for s in starts], 'lay', [(round(s, 1), round(t, 2)) for s, t in lay], 'end', round(end, 1), 'vd', round(vd, 1), flush=True)
    for v in ps: put(v, wav, end)
    if key.startswith('dis_'):
        for d in NAR_OUT:
            if os.path.isdir(d): subprocess.run([FF, '-loglevel', 'error', '-y', '-i', wav, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB', '-b:a', '32k', os.path.join(d, key + '.mp3')])
# 새로 만든 재해 영상: 줄 자리를 고르게 나누고 자막을 구워 넣은 뒤 더빙
for key, src in new.items():
    tr = [os.path.join(O, f'{key}_{i}_t.wav') for i in range(3)]
    for i, line in enumerate(L[key]):
        tts(line, os.path.join(O, f'{key}_{i}.mp3')); trim(os.path.join(O, f'{key}_{i}.mp3'), tr[i])
    gap = 0.45; starts = [0.4]
    for i in range(2): starts.append(starts[-1] + dur(tr[i]) + gap)
    end = starts[-1] + dur(tr[2]); vd0 = dur(src); total = max(end + 0.8, 15.0)
    # 원본 짧으면(Wan 5초 x n) 거꾸로 이어 붙여 늘림(핑퐁)
    loop = os.path.join(O, key + '_loop.mp4')
    # 거꾸로 돌리면 사람이 뒤로 걷는다(사용자 지적) → 모자라는 만큼 마지막 장면을 멈춰 늘림
    ext = max(0.0, total - vd0)
    subprocess.run([FF, '-loglevel', 'error', '-y', '-i', src, '-filter_complex',
                    f'[0:v]tpad=stop_mode=clone:stop_duration={ext:.2f},trim=0:{total:.2f},setpts=PTS-STARTPTS,scale=1280:720,fps=24[v]',
                    '-map', '[v]', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', loop])
    def ts(x): return f'{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}'
    ass = os.path.join(O, key + '.ass')
    ev = ''.join(f'Dialogue: 0,{ts(starts[i])},{ts(starts[i+1]-0.1 if i < 2 else total)},S,,0,0,0,,{L[key][i]}\n' for i in range(3))
    open(ass, 'w', encoding='utf-8').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\nWrapStyle: 0\n\n[V4+ Styles]\n'
        'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
        'Style: S,Malgun Gothic,40,&H00FFFFFF,&H00FFFFFF,&H90000000,&H90000000,1,0,0,0,100,100,0,0,3,10,0,2,220,220,46,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + ev)
    wav = os.path.join(O, key + '_mix.wav')
    ins = sum([['-i', f] for f in tr], [])
    fc = ';'.join(f'[{i}:a]adelay={int(starts[i]*1000)}[s{i}]' for i in range(3)) + ';[s0][s1][s2]amix=inputs=3:normalize=0,loudnorm=I=-16:TP=-1.5,apad[a]'
    subprocess.run([FF, '-loglevel', 'error', '-y'] + ins + ['-filter_complex', fc, '-map', '[a]', '-t', f'{total:.2f}', '-ar', '44100', '-ac', '1', wav])
    fin = os.path.join(O, key + '_final.mp4')
    assp = ass.replace('\\', '/').replace(':', '\\:')
    subprocess.run([FF, '-loglevel', 'error', '-y', '-i', loop, '-i', wav, '-vf', f"ass='{assp}'", '-map', '0:v', '-map', '1:a',
                    '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', fin])
    for v in vid_paths(key):
        b = os.path.join(BK, v.replace(':', '').replace('\\', '_')[-120:])
        if not os.path.exists(b): shutil.copy2(v, b)
        shutil.copy2(fin, v)
    for d in NAR_OUT:
        if os.path.isdir(d): subprocess.run([FF, '-loglevel', 'error', '-y', '-i', wav, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB', '-b:a', '32k', os.path.join(d, key + '.mp3')])
    print('new', key, round(total, 1), flush=True)
print('dub done', flush=True)
