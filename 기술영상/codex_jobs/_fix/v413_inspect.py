import bpy,os,json,time
from pathlib import Path
from mathutils import Vector
import numpy as np
BASE=Path(os.environ['TEMP'])/'techvid'/'real_animals_v6'
bpy.ops.wm.read_factory_settings(use_empty=True)
out={}
for n in ('r_ox','r_horse','r_rhino','r_hawk'):
    bpy.ops.import_scene.gltf(filepath=str(BASE/'source'/(n+'.glb')))
    obs=list(bpy.context.selected_objects)
    data=[]
    for ob in obs:
        if ob.type!='MESH':continue
        bpy.context.view_layer.objects.active=ob
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        a=np.empty(len(ob.data.vertices)*3,dtype=np.float32);ob.data.vertices.foreach_get('co',a);a=a.reshape(-1,3)
        data.append({'name':ob.name,'vertices':len(a),'faces':len(ob.data.polygons),'min':a.min(axis=0).tolist(),'max':a.max(axis=0).tolist(),'materials':[m.name for m in ob.data.materials]})
        np.save(BASE/(n+'_positions.npy'),a)
        for m in ob.data.materials:
            for nd in m.node_tree.nodes:
                if nd.type=='TEX_IMAGE' and nd.image:
                    im=nd.image;print(n,nd.name,im.name,list(im.size),flush=True)
    out[n]=data
    for ob in obs:bpy.data.objects.remove(ob,do_unlink=True)
(BASE/'inspection.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out),flush=True)
