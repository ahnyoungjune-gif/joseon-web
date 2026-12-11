# -*- coding: utf-8 -*-
"""11/25 23:50 사용자: 「동영상으로 된거 다 확인하고 싶다」 — 웹판 video\ 의 영상을 종류별로 이어 붙인 확인용 영상(640x360)과 장면 목록 json 을 만든다.
결과: _tools_1123\vidgallery\<종류>_<n>.mp4 (파일 하나 28MB 안쪽) + chapters.json  — 휴대폰으로 보는 확인 페이지(artifact)에 올림."""
import os, glob, json, subprocess
W = r'C:\ai game\web\video'
O = r'C:\ai game\web\_tools_1123\vidgallery'; T = os.path.join(O, 'tmp'); os.makedirs(T, exist_ok=True)
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
MAX_MB = 18.0            # 올리기 한도(32MB) 안쪽
VW, VH, CRF, ABR = 640, 360, 31, '64k'
CATS = [('film', '시작 영상'), ('ev', '역사 사건'), ('disaster', '재해'), ('cut', '컷신'), ('lm', '명소 84곳'),
        ('sp', '생물'), ('tech', '기술 해설(더빙)'), ('tech_cz_dub', '체험판 기술(더빙)'), ('bld', '건물 실내')]
def dur(f):
    r = subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True)
    try: return float(r.stdout.strip())
    except Exception: return 0.0
def has_audio(f):
    r = subprocess.run([FP, '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', f], capture_output=True, text=True)
    return bool(r.stdout.strip())
chap = []
for cat, label in CATS:
    fs = sorted(glob.glob(os.path.join(W, cat, '*.mp4')))
    if not fs: continue
    # 1) 한 편씩 같은 규격으로
    clips = []
    for f in fs:
        k = os.path.splitext(os.path.basename(f))[0]
        dst = os.path.join(T, f'{cat}__{k}.mp4')
        if not os.path.exists(dst):
            cmd = [FF, '-loglevel', 'error', '-y', '-i', f]
            if not has_audio(f): cmd += ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-shortest']
            cmd += ['-map', '0:v:0', '-map', '0:a:0' if has_audio(f) else '1:a:0',
                    '-vf', f'scale={VW}:{VH}:force_original_aspect_ratio=decrease,pad={VW}:{VH}:(ow-iw)/2:(oh-ih)/2,fps=30,setsar=1',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', str(CRF), '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', ABR, '-ac', '1', '-ar', '44100', dst]
            subprocess.run(cmd)
        if os.path.exists(dst): clips.append((k, dst, dur(dst), os.path.getsize(dst)))
    # 2) 묶음으로 이어 붙이기
    part, size, parts = [], 0, []
    for c in clips:
        if part and size + c[3] > MAX_MB * 1024 * 1024: parts.append(part); part, size = [], 0
        part.append(c); size += c[3]
    if part: parts.append(part)
    for i, p in enumerate(parts, 1):
        name = f'{cat}_{i}.mp4'; lst = os.path.join(T, f'{cat}_{i}.txt')
        open(lst, 'w', encoding='utf-8').write(''.join(f"file '{c[1]}'\n" for c in p))
        subprocess.run([FF, '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', os.path.join(O, name)])
        t = 0.0; items = []
        for k, _, d, _ in p: items.append([k, round(t, 2)]); t += d
        chap.append({'cat': cat, 'label': label, 'part': i, 'parts': len(parts), 'file': name, 'n': len(p), 'items': items,
                     'mb': round(os.path.getsize(os.path.join(O, name)) / 1048576, 1)})
        print(name, len(p), chap[-1]['mb'], flush=True)
json.dump(chap, open(os.path.join(O, 'chapters.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('done', sum(c['n'] for c in chap), 'clips', len(chap), 'files', round(sum(c['mb'] for c in chap), 1), 'MB')

