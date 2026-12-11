# 영상마다 6장씩 떠서 한 장의 점검 시트로 만든다. 사용: python sheet_vids_1126.py out.jpg vid1 vid2 ...
import sys, subprocess, json, os
from PIL import Image, ImageDraw
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
N = 6
W, H = 320, 180
out = sys.argv[1]
vids = sys.argv[2:]
sheet = Image.new('RGB', (W * N, (H + 18) * len(vids)), 'black')
dr = ImageDraw.Draw(sheet)
for r, v in enumerate(vids):
    try:
        d = float(json.loads(subprocess.run([FP, '-v', 'quiet', '-print_format', 'json', '-show_format', v], capture_output=True, text=True).stdout)['format']['duration'])
    except Exception:
        d = 0
    dr.text((4, r * (H + 18) + 2), os.path.basename(os.path.dirname(v)) + '/' + os.path.basename(v) + f'  {d:.1f}s', fill='yellow')
    for c in range(N):
        t = d * (c + 0.5) / N
        tmp = os.path.join(os.environ['TEMP'], f'_sh_{r}_{c}.jpg')
        subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', v, '-frames:v', '1', '-vf', f'scale={W}:{H}', tmp])
        if os.path.exists(tmp):
            sheet.paste(Image.open(tmp).convert('RGB').resize((W, H)), (c * W, r * (H + 18) + 18))
sheet.save(out, quality=82)
print('ok', out)
