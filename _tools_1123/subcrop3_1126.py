# 잘린 자막만 화면 전체 폭으로 다시 떠 보기
import subprocess, os
from PIL import Image, ImageDraw
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
D = r'C:\ai game\web\video\tech'
J = [('do_ch_charm', 8.1), ('do_ch_yeoui', 2.6), ('do_cs_blizzard', 2.4), ('do_fs_ball', 13.6), ('do_fs_bolt', 2.6), ('do_ls_charged', 7.9),
     ('do_ls_storm', 2.6), ('do_ls_tele', 2.8), ('do_ls_tele', 13.0), ('do_su_golem', 2.5), ('do_su_wolf', 2.6), ('do_ws_tornado', 2.4), ('do_ws_wind', 2.4)]
rows = []
for k, t in J:
    tmp = os.path.join(os.environ['TEMP'], '_sc3.png')
    subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', str(t), '-i', os.path.join(D, k + '.mp4'), '-frames:v', '1', tmp])
    im = Image.open(tmp).convert('RGB'); w, h = im.size
    c = im.crop((0, int(h * 0.80), w, int(h * 0.95))); c = c.resize((1200, int(1200 * c.size[1] / c.size[0])))
    rows.append((k, c))
hh = rows[0][1].size[1] + 14
S = Image.new('RGB', (1200, hh * len(rows)), 'black'); dr = ImageDraw.Draw(S)
for n, (lab, c) in enumerate(rows):
    dr.text((4, n * hh), lab, fill='yellow'); S.paste(c, (0, n * hh + 14))
S.save(r'C:\ai game\web\_tools_1123\subcrop_do2.jpg', quality=88); print('ok')
