# -*- coding: utf-8 -*-
p = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JMapView.cs'
s = open(p, encoding='utf-8-sig').read()
k = s.index('if (c.f > G.y) continue;'); e = s.index('\n', k)
ins = '\n                    if (c.sm && wz < WFit() * SM_ZOOM_1123 && WOwner(c) != "player") continue;   // 1123: 작은 새 도시는 가까이 볼 때만'
if 'c.sm && wz < WFit()' not in s: s = s[:e] + ins + s[e:]
open(p, 'w', encoding='utf-8-sig').write(s); print(s.count('SM_ZOOM_1123'))
