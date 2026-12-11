"""1차 목록(unused_scan.json)에서 '앞말+이름' 꼴로 불리는 파일(in_+id, pt_+n, tk_fig_+n, ship_+k …)을 다시 걸러낸다."""
import os, re, json
D = r'C:\시간여행조선전데모\체험판'
d = json.load(open(r'C:\Users\Administrator\Downloads\unused_scan.json', encoding='utf-8'))
text = ''
for r, ds, fs in os.walk(D):
    for f in fs:
        if f.endswith(('.js', '.html')):
            text += open(os.path.join(r, f), encoding='utf-8', errors='replace').read()
tok = set(re.findall(r"[A-Za-z0-9_\-가-힣]+", text))
res = []
for f, z in d['unused']:
    base = f.split('/')[-1]; stem = base.rsplit('.', 1)[0]; folder = f.rsplit('/', 1)[0]
    why = []
    for i in [m.start() for m in re.finditer('_', stem)]:
        pre, suf = stem[:i + 1], stem[i + 1:]
        if (("'" + pre) in text or ('"' + pre) in text or ('`' + pre) in text or ('/' + pre) in text) and suf in tok:
            why.append(pre + '+' + suf)
    if folder.endswith('pv') and ("pv/" in text): why.append('pv/ 폴더 동적')
    ctx = ''
    if not why:
        # 이름 일부가 쓰인 곳 한 줄 (사람이 볼 때 참고)
        m = re.search(re.escape(stem.split('_')[0]) + r'.{0,60}', text)
        ctx = m.group(0)[:80] if m else ''
    res.append([f, z, why, ctx])
json.dump(res, open(r'C:\Users\Administrator\Downloads\unused_scan2.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('still unused', sum(1 for r in res if not r[2]))
