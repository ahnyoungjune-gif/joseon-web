p = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JExplore1124.cs'
s = open(p, encoding='utf-8-sig').read()
a = 'JEONGJO_N = 5;   // 1125: 정조 재위엔 생물만 5가지'
assert s.count(a) == 1
s = s.replace(a, 'JEONGJO_N = 5; /* 1125: 정조 재위엔 생물만 5가지 */')
open(p, 'w', encoding='utf-8-sig', newline='').write(s); print('fixed')
