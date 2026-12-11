"""Small, reviewed Hanwoo adjustments; preserve the three approved species."""
from pathlib import Path
import ast, shutil

BASE=Path(r'C:\Users\Administrator\AppData\Local\Temp\techvid')
BACKUP=BASE/'v412_stage2_backup'
BACKUP.mkdir(exist_ok=True)
paths=[BASE/'models_v4.py',BASE/'animals_v5/animal_geometry.py']
for path in paths:
    saved=BACKUP/path.name
    if not saved.exists():shutil.copy2(path,saved)
    text=saved.read_text(encoding='utf-8')
    text=text.replace("MODEL_VERSION='4.12.0'","MODEL_VERSION='4.12.1'")
    text=text.replace("(.62,0,.83,1.18,.065),(.75,0,.67,1.2,.075),(.9,0,.76,1.29,.065),",
                      "(.62,0,.79,1.18,.072),(.75,0,.57,1.2,.083),(.9,0,.65,1.29,.073),")
    text=text.replace("(1.05,0,.94,1.35,.055),(1.17,0,1.13,1.36,.045)",
                      "(1.05,0,.88,1.35,.062),(1.17,0,1.10,1.36,.050)")
    old="    _av_loft('Hanwoo broad black nose',[(1.52,0,1.015,1.26,.18),(1.65,0,1.005,1.255,.215),(1.72,0,1.025,1.23,.195)],muzzle,2)"
    new="""    # Soft rectangular muzzle cross-sections, with a broad, flatter nose pad.
    nose_vs=[];nose_fs=[];nose_n=24
    for x,low,high,width in [(1.50,1.005,1.27,.18),(1.59,1.005,1.26,.213),(1.70,1.015,1.245,.215),(1.73,1.03,1.23,.197)]:
        for j in range(nose_n):
            a=2*pi*j/nose_n;c=cos(a);s=sin(a)
            nose_vs.append((x,width*(1 if c>=0 else -1)*abs(c)**.76,
                            (low+high)/2+(high-low)/2*(1 if s>=0 else -1)*abs(s)**.76))
    for j in range(3):
        for k in range(nose_n):
            a=j*nose_n+k;b=j*nose_n+(k+1)%nose_n
            nose_fs.append((a,b,b+nose_n,a+nose_n))
    nose_fs.extend([tuple(range(nose_n-1,-1,-1)),tuple(3*nose_n+j for j in range(nose_n))])
    _av_mesh('Hanwoo broad squared black nose',nose_vs,nose_fs,muzzle,1)"""
    assert old in text
    text=text.replace(old,new)
    text=text.replace("(1.69,side*.147,1.191),(.025,.018,.014)","(1.728,side*.132,1.176),(.014,.027,.018)")
    text=text.replace("[(1.662,side*.164,1.185),(1.682,side*.164,1.212),(1.708,side*.133,1.19)]", "[(1.729,side*.157,1.17),(1.731,side*.134,1.198),(1.73,side*.107,1.177)]")
    text=text.replace("[(1.7,-.13,1.075),(1.71,0,1.058),(1.7,.13,1.075)]", "[(1.72,-.12,1.05),(1.735,0,1.035),(1.72,.12,1.05)]")
    text=text.replace("(.96,side*.53,1.52),.105,hide", "(.96,side*.62,1.52),.125,hide")
    text=text.replace("(.97,side*.48,1.535),.067,ear", "(.97,side*.56,1.535),.080,ear")
    old="    head=set(bpy.data.objects)-before\n    if pose=='grazing':"
    new="""    head=set(bpy.data.objects)-before
    # Shorten only the face beyond the poll, retaining neck and horn proportions.
    # Scale all facial details together to keep eyes, nostrils and mouth attached.
    from mathutils import Matrix
    bpy.context.view_layer.update()
    face_transform=Matrix.Translation((1.08,0,0))@Matrix.Diagonal((.84,1.10,1,1))@Matrix.Translation((-1.08,0,0))
    for ob in head-{neck,dewlap}:
        ob.matrix_world=face_transform@ob.matrix_world
    if pose=='grazing':"""
    assert old in text
    text=text.replace(old,new)
    # Production framing must accommodate the wider two-animal silhouettes
    # and keep the grazing muzzle above the subtitle band.
    text=text.replace("    return (0,0,.82),2.55", "    return (0,0,.30),3.45")
    text=text.replace("        a,b=camoffsets[stage]", "        a,b=camoffsets[stage]\n        if subject in ('cattle','horse','pig','hen'):\n            a=(a[0],a[1],r*.65);b=(b[0],b[1],r*.60)")
    camera_line="        camera(f'0{stage+1} {subject}',start,end,t+Vector(a),t+Vector(b),t,45 if group in ('farm','vehicle','structure','ship','v410_arch','v410_military') else 51)"
    if camera_line in text:
        text=text.replace(camera_line,"""        if subject in ('cattle','horse','pig','hen'):
            _av_framed_camera(f'0{stage+1} {subject}',start,end,root,Vector(a),Vector(b))
        else:
    """+camera_line)
    text+='''

def _av_framed_camera(name,start,end,root,a,b):
    """Fit both animals through the complete move above the subtitle band."""
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    points=[]
    for ob in root.children_recursive:
        if ob.get('livestock_species') and ob.type in ('MESH','CURVE'):
            ev=ob.evaluated_get(deps)
            points.extend(ev.matrix_world@Vector(p) for p in ev.bound_box)
    assert points
    low=Vector(tuple(min(p[i] for p in points) for i in range(3)))
    high=Vector(tuple(max(p[i] for p in points) for i in range(3)))
    target=(low+high)*.5-Vector((0,0,.40))
    data=bpy.data.cameras.new('Animal framing probe');data.lens=51
    probe=bpy.data.objects.new('Animal framing probe',data);sc.collection.objects.link(probe)
    factor=1.0
    for attempt in range(50):
        good=True;report=[]
        for u in (0,.25,.5,.75,1):
            probe.location=target+(a*(1-u)+b*u)*factor;aim(probe,target)
            bpy.context.view_layer.update()
            screen=[world_to_camera_view(sc,probe,p) for p in points]
            bounds=(min(p.x for p in screen),max(p.x for p in screen),min(p.y for p in screen),max(p.y for p in screen))
            report.append(bounds)
            if not (.06<=bounds[0] and bounds[1]<=.94 and .29<=bounds[2] and bounds[3]<=.91):good=False
        if good:break
        factor*=1.045
    assert good,(name,report)
    bpy.data.objects.remove(probe,do_unlink=True);bpy.data.cameras.remove(data)
    result=camera(name,start,end,target+a*factor,target+b*factor,target,51)
    result['animal_frame_bounds']=str(report)
    print('ANIMAL_FRAMING',name,'scale',factor,'bounds',report,flush=True)
    return result
'''
    ast.parse(text)
    path.write_text(text,encoding='utf-8',newline='\n')
    print('Refined',path)
