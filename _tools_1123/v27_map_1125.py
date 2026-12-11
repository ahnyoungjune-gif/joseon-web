"""v27 seq 파일을 건물 이름으로 나누고 작은 jpg 를 만든다.
지피티는 빠진 번호(gpt_skip)를 건너뛰고 순서대로 붙인다. 다시 그린 것(gpt_extra)은 뒤에 따로 붙인다.
"""
import os, json
from PIL import Image
D = r'C:\Users\Administrator\Downloads\v27'
OUT = os.path.join(D, 'named'); WEB = os.path.join(D, 'web')
os.makedirs(OUT, exist_ok=True); os.makedirs(WEB, exist_ok=True)
names = "관아 시장 주막 대장간 포목점 약방 무술도장 서원 노름판 공방 나루 사냥터 대갓집 자택 빈민가 우물 제중원 신식학당 공장 철도역 비행장 미사일기지 분식집 24시간편의점 공연장 정보부 경찰서 청소서 창고 훈련소 조선소 내농장 목장 빵집 커피전문점 옷공장 금속공장 화약공장 군수공장 오토바이공장 자동차공장 트럭공장 어학당 동물원 온실".split()
cfg = json.load(open(os.path.join(D, 'map_cfg.json'), encoding='utf-8'))
fs = sorted(f for f in os.listdir(D) if f.startswith('seq_') and f.endswith('.png'))
gem, gpt = [], []
for f in fs:
    w = Image.open(os.path.join(D, f)).size[0]
    if w == 1024: gem.append(f)
    elif w == 1254: gpt.append(f)
import glob
for old in glob.glob(os.path.join(WEB, 'c*.jpg')) + glob.glob(os.path.join(OUT, 'gpt_*.png')):
    os.remove(old)   # 지피티는 빠진 번호가 바뀔 수 있어 매번 새로 붙인다 (내가 만든 사본만)
res = {}
def put(site, idx, f):
    nm = '%s_%02d_%s' % (site, idx + 1, names[idx])
    im = Image.open(os.path.join(D, f)).convert('RGB')
    im.save(os.path.join(OUT, nm + '.png'))
    im.resize((600, 600)).save(os.path.join(WEB, ('g' if site == 'gem' else 'c') + '%02d.jpg' % (idx + 1)), quality=86)
    res[nm] = f
for k, f in enumerate(gem):
    put('gem', k, f)
skip = set(cfg['gpt_skip'])
order = [i for i in range(45) if i not in skip]
extra = cfg.get('gpt_extra', {})
extra_files = set(extra.values())
k = 0
for f in gpt:
    if f in extra_files: continue
    if k < len(order):
        put('gpt', order[k], f); k += 1
for i, f in extra.items():
    put('gpt', int(i), f)
json.dump(res, open(os.path.join(D, 'map_result.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('gem', len(gem), 'gpt', len(gpt), 'mapped', len(res))
