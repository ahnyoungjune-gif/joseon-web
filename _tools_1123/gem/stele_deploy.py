# 11/24 비석 그림 배포: 웹 폴더들 img/stele.webp + stele1124.js 글자 칸을 그림 비면에 맞춤
# 체험판은 파일 수(≤1000) 때문에 그림을 forest1123.js 안에 data URI 로 넣는다. 유니티는 Resources/jmain/stele.png.
import os, base64, io, shutil, time
from PIL import Image
SRC = r'C:\ai game\web\_tools_1123\gem\stele_game.png'
BAK = r'C:\이전판_보관\stele_1124g'
OLD_FACE = "#stele1124 .face{position:absolute;left:24%;right:24%;top:22%;bottom:30%;"
NEW_FACE = "#stele1124 .face{position:absolute;left:37.5%;right:38.5%;top:25.5%;bottom:26.5%;"
OLD_ST = "#stele1124 .st{position:relative;width:min(420px,70vw);"
NEW_ST = "#stele1124 .st{position:relative;width:min(480px,70vw,60vh);border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.6);"
# 가로쓰기 언어는 비면이 좁으니 글씨를 줄인다
OLD_D = "#stele1124 .d{font-size:clamp(12px,1.6vw,15px);opacity:.8}"
NEW_D = OLD_D + "\n#stele1124 .face:not(.v){gap:6px;word-break:keep-all;overflow-wrap:anywhere}#stele1124 .face:not(.v) .n{font-size:clamp(15px,1.9vw,21px)}#stele1124 .face:not(.v) .w{font-size:clamp(12px,1.5vw,16px)}#stele1124 .face:not(.v) .d{font-size:clamp(10px,1.2vw,13px)}"
WEB = [r'C:\ai game\web', r'C:\ai game\web\체험판_18개언어_1120', r'C:\game project\조선입지전', r'C:\ai game\web\_tools_1123']
DEMO_JS = r'C:\시간여행조선전데모\체험판\forest1123.js'
UNITY = r'C:\ai game\unity\JoseonArenaUnity\Assets\Resources\jmain\stele.png'

im = Image.open(SRC).convert('RGB')
buf = io.BytesIO(); im.save(buf, 'WEBP', quality=82); webp = buf.getvalue()
small = io.BytesIO(); im.resize((450, 600), Image.LANCZOS).save(small, 'WEBP', quality=72)
print('webp', len(webp), 'demo webp', len(small.getvalue()))
os.makedirs(BAK, exist_ok=True)

def patch(path, img_expr=None):
    s = open(path, encoding='utf-8').read()
    shutil.copy2(path, os.path.join(BAK, path.replace(':', '').replace('\\', '_')))
    n = 0
    for a, b in ((OLD_FACE, NEW_FACE), (OLD_ST, NEW_ST), (OLD_D, NEW_D)):
        if a in s and b not in s: s = s.replace(a, b, 1); n += 1
    if img_expr and "const IMG = 'img/stele.webp';" in s:
        s = s.replace("const IMG = 'img/stele.webp';", "const IMG = " + img_expr + ";", 1); n += 1
    open(path, 'w', encoding='utf-8', newline='').write(s)
    print(path, 'patched', n)

for d in WEB:
    js = os.path.join(d, 'stele1124.js')
    if not os.path.exists(js): print('없음', js); continue
    patch(js)
    if d.endswith('_tools_1123'): continue
    os.makedirs(os.path.join(d, 'img'), exist_ok=True)
    open(os.path.join(d, 'img', 'stele.webp'), 'wb').write(webp)
# 체험판: 파일을 늘리지 않음
uri = "'data:image/webp;base64," + base64.b64encode(small.getvalue()).decode() + "'"
patch(DEMO_JS, uri)
# 유니티
os.makedirs(os.path.dirname(UNITY), exist_ok=True)
im.save(UNITY)
print('unity', UNITY)
