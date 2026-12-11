"""Low-priority, single-worker resource governor and persisted telemetry."""
import os,sys,json,time,csv,threading,subprocess
from pathlib import Path
import psutil
HERE=Path(__file__).resolve().parent;REVIEW=HERE.parent/'_review/v415';REVIEW.mkdir(exist_ok=True)
proc=psutil.Process();proc.nice(psutil.BELOW_NORMAL_PRIORITY_CLASS)
affinity=proc.cpu_affinity()[:4];proc.cpu_affinity(affinity)
flags=subprocess.CREATE_NO_WINDOW|subprocess.BELOW_NORMAL_PRIORITY_CLASS
env=dict(os.environ,OMP_NUM_THREADS='3',OPENBLAS_NUM_THREADS='1',MKL_NUM_THREADS='1')
stop=threading.Event();pressure=threading.Event();rows=[]
with (REVIEW/'worker.log').open('a',encoding='utf-8') as log:
    child=subprocess.Popen([sys.executable,str(HERE/'v415_worker.py'),*sys.argv[1:]],stdout=log,stderr=subprocess.STDOUT,env=env,creationflags=flags)
    (REVIEW/'worker.pid').write_text(str(child.pid))
    parent=psutil.Process(child.pid)
    def govern():
        while not stop.is_set():
            paused=[]
            try:
                targets=parent.children(recursive=True)
                if pressure.is_set():targets=[parent,*targets]
                for p in targets:
                    try:
                        if pressure.is_set() or p.name().lower()=='blender.exe':
                            p.suspend();paused.append(p)
                    except psutil.Error:pass
                stop.wait(.06 if not pressure.is_set() else .4)
            except psutil.Error:pass
            finally:
                for p in paused:
                    try:p.resume()
                    except psutil.Error:pass
            stop.wait(.02 if not pressure.is_set() else .001)
    thread=threading.Thread(target=govern,daemon=True);thread.start()
    psutil.cpu_percent()
    try:
        with (REVIEW/'resources.csv').open('a',newline='') as f:
            writer=csv.writer(f)
            if f.tell()==0:writer.writerow(['timestamp','cpu_percent','gpu_percent','memory_percent','gpu_memory_percent','pressure_pause'])
            while child.poll() is None:
                cpu=psutil.cpu_percent(interval=1);mem=psutil.virtual_memory().percent
                raw=subprocess.check_output(['nvidia-smi','--query-gpu=utilization.gpu,memory.used,memory.total','--format=csv,noheader,nounits'],creationflags=flags,text=True)
                samples=[[float(c.strip()) for c in row.split(',')] for row in raw.strip().splitlines()]
                gpu=max(r[0] for r in samples);gm=max(r[1]/r[2]*100 for r in samples)
                if max(cpu,gpu,mem,gm)>=75:pressure.set()
                elif max(cpu,gpu,mem,gm)<60:pressure.clear()
                row=[time.time(),cpu,gpu,mem,gm,pressure.is_set()];rows.append(row);writer.writerow(row);f.flush()
    finally:
        stop.set();thread.join()
    existing=json.loads((REVIEW/'resources.json').read_text()) if (REVIEW/'resources.json').exists() else {'runs':[]}
    summary={'exit_code':child.returncode,'samples':len(rows),'cpu_max':max((r[1] for r in rows),default=0),
             'gpu_max':max((r[2] for r in rows),default=0),'memory_max':max((r[3] for r in rows),default=0),
             'gpu_memory_max':max((r[4] for r in rows),default=0),'affinity':affinity,'threads':3,
             'priority':'BELOW_NORMAL','single_worker':True,'governor':'20ms run / 60ms suspend; pressure pause at 75%'}
    existing['runs'].append(summary);(REVIEW/'resources.json').write_text(json.dumps(existing,indent=2))
    print(json.dumps(summary),flush=True)
sys.exit(child.returncode)
