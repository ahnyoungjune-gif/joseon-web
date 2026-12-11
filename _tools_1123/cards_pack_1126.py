# -*- coding: utf-8 -*-
"""11/26 01:37 사용자: 영상 모아보기(요약 페이지)에서 카드도 확인할 수 있게 — 명소 84·세계 명소 982·생물 1000 카드(그림·이름·설명·6번 해설).
결과 _tools_1123\\cardpack\\ : 그림 시트(jpg), 해설 묶음 mp3(17MB 이하씩) + cards.json. 게임 파일은 건드리지 않음."""
import os, re, json, subprocess
from PIL import Image
W = r'C:\ai game\web'; O = os.path.join(W, '_tools_1123', 'cardpack'); T = os.path.join(O, 'tmp'); os.makedirs(T, exist_ok=True)
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
NAR = os.path.join(W, 'snd', 'nar6', 'ko'); CALL = os.path.join(W, 'snd', 'sp_call')
MAXB = 17 * 1024 * 1024; GAP = 0.25
def dur(f):
    try: return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    except Exception: return 0.0
lmd = json.load(open(r'C:\Users\Administrator\Downloads\wl_cards_lm_1126.json', encoding='utf-8'))
s = open(os.path.join(W, 'species1124.js'), encoding='utf-8').read()
SP = json.loads(re.search(r'const SP = (\[.*?\]);', s, re.S).group(1))
i = s.find('const SPN = ') + len('const SPN = '); SPN = json.JSONDecoder().raw_decode(s[i:])[0]
cards = {'lm': [], 'wl': [], 'sp': []}
hq = 0
for n, (k, y) in enumerate(lmd['lm']):
    nm, ds = (lmd['i18'].get(k) or ['', ''])[:2]
    if n < 84: img = ['lmc_0.jpg', n % 96]
    else: img = [f'lmw_{hq // 96}.jpg', hq % 96]; hq += 1
    cards['lm' if n < 84 else 'wl'].append({'id': k, 'n': nm, 'd': ds, 'y': y, 'img': img, 'nar': os.path.join(NAR, 'lm_' + k + '.mp3')})
for n, x in enumerate(SP):
    k = x[0]; nm, ds = (SPN['ko'].get(k) or ['', ''])[:2]
    c = os.path.join(CALL, k + '.mp3')
    cards['sp'].append({'id': k, 'n': nm, 'd': ds, 'img': [f'sp_{n // 100}.jpg', n % 100], 'nar': os.path.join(NAR, 'sp_' + k + '.mp3'), 'call': c if os.path.exists(c) and os.path.getsize(c) > 2000 else None})
# 그림 시트: 명소는 게임 시트(12x8, 3840x1440)를 그대로 줄여 씀, 생물은 100장씩 10x10
def save_sheet(src, dst, w=2880):
    im = Image.open(src).convert('RGB'); im = im.resize((w, int(im.size[1] * w / im.size[0])), Image.LANCZOS); im.save(dst, quality=80)
save_sheet(os.path.join(W, 'img', 'lmcard', 'sheet_0.jpg'), os.path.join(O, 'lmc_0.jpg'))
for j in range(11):
    p = os.path.join(W, 'img', 'lmworld', f'sheet_{j}.jpg')
    if os.path.exists(p): save_sheet(p, os.path.join(O, f'lmw_{j}.jpg'))
CW, CH = 288, 162
for j in range((len(SP) + 99) // 100):
    sh = Image.new('RGB', (CW * 10, CH * 10), (40, 30, 20))
    for q, x in enumerate(SP[j * 100:(j + 1) * 100]):
        p = os.path.join(W, 'img', 'spcard', x[0] + '.webp')
        if os.path.exists(p): sh.paste(Image.open(p).convert('RGB').resize((CW, CH), Image.LANCZOS), ((q % 10) * CW, (q // 10) * CH))
    sh.save(os.path.join(O, f'sp_{j}.jpg'), quality=80)
# 해설 묶음: 종류마다 이어 붙여 17MB 이하 파일들, 카드마다 [파일, 시작, 길이]
def bundle(cat):
    part, size, files, cur, n = [], 0, [], 0.0, 0
    def flush():
        nonlocal part, size, cur, n
        if not part: return
        name = f'{cat}_a{n}.mp3'; lst = os.path.join(T, name + '.txt')
        open(lst, 'w', encoding='utf-8').write(''.join(f"file '{p}'\n" for p in part))
        subprocess.run([FF, '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ac', '1', '-ar', '24000', '-b:a', '32k', os.path.join(O, name)])
        files.append(name); part, size, cur, n = [], 0, 0.0, n + 1
    gap = os.path.join(T, 'gap.wav')
    if not os.path.exists(gap): subprocess.run([FF, '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', str(GAP), gap])
    for c in cards[cat]:
        if not os.path.exists(c['nar']): c['a'] = None; continue
        seg = os.path.join(T, f"{cat}_{c['id']}.wav")
        if not os.path.exists(seg):
            if c.get('call'):
                subprocess.run([FF, '-loglevel', 'error', '-y', '-i', c['nar'], '-i', c['call'], '-filter_complex',
                                '[0:a]aresample=24000,aformat=channel_layouts=mono[a];[1:a]aresample=24000,aformat=channel_layouts=mono,adelay=300[b];[a][b]concat=n=2:v=0:a=1', '-ar', '24000', '-ac', '1', seg])
            if not os.path.exists(seg):   # 울음소리 파일이 깨졌으면 해설만
                subprocess.run([FF, '-loglevel', 'error', '-y', '-i', c['nar'], '-ar', '24000', '-ac', '1', seg])
        d = dur(seg); b = int(d * 4000) + 2000
        if part and size + b > MAXB: flush()
        c['a'] = [f'{cat}_a{n}.mp3', round(cur, 3), round(d, 3)]
        part += [seg, gap]; size += b; cur += d + GAP
    flush(); return files
out = {'lm': [], 'wl': [], 'sp': []}
for cat in ('lm', 'wl', 'sp'):
    bundle(cat)
    for c in cards[cat]:
        out[cat].append({'id': c['id'], 'n': c['n'], 'd': c['d'], 'y': c.get('y'), 'img': c['img'], 'a': c.get('a')})
json.dump(out, open(os.path.join(O, 'cards.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
fs = sorted(os.listdir(O)); print('files', [f for f in fs if f != 'tmp'], 'MB', round(sum(os.path.getsize(os.path.join(O, f)) for f in fs if f != 'tmp') / 1048576, 1))
