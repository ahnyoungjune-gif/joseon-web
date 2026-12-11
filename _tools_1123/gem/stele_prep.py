# 11/24 비석 그림(Gemini wl_stele) → 게임용: 워터마크 지우기, 비석에 맞춰 3:4 로 자르기, 비면 칸 확인 그림
import sys
sys.path.insert(0, r'C:\ai game\web\_tools_1123\gem')
from unmark import unmark
from PIL import Image, ImageDraw
SRC = r'C:\ai game\web\_tools_1123\gem\harvest\wl\stele.png'
OUT = r'C:\ai game\web\_tools_1123\gem\stele_game.png'
CROP = (90, 114, 681, 902)          # 원본(765x1024)에서 비석 둘레 — 미리보기로 잼
FACE = (0.357, 0.239, 0.367, 0.251)  # 자른 그림에서 비면: 왼·위·오른·아래 여백 비율
im = unmark(Image.open(SRC)).convert('RGB').crop(CROP).resize((600, 800), Image.LANCZOS)
im.save(OUT)
chk = im.copy(); d = ImageDraw.Draw(chk)
l, t, r, b = FACE
d.rectangle((600 * l, 800 * t, 600 * (1 - r), 800 * (1 - b)), outline=(255, 0, 0), width=3)
chk.resize((300, 400)).save(r'C:\ai game\web\_tools_1123\gem\stele_chk.jpg')
print('ok')
