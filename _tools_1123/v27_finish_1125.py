import os, subprocess, zipfile, sys
from PIL import Image, ImageDraw
D = r'C:\Users\Administrator\Downloads\v27'
subprocess.run([sys.executable, r'C:\ai game\web\_tools_1123\v27_map_1125.py'])
WEB = os.path.join(D, 'web')
# 지피티 45장 확인 시트 (9x5)
S = 200
sheet = Image.new('RGB', (S * 9, S * 5), 'white')
for i in range(45):
    p = os.path.join(WEB, 'c%02d.jpg' % (i + 1))
    if os.path.exists(p):
        sheet.paste(Image.open(p).resize((S, S)), ((i % 9) * S, (i // 9) * S))
    ImageDraw.Draw(sheet).text(((i % 9) * S + 4, (i // 9) * S + 4), str(i + 1), fill='red')
sheet.save(r'C:\Users\Administrator\Downloads\v27_gpt_check.jpg', quality=80)
z = zipfile.ZipFile(r'C:\Users\Administrator\Downloads\v27_web.zip', 'w')
for f in os.listdir(WEB):
    z.write(os.path.join(WEB, f), f)
z.close()
print('ok', len(os.listdir(WEB)))
