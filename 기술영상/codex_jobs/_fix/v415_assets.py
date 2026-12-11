"""Embedded Blender adapter: import immutable TRELLIS copies, rigid transforms only."""
from mathutils import Matrix

_v415_templates={}
_v415_specs={'cattle':('a_ox',2.62,0),'pig':('a_pig',1.65,pi/2),'hen':('a_hen',.67,pi/2)}

def livestock_v5(kind,pose='standing',location=(0,0,0),scale=1.0):
    # The legacy call signature is retained, but pose is deliberately ignored.
    # No old animal builder, armature, modifier or vertex deformation is used.
    name,length,angle=_v415_specs[kind]
    if kind not in _v415_templates:
        before=set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(Path(cfg['asset_dir'])/(name+'.glb')))
        imported=list(set(bpy.data.objects)-before)
        meshes=[o for o in imported if o.type=='MESH']
        assert len(meshes)==1 and all(o.type!='ARMATURE' for o in imported)
        ob=meshes[0]
        ob.animation_data_clear()
        assert not ob.modifiers and not ob.data.shape_keys
        for material in ob.data.materials:
            assert material and material.use_nodes
            assert any(n.type=='TEX_IMAGE' and n.image for n in material.node_tree.nodes)
        matrix=Matrix.Rotation(angle,4,'Z')@ob.matrix_world
        points=[matrix@Vector(p) for p in ob.bound_box]
        lo=Vector(tuple(min(p[i] for p in points) for i in range(3)))
        hi=Vector(tuple(max(p[i] for p in points) for i in range(3)))
        s=length/(hi.x-lo.x)
        origin=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
        normalized=Matrix.Scale(s,4)@Matrix.Translation(-origin)@matrix
        _v415_templates[kind]=(ob.data,normalized)
        for x in imported:bpy.data.objects.remove(x,do_unlink=True)
        print('V415_ASSET',name,'vertices',len(meshes[0].data.vertices) if False else len(_v415_templates[kind][0].vertices),'source_bounds',tuple(lo),tuple(hi),'uniform_scale',s,flush=True)
    data,normalized=_v415_templates[kind]
    root=empty('TRELLIS '+kind+' static original pose')
    ob=bpy.data.objects.new(name+' original textured mesh',data)
    sc.collection.objects.link(ob);ob.parent=root;ob.matrix_basis=normalized
    root.location=location;root.scale=(scale,)*3
    for x in (root,ob):
        x['livestock_species']=kind;x['livestock_version']='4.15'
        x['source_glb']=name+'.glb';x['static_original_pose']=True
    return root

def model_animal_v415(kind,stage):
    assert kind in _v415_specs
    size={'cattle':.73,'pig':1.0,'hen':1.65}[kind]
    for i in range(2):
        root=livestock_v5(kind,'standing',(-1.13+i*2.18,.25 if i else -.16,-.019),size)
        # A rigid yaw presents the supplied face without altering the pose.
        root.rotation_euler.z=(0 if i==0 else -.15)
    return (0,0,.30),3.45

for _kind in _v415_specs:BUILDERS[_kind]=model_animal_v415

def _av_framed_camera(name,start,end,root,a,b):
    """Keep complete rigid animal bounds above the caption band for the whole move."""
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    points=[]
    for ob in root.children_recursive:
        if ob.get('livestock_species') and ob.type=='MESH':
            points.extend(ob.matrix_world@Vector(p) for p in ob.bound_box)
    assert points
    lo=Vector(tuple(min(p[i] for p in points) for i in range(3)))
    hi=Vector(tuple(max(p[i] for p in points) for i in range(3)))
    target=(lo+hi)*.5-Vector((0,0,.40))
    data=bpy.data.cameras.new('TRELLIS framing probe');data.lens=51
    probe=bpy.data.objects.new('TRELLIS framing probe',data);sc.collection.objects.link(probe)
    factor=.78
    for attempt in range(60):
        good=True;report=[]
        for u in (0,.25,.5,.75,1):
            probe.location=target+(a*(1-u)+b*u)*factor;aim(probe,target)
            bpy.context.view_layer.update()
            screen=[world_to_camera_view(sc,probe,p) for p in points]
            bounds=(min(p.x for p in screen),max(p.x for p in screen),min(p.y for p in screen),max(p.y for p in screen))
            report.append(bounds)
            if not (.06<=bounds[0] and bounds[1]<=.94 and .29<=bounds[2] and bounds[3]<=.91):good=False
        if good:break
        factor*=1.035
    assert good,(name,report)
    bpy.data.objects.remove(probe,do_unlink=True);bpy.data.cameras.remove(data)
    result=camera(name,start,end,target+a*factor,target+b*factor,target,51)
    result['animal_frame_bounds']=str(report)
    print('V415_FRAMING',name,factor,report,flush=True)
    return result
