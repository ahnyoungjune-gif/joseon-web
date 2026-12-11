import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_common import *
from v413_rig import pose
bpy.ops.wm.open_mainfile(filepath=str(BASE/'cattle_v6.blend'));sc=bpy.context.scene;sc.cycles.samples=40;sc.cycles.device='CPU';sc.cycles.denoising_use_gpu=False;sc.render.resolution_x=1200;sc.render.resolution_y=750
col=bpy.data.collections['cattle_v6'];rig=next(o for o in col.objects if o.type=='ARMATURE');obs=[o for o in col.objects if o.type=='MESH']
pose(rig,'cattle','walking',9);render(obs,'cattle_walking','side');pose(rig,'cattle','standing')
bpy.ops.object.select_all(action='DESELECT')
for o in col.objects:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(BASE/'cattle_v6.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=False)
