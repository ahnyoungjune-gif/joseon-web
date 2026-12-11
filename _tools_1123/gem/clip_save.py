# -*- coding: utf-8 -*-
"""1123: 제미나이 그림을 클립보드(GEMIMG|<id>|data:image/jpeg;base64,...)에서 꺼내 <폴더>/<id>.jpg 로 저장 — python clip_save.py <폴더>"""
import base64, os, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
out = sys.argv[1] if len(sys.argv) > 1 else r'C:\ai game\web\_tools_1123\gem\img'; os.makedirs(out, exist_ok=True)
tmp = os.path.join(os.environ.get('TEMP', '.'), 'gem_clip.txt')
subprocess.run(['powershell', '-NoProfile', '-Command', f'[IO.File]::WriteAllText("{tmp}", (Get-Clipboard -Raw), [Text.Encoding]::UTF8)'], check=True)
s = open(tmp, encoding='utf-8-sig', errors='replace').read().strip()
if not s.startswith('GEMIMG|'): print('NO', s[:40]); sys.exit(1)
_, id_, data = s.split('|', 2); b = base64.b64decode(data.split(',', 1)[1])
p = os.path.join(out, id_ + '.jpg'); open(p, 'wb').write(b); print('saved', p, len(b))
