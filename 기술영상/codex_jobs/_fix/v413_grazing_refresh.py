import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_common import *
from v413_rig import pose
bpy.ops.wm.open_mainfile(filepath=str(BASE/'cattle_v6.blend'));sc=bpy.context.scene;sc.cycles.samples=40;sc.cycles.device='CPU';sc.cycles.denoising_use_gpu=False;sc.render.resolution_x=1200;sc.render.resolution_y=750
col=bpy.data.collections['cattle_v6'];rig=next(o for o in col.objects if o.type=='ARMATURE');obs=[o for o in col.objects if o.type=='MESH'];pose(rig,'cattle','grazing')
green=mat('Grazing patch grass',(.065,.16,.018),.85);vs=[];fs=[];rr=random.Random(413)
deps=bpy.context.evaluated_depsgraph_get();nose=next(o for o in obs if o.name.startswith('Cattle nostril'));ev=nose.evaluated_get(deps);me=ev.to_mesh();tip=sum((ev.matrix_world@v.co for v in me.vertices),Vector())/len(me.vertices);ev.to_mesh_clear()
for j in range(220):
    xx=tip.x+rr.uniform(-.23,.23);yy=tip.y+rr.uniform(-.27,.27);hh=rr.uniform(.07,.21);i=len(vs)
    vs.extend([(xx-.008,yy,.005),(xx+.008,yy,.005),(xx+.025,yy+.01,hh)]);fs.append((i,i+1,i+2))
mesh('Grazing grass patch',vs,fs,green);render(obs,'cattle_grazing','front')
