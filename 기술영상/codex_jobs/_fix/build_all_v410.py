import pathlib,json,traceback,datetime
root=pathlib.Path(r'C:\game project\조선입지전\기술영상\codex_jobs')
base=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid')
results={}
for t in json.loads((root/'missing65.json').read_text(encoding='utf-8-sig')):
    ident=t['id']
    if ident=='arch_1_0':continue
    script=base/ident/'scene.py'
    try:
        exec(compile(script.read_text(encoding='utf-8'),str(script),'exec'),{'__file__':str(script),'__name__':'v410_model_preflight'})
        results[ident]='OK'
    except Exception as e:
        results[ident]=repr(e);traceback.print_exc()
    print('MODEL_PREFLIGHT',ident,results[ident],flush=True)
    (root/'_fix/v410_model_preflight.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
