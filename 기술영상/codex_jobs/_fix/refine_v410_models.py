import pathlib,ast
p=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid\models_v4.py')
s=p.read_text(encoding='utf-8')
s=s.replace("if ident in ('arch_1_2','arch_3_0') and s<2:","if (ident=='arch_1_2' and s==0) or (ident=='arch_3_0' and s<2):")
s=s.replace("if ident=='arch_2_0' and s==0:","if ident=='arch_2_0' and s in (0,1):")
s=s.replace("cyl('Briquette ventilation hole',(x,y,1.46),.075,.01,stone)","cyl('Briquette ventilation hole',(x,y,1.46),.075,.01,ink);ring('Briquette hole edge',(x,y,1.47),.078,.008,stone)")
s=s.replace("model_vehicle(v,s)\n        if ident=='mil_moto'", """vehicle_before=set(bpy.data.objects)
        model_vehicle(v,s)
        vehicle_objects=set(bpy.data.objects)-vehicle_before
        if ident=='mil_tankart':
            pivot=empty('Animated turret traverse',(0,0,1.55))
            for ob in vehicle_objects:
                if ob.name.startswith(('Turret','Cannon barrel')):
                    matrix=ob.matrix_world.copy();ob.parent=pivot;ob.matrix_world=matrix
            rotate(pivot,(0,0,-.25),(0,0,.35),37,cfg['title_frame']-1)
        if s==2:
            chassis=empty('Moving uncrewed display vehicle')
            for ob in vehicle_objects:
                if ob.parent is None:ob.parent=chassis
            move(chassis,(-.3,0,0),(.3,0,0),37,cfg['title_frame']-1)
        if ident=='mil_moto'""")
ast.parse(s);p.write_text(s,encoding='utf-8')
print('Aligned tile placement shot and animated vehicle/turret subjects')
