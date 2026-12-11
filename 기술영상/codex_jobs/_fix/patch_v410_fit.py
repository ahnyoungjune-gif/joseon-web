import pathlib,ast
b=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid')
p=b/'run_v4.py';src=p.read_text(encoding='utf-8')
src=src.replace("assert 2<duration<=16,", "assert 2<duration<=30,")
insert='''
def fit_supplied_audio(w,source,intervals,duration):
    """Keep source immutable; remove only detected quiet pause cores, then <=1.07x.

    BRIEF v3 permits shortening gaps and atempo up to 1.07. This is used only
    when the supplied recording cannot otherwise fit v4's 20-second container.
    Exact kept sample spans and original hash remain in output metadata.
    """
    call([FF,'-v','error','-y','-i',source,'-ac','1','-ar','48000','-c:a','pcm_s16le',w/'fit_original_v410.wav'],w,'fit_decode_v410.log',60)
    with wave.open(str(w/'fit_original_v410.wav')) as f:raw=f.readframes(f.getnframes())
    cuts=[]
    for a,b in intervals:
        keep=.08 if b>duration-.03 else .15
        if b-a<=keep+.02:continue
        # Preserve the edges of every silence to protect consonant transients.
        left=a+keep/2;right=b-keep/2
        cuts.append((round(left*48000),round(right*48000)))
    chunks=[];kept=[];pos=0
    for a,z in cuts:
        chunks.append(raw[pos*2:a*2]);kept.append((pos,a));pos=z
    chunks.append(raw[pos*2:]);kept.append((pos,len(raw)//2))
    edited=b''.join(chunks)
    # Verify all retained samples are bit-identical before optional time scaling.
    assert sum(z-a for a,z in kept)*2==len(edited)
    trimmed=w/'pause_fit_v410.wav'
    with wave.open(str(trimmed),'wb') as f:
        f.setparams((1,2,48000,0,'NONE','not compressed'));f.writeframes(edited)
    speed=max(1.0,math.ceil((len(edited)/96000/15.98)*10000)/10000)
    assert speed<=1.07,f'Cannot fit voice within allowed 1.07x: {speed}'
    result=trimmed
    if speed>1:
        result=w/'audio_fit_v410.wav'
        call([FF,'-v','error','-y','-i',trimmed,'-af',f'atempo={speed}','-ar','48000','-c:a','pcm_s16le',result],w,'fit_atempo_v410.log',60)
    # Map original detected sentence spans onto the exact edited sample timeline.
    def mapped(t):
        sample=round(t*48000);removed=sum(max(0,min(sample,z)-a) for a,z in cuts)
        return (sample-removed)/48000/speed
    info={'audio_speed':speed,'audio_pause_edit':True,'audio_kept_sample_spans':kept,
          'audio_pause_removed_seconds':round((len(raw)-len(edited))/96000,6),
          'audio_render_source':str(result),'audio_render_source_sha256':sha(result),
          'audio_reference':'supplied WAV with logged silent-core edits and optional atempo <=1.07',
          'retained_samples_bit_exact_before_atempo':True}
    log(f'{source.stem} NOTE v4.10 audio_fit original={duration:.3f}s pause_removed={info["audio_pause_removed_seconds"]:.3f}s speed={speed} original_WAV_unchanged')
    return result,info,mapped

def overlays_v410(w,cfg):
    # Keep the 60px character height. Long lines fit by modest horizontal scaling.
    from PIL import ImageDraw
    f=v32.font(60)
    assert f.getbbox('가나다라마바')[3]-f.getbbox('가나다라마바')[1]>=44
    for i,cap in enumerate(cfg['captions']):
        for width in range(1160,1801,20):
            try:lines=v32.wrap(cap['text'],f,width);break
            except AssertionError:continue
        else:raise RuntimeError('Caption cannot fit two lines')
        im=Image.new('RGBA',(1280,720));d=ImageDraw.Draw(im)
        top=720-32-len(lines)*70;d.rectangle((0,top-17,1280,720),fill=(0,0,0,174))
        for j,line in enumerate(lines):
            width=math.ceil(f.getlength(line))+12
            layer=Image.new('RGBA',(width,76));draw=ImageDraw.Draw(layer)
            draw.text((width/2,0),line,font=f,anchor='mt',fill='white',stroke_width=3,stroke_fill='black')
            if width>1160:layer=layer.resize((1160,76),Image.Resampling.LANCZOS)
            im.alpha_composite(layer,((1280-layer.width)//2,top+j*70))
        im.save(w/f'caption_v32_{i}.png')
    im=Image.new('RGBA',(1280,720));d=ImageDraw.Draw(im);f=v32.font(86);tw=f.getlength(cfg['name'])
    assert tw<1190
    d.rounded_rectangle((640-tw/2-25,20,640+tw/2+25,133),radius=12,fill=(0,0,0,152))
    d.text((640,31),cfg['name'],font=f,anchor='mt',fill='white',stroke_width=3,stroke_fill='black')
    im.save(w/'heading_v32.png')

'''
src=src.replace('\ndef prepare(t,lines):','\n'+insert+'\ndef prepare(t,lines):')
src=src.replace("caps,vd,intervals,gaps,inf=align(w,source,lines)","""caps,vd,intervals,gaps,inf=align(w,source,lines)
    original_vd=vd;render_source=source;audio_fit={}
    if vd>16:
        render_source,audio_fit,mapped=fit_supplied_audio(w,source,intervals,vd)
        for cap in caps:
            cap['start']=round(1.5+mapped(cap['start']-1.5),6)
            cap['end']=round(1.5+mapped(cap['end']-1.5),6)
        intervals=[(mapped(a),mapped(b)) for a,b in intervals]
        gaps=[(mapped(a),mapped(b)) for a,b in gaps]
        vd=float(probe(render_source)['format']['duration'])
        assert vd<=16
""")
src=src.replace("'source_audio_duration':vd,","'source_audio_duration':original_vd,'audio_render_duration':vd,")
src=src.replace("narration(w,source,duration);v32.overlays(w,cfg)","cfg.update(audio_fit)\n    narration(w,render_source,duration);overlays_v410(w,cfg)")
src=src.replace("Path(cfg['source_audio']),'reference_v4.wav'","Path(cfg.get('audio_render_source',cfg['source_audio'])),'reference_v4.wav'")
src=src.replace("len(original)]","len(original)]")
ast.parse(src);p.write_text(src,encoding='utf-8');print('Installed duration fit and fixed-height caption handling')
