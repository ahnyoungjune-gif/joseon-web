# 사는 곳 더빙(sphab) 끝 → 지금 도는 sp_stretch 가 끝나기를 기다렸다가 한 번 더 (해설이 길어진 만큼 영상 늘리기)
import subprocess, time, sys, os
def running():
    r = subprocess.run(['wmic', 'process', 'where', "name='python.exe'", 'get', 'CommandLine'], capture_output=True, text=True, errors='ignore').stdout
    return sum(1 for l in r.splitlines() if 'sp_stretch_1126.py' in l and 'restretch' not in l)
while running(): time.sleep(60)
subprocess.run([sys.executable, '-u', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sp_stretch_1126.py')])
print('restretch done', flush=True)
