# coronation1126.js 를 웹판 두 곳 index*.html 에 넣고(res1123.js 줄 뒤), nar6 ko index.json 에 vo.coronation·ev.coronation 등록, ev_coronation.mp3 사본(영상 모아보기용).
import os, re, glob, json, shutil, subprocess
FP = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffprobe.exe'
BK = r'C:\이전판_보관\웹코드\1126coronation'; os.makedirs(BK, exist_ok=True)
TAG = '<script src="coronation1126.js?v=1126"></script>'
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    if R != r'C:\ai game\web': shutil.copy2(r'C:\ai game\web\coronation1126.js', os.path.join(R, 'coronation1126.js'))
    n = 0
    for f in glob.glob(os.path.join(R, 'index*.html')):
        if 'before' in f: continue
        s = open(f, encoding='utf-8', newline='').read()
        if 'coronation1126.js' in s: continue
        m = list(re.finditer(r'<script src="res1123\.js[^"]*"></script>', s))
        if not m: print('no anchor', f); continue
        shutil.copy2(f, os.path.join(BK, R.replace(':', '').replace('\\', '_')[-20:] + '_' + os.path.basename(f)))
        e = m[-1].end(); s = s[:e] + '\n' + TAG + s[e:]
        open(f, 'w', encoding='utf-8', newline='').write(s); n += 1
    print(R, 'html', n)
    d = os.path.join(R, 'snd', 'nar6', 'ko'); vo = os.path.join(d, 'vo_coronation.mp3')
    if os.path.exists(vo):
        du = round(float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vo], capture_output=True, text=True).stdout), 3)
        shutil.copy2(vo, os.path.join(d, 'ev_coronation.mp3'))
        ij = os.path.join(d, 'index.json'); J = json.load(open(ij, encoding='utf-8'))
        J.setdefault('vo', {})['coronation'] = du; J.setdefault('ev', {})['coronation'] = du
        json.dump(J, open(ij, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(R, 'nar6 ko', du)
