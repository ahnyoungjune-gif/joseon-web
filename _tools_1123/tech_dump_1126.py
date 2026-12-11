# 테크 영상 97개: id · 6번 해설 문장(ko) · 해설 길이 → tech_dump_1126.json
import os, json, glob, subprocess
FP = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffprobe.exe'
W = r'C:\ai game\web'
idx = json.load(open(os.path.join(W, 'snd', 'nar6', 'ko', 'index.json'), encoding='utf-8'))
T = idx.get('t', {})
out = []
for v in sorted(glob.glob(os.path.join(W, 'video', 'tech', '*.mp4'))):
    k = os.path.basename(v)[:-4]; e = T.get(k) or {}
    out.append({'id': k, 'txt': ' '.join(c[2] for c in e.get('c', [])), 'd': e.get('d'), 'cz': os.path.exists(os.path.join(W, 'video', 'tech_cz', k + '.mp4'))})
json.dump(out, open(os.path.join(W, '_tools_1123', 'tech_dump_1126.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), sum(1 for x in out if not x['txt']))
