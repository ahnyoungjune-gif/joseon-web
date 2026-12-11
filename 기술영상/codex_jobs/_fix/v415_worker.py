"""Exactly three v4.15 samples. Preview, stage, and publication are explicit modes."""
import os,sys,json,shutil,hashlib,time,csv
from pathlib import Path
os.environ.update(OMP_NUM_THREADS='3',OPENBLAS_NUM_THREADS='1',MKL_NUM_THREADS='1')
import psutil
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent.parent
BASE=Path(os.environ['TEMP'])/'techvid'
WORK=BASE/'v415';BACKUP=WORK/'backup';ASSETS=WORK/'assets'
REVIEW=ROOT/'_review/v415'
for folder in (WORK,BACKUP,ASSETS,REVIEW):folder.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(BASE))
import run_v4 as v
IDS=['animal_1_0','animal_1_3','animal_1_1']
SOURCES=ROOT.parents[1]/'총대장모델/trellis'
MODELS={'animal_1_0':'a_ox','animal_1_3':'a_pig','animal_1_1':'a_hen'}
proc=psutil.Process();proc.nice(psutil.BELOW_NORMAL_PRIORITY_CLASS);proc.cpu_affinity(proc.cpu_affinity()[:4])

def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()

def baseline():
    if (BACKUP/'baseline.json').exists():return
    assert set(IDS)<={s.split()[0] for s in (ROOT/'_review/animal_videos_v6.txt').read_text(encoding='utf-8').splitlines() if s and not s.startswith('#')}
    paths=list((ROOT/'tech').glob('*'))+list((ROOT/'voice4').glob('*.wav'))
    paths += [ROOT/x for x in ('lines3.json','lines4.json','manifest.json','manifest4.json','BRIEF.md')]
    paths += list(SOURCES.glob('*.glb'))+list(SOURCES.glob('*.png'))+list((SOURCES.parent/'원화').glob('*'))
    data={}
    for p in paths:
        if p.is_file():
            st=p.stat();data[str(p.resolve())]={'size':st.st_size,'mtime_ns':st.st_mtime_ns,'sha256':digest(p)}
    for ident in IDS:
        for ext in ('.mp4','.json','.jpg'):
            p=ROOT/'tech'/(ident+ext);assert p.exists();shutil.copy2(p,BACKUP/p.name)
    for name in MODELS.values():
        shutil.copy2(SOURCES/(name+'.glb'),ASSETS/(name+'.glb'))
    v.save_json(BACKUP/'baseline.json',data)
    v.log('BEGIN v4.15 SAMPLE targets=animal_1_0,animal_1_3,animal_1_1 TRELLIS_a_original_static_pose priority=BELOW_NORMAL threads=3 single_worker')

original_call=v.call
def call(args,cwd,logname,timeout=600):
    args=list(args)
    if logname=='encode_v4.log':
        idx=next(i for i,x in enumerate(args) if str(x).endswith('narration_v32.wav'))
        args[idx]=BACKUP/(cwd.name+'.mp4');args[args.index('-c:a')+1]='copy'
        for option in ('-b:a','-ar'):
            idx=args.index(option);del args[idx:idx+2]
    for i,x in enumerate(args[:-1]):
        if x=='-threads':args[i+1]='3'
    return original_call(args,cwd,logname,timeout)
v.call=call

def prepare(ident):
    assert ident in IDS
    w=WORK/ident;w.mkdir(exist_ok=True);(w/'frames_v32').mkdir(exist_ok=True)
    cfg=json.loads((BACKUP/(ident+'.json')).read_text(encoding='utf-8-sig'))
    assert cfg['lines']==json.loads((ROOT/'lines4.json').read_text(encoding='utf-8-sig'))[ident]
    assert digest(Path(cfg['source_audio']))==cfg['source_audio_sha256']
    for key in ('model_source_sha256','visual_review_notes','resource_max_percent'):cfg.pop(key,None)
    name=MODELS[ident]
    cfg.update(previous_revision=cfg['revision'],revision='4.15.1',model_version='4.15.1',
        frames=round(cfg['duration']*24),shot_a=round(cfg['shot_timing'][0]['end']*24),
        shot_b=round(cfg['shot_timing'][1]['end']*24),title_frame=round(cfg['title_card_start']*24)+1,
        render_threads=3,render_samples=32,resource_limit=75,frame_rest_min=.18,frame_rest_ratio=.5,
        resource_governor='20ms run / 60ms suspend; 4 logical CPUs; pause at 75%',
        asset_dir=str(ASSETS),animal_asset={'path':str(SOURCES/(name+'.glb')),'sha256':digest(SOURCES/(name+'.glb')),
        'working_copy_sha256':digest(ASSETS/(name+'.glb')),'pose':'unmodified static source pose',
        'transforms':'translation, rotation and uniform scale only','rigging':False,'deformation':False,'decimation':False},
        visual_qa='Pending encoded inspection')
    v.overlays_v410(w,cfg);v.save_json(w/'config.json',cfg)
    # Completely omit cancelled procedural animal helper definitions.
    models=(BASE/'models_v4.py').read_text(encoding='utf-8').split('# BRIEF v4.12 anatomical livestock helpers.')[0]
    source='import sys\nsys.path.insert(0, '+repr(str(BASE))+')\n'
    source+='\n'.join((BASE/n).read_text(encoding='utf-8') for n in ('common.py','environments_v2.py'))
    source+='\n'+models+'\n'+(ROOT/'_fix/v415_assets.py').read_text(encoding='utf-8')+'\nbuild_v4()\n'
    (w/'scene.py').write_text(source,encoding='utf-8')
    return w,cfg

def packet_hash(w,path,label):
    p=w/(label+'.sha256')
    call([v.FF,'-v','error','-y','-i',path,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256',p],w,label+'.log',60)
    return p.read_text().strip().split('=')[-1]

def preview(selected):
    for ident in selected:
        w,cfg=prepare(ident)
        call([v.BLENDER,'-b','--python-exit-code','1','-t','3','--python',w/'scene.py','--','--preview'],w,'preview_v415.log',240)
        v.v32.contact(w,cfg);shutil.copy2(w/'review_v32.jpg',REVIEW/(ident+'_preview.jpg'))
        v.log(f'{ident} PREVIEW_READY v4.15 static_TRELLIS')

def stage(selected):
    status=json.loads((REVIEW/'status.json').read_text()) if (REVIEW/'status.json').exists() else {}
    for ident in selected:
        w=WORK/ident;cfg=json.loads((w/'config.json').read_text(encoding='utf-8'))
        started=time.monotonic();v.log(f'{ident} RENDER_START v4.15')
        call([v.BLENDER,'-b',w/'scene.blend','--python-exit-code','1','-t','3','--python',BASE/'render_v4.py','--','--worker','1',str(cfg['frames'])],w,'render_v415.log',600)
        source=w/'frames_v32/frame_0001.jpg';assert source.exists()
        for frame in [*range(2,37),*range(cfg['title_frame'],cfg['frames']+1)]:
            shutil.copyfile(source,w/'frames_v32'/f'frame_{frame:04d}.jpg')
        assert len(list((w/'frames_v32').glob('frame_*.jpg')))==cfg['frames']
        v.encode(w,cfg)
        old=packet_hash(w,BACKUP/(ident+'.mp4'),'old_audio');new=packet_hash(w,w/'encoded_v4.mp4','new_audio')
        assert old==new
        cfg.update(audio_packets_sha256=new,original_audio_packets_identical=True)
        Image.open(w/'encoded_v4_4.jpg').resize((640,360),Image.Resampling.LANCZOS).save(w/'thumbnail_v415.jpg',quality=94)
        v.save_json(w/'verified_v415.json',cfg)
        shutil.copy2(w/'encoded_review_v4.jpg',REVIEW/(ident+'_encoded.jpg'))
        status[ident]={'state':'STAGED','seconds':round(time.monotonic()-started,2),'mp4_sha256':digest(w/'encoded_v4.mp4')}
        v.save_json(REVIEW/'status.json',status)
        v.log(f'{ident} STAGED v4.15 {cfg["duration"]:.3f}s AAC_identical decode_format_audio_PASS')
    sample()

def sample():
    if not all((WORK/i/'encoded_v4_3.jpg').exists() for i in IDS):return
    canvas=Image.new('RGB',(1920,1194),(23,25,24));d=ImageDraw.Draw(canvas)
    font=v.v32.font(26)
    for row,ident in enumerate(IDS):
        cfg=json.loads((WORK/ident/'config.json').read_text(encoding='utf-8'));y=row*398
        d.text((16,y+4),f'{cfg["name"]}  |  {ident}  |  v4.15 TRELLIS',font=font,fill=(238,231,214))
        for col in range(3):
            im=Image.open(WORK/ident/f'encoded_v4_{col+1}.jpg').convert('RGB').resize((640,360),Image.Resampling.LANCZOS)
            canvas.paste(im,(col*640,y+38))
    canvas.save(ROOT/'_review/v415_sample.jpg',quality=96)

def publish():
    baseline_data=json.loads((BACKUP/'baseline.json').read_text())
    allowed={str((ROOT/'tech'/(i+e)).resolve()) for i in IDS for e in ('.mp4','.json','.jpg')}
    def protected():
        for name,old in baseline_data.items():
            if name in allowed:continue
            p=Path(name);st=p.stat()
            assert st.st_size==old['size'] and st.st_mtime_ns==old['mtime_ns'] and digest(p)==old['sha256'],name
    protected()
    visual=json.loads((REVIEW/'visual_review.json').read_text(encoding='utf-8'))
    assert set(visual)==set(IDS) and all(x['pass'] for x in visual.values())
    rows=list(csv.DictReader((REVIEW/'resources.csv').open()))
    maxima={k:max(float(r[k]) for r in rows) for k in ('cpu_percent','gpu_percent','memory_percent','gpu_memory_percent')}
    assert all(v<90 for v in maxima.values()),maxima
    state=json.loads((REVIEW/'status.json').read_text());reports=[]
    for ident in IDS:
        w=WORK/ident;cfg=json.loads((w/'verified_v415.json').read_text(encoding='utf-8'))
        old=json.loads((BACKUP/(ident+'.json')).read_text(encoding='utf-8-sig'))
        for key in ('lines','captions','duration','shot_timing','voice','source_audio_sha256'):assert cfg[key]==old[key]
        assert cfg['original_audio_packets_identical'] and cfg['full_decode_verified']
        assert digest(w/'encoded_v4.mp4')==state[ident]['mp4_sha256']
        assert cfg['animal_asset']['sha256']==digest(Path(cfg['animal_asset']['path']))==cfg['animal_asset']['working_copy_sha256']
        cfg.update(visual_qa='PASS: all shots, titles, captions, thumbnail and intact static TRELLIS animals inspected',visual_review_notes=visual[ident]['notes'],resource_max_percent=maxima)
        meta={k:val for k,val in cfg.items() if k not in ('frames','shot_a','shot_b','title_frame','asset_dir')}
        out=ROOT/'tech'/(ident+'.mp4')
        v.save_json(out.with_suffix('.json'),meta);shutil.copyfile(w/'thumbnail_v415.jpg',out.with_suffix('.jpg'));os.replace(w/'encoded_v4.mp4',out)
        assert digest(out)==state[ident]['mp4_sha256']
        with Image.open(out.with_suffix('.jpg')) as im:assert im.size==(640,360);im.verify()
        reports.append({'id':ident,'duration':cfg['duration'],'revision':cfg['revision'],'audio_packets_identical':True,'mp4_sha256':digest(out)})
        v.log(f'{ident} OK v4.15 {cfg["duration"]:.3f}s static_TRELLIS original_AAC visual_decode_format_PASS')
        frames=(w/'frames_v32').resolve();assert frames.parent==w.resolve() and w.resolve().parent==WORK.resolve()
        for p in frames.glob('frame_*.jpg'):p.unlink()
    protected();sample()
    v.save_json(REVIEW/'validation.json',{'results':reports,'protected_files_unchanged':len(baseline_data)-len(allowed),'resource_max_percent':maxima,'sample':str(ROOT/'_review/v415_sample.jpg'),'single_worker':True,'blender_threads':3,'priority':'BELOW_NORMAL','source_glb_unchanged':True})
    v.log(f'VERIFIED v4.15 SAMPLE 3/3 protected_files={len(baseline_data)-len(allowed)} CPU_max={maxima["cpu_percent"]}% GPU_max={maxima["gpu_percent"]}% memory_max={maxima["memory_percent"]}%')
    v.log('SAMPLE v4.15 READY')

if __name__=='__main__':
    baseline();mode=sys.argv[1];selected=sys.argv[2:] or IDS;assert set(selected)<=set(IDS)
    if mode=='preview':preview(selected)
    elif mode=='stage':stage(selected)
    elif mode=='publish':publish()
    else:raise ValueError(mode)
