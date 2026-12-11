import os, json
from PIL import Image
D = r'C:\Users\Administrator\Downloads\v27'
fs = sorted(f for f in os.listdir(D) if f.startswith('seq_') and f.endswith('.png'))
gpt = [f for f in fs if Image.open(os.path.join(D, f)).size[0] == 1254]
gem = [f for f in fs if Image.open(os.path.join(D, f)).size[0] == 1024]
print('gem', len(gem), 'gpt', len(gpt), 'last', gpt[-7:])
redo = [8, 10, 16, 28, 33, 42]
if len(gpt) == 45:
    cfg = {"gpt_skip": redo, "gpt_extra": {str(i): f for i, f in zip(redo, gpt[-6:])}}
    json.dump(cfg, open(os.path.join(D, 'map_cfg.json'), 'w', encoding='utf-8'), indent=1)
    print(cfg)
else:
    print('count mismatch; not writing')
