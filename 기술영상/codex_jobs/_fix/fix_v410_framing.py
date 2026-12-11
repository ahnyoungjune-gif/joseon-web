import pathlib,json,ast,datetime
b=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid');p=b/'models_v4.py';s=p.read_text(encoding='utf-8')
a=s.index('def model_v410_civic(');z=s.index('def model_v410_culture(',a)
part=s[a:z].replace("return (0,0,1.5),2.8", "target_z=1.5 if ident=='biz_8_3' else (2.0 if s!=1 else 1.4) if ident=='soc_nation' else 1.0\n    return (0,0,target_z),2.8")
s=s[:a]+part+s[z:]
a=s.index('def model_v410_culture(');z=s.index('def v410_ski_set(',a)
part=s[a:z].replace("return (0,0,1.6),2.8", "target_z=(1.4 if s==1 else 1.0) if ident in ('cul_6_3','cul_imp') else 1.0 if ident=='cul_kpr' and s==1 else 1.6\n    return (0,0,target_z),2.8")
s=s[:a]+part+s[z:]
s=s.replace("v410_equipment(ident,s);return (0,0,1.5),2.6", "v410_equipment(ident,s);return (0,0,1.2 if ident=='mil_rubber' else 1.5),2.6")
s=s.replace("matrix=ob.matrix_world.copy();ob.parent=pivot;ob.matrix_world=matrix", "ob.parent=pivot;ob.location=ob.location-Vector((0,0,1.55))")
early="""        if s==2:
            chassis=empty('Moving uncrewed display vehicle')
            for ob in vehicle_objects:
                if ob.parent is None:ob.parent=chassis
            move(chassis,(-.3,0,0),(.3,0,0),37,cfg['title_frame']-1)
"""
assert early in s;s=s.replace(early,'')
anchor="        for i in range(5):box('Roadside supply crate'"
later="""        if s==2:
            chassis=empty('Moving uncrewed display vehicle')
            for ob in set(bpy.data.objects)-vehicle_before-{chassis}:
                if ob.parent is None:ob.parent=chassis
            move(chassis,(-.3,0,0),(.3,0,0),37,cfg['title_frame']-1)
"""
assert anchor in s;s=s.replace(anchor,later+anchor)
ast.parse(s);p.write_text(s,encoding='utf-8')
p=pathlib.Path('_fix/v410_refine_queue.json');plan=json.loads(p.read_text(encoding='utf-8'))
for ident in ('adm_7_3','biz_7_3','edu_8_3'):plan[ident]='Lower camera target so tabletop subjects remain above subtitles'
p.write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf-8')
p=pathlib.Path('_fix/v410_visual_review.json');d=json.loads(p.read_text(encoding='utf-8'))
for ident in ('eng_7_3','adm_8_3'):d[ident]={'status':'passed','review':'encoded three-shot sheet: subjects visible and captions legible'}
for ident in ('adm_7_3','biz_7_3','edu_8_3'):d[ident]={'status':'refine','review':plan[ident]}
p.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
with pathlib.Path('progress.log').open('a',encoding='utf-8') as f:f.write(f'{datetime.datetime.now():%Y-%m-%d %H:%M:%S} VISUAL_QA v4.10 passed=eng_7_3,adm_8_3 REFINE tabletop framing adm_7_3,biz_7_3,edu_8_3; future cultural tabletop targets corrected; vehicle parenting corrected\n')
print('Framing and vehicle parenting corrected; refinement queue',len(plan))
