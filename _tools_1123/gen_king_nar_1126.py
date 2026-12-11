# 11/26 01:25 사용자: 역사 사건 「새 임금의 즉위」 더빙 없음 → 각 언어 6번 vo_king(「새 임금께서 즉위하셨다… 천세!」)을 ev_gen_king 으로 복사하고 index.json ev 에 등록.
import os, json, shutil
ROOTS = [r'C:\ai game\web\snd\nar6', r'C:\game project\조선입지전\snd\nar6', r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\nar6', r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Resources\nar6']
for R in ROOTS:
    if not os.path.isdir(R): print('없음', R); continue
    n = 0
    for lang in os.listdir(R):
        d = os.path.join(R, lang); src = os.path.join(d, 'vo_king.mp3'); dst = os.path.join(d, 'ev_gen_king.mp3')
        if not os.path.exists(src) or os.path.exists(dst): continue
        shutil.copy2(src, dst)
        ij = os.path.join(d, 'index.json')
        for f in (ij, ij[:-5] + '.json.txt', os.path.join(d, 'index.txt')):
            if not os.path.exists(f): continue
            try:
                J = json.load(open(f, encoding='utf-8'))
                J.setdefault('ev', {})['gen_king'] = J.get('vo', {}).get('king', 10.0)
                json.dump(J, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
            except Exception as e: print('json', f, e)
        n += 1
    print(R, n)
