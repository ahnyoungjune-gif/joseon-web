# 11/25 「한눈에」 쪽 그림 모으기 → _tools_1123\showcase1125\*.jpg
import os, subprocess, shutil
from PIL import Image
T = r'C:\ai game\web\_tools_1123'; O = os.path.join(T, 'showcase1125'); os.makedirs(O, exist_ok=True)
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
def sheet(src, dst, fps, cols, rows, w=320, h=180):
    subprocess.run([FF, '-loglevel', 'error', '-y', '-i', src, '-vf', f'fps={fps},scale={w}:{h},tile={cols}x{rows}', '-frames:v', '1', '-q:v', '4', dst])
sheet(r'C:\ai game\web\video\film\cinematic.mp4', os.path.join(O, 'film.jpg'), '1/4', 6, 5)
sheet(r'C:\ai game\web\video\ev\hansan.mp4', os.path.join(O, 'hansan.jpg'), '1', 5, 1)
# 주인공 초상
im = Image.open(r'C:\game project\조선입지전\_UI확정_1125\20_청년초상_확정_청자켓_흰티.png').convert('RGB'); im.thumbnail((480, 640)); im.save(os.path.join(O, 'hero.jpg'), quality=85)
# 새 기술 아이콘 4개 (atlas 22열, 칸 160x120)
at = Image.open(r'C:\ai game\web\img\tech_atlas.webp').convert('RGB')
icons = Image.new('RGB', (640, 120))
for i, idx in enumerate([468, 469, 470, 471]):
    r, c = divmod(idx, 22); icons.paste(at.crop((c * 160, r * 120, c * 160 + 160, r * 120 + 120)), (i * 160, 0))
icons.save(os.path.join(O, 'tech4.jpg'), quality=88)
# 생물 카드 48장 (최근 시트)
for n in ('spnew14_00.jpg', 'wk1417_00.jpg', 'wk1417_03.jpg', 'spn_00.jpg', 'spm_01.jpg'):
    p = os.path.join(T, 'gem', n)
    if os.path.exists(p):
        im = Image.open(p).convert('RGB'); im.thumbnail((1600, 1600)); im.save(os.path.join(O, n), quality=80)
for n in ('face7_s02_arrive.png', 'face7_s03_choose.png', 'sp_goldfish.png'):
    im = Image.open(os.path.join(T, 'gem', 'harvest', 'wl', n)).convert('RGB'); im.thumbnail((960, 540)); im.save(os.path.join(O, n.replace('.png', '.jpg')), quality=82)
print(sorted(os.listdir(O)))
