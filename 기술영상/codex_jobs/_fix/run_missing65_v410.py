"""Finite, restartable v4.10 batch; uses run_v4.py and never targets old videos."""
import pathlib,subprocess,sys,time,json,datetime,threading,hashlib,psutil
ROOT=pathlib.Path(__file__).resolve().parent.parent
BASE=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid')
sys.path.insert(0,str(BASE))
import run_v4 as v
targets=json.loads((ROOT/'missing65.json').read_text(encoding='utf-8-sig'))
ids=[t['id'] for t in targets]
me=psutil.Process();me.nice(psutil.BELOW_NORMAL_PRIORITY_CLASS);me.cpu_affinity(list(range(8)))
done=threading.Event()
def monitor():
    with (ROOT/'_fix/v410_resources.jsonl').open('a',encoding='utf-8') as f:
        while not done.is_set():
            try:
                gpu=subprocess.check_output(['nvidia-smi','--query-gpu=utilization.gpu,memory.used,memory.total','--format=csv,noheader,nounits'],creationflags=subprocess.CREATE_NO_WINDOW,text=True).strip()
                record={'time':datetime.datetime.now().isoformat(),'cpu_pct':psutil.cpu_percent(interval=.5),'memory_pct':psutil.virtual_memory().percent,'gpu':gpu}
                f.write(json.dumps(record)+'\n');f.flush()
            except Exception as e:v.log('RESOURCE_MONITOR '+str(e))
            done.wait(4.5)
threading.Thread(target=monitor,daemon=True).start()
try:
    before=sum(v.complete(t) for t in targets)
    v.log(f'BATCH v4.10 missing65 start completed={before}/65 priority=below_normal cpu_affinity=8of12 gpu_single_context_duty80')
    with (ROOT/'_fix/v410_worker.log').open('a',encoding='utf-8') as f:
        proc=subprocess.Popen([sys.executable,str(BASE/'run_v4.py'),'--once',*ids],cwd=ROOT,stdout=f,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW|subprocess.BELOW_NORMAL_PRIORITY_CLASS)
        proc.wait()
    status={t['id']:bool(v.complete(t)) for t in targets}
    report={'time':datetime.datetime.now().isoformat(),'completed':sum(status.values()),'total':65,'status':status,'worker_exit_code':proc.returncode}
    (ROOT/'_fix/v410_batch_status.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    v.log(f'BATCH v4.10 automated_verified={sum(status.values())}/65 exit={proc.returncode}')
    print(json.dumps(report),flush=True)
finally:done.set()
