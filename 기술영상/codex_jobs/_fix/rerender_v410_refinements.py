import pathlib,subprocess,sys,json,datetime,psutil,time
ROOT=pathlib.Path(__file__).resolve().parent.parent
BASE=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid')
sys.path.insert(0,str(BASE));import run_v4 as v
psutil.Process().nice(psutil.BELOW_NORMAL_PRIORITY_CLASS);psutil.Process().cpu_affinity(list(range(8)))
plan=json.loads((ROOT/'_fix/v410_refine_queue.json').read_text(encoding='utf-8'))
baseline=json.loads((BASE/'v410_backup/baseline.json').read_text(encoding='utf-8'))
allowed={t['id'] for t in json.loads((ROOT/'missing65.json').read_text(encoding='utf-8-sig'))}
archive=BASE/'v410_refine_backup';archive.mkdir(exist_ok=True)
for ident,reason in plan.items():
    assert ident in allowed
    for ext in ('mp4','jpg','json'):
        relative=str(pathlib.Path('tech')/f'{ident}.{ext}');assert relative not in baseline
        source=ROOT/relative;dest=archive/f'{ident}.{ext}'
        assert source.parent.resolve()==(ROOT/'tech').resolve() and dest.parent.resolve()==archive.resolve()
        if source.exists():
            assert not dest.exists(),f'Archive already exists: {dest}'
            source.replace(dest)
    v.log(f'{ident} REFINE v4.10 {reason}; earlier NEW output archived, baseline outputs untouched')
with (ROOT/'_fix/v410_refinement_worker.log').open('w',encoding='utf-8') as f:
    proc=subprocess.Popen([sys.executable,str(BASE/'run_v4.py'),'--once',*plan],cwd=ROOT,stdout=f,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW|subprocess.BELOW_NORMAL_PRIORITY_CLASS)
    with (ROOT/'_fix/v410_resources.jsonl').open('a',encoding='utf-8') as resources:
        while proc.poll() is None:
            gpu=subprocess.check_output(['nvidia-smi','--query-gpu=utilization.gpu,memory.used,memory.total','--format=csv,noheader,nounits'],creationflags=subprocess.CREATE_NO_WINDOW,text=True).strip()
            resources.write(json.dumps({'time':datetime.datetime.now().isoformat(),'cpu_pct':psutil.cpu_percent(interval=.5),'memory_pct':psutil.virtual_memory().percent,'gpu':gpu,'phase':'refinements'})+'\n');resources.flush()
            time.sleep(4.5)
assert all(v.complete({'id':ident}) for ident in plan)
v.log(f'REFINEMENTS v4.10 {len(plan)}/{len(plan)} verified')
