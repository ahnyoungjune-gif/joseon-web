"""체험판 폴더에서 코드(js·html·json·css)가 부르지 않는 파일 찾기 — 지우지 않고 목록만 만든다.
코드 글자를 한 번만 낱말로 쪼개 집합으로 두고, 파일 이름 줄기·번호 뗀 앞부분을 찾는다(빠름)."""
import os, re, json
D = r'C:\시간여행조선전데모\체험판'
TXT = ('.js', '.html', '.json', '.css')
files = []
for r, ds, fs in os.walk(D):
    for f in fs:
        files.append(os.path.relpath(os.path.join(r, f), D).replace('\\', '/'))
tok = set()
TOK = re.compile(r"[A-Za-z0-9_\-가-힣]+")
for f in files:
    if not f.endswith(TXT): continue
    try: s = open(os.path.join(D, f), encoding='utf-8', errors='replace').read()
    except Exception: continue
    tok.update(TOK.findall(s))
def refd(f):
    base = f.split('/')[-1]; stem = base.rsplit('.', 1)[0]
    if stem in tok: return 'name'
    pre = re.sub(r'[_-]?\d+$', '', stem)
    if pre != stem and len(pre) >= 2 and (pre in tok or pre + '_' in tok): return 'prefix'
    return None
out = {'unused': [], 'weak': []}
for f in files:
    if f.endswith('.html') or f.startswith(('fonts/', 'lib/')) or f.endswith(TXT): continue
    r = refd(f); z = os.path.getsize(os.path.join(D, f))
    if r is None: out['unused'].append([f, z])
    elif r == 'prefix': out['weak'].append([f, z])
html = ''.join(open(os.path.join(D, f), encoding='utf-8', errors='replace').read() for f in files if f.endswith('.html'))
out['js_not_in_html'] = [f for f in files if f.endswith('.js') and '/' not in f and f not in html]
out['total'] = len(files)
json.dump(out, open(r'C:\Users\Administrator\Downloads\unused_scan.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('total', len(files), 'unused', len(out['unused']), round(sum(z for _, z in out['unused']) / 1e6, 1), 'MB', 'weak', len(out['weak']), 'js_not_in_html', out['js_not_in_html'])
