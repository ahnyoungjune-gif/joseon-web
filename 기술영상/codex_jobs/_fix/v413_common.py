import bpy,os,math,time,json,random
import numpy as np
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
BASE=Path(os.environ['TEMP'])/'techvid'/'real_animals_v6'
ROOT=Path(__file__).resolve().parents[1]
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color,rough=.65):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough
    return m
def mesh(name,vs,fs,m=None):
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    if m:o.data.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    return o
def uv(name,loc,scale,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc);o=bpy.context.object;o.name=name;o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def curve(name,points,radius,m):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=8;cu.bevel_depth=radius;cu.bevel_resolution=2;cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
    for b,p in zip(sp.bezier_points,points):b.co=p;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);cu.materials.append(m);return o
def coords(ob):
    a=np.empty(len(ob.data.vertices)*3,dtype=np.float32);ob.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def setcoords(ob,a):ob.data.vertices.foreach_set('co',np.asarray(a,dtype=np.float32).ravel());ob.data.update()
def import_model(n,scale=3.0):
    bpy.ops.import_scene.gltf(filepath=str(BASE/'source'/(n+'.glb')))
    ob=next(o for o in bpy.context.selected_objects if o.type=='MESH');bpy.context.view_layer.objects.active=ob
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    a=coords(ob);a=np.stack([-a[:,1],a[:,0],a[:,2]-a[:,2].min()],axis=1)*scale
    setcoords(ob,a);ob.name=n;ob['source_glb']=n+'.glb';ob['source_copy']=str(BASE/'source'/(n+'.glb'))
    for p in ob.data.polygons:p.use_smooth=True
    return ob
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def setup(draft=False):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=12 if draft else 32
    sc.cycles.use_denoising=True;sc.cycles.denoiser='OPENIMAGEDENOISE';sc.cycles.denoising_use_gpu=False
    sc.cycles.max_bounces=4;sc.render.threads_mode='FIXED';sc.render.threads=4
    sc.render.resolution_x=760 if draft else 1120;sc.render.resolution_y=480 if draft else 700;sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.5
    sc.world=bpy.data.worlds.new('Daylight');sc.world.use_nodes=True
    sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.72,.83,1,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.5
    ground=mesh('Studio ground',[(-200,-200,-.012),(200,-200,-.012),(200,200,-.012),(-200,200,-.012)],[(0,1,2,3)],mat('Warm grey',(.35,.38,.32),.92))
    for name,loc,power,color,size in [('Day',(-3,-4,7),750,(1,.92,.8),5),('Sky',(3,3,5),500,(.72,.83,1),4)]:
        d=bpy.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);sc.collection.objects.link(o);o.location=loc;aim(o,(0,0,.8))
    d=bpy.data.lights.new('Sun','SUN');d.energy=1.1;d.angle=.3;o=bpy.data.objects.new('Sun',d);sc.collection.objects.link(o);o.rotation_euler=(.45,-.5,-.4)
    d=bpy.data.cameras.new('Review 70mm');o=bpy.data.objects.new('Review 70mm',d);sc.collection.objects.link(o);sc.camera=o;d.lens=70
    return sc
def render(obs,name,view='side',draft=False):
    sc=bpy.context.scene;cam=sc.camera
    bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get();points=[]
    for ob in obs:
        if ob.type not in ('MESH','CURVE'):continue
        ev=ob.evaluated_get(deps)
        if ob.type=='CURVE':
            me=ev.to_mesh();aa=np.empty(len(me.vertices)*3,dtype=np.float32);me.vertices.foreach_get('co',aa);aa=aa.reshape(-1,3)
            if len(aa):
                lower=aa.min(axis=0);upper=aa.max(axis=0);points.extend(ev.matrix_world@Vector((xx,yy,zz)) for xx in (lower[0],upper[0]) for yy in (lower[1],upper[1]) for zz in (lower[2],upper[2]))
            ev.to_mesh_clear()
        else:points.extend(ev.matrix_world@Vector(c) for c in ev.bound_box)
    lo=Vector([min(p[i] for p in points) for i in range(3)]);hi=Vector([max(p[i] for p in points) for i in range(3)]);target=(lo+hi)/2
    direction=Vector((0,-1,.14) if view=='side' else (.75,-1,.30) if view=='front' else (.65,-1,.72) if view=='detail' else (-.75,-1,.25)).normalized()
    cam.location=target+direction*10;aim(cam,target);bpy.context.view_layer.update()
    inv=cam.matrix_world.inverted();pp=[inv@p for p in points];w=max(p.x for p in pp)-min(p.x for p in pp);h=max(p.y for p in pp)-min(p.y for p in pp)
    dist=max(w/(2*math.tan(cam.data.angle_x/2)),h/(2*math.tan(cam.data.angle_x/2))*sc.render.resolution_x/sc.render.resolution_y)*1.21
    cam.location=target+direction*dist;aim(cam,target)
    sc.render.filepath=str(BASE/(name+('_draft' if draft else '')+'.png'));bpy.ops.render.render(write_still=True);time.sleep(1.5)
    print('PANEL',name,'bounds',list(lo),list(hi),flush=True)
