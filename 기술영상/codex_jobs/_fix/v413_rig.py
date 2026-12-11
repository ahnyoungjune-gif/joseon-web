import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_common import *
from mathutils import Quaternion

def axis_rotation(pb,angle):
    axis=pb.bone.matrix_local.to_3x3().inverted()@Vector((0,1,0))
    pb.rotation_mode='QUATERNION';pb.rotation_quaternion=Quaternion(axis,angle)

def add_rig(kind,obs,col):
    data=bpy.data.armatures.new(kind+' anatomical controls');rig=bpy.data.objects.new(kind+' neck and four legs rig',data);col.objects.link(rig)
    bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    cow=kind=='cattle';bones={}
    def bone(n,h,t,parent=None):
        b=data.edit_bones.new(n);b.head=h;b.tail=t
        if parent:b.parent=bones[parent]
        bones[n]=b
    bone('body',(0,0,.65),(0,0,1.2))
    bone('neck',(.25,0,1.45) if cow else (.24,0,1.7),(.90,0,1.57) if cow else (.88,0,2.14),'body')
    bone('head',(.90,0,1.57) if cow else (.88,0,2.14),(1.45,0,1.29) if cow else (1.43,0,1.78),'neck')
    for side,sgn in [('L',-1),('R',1)]:
        y=sgn*(.26 if cow else .20)
        for label,xx,zupper,knee,ankle in [('front',.30,1.15 if cow else 1.35,.60 if cow else .63,.08),('hind',-1.10,1.28 if cow else 1.5,.48 if cow else .54,.07)]:
            bone(label+'.'+side,(xx,y,zupper),(xx-.025,y,knee),'body')
            bone(label+'_lower.'+side,(xx-.025,y,knee),(xx+.055,y,ankle),label+'.'+side)
    bpy.ops.object.mode_set(mode='OBJECT')
    for ob in obs:
        if ob.type=='CURVE':
            bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.convert(target='MESH')
        if ob.type!='MESH':continue
        bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        groups={n:ob.vertex_groups.new(name=n) for n in bones}
        a=coords(ob)
        for i,(x,y,z) in enumerate(a):
            weights={'body':1.0}
            neck=float(np.clip((x-.24)/.55,0,1))*float(np.clip((z-(.76 if cow else 1.1))/.43,0,1))
            if neck:
                head=float(np.clip((x-.86)/.35,0,1));weights={'body':1-neck,'neck':neck*(1-head),'head':neck*head}
            if z<(.98 if cow else 1.12) and (x<-.76 or -.03<x<.64) and x> -1.38:
                label='hind' if x<-.76 else 'front';side='L' if y<0 else 'R';top=1.13 if cow else 1.35
                lw=float(np.clip((top-z)/.38,0,1));low=float(np.clip(((.66 if label=='front' else .55)-z)/.20,0,1))
                # A continuous attachment transition avoids the old hard cut
                # between the moving upper leg and the inside of the abdomen.
                lower=float(np.clip((.60-z)/.18,0,1))
                yf=float(np.clip((abs(y)-.055)/.125,0,1));yf=yf*yf*(3-2*yf)
                xf=float(np.clip((-.74-x)/.23,0,1)) if label=='hind' else float(np.clip((.40-abs(x-.30))/.16,0,1))
                xf=xf*xf*(3-2*xf)
                lw*=lower+(1-lower)*yf*xf
                weights={n:w*(1-lw) for n,w in weights.items()};weights[label+'.'+side]=lw*(1-low);weights[label+'_lower.'+side]=lw*low
            for n,w in weights.items():
                if w>.00001:groups[n].add([i],w,'REPLACE')
        mod=ob.modifiers.new('Anatomical pose deformation','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True;ob.parent=rig
    rig['pose_presets']='standing, grazing (cattle), walking';rig['walk_order']='left hind -> left fore -> right hind -> right fore';rig['rest_pose']='standing'
    return rig

def pose(rig,kind,name,frame=1):
    rig.animation_data_clear()
    for b in rig.pose.bones:b.rotation_mode='QUATERNION';b.rotation_quaternion=(1,0,0,0);b.location=(0,0,0)
    if name=='grazing':
        axis_rotation(rig.pose.bones['neck'],1.13);axis_rotation(rig.pose.bones['head'],.34)
        pb=rig.pose.bones['neck'];pb.location=pb.bone.matrix_local.to_3x3().inverted()@Vector((.28,0,-.10))
    elif name=='walking':
        for j,(leg,phase) in enumerate([('hind.L',0),('front.L',.25),('hind.R',.5),('front.R',.75)]):
            angle=2*pi*((frame-1)/48-phase);swing=sin(angle)
            axis_rotation(rig.pose.bones[leg],.14*swing)
            lower=leg.replace('.', '_lower.');axis_rotation(rig.pose.bones[lower],-.12*max(0,swing))
    bpy.context.view_layer.update()

def store_actions(rig,kind):
    for name in (['standing','grazing','walking'] if kind=='cattle' else ['standing','walking']):
        rig.animation_data_clear()
        frames=range(1,50,4) if name=='walking' else [1]
        for frame in frames:
            # pose() clears animation, so assign a transient pose then restore the action.
            action=rig.animation_data.action if rig.animation_data else None
            pose(rig,kind,name,frame)
            if action:rig.animation_data_create();rig.animation_data.action=action
            for pb in rig.pose.bones:pb.keyframe_insert('rotation_quaternion',frame=frame,group=pb.name);pb.keyframe_insert('location',frame=frame,group=pb.name)
        action=rig.animation_data.action;action.name=kind+'_'+name+'_v6';action.use_fake_user=True
    pose(rig,kind,'standing')

if __name__=='__main__':
    selected=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    for kind in (selected or ['cattle','horse']):
        bpy.ops.wm.open_mainfile(filepath=str(BASE/(kind+'_v6.blend')));col=bpy.data.collections[kind+'_v6']
        previous=next((o for o in col.objects if o.type=='ARMATURE'),None)
        if previous:
            pose(previous,kind,'standing')
            for ob in list(col.objects):
                if ob.parent==previous:world=ob.matrix_world.copy();ob.parent=None;ob.matrix_world=world
                for mod in list(ob.modifiers):
                    if mod.type=='ARMATURE':ob.modifiers.remove(mod)
                if ob.type=='MESH':ob.vertex_groups.clear()
            bpy.data.objects.remove(previous,do_unlink=True)
        obs=list(col.objects);rig=add_rig(kind,obs,col);store_actions(rig,kind)
        bpy.ops.wm.save_as_mainfile(filepath=str(BASE/(kind+'_v6.blend')))
        if kind=='cattle':
            pose(rig,kind,'grazing');render(obs,'cattle_grazing','front',True)
            pose(rig,kind,'walking',13);render(obs,'cattle_walking','side',True)
