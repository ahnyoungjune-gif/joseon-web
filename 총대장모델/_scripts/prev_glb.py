import bpy, sys, math, os
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
src,out=args[0],args[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
mn=Vector((1e9,)*3);mx=Vector((-1e9,)*3)
for o in objs:
    for c in o.bound_box:
        w=o.matrix_world@Vector(c);mn=Vector(map(min,mn,w));mx=Vector(map(max,mx,w))
ctr=(mn+mx)/2;size=max(mx-mn)
sc=bpy.context.scene;sc.render.engine='BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x=800;sc.render.resolution_y=600;sc.render.film_transparent=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0.92,0.92,0.92,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.2
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));sun.data.energy=3;sun.rotation_euler=(math.radians(40),0,math.radians(30));sc.collection.objects.link(sun)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=50
for name,az,el in [('side',90,8),('q',45,15),('front',0,10)]:
    d=size*2.2;a=math.radians(az);e=math.radians(el)
    # try both axes: assume model faces -Y or +X; place camera around
    cam.location=ctr+Vector((d*math.sin(a)*math.cos(e),-d*math.cos(a)*math.cos(e),d*math.sin(e)))
    dirv=ctr-cam.location;cam.rotation_euler=dirv.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=os.path.join(out,os.path.basename(src)[:-4]+'_'+name+'.png');bpy.ops.render.render(write_still=True)
