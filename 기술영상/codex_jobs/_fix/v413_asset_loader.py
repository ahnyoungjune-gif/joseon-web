"""Stage-2 opt-in loader. Importing this file never renders or edits a video."""
import os,math
from pathlib import Path
import bpy
from mathutils import Vector,Quaternion

ASSET_DIR=Path(os.environ['TEMP'])/'techvid'/'real_animals_v6'
ALIASES={'silk':'silkworm','hive':'bee','aquarium':'fish','insect':'bee','chicken':'hen'}

def animal_v6(kind,pose='standing',location=(0,0,0),scale=1,walk_frame=13):
    kind=ALIASES.get(kind,kind)
    if kind not in ('cattle','horse','pig','hen','silkworm','bee','fish'):raise ValueError(kind)
    path=ASSET_DIR/(kind+'_v6.blend')
    with bpy.data.libraries.load(str(path),link=False) as (source,target):
        target.collections=[kind+'_v6']
    collection=target.collections[0];bpy.context.scene.collection.children.link(collection)
    root=bpy.data.objects.new(kind+' v6 asset root',None);collection.objects.link(root)
    for ob in list(collection.objects):
        if ob!=root and ob.parent is None:ob.parent=root
    root.location=location;root.scale=(scale,)*3
    rig=next((o for o in collection.objects if o.type=='ARMATURE'),None)
    if rig:
        rig.animation_data_clear()
        for pb in rig.pose.bones:pb.rotation_mode='QUATERNION';pb.rotation_quaternion=(1,0,0,0);pb.location=(0,0,0)
        def turn(name,angle):
            pb=rig.pose.bones[name];axis=pb.bone.matrix_local.to_3x3().inverted()@Vector((0,1,0));pb.rotation_quaternion=Quaternion(axis,angle)
        if pose=='grazing' and kind=='cattle':
            turn('neck',1.13);turn('head',.34);pb=rig.pose.bones['neck'];pb.location=pb.bone.matrix_local.to_3x3().inverted()@Vector((.28,0,-.10))
        elif pose=='walking':
            for leg,phase in [('hind.L',0),('front.L',.25),('hind.R',.5),('front.R',.75)]:
                s=math.sin(2*math.pi*((walk_frame-1)/48-phase));turn(leg,.14*s);turn(leg.replace('.','_lower.'),-.12*max(0,s))
        elif pose!='standing':raise ValueError((kind,pose))
    root['revision']='v4.13 stage 1';root['source_asset']=str(path);root['kind']=kind
    return root
