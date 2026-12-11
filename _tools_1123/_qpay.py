import shutil, os
B = r'C:\이전판_보관\웹판\1125qpay'; os.makedirs(B, exist_ok=True)
W = [r'C:\ai game\web\explore1124.js', r'C:\game project\조선입지전\explore1124.js', r'C:\game project\조선입지전\_port\cozy\nar6\ex1124\explore1124.js']
U = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JExplore1124.cs'
for i, p in enumerate(W):
    shutil.copy2(p, os.path.join(B, f'explore1124_{i}.js'))
    s = open(p, encoding='utf-8').read(); a = 'const QUEST_PAY = 40;'
    assert s.count(a) == 1; open(p, 'w', encoding='utf-8', newline='').write(s.replace(a, 'const QUEST_PAY = 100;   /* 1125: 점수 120 → 12,000냥 (예전 40) */')); print('web', i)
shutil.copy2(U, os.path.join(B, 'JExplore1124.cs'))
s = open(U, encoding='utf-8-sig').read(); a = 'QUEST_PAY = 40;'
assert s.count(a) == 1; open(U, 'w', encoding='utf-8-sig', newline='').write(s.replace(a, 'QUEST_PAY = 100; /* 1125: 예전 40 */')); print('unity')
