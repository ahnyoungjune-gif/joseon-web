# 블렌더로 주인공 말 고삐 그리기 (사용자 요청 11/16): 말 모형을 게임과 같은 크기로 놓고, 재갈 → 목 옆 → 손 자리까지 고삐를 곡선으로 그려 굵기를 주고 그물로 내보낸다
import bpy, json, os, struct, mathutils
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(D,'horse.glb'))
horse=[o for o in bpy.context.scene.objects if o.type=='MESH'][0]
# 게임(Rides3D.prep)과 같은 정규화: 길이 4.2, 가운데 맞춤, 바닥 0  (glTF y-up → 블렌더 z-up: (x,y,z)->(x,-z,y))
bpy.context.view_layer.update()
ws=[horse.matrix_world@v.co for v in horse.data.vertices]
mn=mathutils.Vector((min(v.x for v in ws),min(v.y for v in ws),min(v.z for v in ws))); mx=mathutils.Vector((max(v.x for v in ws),max(v.y for v in ws),max(v.z for v in ws)))
s=4.2/(mx.y-mn.y)
horse.scale=(horse.scale.x*s,horse.scale.y*s,horse.scale.z*s); bpy.context.view_layer.update()
ws=[horse.matrix_world@v.co for v in horse.data.vertices]
mn=mathutils.Vector((min(v.x for v in ws),min(v.y for v in ws),min(v.z for v in ws))); mx=mathutils.Vector((max(v.x for v in ws),max(v.y for v in ws),max(v.z for v in ws)))
horse.location-= mathutils.Vector(((mn.x+mx.x)/2,(mn.y+mx.y)/2,mn.z)); bpy.context.view_layer.update()
pts=json.load(open(os.path.join(D,'rein_pts.json')))
def B(p): return (p[0],-p[2],p[1])
mat=bpy.data.materials.new('rein'); mat.diffuse_color=(0.85,0.35,0.08,1)
objs=[]
for k in ('L','R'):
    cu=bpy.data.curves.new('rein'+k,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=0.024; cu.bevel_resolution=2; cu.resolution_u=10
    sp=cu.splines.new('NURBS'); P=pts[k]; sp.points.add(len(P)-1)
    for i,p in enumerate(P): sp.points[i].co=(*B(p),1)
    sp.use_endpoint_u=True; sp.order_u=3
    ob=bpy.data.objects.new('rein'+k,cu); bpy.context.scene.collection.objects.link(ob); ob.data.materials.append(mat); objs.append(ob)
bpy.context.view_layer.update()
V=[];T=[]
dg=bpy.context.evaluated_depsgraph_get()
for ob in objs:
    me=ob.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); b0=len(V)
    for v in me.vertices: w=ob.matrix_world@v.co; V.append((w.x,w.z,-w.y))
    for t in me.loop_triangles: T.append((b0+t.vertices[0],b0+t.vertices[1],b0+t.vertices[2]))
E=pts['E']
with open(os.path.join(D,'r_horse_rein.bytes'),'wb') as f:
    f.write(struct.pack('<2i',len(V),len(T)*3))
    for v in V: f.write(struct.pack('<3f',*v))
    for t in T: f.write(struct.pack('<3i',*t))
    f.write(struct.pack('<3f',*E)); f.write(struct.pack('<3f',*E))
# 미리보기 그림 (옆·위·앞)
sc=bpy.context.scene; sc.render.engine='BLENDER_WORKBENCH'; sc.display.shading.color_type='MATERIAL'; sc.render.resolution_x=900; sc.render.resolution_y=700
hm=bpy.data.materials.new('h'); hm.diffuse_color=(0.25,0.18,0.12,1); horse.data.materials.clear(); horse.data.materials.append(hm)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
for nm,loc in (('side',(6,-0.8,3.0)),('top',(0.5,-1.0,8)),('front',(0.6,-6,3.6))):
    co.location=loc; d=mathutils.Vector((0,-1.0,2.8))-co.location; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=os.path.join(D,'prev_'+nm+'.png'); bpy.ops.render.render(write_still=True)
print('REIN_OK',len(V),len(T))
