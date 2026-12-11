# -*- coding: utf-8 -*-
"""11/26 00:05 사용자: 「더빙도 같이 나오게 해」 — 사건(ev)·명소(lm)·생물(sp)은 영상과 따로 두는 한국어 해설(snd/nar6/ko/<ev|lm|sp>_<id>.mp3)을 입히고, 생물은 해설 뒤 울음소리(snd/sp_call/<id>.mp3)까지. 해설이 영상보다 길면 마지막 장면을 멈춰 늘림. 재해·건물은 해설 없음.
(앞) 11/25 23:50 사용자: 「동영상으로 된거 다 확인하고 싶다」 — 웹판 video\ 의 영상을 종류별로 이어 붙인 확인용 영상(640x360)과 장면 목록 json 을 만든다.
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
NAR = os.path.join(os.path.dirname(W), 'snd', 'nar6', 'ko'); CALL = os.path.join(os.path.dirname(W), 'snd', 'sp_call')
DUBCAT = {'ev': 'ev_', 'lm': 'lm_', 'sp': 'sp_'}
GAP = 0.3     # 해설과 울음소리 사이(초)
TAIL = 0.6    # 소리 끝난 뒤 남길 영상(초)
AMB_VOL = 0.35   # 배경 소리 크기(해설 대비)
import re as _re
try:
    _AMB = json.loads(_re.search(r'const AMB = (\{.*?\});', open(os.path.join(os.path.dirname(W), 'lm1124.js'), encoding='utf-8').read(), _re.S).group(1))
except Exception: _AMB = {}
try: _AMB.update(json.load(open(r'C:\game project\조선입지전\_port\cozy\nar6\wl1124\amb_wl.json', encoding='utf-8')))
except Exception: pass
AMBF = {k: os.path.join(os.path.dirname(W), 'snd', 'lm_amb', f'amb_{v}.mp3') for k, v in _AMB.items() if os.path.exists(os.path.join(os.path.dirname(W), 'snd', 'lm_amb', f'amb_{v}.mp3'))}
def dub_clip(cat, k, f, dst):
    nar = os.path.join(NAR, DUBCAT[cat] + k + '.mp3')
    if not os.path.exists(nar): return False
    call = os.path.join(CALL, k + '.mp3') if cat == 'sp' else None
    if call and (not os.path.exists(call) or os.path.getsize(call) < 2000): call = None   # 빈 울음소리 파일 건너뜀
    adur = dur(nar) + ((GAP + dur(call)) if call else 0)
    vd = dur(f); ext = max(0.0, adur + TAIL - vd)
    amb = AMBF.get(k) if cat == 'lm' else None   # 11/26: 명소 배경 소리(목탁·폭포·파도·환호…)를 해설 밑에
    cmd = [FF, '-loglevel', 'error', '-y', '-i', f, '-i', nar] + (['-i', call] if call else []) + (['-stream_loop', '-1', '-i', amb] if amb else [])
    if call:
        # 11/26 사용자: 생물은 울음소리 먼저 → 해설
        af = f'[2:a]aresample=44100,aformat=channel_layouts=mono[a2];[1:a]aresample=44100,aformat=channel_layouts=mono,adelay={int(GAP*1000)}[a1];[a2][a1]concat=n=2:v=0:a=1,apad[a]'
    elif amb:
        af = (f'[1:a]aresample=44100,aformat=channel_layouts=mono,adelay=300,apad[n];[2:a]aresample=44100,aformat=channel_layouts=mono,volume={AMB_VOL},'
              f'afade=t=in:d=0.6[b];[n][b]amix=inputs=2:normalize=0:duration=first[a]')
    else:
        af = '[1:a]aresample=44100,aformat=channel_layouts=mono,apad[a]'
    vf = f'[0:v]scale={VW}:{VH}:force_original_aspect_ratio=decrease,pad={VW}:{VH}:(ow-iw)/2:(oh-ih)/2,fps=30,setsar=1,tpad=stop_mode=clone:stop_duration={ext:.2f}[v]'
    cmd += ['-filter_complex', vf + ';' + af, '-map', '[v]', '-map', '[a]', '-t', f'{max(vd, adur + TAIL):.2f}',
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', str(CRF), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', ABR, '-ac', '1', '-ar', '44100', dst]
    subprocess.run(cmd)
    return os.path.exists(dst)
# 11/26 00:39 사용자: 「4gun 처럼 프로그램 이름 말고 게임에 나오는 이름으로」 — 종류별로 게임 글에서 한국어 이름을 찾음
import re
WEB = os.path.dirname(W)
HAN = re.compile(r'[가-힣]')
def _rd(n):
    try: return open(os.path.join(WEB, n), encoding='utf-8', errors='ignore').read()
    except Exception: return ''
def _idn(*files):
    d = {}
    for f in files:
        s = _rd(f)
        for m in re.finditer(r"\bid:\s*'([^']+)'[^{}]{0,400}?\bn:\s*'([^']+)'", s):
            if HAN.search(m.group(2)): d.setdefault(m.group(1), m.group(2))
        for m in re.finditer(r"\b(\w+):\s*\{\s*n:\s*'([^']+)'", s):
            if HAN.search(m.group(2)): d.setdefault(m.group(1), m.group(2))
    return d
def _arr(*files):
    d = {}
    for f in files:
        for m in re.finditer(r'"(\w+)":\s*\["([^"]+)"', _rd(f)):
            if HAN.search(m.group(2)): d.setdefault(m.group(1), m.group(2))
    return d
_allids = _idn(*[f for f in os.listdir(WEB) if f.endswith('.js') and not f.startswith(('game_', 'nation_before'))])
NAMES = {'ev': _idn('events.js'), 'disaster': _idn('nation.js', 'events.js', 'data.js'), 'lm': _arr('i18n1123.js'), 'sp': _arr('species1124.js'),
         'tech': _allids, 'tech_cz_dub': _allids, 'bld': _idn('estate.js', 'data.js', 'town3d.js', 'town3d_npc.js', 'bldvid.js'),
         'film': {'cinematic': '시작 영상'}, 'cut': {'scout_wako': '망원경 정찰 · 왜구', 'scout_bandit': '망원경 정찰 · 도적'}}
NAMES['bld'] = {**_allids, **NAMES['bld']}
_tj = {}
for _f in glob.glob(r'C:\game project\조선입지전\기술영상\codex_jobs\tech\*.json'):
    try:
        _o = json.load(open(_f, encoding='utf-8')); _tj[_o['id']] = _o['name']
    except Exception: pass
NAMES['tech'] = {**_allids, **_tj}; NAMES['tech_cz_dub'] = NAMES['tech']
NAMES['tech'].update({'do_ch_charm': '도술 · 매혹', 'do_ch_yeoui': '도술 · 여의', 'do_cs_blizzard': '도술 · 눈보라', 'do_cs_bolt': '도술 · 빙탄', 'do_cs_nova': '도술 · 서리파동',
    'do_cs_orb': '도술 · 빙륜', 'do_cu_weaken': '도술 · 약화부', 'do_fs_ball': '도술 · 화염구', 'do_fs_bolt': '도술 · 화염탄', 'do_fs_meteor': '도술 · 유성낙하',
    'do_fs_wall': '도술 · 화염벽', 'do_ls_chain': '도술 · 연쇄번개', 'do_ls_charged': '도술 · 뇌격', 'do_ls_storm': '도술 · 뇌우', 'do_ls_tele': '도술 · 축지법',
    'do_su_golem': '도술 · 토우', 'do_su_raven': '도술 · 까마귀떼', 'do_su_wolf': '도술 · 영혼늑대', 'do_ws_quake': '도술 · 땅갈라짐', 'do_ws_rain': '도술 · 호우',
    'do_ws_tornado': '도술 · 폭풍회오리', 'do_ws_wind': '도술 · 호풍', 'n_cctv': 'CCTV'})
NAMES['ev']['gen_king'] = '새 임금의 즉위'; NAMES['ev']['coronation'] = '주인공 즉위 (반정·선위)'
def disp(cat, k):
    d = NAMES.get(cat, {})
    if k in d: return d[k]
    m = re.match(r'(.+)_(\d+)$', k)
    if m and m.group(1) in d: return f'{d[m.group(1)]} {m.group(2)}'
    return d.get(k.replace('_h', ''), k)
chap = []
for cat, label in CATS:
    fs = sorted(glob.glob(os.path.join(W, cat, '*.mp4')))
    if not fs: continue
    # 1) 한 편씩 같은 규격으로
    clips = []
    for f in fs:
        k = os.path.splitext(os.path.basename(f))[0]
        dst = os.path.join(T, f'{cat}__{k}.mp4')
        if cat in DUBCAT:
            dd = os.path.join(T, f'{cat}__{k}__dub.mp4')
            if (os.path.exists(dd) and os.path.getmtime(dd) > os.path.getmtime(f)) or dub_clip(cat, k, f, dd):
                clips.append((k, dd, dur(dd), os.path.getsize(dd))); continue
        if not os.path.exists(dst) or os.path.getmtime(f) > os.path.getmtime(dst):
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
        for k, _, d, _ in p: items.append([k, round(t, 2), disp(cat, k)]); t += d
        chap.append({'cat': cat, 'label': label, 'part': i, 'parts': len(parts), 'file': name, 'n': len(p), 'items': items,
                     'mb': round(os.path.getsize(os.path.join(O, name)) / 1048576, 1)})
        print(name, len(p), chap[-1]['mb'], flush=True)
json.dump(chap, open(os.path.join(O, 'chapters.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('done', sum(c['n'] for c in chap), 'clips', len(chap), 'files', round(sum(c['mb'] for c in chap), 1), 'MB')
