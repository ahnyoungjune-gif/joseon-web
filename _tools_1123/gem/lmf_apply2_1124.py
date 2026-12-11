# 명소 84곳 새 첫 장면(gem\harvest\wl\lmf_<id>.png) → ✦ 지우고 1280×720 → _tools_1123\lmvid\first\<id>.png (예전 것 C:\이전판_보관\영상\1124lm_first)
import os, sys, json, shutil
from PIL import Image
G = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, G)
from unmark2 import unmark2 as unmark   # 11/24 23:45
FR = r'C:\ai game\web\_tools_1123\lmvid\first'; OLD = r'C:\이전판_보관\영상\1124lm_first'
os.makedirs(OLD, exist_ok=True); OLD2 = OLD + '_unmark1'; os.makedirs(OLD2, exist_ok=True)
ids = [x[0][4:] for x in json.load(open(r'C:\game project\조선입지전\_port\cozy\nar6\lm1124\gem_q_lmfirst.json', encoding='utf-8'))]
n = 0
for i in ids:
    src = os.path.join(G, 'harvest', 'wl', 'lmf_' + i + '.png'); dst = os.path.join(FR, i + '.png')
    if not os.path.exists(src): print('miss', i); continue
    if os.path.exists(dst): shutil.copy2(dst, os.path.join(OLD2, i + '.png'))
    unmark(Image.open(src).convert('RGB')).resize((1280, 720), Image.LANCZOS).save(dst); n += 1
print('applied', n)
