# Downloads\_bwout\<건물>_<n>.mp4 (960x540 16fps, 이름이 게임과 같음) 를 웹·체험판·유니티 건물 영상 자리에 덮어씀
# 옛것은 C:\이전판_보관\bldvid_1125\<판> 에 한 번만 보관. 파일 이름이 같아서 파일 수는 그대로.
import os, glob, shutil
SRC = r'C:\Users\Administrator\Downloads\_bwout'
DST = {'demo': r'C:\시간여행조선전데모\체험판\video\bld', 'web': r'C:\ai game\web\video\bld',
       'unity': r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\town_vid'}
BK = r'C:\이전판_보관\bldvid_1125'
n = 0
for f in sorted(glob.glob(os.path.join(SRC, '*.mp4'))):
    name = os.path.basename(f)
    for k, d in DST.items():
        t = os.path.join(d, name)
        if not os.path.exists(t): print('자리 없음(건너뜀)', k, name); continue
        b = os.path.join(BK, k); os.makedirs(b, exist_ok=True)
        if not os.path.exists(os.path.join(b, name)): shutil.copy2(t, os.path.join(b, name))
        shutil.copyfile(f, t)
    n += 1; print('넣음', name)
print('끝', n)
