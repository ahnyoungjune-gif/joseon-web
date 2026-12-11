# 11/24g 세계 명소 982곳 → Gemini 그림 목록 (id 는 world1123.js LM_ADD 와 같은 hQ…, 받을 이름 lm_<id>.png)
import json, re, os
W = r'C:\ai game\web\_tools_1123\world1123'
H = r'C:\ai game\web\_tools_1123\gem\harvest\lm'
js = open(r'C:\ai game\web\world1123.js', encoding='utf-8').read()
ids = re.findall(r'\["(hQ\d+)",', js.split('const LM_ADD', 1)[1].split('];', 1)[0])
lab = json.load(open(os.path.join(W, 'lab_lm.json'), encoding='utf-8'))
yr = {x['q']: x['y'] for x in json.load(open(os.path.join(W, 'sel_lm.json'), encoding='utf-8'))}
out = []
for i in ids:
    q = i[1:]
    if os.path.exists(os.path.join(H, i + '.png')): continue
    L = lab.get(q, {}); n = L.get('n', {}); d = L.get('d', {})
    name = n.get('en') or next((v for v in n.values() if v), q)
    desc = d.get('en') or ''
    y = yr.get(q)
    s = f"{name}" + (f" ({desc})" if desc else '') + (f", as it looked around the year {y}" if y else '')
    out.append([i, s])
json.dump(out, open(r'C:\ai game\web\_tools_1123\gem\world_q.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(ids), 'todo', len(out)); print(out[:3])
