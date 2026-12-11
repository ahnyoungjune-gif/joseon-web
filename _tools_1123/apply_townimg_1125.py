"""고을 건물 그림 = 제미나이 나무 디오라마 39채, 행인 5종 = 지피티 사람 으로 세 판(체험판·웹·유니티)에 덮어쓴다.
같은 이름 파일만 바꾸므로 파일 수는 늘지 않는다. 옛 파일은 C:\\이전판_보관\\town_1125\\ 에 옮겨 둔다."""
import os, shutil, zipfile, io, sys
from PIL import Image
Z = r'C:\Users\Administrator\Downloads\townimg_1125.zip'
BK = r'C:\이전판_보관\town_1125'
T = {
    'demo': (r'C:\시간여행조선전데모\체험판\img', '.webp'),
    'web': (r'C:\ai game\web\img', '.webp'),
    'unity': (r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Resources\town', '.png'),
}
go = '--go' in sys.argv
z = zipfile.ZipFile(Z)
rep = {k: [0, []] for k in T}
for name in z.namelist():
    key = name[:-5]; data = z.read(name)
    for t, (d, ext) in T.items():
        dst = os.path.join(d, key + ext)
        if not os.path.exists(dst): rep[t][1].append(key); continue
        rep[t][0] += 1
        if not go: continue
        b = os.path.join(BK, t); os.makedirs(b, exist_ok=True)
        if not os.path.exists(os.path.join(b, key + ext)): shutil.copy2(dst, os.path.join(b, key + ext))
        if ext == '.webp': open(dst, 'wb').write(data)
        else: Image.open(io.BytesIO(data)).save(dst)
for t, (n, miss) in rep.items(): print(t, '바꿈' if go else '바꿀 수 있음', n, '없음', miss)
