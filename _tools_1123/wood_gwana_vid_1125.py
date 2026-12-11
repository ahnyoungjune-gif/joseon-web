# 관아 영상 5개를 나무 디오라마판으로 바꾼다 (웹·체험판·유니티) — 옛것은 C:\이전판_보관\woodgwana_1125
import os, shutil
SRC = r'C:\Users\Administrator\Downloads\_x1125'
DST = {'demo': r'C:\시간여행조선전데모\체험판\video\bld', 'web': r'C:\ai game\web\video\bld',
       'unity': r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\town_vid'}
BK = r'C:\이전판_보관\woodgwana_1125'
for k, d in DST.items():
    os.makedirs(os.path.join(BK, k), exist_ok=True)
    for i in range(1, 6):
        t = os.path.join(d, f'gwana_{i}.mp4'); b = os.path.join(BK, k, f'gwana_{i}.mp4')
        if os.path.exists(t) and not os.path.exists(b): shutil.copy2(t, b)
        shutil.copyfile(os.path.join(SRC, f'woodgwana_{i}.mp4'), t)
    print(k, '바꿈', [os.path.getsize(os.path.join(d, f'gwana_{i}.mp4')) for i in range(1, 6)])
