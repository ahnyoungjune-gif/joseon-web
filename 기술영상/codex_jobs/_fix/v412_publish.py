"""Publish only reviewed v4.12 outputs, then audit protected files and all 19."""
import json,os,csv,shutil,datetime,ast
from pathlib import Path
from v412_batch import BASE,ROOT,BACKUP,REVIEW,STATUS,IDS,v,digest
from PIL import Image

baseline=json.loads((BACKUP/'baseline.json').read_text())
model_source=(BASE/'models_v4.py').read_text(encoding='utf-8')
model_hash=digest(BASE/'models_v4.py')
old_ast=ast.parse((BACKUP/'models_v4.py').read_text(encoding='utf-8'))
new_ast=ast.parse(model_source)
def function_ast(tree,name):
    return ast.dump(next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name==name))
assert all(function_ast(old_ast,n)==function_ast(new_ast,n) for n in ('_av_horse','_av_pig','_av_hen'))
assert function_ast(old_ast,'_av_cattle')!=function_ast(new_ast,'_av_cattle')
allowed={str(Path('tech')/(i+ext)) for i in IDS for ext in ('.mp4','.jpg','.json')}
def audit_protected():
    count=0;mp4=0
    for name,old in baseline.items():
        if name in allowed:continue
        path=ROOT/name;assert path.exists(),f'Missing protected file: {name}'
        st=path.stat()
        assert st.st_size==old['size'] and st.st_mtime_ns==old['mtime_ns'],f'Protected file modified: {name}'
        assert digest(path)==old['sha256'],f'Protected contents changed: {name}'
        count+=1;mp4+=path.suffix=='.mp4'
    return count,mp4

status=json.loads(STATUS.read_text())
visual=json.loads((REVIEW/'visual_review.json').read_text(encoding='utf-8'))
assert set(status)==set(IDS) and all(x['state']=='STAGED' for x in status.values())
assert set(visual)==set(IDS) and all(x['pass'] for x in visual.values())
resources=list(csv.DictReader((REVIEW/'resources.csv').open()))
limits={key:max(float(r[key]) for r in resources) for key in ('cpu_percent','gpu_percent','memory_percent','gpu_memory_percent')}
assert all(x<=90 for x in limits.values()),limits
protected,other_mp4=audit_protected()
lines=json.loads((ROOT/'lines4.json').read_text(encoding='utf-8-sig'))
reports=[]
for ident in IDS:
    w=BASE/ident;out=ROOT/'tech'/(ident+'.mp4')
    cfg=json.loads((w/'verified_v412.json').read_text(encoding='utf-8'))
    assert model_source in (w/'scene.py').read_text(encoding='utf-8'),'Scene does not contain final model source'
    cfg['model_source_sha256']=model_hash
    original=json.loads((BACKUP/(ident+'.json')).read_text(encoding='utf-8-sig'))
    assert cfg['revision']=='4.12.1' and cfg['revision']!=original['revision']
    assert cfg['lines']==lines[ident]==original['lines']
    assert cfg['captions']==original['captions'] and cfg['duration']==original['duration']
    assert cfg['shot_timing']==original['shot_timing'] and cfg['voice']==original['voice']=='typecast-gwonil'
    assert cfg['original_audio_packets_identical'] and cfg['full_decode_verified']
    assert cfg['source_audio_correlation']>.97 and -16.5<=cfg['audio_lufs']<=-15.5
    assert digest(Path(cfg['source_audio']))==cfg['source_audio_sha256']
    staged=w/'encoded_v4.mp4'
    # An interrupted publication can resume from an already verified output.
    assert digest(staged if staged.exists() else out)==status[ident]['mp4_sha256']
    assert status[ident]['mp4_sha256']!=baseline[str(Path('tech')/(ident+'.mp4'))]['sha256'],'Target video was not rebuilt'
    assert out.parent.resolve()==(ROOT/'tech').resolve() and ident in IDS
    cfg['visual_qa']='PASS: all three shots, model anatomy/framing, captions, opening/closing titles and thumbnail inspected'
    cfg['visual_review_notes']=visual[ident]['notes']
    cfg['resource_max_percent']=limits
    meta={k:val for k,val in cfg.items() if k not in ('frames','shot_a','shot_b','title_frame')}
    # Replace only allowlisted files, retaining complete pre-task backups.
    v.save_json(out.with_suffix('.json'),meta)
    shutil.copyfile(w/'thumbnail_v412.jpg',out.with_suffix('.jpg'))
    if staged.exists():os.replace(staged,out)
    assert digest(out)==status[ident]['mp4_sha256']
    with Image.open(out.with_suffix('.jpg')) as im:assert im.size==(640,360);im.verify()
    info=v.probe(out);video=next(s for s in info['streams'] if s['codec_type']=='video')
    assert (video['width'],video['height'],video['avg_frame_rate'],video['codec_name'],video['pix_fmt'])==(1280,720,'24/1','h264','yuv420p')
    assert 15<=float(info['format']['duration'])<=20
    frames=(w/'frames_v32').resolve()
    assert frames.parent==w.resolve() and w.resolve().parent==BASE.resolve()
    for p in frames.glob('frame_*.jpg'):p.unlink()
    reports.append({'id':ident,'revision':cfg['revision'],'duration':cfg['duration'],'lufs':cfg['audio_lufs'],
                    'voice_correlation':cfg['source_audio_correlation'],'aac_packets_identical':True,
                    'mp4_sha256':digest(out),'visual_review':visual[ident]})
    v.log(f'{ident} OK v4.12 {cfg["duration"]:.3f}s revision=4.12.1 audio_bitstream_unchanged visual/decode/format_PASS')
assert audit_protected()==(protected,other_mp4)
report={'completed':len(reports),'targets':19,'revision':'4.12.1','results':reports,
        'protected_files_unchanged':protected,'other_mp4_unchanged':other_mp4,
        'source_scripts_and_audio_unchanged':True,'audio_packets_identical':True,
        'approved_horse_pig_hen_models_unchanged':True,'model_source_sha256':model_hash,
        'resources_max_percent':limits,'resources_samples':len(resources),
        'priority':'BELOW_NORMAL','blender_threads':3,'cpu_affinity':[0,1,2,3],
        'single_render_worker':True,'completed_at':datetime.datetime.now().isoformat()}
v.save_json(REVIEW/'validation.json',report)
v.log(f'VERIFIED v4.12 {len(reports)}/19 1280x720 24fps H264 AAC original_audio_bitstream visual/decode/thumbnail PASS protected_files={protected} other_mp4={other_mp4} CPU_max={limits["cpu_percent"]}% GPU_max={limits["gpu_percent"]}% memory_max={limits["memory_percent"]}%')
v.log(f'FINAL v4.12 {len(reports)}/19')
print(json.dumps(report,ensure_ascii=False,indent=2))
