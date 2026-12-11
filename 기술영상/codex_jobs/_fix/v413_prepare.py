import os,sys,json,hashlib,shutil,struct
from pathlib import Path
import psutil
psutil.Process().nice(psutil.BELOW_NORMAL_PRIORITY_CLASS)
ROOT=Path(__file__).resolve().parents[1]
BASE=Path(os.environ['TEMP'])/'techvid'/'real_animals_v6'
BASE.mkdir(exist_ok=True)
(BASE/'source').mkdir(exist_ok=True)
(ROOT/'_review'/'v413').mkdir(exist_ok=True)
source=ROOT.parent.parent/'총대장모델'
records={}
for folder in ('trellis','원화'):
    for p in (source/folder).iterdir():
        if p.is_file():records[str(p)]={'size':p.stat().st_size,'mtime_ns':p.stat().st_mtime_ns,'sha256':hashlib.file_digest(p.open('rb'),'sha256').hexdigest()}
for folder in ('tech','web'):
    for p in (ROOT/folder).iterdir():
        if p.is_file():records[str(p)]={'size':p.stat().st_size,'mtime_ns':p.stat().st_mtime_ns}
for p in ROOT.parent.parent.rglob('*'):
    if ROOT in p.parents or not p.is_file() or p.suffix.lower() not in ('.js','.html','.css'):continue
    records[str(p)]={'size':p.stat().st_size,'mtime_ns':p.stat().st_mtime_ns}
(BASE/'protected_before.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
for n in ('r_ox','r_horse','r_rhino','r_hawk'):
    p=source/'trellis'/(n+'.glb');shutil.copy2(p,BASE/'source'/p.name)
    data=p.read_bytes();g=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    print(n,json.dumps({k:v for k,v in g.items() if k not in ('bufferViews','accessors','buffers')},ensure_ascii=False)[:3500])
print('WORK',BASE,'PROTECTED',len(records))
