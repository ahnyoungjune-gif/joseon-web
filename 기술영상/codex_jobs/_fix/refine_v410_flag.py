import pathlib,json,ast,datetime
p=pathlib.Path(r'C:\Users\ADMINI~1\AppData\Local\Temp\techvid\models_v4.py');s=p.read_text(encoding='utf-8')
a=s.index("    else:\n        for m,start in ((red,0),(blue,pi)):",s.index('def v410_flag('));z=s.index('\ndef v410_robot_arm(',a)
new='''    else:
        # Procedural Taegeuk: blue disc and the red region bounded by an S curve.
        rr=.26;theta=-.5
        def emblem_point(u,v,front=0):
            return (x+.8+u*cos(theta)-v*sin(theta),y-.14-front,z+2+u*sin(theta)+v*cos(theta))
        circle=[emblem_point(rr*cos(k*2*pi/64),rr*sin(k*2*pi/64)) for k in range(64)]
        mesh('Blue Taegeuk disc',circle,[tuple(range(64))],blue)
        boundary=[(rr*cos(k*pi/32),rr*sin(k*pi/32)) for k in range(33)]
        boundary += [(-rr/2+rr/2*cos(pi+k*pi/24),rr/2*sin(pi+k*pi/24)) for k in range(25)]
        boundary += [(rr/2+rr/2*cos(pi-k*pi/24),rr/2*sin(pi-k*pi/24)) for k in range(25)]
        mesh('Red Taegeuk curved region',[emblem_point(u,v,.004) for u,v in boundary],[tuple(range(len(boundary)))],red)
        for dx,dz,pattern in [(-.55,.28,(0,0,0)),(.55,.28,(1,0,1)),(-.55,-.28,(0,1,0)),(.55,-.28,(1,1,1))]:
            angle=math.atan2(dz,dx)+pi/2
            tangent=Vector((cos(angle),0,sin(angle)));normal=Vector((-sin(angle),0,cos(angle)))
            center=Vector((x+.8+dx,y-.15,z+2+dz))
            for row,broken in enumerate(pattern):
                for shift,length in ((0,.24),) if not broken else ((-.07,.10),(.07,.10)):
                    c=center+normal*((row-1)*.055)+tangent*shift
                    corners=[tuple(c+tangent*(aa*length/2)+normal*(bb*.014)) for aa,bb in ((-1,-1),(1,-1),(1,1),(-1,1))]
                    mesh('Taegeuk flag trigram bar',corners,[(0,1,2,3)],ink)

'''
s=s[:a]+new+s[z:];ast.parse(s);p.write_text(s,encoding='utf-8')
p=pathlib.Path('_fix/v410_refine_queue.json');d=json.loads(p.read_text(encoding='utf-8'));d['soc_nation']='Curved Taegeuk symbol and four trigrams';p.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
p=pathlib.Path('_fix/v410_visual_review.json');d=json.loads(p.read_text(encoding='utf-8'))
for ident in ('biz_8_3','soc_multi'):d[ident]={'status':'passed','review':'encoded three-shot sheet: objects and full captions visible; narration verification passed'}
d['soc_nation']={'status':'refine','review':'Replace straight bisected disc with curved Taegeuk and four trigrams'}
p.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
with pathlib.Path('progress.log').open('a',encoding='utf-8') as f:f.write(f'{datetime.datetime.now():%Y-%m-%d %H:%M:%S} VISUAL_QA v4.10 passed=biz_8_3,soc_multi REFINE soc_nation curved Taegeuk and four trigrams\n')
print('Flag geometry refined; queued NEW outputs',len(json.loads(pathlib.Path('_fix/v410_refine_queue.json').read_text(encoding='utf-8'))))
