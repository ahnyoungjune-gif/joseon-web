# 생물 목록(id·위경도·반경·종류·한국어 이름·설명·영어 이름) 꺼내기 → sp_dump_1126.json
import re, json, os
H = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(H, '..', 'species1124.js'), encoding='utf-8').read()
SP = json.loads(re.search(r'const SP = (\[\[.*?\]\]);', s, re.S).group(1))
SPN = json.JSONDecoder().raw_decode(s, s.index('const SPN = ') + 12)[0]
out = []
for x in SP:
    ko = SPN['ko'].get(x[0], ['', '']); en = SPN.get('en', {}).get(x[0], ['', ''])
    out.append({'id': x[0], 'lat': x[1], 'lon': x[2], 'r': x[3], 'k': x[4], 'ko': ko[0], 'dko': ko[1], 'en': en[0]})
json.dump(out, open(os.path.join(H, 'sp_dump_1126.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), 'langs', list(SPN))

