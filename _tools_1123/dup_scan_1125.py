"""체험판 안 같은 내용 파일(중복)과 pv 번호 범위, 전투실험실이 쓰는 파일 확인."""
import os, re, json, hashlib
D = r'C:\시간여행조선전데모\체험판'
H = {}
for r, ds, fs in os.walk(D):
    for f in fs:
        p = os.path.join(r, f); h = hashlib.md5(open(p, 'rb').read()).hexdigest()
        H.setdefault(h, []).append(os.path.relpath(p, D).replace('\\', '/'))
dups = [v for v in H.values() if len(v) > 1]
txt = ''
for r, ds, fs in os.walk(D):
    for f in fs:
        if f.endswith(('.js', '.html')): txt += open(os.path.join(r, f), encoding='utf-8', errors='replace').read()
pv = [m.group(0)[:160] for m in re.finditer(r'pv/.{0,150}', txt)][:4]
lab = [m.group(0)[:160] for m in re.finditer(r'전투실험실.{0,120}', txt)][:6]
json.dump({'dups': dups, 'pv': pv, 'lab': lab, 'labfiles': sorted(os.listdir(os.path.join(D, '전투실험실')))}, open(r'C:\Users\Administrator\Downloads\dup_scan.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('dup groups', len(dups), 'extra files', sum(len(v) - 1 for v in dups))
