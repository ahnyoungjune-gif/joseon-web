import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_common import *
bpy.ops.wm.open_mainfile(filepath=str(BASE/'horse_v6.blend'));sc=bpy.context.scene;obs=[o for o in bpy.data.collections['horse_v6'].objects if o.type=='MESH']
render(obs,'horse_probe','front',True)
cam=sc.camera;deps=bpy.context.evaluated_depsgraph_get();w=sc.render.resolution_x;h=sc.render.resolution_y
for px,py in [(433,270),(435,276),(425,266),(440,274)]:
    direction=Vector(((2*px/w-1)*math.tan(cam.data.angle_x/2),(1-2*py/h)*math.tan(cam.data.angle_x/2)*h/w,-1));direction=cam.rotation_euler.to_quaternion()@direction.normalized()
    hit,loc,nrm,idx,ob,mat=sc.ray_cast(deps,cam.location,direction)
    print('PROBE',px,py,'hit',hit,'object',ob.name if ob else None,'xyz',list(loc),'face',idx,flush=True)
    if hit and ob.type=='MESH' and 'Restored albedo' in ob.data.color_attributes:
        print('COLORS',[list(ob.data.color_attributes['Restored albedo'].data[v].color) for v in ob.data.polygons[idx].vertices],flush=True)
