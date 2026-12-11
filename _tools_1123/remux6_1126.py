# -*- coding: utf-8 -*-
"""11/26 00:16·00:39 사용자: 「권일 목소리로 더빙된거 다 바꿔」「모든 영상에서 6번 할배 더빙 나오도록」
영상 파일 안에 박힌 권일(타입캐스트) 소리를 Fish 6번(노인) 해설로 바꾼다. 화면은 그대로(필요하면 마지막 장면을 멈춰 늘림).
 - video/tech/*.mp4 (97), video/tech_cz/*.mp4 (12, 대표 기술 — bldvid 가 영상 소리를 그대로 틂), tech_cz_dub, 망원경_보기 → snd/nar6/ko/t_<id>.mp3
 - video/cut/scout_<wako|bandit>.mp4 → vo_scout_<x>1~3 을 옛 대사 자리(무음 감지)에
 - 재해(disaster)는 dis_1126.py 가 따로.
옛 파일은 C:\\이전판_보관\\영상\\1126nar6 에. 사용: python remux6_1126.py [--dry]"""
import os, sys, shutil, subprocess, re
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
NAR = r'C:\ai game\web\snd\nar6\ko'
ROOTS = [r'C:\ai game\web\video', r'C:\game project\조선입지전\video', r'C:\시간여행조선전데모\체험판\video']
BK = r'C:\이전판_보관\영상\1126nar6'
DRY = '--dry' in sys.argv
TAIL = 0.6
def dur(f):
    try: return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    except Exception: return 0.0
def backup(f):
    b = os.path.join(BK, f.replace(':', '').replace('\\', '_')[-120:])
    os.makedirs(BK, exist_ok=True)
    if not os.path.exists(b): shutil.copy2(f, b)
def put_audio(v, a_filter_inputs, fc, adur, tag):
    """v 영상에 새 소리를 입혀 제자리에 바꿔 넣는다."""
    vd = dur(v); tmp = v + '.n6tmp.mp4'
    ext = max(0.0, adur + TAIL - vd)
    cmd = [FF, '-loglevel', 'error', '-y', '-i', v] + a_filter_inputs
    if ext > 0.05:
        cmd += ['-filter_complex', f'[0:v]tpad=stop_mode=clone:stop_duration={ext:.2f}[v];' + fc, '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-crf', '22', '-preset', 'medium', '-pix_fmt', 'yuv420p']
    else:
        cmd += ['-filter_complex', fc, '-map', '0:v:0', '-map', '[a]', '-c:v', 'copy']
    cmd += ['-t', f'{max(vd, adur + TAIL):.2f}', '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-ac', '1', '-movflags', '+faststart', tmp]
    if DRY: print('dry', tag, v, round(vd, 1), round(adur, 1)); return
    subprocess.run(cmd)
    if os.path.exists(tmp) and dur(tmp) > 1:
        backup(v); os.replace(tmp, v); print('ok', tag, v, flush=True)
    else:
        print('FAIL', tag, v, flush=True)
done = miss = 0
for R in ROOTS:
    for sub in ('tech', 'tech_cz', 'tech_cz_dub', '망원경_보기'):
        d = os.path.join(R, sub)
        if not os.path.isdir(d): continue
        for f in sorted(os.listdir(d)):
            if not f.endswith('.mp4'): continue
            k = re.sub(r'^\d+_', '', f[:-4])           # 망원경_보기: 1_n_scope → n_scope
            nar = os.path.join(NAR, 't_' + k + '.mp3')
            if not os.path.exists(nar): print('no nar', sub, k); miss += 1; continue
            put_audio(os.path.join(d, f), ['-i', nar], '[1:a]aresample=44100,aformat=channel_layouts=mono,adelay=300,apad[a]', dur(nar) + 0.3, sub); done += 1
    # 정찰 컷신: 옛 대사 시작 자리(무음 감지)에 새 대사 세 줄
    for sub in ('cut', '망원경_보기'):
        d = os.path.join(R, sub)
        if not os.path.isdir(d): continue
        for f in sorted(os.listdir(d)):
            m = re.search(r'scout_(wako|bandit)\.mp4$', f)
            if not m: continue
            v = os.path.join(d, f); x = m.group(1)
            lines = [os.path.join(NAR, f'vo_scout_{x}{i}.mp3') for i in (1, 2, 3)]
            if not all(os.path.exists(l) for l in lines): print('no scout nar', x); continue
            src = os.path.join(BK, v.replace(':', '').replace('\\', '_')[-120:])
            old = src if os.path.exists(src) else v
            r = subprocess.run([FF, '-hide_banner', '-i', old, '-af', 'silencedetect=n=-35dB:d=0.35', '-f', 'null', '-'], capture_output=True, text=True).stderr
            ends = [float(t) for t in re.findall(r'silence_end: ([\d.]+)', r)]
            starts = [0.3] + ends
            at = []; t = 0.3
            for i, l in enumerate(lines):
                s = max(t, starts[i] if i < len(starts) else t)
                at.append(s); t = s + dur(l) + 0.35
            ins = sum([['-i', l] for l in lines], [])
            fc = ';'.join(f'[{i+1}:a]aresample=44100,aformat=channel_layouts=mono,adelay={int(at[i]*1000)}[s{i}]' for i in range(3)) + ';[s0][s1][s2]amix=inputs=3:normalize=0,apad[a]'
            put_audio(v, ins, fc, t, 'scout'); done += 1
print('done', done, 'miss', miss)
