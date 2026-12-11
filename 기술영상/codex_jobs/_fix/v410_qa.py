import pathlib,json,sys,hashlib,datetime,statistics
from PIL import Image,ImageDraw,ImageFont
ROOT=pathlib.Path(__file__).resolve().parent.parent
BASE=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid')
targets=json.loads((ROOT/'missing65.json').read_text(encoding='utf-8-sig'))
font=ImageFont.truetype('C:/Windows/Fonts/NotoSansKR-VF.ttf',21)

def sheets():
    refinements='refinements' in sys.argv
    out=ROOT/('_fix/v410_refine_review' if refinements else '_fix/v410_review');out.mkdir(exist_ok=True)
    selected=set(json.loads((ROOT/'_fix/v410_refine_queue.json').read_text(encoding='utf-8'))) if refinements else {t['id'] for t in targets}
    available=[t for t in targets if t['id'] in selected and (ROOT/'tech'/f'{t["id"]}.mp4').exists() and (BASE/t['id']/'encoded_review_v4.jpg').exists()]
    for page in range((len(available)+3)//4):
        items=available[page*4:page*4+4]
        canvas=Image.new('RGB',(1500,len(items)*320),(25,28,30));d=ImageDraw.Draw(canvas)
        for row,t in enumerate(items):
            d.text((12,row*320+4),f'{t["id"]}   {t["name"]}',font=font,fill='white')
            for shot in range(1,4):
                p=BASE/t['id']/f'encoded_v4_{shot}.jpg'
                canvas.paste(Image.open(p).resize((500,281)),((shot-1)*500,row*320+36))
        canvas.save(out/f'page_{page+1:02d}.jpg',quality=95)
    print('available',len(available),'pages',(len(available)+3)//4)

def audit():
    import psutil
    psutil.Process().nice(psutil.BELOW_NORMAL_PRIORITY_CLASS);psutil.Process().cpu_affinity(list(range(8)))
    sys.path.insert(0,str(BASE));import run_v4 as v
    reviews=json.loads((ROOT/'_fix/v410_visual_review.json').read_text(encoding='utf-8'))
    assert all(reviews.get(t['id'],{}).get('status')=='passed' for t in targets),'Visual review incomplete'
    baseline=json.loads((BASE/'v410_backup/baseline.json').read_text(encoding='utf-8'))
    changed=[];concurrent_appends=[];unexpected=[]
    for name,info in baseline.items():
        p=ROOT/name
        if not p.exists() or hashlib.sha256(p.read_bytes()).hexdigest()!=info['sha256'] or p.stat().st_mtime_ns!=info['mtime_ns']:changed.append(name)
    if 'lines4.json' in changed:
        current_lines=json.loads((ROOT/'lines4.json').read_text(encoding='utf-8-sig'))
        manifest=json.loads((ROOT/'manifest4.json').read_text(encoding='utf-8-sig'))
        additions=[t['id'] for t in manifest if t['id'] not in v.RECIPES]
        previous={k:value for k,value in current_lines.items() if k not in additions}
        reconstructed=json.dumps(previous,ensure_ascii=False,indent=1).encode('utf-8')
        if additions and hashlib.sha256(reconstructed).hexdigest()==baseline['lines4.json']['sha256']:
            concurrent_appends=additions
    unexpected=[name for name in changed if not(name=='lines4.json' and concurrent_appends)]
    reports=[]
    lines=json.loads((ROOT/'lines4.json').read_text(encoding='utf-8-sig'))
    for t in targets:
        ident=t['id'];out=ROOT/'tech'/f'{ident}.mp4'
        if not v.complete(t):reports.append({'id':ident,'error':'not complete'});continue
        cfg=json.loads(out.with_suffix('.json').read_text(encoding='utf-8-sig'))
        cfg['frames']=round(cfg['duration']*v.FPS)
        assert [c['text'] for c in cfg['captions']]==lines[ident]==t['lines']
        assert cfg['audio_start']==1.5 and cfg['title_card_duration']==2.5 and cfg['audio_speed']<=1.07
        v.verify(BASE/ident,cfg,out)
        jpg=Image.open(out.with_suffix('.jpg'));assert jpg.size==(640,360)
        cfg.pop('frames',None)
        cfg.update(visual_qa='Manual review of all three encoded shots and captions; no blank/broken subjects or human faces',v410_visual_reviewed=True,v410_final_verified=datetime.datetime.now().isoformat())
        v.save_json(out.with_suffix('.json'),cfg)
        reports.append({'id':ident,'duration':cfg['duration'],'lufs':cfg['audio_lufs'],'audio_correlation':cfg['source_audio_correlation'],'speed':cfg['audio_speed'],'full_decode':True})
        print('AUDIT',ident,'OK',flush=True)
    resources=[json.loads(line) for line in (ROOT/'_fix/v410_resources.jsonl').read_text(encoding='utf-8').splitlines() if line.strip()]
    gpu=[float(row['gpu'].split(',')[0]) for row in resources]
    observed={'samples':len(resources),'cpu_peak_pct':max(row['cpu_pct'] for row in resources),'memory_peak_pct':max(row['memory_pct'] for row in resources),'gpu_mean_pct':round(statistics.mean(gpu),2),'gpu_peak_pct':max(gpu),'gpu_samples_above_90':sum(n>90 for n in gpu)}
    report={'time':datetime.datetime.now().isoformat(),'verified':sum('error' not in x for x in reports),'total':65,'visual_reviewed':len(targets),'baseline_files_checked':len(baseline),'baseline_existing_mp4':sum(pathlib.Path(k).suffix=='.mp4' for k in baseline),'baseline_changed':changed,'baseline_unexpected_changes':unexpected,'concurrent_append_only_script_ids':concurrent_appends,'original_script_content_reconstruction_sha256':baseline['lines4.json']['sha256'] if concurrent_appends else None,'output_mp4_total':len(list((ROOT/'tech').glob('*.mp4'))),'resource_policy':{'process_priority':'BELOW_NORMAL','cpu_affinity_logical_cores':8,'gpu_render_contexts':1,'frame_idle_factor':.5,'instantaneous_gpu_hard_cap_enforced':False},'resource_observed':observed,'scripts':{name:hashlib.sha256((BASE/name).read_bytes()).hexdigest() for name in ('recipes_v4.py','models_v4.py','run_v4.py','render_v4.py')},'items':reports}
    (ROOT/'_fix/v410_validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    assert not unexpected,unexpected
    assert report['verified']==65
    print('AUDIT ALL 65 OK; original media unchanged; original scripts preserved; concurrent append-only IDs',concurrent_appends,flush=True)

if __name__=='__main__':
    if 'audit' in sys.argv:audit()
    else:sheets()
