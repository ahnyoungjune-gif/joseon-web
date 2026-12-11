import pathlib,json,ast
b=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid');p=b/'models_v4.py';s=p.read_text(encoding='utf-8')
s=s.replace(".035 if thatch else .045,rope if thatch else stone)",".018 if thatch else .045,rope if thatch else stone)")
s=s.replace("if not (ident=='arch_2_0' and s<2):v410_roof(h+.12,ident=='arch_1_1')", """if s==2 and ident in ('arch_1_1','arch_1_2','arch_2_0','arch_2_1'):
            box('Raised house stone foundation',(0,0,.08),(3.5,2.5,.22),stone)
            box('Daecheong timber floor',(0,0,.23),(3.2,2.2,.09),wood)
            for side in (-1,1):
                box('Completed house side wall',(side*1.5,.1,1),(.1,1.8,1.7),white if ident=='arch_2_1' else paper)
                box('Front plaster wall',(side*.97,-.96,1),(1.02,.08,1.7),white if ident=='arch_2_1' else paper)
                box('Paper lattice window',(side*.97,-1.02,1.2),(.66,.025,.66),paper)
                for j in range(5):box('Window wooden lattice',(side*.97-.28+j*.14,-1.05,1.2),(.014,.02,.66),darkwood,.002)
            box('Hanok entrance door',(0,-.97,.96),(.72,.08,1.55),darkwood)
            box('Warm ondol room corner',(.85,.5,.32),(1.1,.7,.12),paper)
        if not (ident=='arch_2_0' and s<2):v410_roof(h+.12,ident=='arch_1_1')""")
ast.parse(s);p.write_text(s,encoding='utf-8')
q=pathlib.Path('_fix/v410_refine_queue.json');d=json.loads(q.read_text(encoding='utf-8'));d['arch_2_0']='Complete closing house with raised floor, rooms and lattice windows';q.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
print('Completed traditional house closing sets')
