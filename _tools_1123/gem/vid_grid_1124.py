# 영상 점검 시트: python vid_grid_1124.py <영상 폴더> <이름앞> [시작번호]  → 영상마다 1.5초·3.5초 두 칸(가로 2칸씩, 한 시트 24편)
import os, sys, subprocess, tempfile
from PIL import Image, ImageDraw
D, NAME = sys.argv[1], sys.argv[2]; S0 = int(sys.argv[3]) if len(sys.argv) > 3 else 0
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
fs = sorted([f for f in os.listdir(D) if f.endswith('.mp4')], key=lambda f: os.path.getmtime(os.path.join(D, f)))[S0:]
TW, TH, PER = 240, 135, 24
tmp = tempfile.mkdtemp()
for p in range(0, len(fs), PER):
    part = fs[p:p + PER]; sh = Image.new('RGB', (TW * 4, TH * ((len(part) + 1) // 2))); d = ImageDraw.Draw(sh)
    for k, f in enumerate(part):
        for j, t in enumerate(('1.5', '3.5')):
            o = os.path.join(tmp, f'{k}_{j}.jpg')
            subprocess.run([FF, '-loglevel', 'error', '-y', '-ss', t, '-i', os.path.join(D, f), '-frames:v', '1', '-vf', f'scale={TW}:{TH}', o])
            x, y = ((k % 2) * 2 + j) * TW, (k // 2) * TH
            if os.path.exists(o): sh.paste(Image.open(o), (x, y))
        d.rectangle([(k % 2) * 2 * TW, (k // 2) * TH, (k % 2) * 2 * TW + 90, (k // 2) * TH + 13], fill='black'); d.text(((k % 2) * 2 * TW + 2, (k // 2) * TH + 1), f[:-4], fill='yellow')
    sh.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'{NAME}_{(S0 + p) // PER:02d}.jpg'), quality=80)
print('ok', len(fs))
