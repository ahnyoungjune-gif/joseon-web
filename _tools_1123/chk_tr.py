# 11/25 오류 점검: 웹 nar6 에만 있는 tr_00~10 · index 가 무엇이고 유니티에 필요한지 확인
import os, glob, re
W = r'C:\ai game\web'
U = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort'
print([f for f in os.listdir(os.path.join(U, 'Resources', 'nar6', 'ko')) if not f.endswith('.mp3') and not f.endswith('.meta')][:10])
print(sorted(f for f in os.listdir(os.path.join(W, 'snd', 'nar6', 'ko')) if f.startswith(('tr_', 'index'))))
for f in glob.glob(os.path.join(W, '*.js')):
    s = open(f, encoding='utf-8', errors='ignore').read()
    for m in re.finditer(r".{0,80}['\"/]tr_.{0,60}", s):
        print(os.path.basename(f), '|', m.group(0).replace('\n', ' ')[:160]); break
for f in glob.glob(os.path.join(U, 'Scripts', '**', '*.cs'), recursive=True):
    s = open(f, encoding='utf-8', errors='ignore').read()
    if 'nar6' in s and ('"tr_' in s or "tr_" in s):
        print('CS', os.path.basename(f))
