# 11/26 재부팅 뒤 다시 띄우기 (ComfyUI 는 run_gabo.bat 따로). 이미 만든 파일은 건너뛰고 이어서 만든다.
import subprocess, os, sys
PY = sys.executable
COZY = r'C:\game project\조선입지전\_port\cozy'
T = r'C:\ai game\web\_tools_1123'
JOBS = [
    (os.path.join(T, 'gem'), ['gem_watch.py'], 'gem_watch_resume.log'),
    (COZY, ['byeongja_king_1126.py'], 'byeongja_king_1126.log'),   # 09:00 병자호란 남염의 인조(h5), 클립 3개 — 먼저 줄 세움
    (COZY, ['srch_vid_1126.py'], 'srch_vid_1126.log'),
    (os.path.join(COZY, 'nar6', 'sp1124'), ['sp_vid_1124.py'], 'sp_vid_new.log'),
    (os.path.join(COZY, 'nar6', 'lm1124'), ['wl_vid_1126.py'], 'wl_vid_1126.log'),
    (COZY, ['ev_redo2_1126.py', 'dis_cold', 'dis_drought', 'dis_flood', 'dis_plague'], 'ev_redo3_1126.log'),
    (COZY, ['tech_redo_loop_1126.py'], None),
    (os.path.join(T, 'spcall_pc'), ['run.py'], 'run.log'),
    (T, ['sp_stretch_1126.py'], 'sp_restretch_1126.log'),   # wait 판은 wmic 없어 실패 → 바로
    (os.path.join(COZY, 'bld'), ['bld_wood_1125.py'], 'bld_wood_1125.log'),
]
for cwd, args, log in JOBS:
    out = open(os.path.join(cwd, log), 'a', encoding='utf-8') if log else subprocess.DEVNULL
    # 11/26 14:26: NO_WINDOW 로 띄우면 자식 ffmpeg 마다 도스창이 뜸 → 숨긴 새 콘솔 하나에서 돌려 자식도 안 보이게
    si = subprocess.STARTUPINFO(); si.dwFlags |= subprocess.STARTF_USESHOWWINDOW; si.wShowWindow = 0
    subprocess.Popen([PY, '-u'] + args, cwd=cwd, stdout=out, stderr=subprocess.STDOUT, creationflags=0x00000010, startupinfo=si)
    print('started', args[0], flush=True)
# 게임·달력 로컬 서버
for port, d in [(8813, r'C:\ai game\web'), (8799, r'D:\시간여행조선전_개발달력')]:
    if os.path.isdir(d):
        subprocess.Popen([PY, '-m', 'http.server', str(port), '--bind', '127.0.0.1', '--directory', d], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=0x08000000 | 0x00000008)
print('resume done')
