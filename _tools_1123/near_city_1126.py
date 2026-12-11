# 어느 좌표 둘레 고을(월드 ADD·memo 목록) 찾기: python near_city_1126.py lat lon
import re, io, math, sys
la0, lo0 = float(sys.argv[1]), float(sys.argv[2])
s = io.open(r'C:\ai game\web\world1123.js', encoding='utf-8').read() + io.open(r'C:\ai game\web\memo1123.js', encoding='utf-8').read()
out = []
for m in re.finditer(r'\[\s*["\'](\w+)["\']\s*,\s*(?:["\'][^"\']*["\']\s*,\s*)?(-?[\d.]+)\s*,\s*(-?[\d.]+)', s):
    a, b = float(m.group(2)), float(m.group(3))
    for la, lo in ((a, b), (b, a)):
        if abs(la) <= 90 and abs(lo) <= 180:
            d = math.hypot(la - la0, lo - lo0)
            if d < 8: out.append((round(d, 1), m.group(1), la, lo))
for x in sorted(set(out))[:12]: print(x)
