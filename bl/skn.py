# 조선입지전 병사 모형(SKN) ↔ 블렌더 공용 도구
import bpy, struct, numpy as np, mathutils, os
PAR={1:0,2:1,3:1,4:3,11:4,5:1,6:5,12:6,7:0,8:7,9:0,10:9,13:1}
def B(v): return (v[0],-v[2],v[1])          # 모형(y 위) → 블렌더(z 위)
def U(v): return (v[0],v[2],-v[1])          # 블렌더 → 모형
def read(path):
    b=open(path,'rb').read(); hdr=b[:4]; nv,ni,nb=struct.unpack_from('<3i',b,4); o=16
    bones=np.frombuffer(b,'<f4',nb*6,o).reshape(nb,6).copy(); o+=nb*24
    P=np.frombuffer(b,'<f4',nv*3,o).reshape(nv,3).copy(); o+=nv*12
    N=np.frombuffer(b,'<f4',nv*3,o).reshape(nv,3).copy(); o+=nv*12
    UV=np.frombuffer(b,'<f4',nv*2,o).reshape(nv,2).copy(); o+=nv*8
    BI=np.frombuffer(b,'u1',nv*4,o).reshape(nv,4).copy(); o+=nv*4
    BW=np.frombuffer(b,'<f4',nv*4,o).reshape(nv,4).copy(); o+=nv*16
    T=np.frombuffer(b,'<i4',ni,o).reshape(-1,3).copy()
    return dict(hdr=hdr,nb=nb,bones=bones,P=P,N=N,UV=UV,BI=BI,BW=BW,T=T)
def write(m,path):
    P=m['P']; T=m['T'].astype('<i4')
    open(path,'wb').write(m['hdr']+struct.pack('<3i',len(P),T.size,m['nb'])+m['bones'].astype('<f4').tobytes()+P.astype('<f4').tobytes()+m['N'].astype('<f4').tobytes()+m['UV'].astype('<f4').tobytes()+m['BI'].astype('u1').tobytes()+m['BW'].astype('<f4').tobytes()+T.tobytes())
def mesh_obj(m,name,tex=None):
    me=bpy.data.meshes.new(name); me.from_pydata([B(p) for p in m['P']],[],[tuple(t) for t in m['T']]); me.update()
    uvl=me.uv_layers.new(); 
    for poly in me.polygons:
        for li in poly.loop_indices: uvl.data[li].uv=tuple(m['UV'][me.loops[li].vertex_index])
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob)
    if tex:
        mat=bpy.data.materials.new(name); mat.use_nodes=True; nt=mat.node_tree; im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(tex)
        nt.links.new(im.outputs['Color'],nt.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(mat)
    return ob
def skin(ob,m,arm):
    for k in range(m['nb']): ob.vertex_groups.new(name=f'b{k}')
    for i in range(len(m['P'])):
        for q in range(4):
            w=float(m['BW'][i,q])
            if w>0: ob.vertex_groups[int(m['BI'][i,q])].add([i],w,'ADD')
    md=ob.modifiers.new('arm','ARMATURE'); md.object=arm
def armature(m):
    ad=bpy.data.armatures.new('rig'); ao=bpy.data.objects.new('rig',ad); bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
    for k in range(m['nb']):
        e=ad.edit_bones.new(f'b{k}'); h=m['bones'][k,:3]; t=m['bones'][k,3:]
        if np.linalg.norm(t-h)<1e-4: t=h+np.array([0,0.01,0])
        e.head=B(h); e.tail=B(t)
    for k,p in PAR.items():
        if k<m['nb']: ad.edit_bones[f'b{k}'].parent=ad.edit_bones[f'b{p}']
    bpy.ops.object.mode_set(mode='POSE'); return ao
def aim(ao,k,target):
    pb=ao.pose.bones[f'b{k}']; bpy.context.view_layer.update()
    h=mathutils.Vector(pb.head); cur=mathutils.Vector(pb.tail)-h; q=cur.rotation_difference(mathutils.Vector(B(target))-h)
    pb.matrix=mathutils.Matrix.Translation(h)@q.to_matrix().to_4x4()@mathutils.Matrix.Translation(-h)@pb.matrix; bpy.context.view_layer.update()
def baked(ob,m):
    dg=bpy.context.evaluated_depsgraph_get(); me=ob.evaluated_get(dg).to_mesh()
    P=np.array([U(v.co) for v in me.vertices],np.float32); N=np.array([U(v.normal) for v in me.vertices],np.float32); return P,N
def posed_bones(ao,m):
    bpy.context.view_layer.update(); bn=m['bones'].copy()
    for k in range(m['nb']):
        pb=ao.pose.bones[f'b{k}']; bn[k,:3]=U(pb.head); bn[k,3:]=U(pb.tail)
    return bn
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def horse(D,scale,off):
    bpy.ops.import_scene.gltf(filepath=os.path.join(D,'horse.glb')); h=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.name not in ('lod0','lod1')][-1]
    bpy.context.view_layer.update(); ws=[h.matrix_world@v.co for v in h.data.vertices]
    mn=mathutils.Vector([min(v[i] for v in ws) for i in range(3)]); mx=mathutils.Vector([max(v[i] for v in ws) for i in range(3)])
    s=4.2/(mx.y-mn.y)*scale; h.scale=h.scale*s; bpy.context.view_layer.update(); ws=[h.matrix_world@v.co for v in h.data.vertices]
    mn=mathutils.Vector([min(v[i] for v in ws) for i in range(3)]); mx=mathutils.Vector([max(v[i] for v in ws) for i in range(3)])
    h.location-=mathutils.Vector(((mn.x+mx.x)/2,(mn.y+mx.y)/2,mn.z)); h.location+=mathutils.Vector(B(off)); return h
def render(D,name,views,target=(0,0.4,0),res=(700,900)):
    sc=bpy.context.scene; sc.render.engine='BLENDER_WORKBENCH'; sc.display.shading.light='STUDIO'; sc.display.shading.color_type='TEXTURE'; sc.render.resolution_x,sc.render.resolution_y=res
    sc.world=bpy.data.worlds.new('w') if sc.world is None else sc.world
    cam=bpy.data.cameras.new('c'); cam.lens=50; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
    for nm,loc in views:
        co.location=B(loc); d=mathutils.Vector(B(target))-co.location; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
        sc.render.filepath=os.path.join(D,f'{name}_{nm}.png'); bpy.ops.render.render(write_still=True)
