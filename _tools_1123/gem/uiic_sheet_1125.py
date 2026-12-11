import glob, os, shutil
from PIL import Image, ImageDraw, ImageFont
# 1125 UI 아이콘 50장 (Gemini): 다운로드 폴더 uiic_*.png -> harvest\uiic\ 로 옮기고 종류별 5줄 x 10칸 시트
DL = r"C:\Users\Administrator\Downloads"; OUT = r"C:\ai game\web\_tools_1123\gem\harvest\uiic"
os.makedirs(OUT, exist_ok=True)
for f in glob.glob(os.path.join(DL, "uiic_*.png")):
    d = os.path.join(OUT, os.path.basename(f)[5:])
    if os.path.exists(d): shutil.move(d, d.replace(".png", "_old.png"))
    shutil.move(f, d)
KIND = [("spear", "창"), ("bow", "활"), ("sword", "칼"), ("horse", "말"), ("cannon", "대포")]
C = 200; LW = 70
try: fnt = ImageFont.truetype(r"C:\Windows\Fonts\malgun.ttf", 26); fs = ImageFont.truetype(r"C:\Windows\Fonts\malgun.ttf", 16)
except Exception: fnt = fs = ImageFont.load_default()
S = Image.new("RGB", (LW + 10 * C, 5 * (C + 22)), (40, 40, 44)); dr = ImageDraw.Draw(S)
for r, (k, ko) in enumerate(KIND):
    y = r * (C + 22); dr.text((12, y + C // 2 - 14), ko, fill="white", font=fnt)
    for n in range(10):
        p = os.path.join(OUT, "%s_%02d.png" % (k, n + 1))
        if os.path.exists(p): S.paste(Image.open(p).convert("RGB").resize((C, C)), (LW + n * C, y))
        dr.text((LW + n * C + 6, y + C + 1), str(n + 1), fill=(230, 230, 230), font=fs)
S.save(os.path.join(OUT, "_sheet_uiic_1125.jpg"), quality=88)
print(len(glob.glob(os.path.join(OUT, "*_??.png"))), os.path.join(OUT, "_sheet_uiic_1125.jpg"))
