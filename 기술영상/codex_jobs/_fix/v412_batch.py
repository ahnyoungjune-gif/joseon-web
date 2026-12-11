"""Allowlisted v4.12 rebuild. Stage and verify first; publication is separate."""
import os,sys,json,shutil,hashlib,time,traceback
from pathlib import Path
import psutil
os.environ.update(OMP_NUM_THREADS='3',OPENBLAS_NUM_THREADS='1',MKL_NUM_THREADS='1')
BASE=Path(r'C:\Users\Administrator\AppData\Local\Temp\techvid')
sys.path.insert(0,str(BASE))
import run_v4 as v
from PIL import Image
ROOT=v.ROOT
IDS='breed breed_pig breed_hen breed_horse animal_1_0 animal_1_1 animal_1_3 animal_2_0 animal_2_1 animal_2_2 animal_3_1 animal_3_2 animal_4_0 animal_5_0 animal_5_1 animal_6_1 animal_7_2 animal_8_0 animal_8_2'.split()
assert len(IDS)==len(set(IDS))==19
BACKUP=BASE/'v412_stage2_backup';BACKUP.mkdir(exist_ok=True)
REVIEW=ROOT/'_review/v412';REVIEW.mkdir(exist_ok=True)
STATUS=REVIEW/'status.json'
psutil.Process().nice(psutil.BELOW_NORMAL_PRIORITY_CLASS)
psutil.Process().cpu_affinity(psutil.Process().cpu_affinity()[:4])

def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()

def baseline():
    dst=BACKUP/'baseline.json'
    if dst.exists():return
    paths=list((ROOT/'tech').glob('*'))+list((ROOT/'voice4').glob('*.wav'))
    paths += [ROOT/x for x in ('lines3.json','lines4.json','manifest.json','manifest4.json','BRIEF.md')]
    data={}
    for p in paths:
        if not p.is_file():continue
        st=p.stat();data[str(p.relative_to(ROOT))]={'size':st.st_size,'mtime_ns':st.st_mtime_ns,'sha256':digest(p)}
    for ident in IDS:
        for ext in ('.mp4','.jpg','.json'):
            p=ROOT/'tech'/(ident+ext);assert p.exists()
            shutil.copy2(p,BACKUP/p.name)
    v.save_json(dst,data)
    v.log(f'BEGIN v4.12 stage2 targets=19 baseline_files={len(data)} priority=BELOW_NORMAL threads=3 single_worker guarded')
    print('BASELINE',len(data),flush=True)

original_call=v.call
def call(args,cwd,logname,timeout=600):
    args=list(args)
    if logname=='encode_v4.log':
        ident=cwd.name;assert ident in IDS
        idx=next(i for i,x in enumerate(args) if str(x).endswith('narration_v32.wav'))
        args[idx]=BACKUP/(ident+'.mp4')
        args[args.index('-c:a')+1]='copy'
        for option in ('-b:a','-ar'):
            i=args.index(option);del args[i:i+2]
    # Bound encoder/decoder/native concurrency as well as Blender's -t.
    for i,x in enumerate(args[:-1]):
        if x=='-threads':args[i+1]='3'
    return original_call(args,cwd,logname,timeout)
v.call=call

def packet_hash(w,path,label):
    result=w/(label+'.sha256')
    call([v.FF,'-v','error','-y','-i',path,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256',result],w,label+'.log',60)
    return result.read_text().strip()

def prepare(ident):
    w=BASE/ident;w.mkdir(exist_ok=True)
    cfg=json.loads((BACKUP/(ident+'.json')).read_text(encoding='utf-8-sig'))
    lines=json.loads((ROOT/'lines4.json').read_text(encoding='utf-8-sig'))[ident]
    assert cfg['lines']==lines==[c['text'] for c in cfg['captions']]
    assert digest(Path(cfg['source_audio']))==cfg['source_audio_sha256']
    cfg.update(revision='4.12.1',model_version='4.12.1',previous_revision=cfg['revision'],
               frames=round(cfg['duration']*24),shot_a=round(cfg['shot_timing'][0]['end']*24),
               shot_b=round(cfg['shot_timing'][1]['end']*24),title_frame=round(cfg['title_card_start']*24)+1,
               render_threads=3,render_samples=32,resource_limit=80,frame_rest_min=.15,frame_rest_ratio=.5,
               resource_governor='20ms run / 40ms suspend; 4 logical CPUs; 82% pressure pause',
               audio_reuse='Original MP4 AAC packets copied without re-encoding',visual_qa='Pending encoded contact-sheet inspection')
    frames=(w/'frames_v32').resolve()
    assert frames.parent==w.resolve() and w.resolve().parent==BASE.resolve()
    frames.mkdir(exist_ok=True)
    for p in frames.glob('frame_*.jpg'):p.unlink()
    v.overlays_v410(w,cfg);v.save_json(w/'config.json',cfg);v.scene(w,cfg)
    if ident=='animal_6_1':
        cfg['camera_adjustment']='Closing stable view widened and lowered to show posts and feeding troughs beneath the roof'
        v.save_json(w/'config.json',cfg)
        script=(w/'scene.py').read_text(encoding='utf-8')
        assert script.endswith('\nbuild_v4()\n')
        override='''
_v412_original_camera=camera
def camera(name,start,end,a,b,target,lens=48):
    if name=='03 stable':
        origin=Vector((56,0,0))
        target=origin+Vector((0,0,.65))
        a=origin+Vector((-4.8,-8.2,2.45))
        b=origin+Vector((-4.2,-7.9,2.35))
        lens=45
    return _v412_original_camera(name,start,end,a,b,target,lens)
'''
        (w/'scene.py').write_text(script[:-len('\nbuild_v4()\n')]+override+'\nbuild_v4()\n',encoding='utf-8')
    return w,cfg

def worker(selected,force=False):
    assert set(selected)<=set(IDS)
    baseline()
    status=json.loads(STATUS.read_text()) if STATUS.exists() else {}
    for ident in selected:
        if not force and status.get(ident,{}).get('state')=='STAGED':continue
        try:
            started=time.monotonic();v.log(f'{ident} START v4.12')
            w,cfg=prepare(ident)
            call([v.BLENDER,'-b','--python-exit-code','1','-t','3','--python',w/'scene.py','--','--preview'],w,'preview_v412.log',180)
            v.v32.contact(w,cfg)
            shutil.copy2(w/'review_v32.jpg',REVIEW/(ident+'_preview.jpg'))
            v.log(f'{ident} PREVIEW_READY v4.12')
            call([v.BLENDER,'-b',w/'scene.blend','--python-exit-code','1','-t','3','--python',BASE/'render_v4.py'],w,'render_v412.log',max(1,600-(time.monotonic()-started)-60))
            assert len(list((w/'frames_v32').glob('frame_*.jpg')))==cfg['frames']
            v.encode(w,cfg)
            old_audio=packet_hash(w,BACKUP/(ident+'.mp4'),'original_audio_packets')
            new_audio=packet_hash(w,w/'encoded_v4.mp4','new_audio_packets')
            assert old_audio==new_audio,'Audio packets changed'
            cfg['audio_packets_sha256']=new_audio.split('=')[-1]
            cfg['original_audio_packets_identical']=True
            assert digest(Path(cfg['source_audio']))==cfg['source_audio_sha256']
            Image.open(w/'encoded_v4_4.jpg').resize((640,360),Image.Resampling.LANCZOS).save(w/'thumbnail_v412.jpg',quality=94)
            v.save_json(w/'verified_v412.json',cfg)
            shutil.copy2(w/'encoded_review_v4.jpg',REVIEW/(ident+'_encoded.jpg'))
            status[ident]={'state':'STAGED','duration':cfg['duration'],'lufs':cfg['audio_lufs'],
                           'correlation':cfg['source_audio_correlation'],'audio_packets_identical':True,
                           'elapsed_seconds':round(time.monotonic()-started,2),'mp4_sha256':digest(w/'encoded_v4.mp4')}
            v.log(f'{ident} STAGED v4.12 {cfg["duration"]:.3f}s audio_packets_identical decode_PASS')
        except Exception as e:
            status[ident]={'state':'FAIL','error':str(e)}
            v.log(f'{ident} FAIL v4.12 {e}');traceback.print_exc()
        v.save_json(STATUS,status)
    assert all(status.get(i,{}).get('state')=='STAGED' for i in selected),status

if __name__=='__main__':
    if '--baseline' in sys.argv:baseline()
    else:worker([arg for arg in sys.argv[1:] if arg!='--force'] or IDS,force='--force' in sys.argv)
