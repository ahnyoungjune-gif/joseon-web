"""One CPU-only Blender process, below-normal priority, four logical CPUs."""
import os,sys,time,json,csv,subprocess
from pathlib import Path
import psutil
BASE=Path(os.environ['TEMP'])/'techvid'/'real_animals_v6'
BLENDER=Path(r'C:\Users\Administrator\Downloads\blender-5.4.0-alpha+main.9c4fc4363b03-windows.amd64-release\blender-5.4.0-alpha+main.9c4fc4363b03-windows.amd64-release\blender.exe')
proc=psutil.Process();proc.nice(psutil.BELOW_NORMAL_PRIORITY_CLASS)
allowed=proc.cpu_affinity()[:4];proc.cpu_affinity(allowed)
script=Path(sys.argv[1]).resolve();tag=sys.argv[2];args=sys.argv[3:]
env=dict(os.environ,OMP_NUM_THREADS='4',OPENBLAS_NUM_THREADS='1',MKL_NUM_THREADS='1')
rows=[];paused=False
with (BASE/(tag+'.log')).open('w',encoding='utf-8') as log:
    p=subprocess.Popen([str(BLENDER),'-b','--factory-startup','-t','4','--python-exit-code','1','--python',str(script),'--',*args],stdout=log,stderr=subprocess.STDOUT,env=env,creationflags=subprocess.CREATE_NO_WINDOW|subprocess.BELOW_NORMAL_PRIORITY_CLASS)
    bp=psutil.Process(p.pid);bp.cpu_affinity(allowed);bp.nice(psutil.BELOW_NORMAL_PRIORITY_CLASS)
    (BASE/'active.pid').write_text(str(p.pid));psutil.cpu_percent()
    try:
        with (BASE/(tag+'_resources.csv')).open('w',newline='') as f:
            writer=csv.writer(f);writer.writerow(['time','cpu','gpu','memory','paused'])
            while p.poll() is None:
                cpu=psutil.cpu_percent(interval=1);mem=psutil.virtual_memory().percent
                gpu=float(subprocess.check_output(['nvidia-smi','--query-gpu=utilization.gpu','--format=csv,noheader,nounits'],creationflags=subprocess.CREATE_NO_WINDOW).decode().strip().splitlines()[0])
                if max(cpu,gpu,mem)>=80 and not paused:bp.suspend();paused=True
                elif max(cpu,gpu,mem)<68 and paused:bp.resume();paused=False
                row=[time.time(),cpu,gpu,mem,paused];rows.append(row);writer.writerow(row);f.flush()
    finally:
        if paused and p.poll() is None:bp.resume()
        if p.poll() is None:p.terminate();p.wait()
    report={'exit_code':p.returncode,'samples':len(rows),'cpu_max':max((r[1] for r in rows),default=0),'gpu_max':max((r[2] for r in rows),default=0),'memory_max':max((r[3] for r in rows),default=0),'priority':'BELOW_NORMAL','threads':4,'affinity':allowed,'render_device':'CPU','gpu_denoising':False,'pause_threshold':80}
    (BASE/(tag+'_resources.json')).write_text(json.dumps(report,indent=2));print(json.dumps(report),flush=True)
sys.exit(p.returncode)
