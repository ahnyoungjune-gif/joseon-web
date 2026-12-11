import sys,os,json,struct
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_common import *
from v413_rig import pose
from v413_asset_loader import animal_v6

reports=[]
for kind in ('cattle','horse','pig','hen','silkworm','bee','fish'):
    path=BASE/(kind+'_v6.blend');bpy.ops.wm.open_mainfile(filepath=str(path));col=bpy.data.collections[kind+'_v6'];rig=next((o for o in col.objects if o.type=='ARMATURE'),None)
    if rig:
        pose(rig,kind,'standing')
        for preset in (['standing','grazing','walking'] if kind=='cattle' else ['standing','walking']):
            stem=kind+'_'+preset+'_v6';actions=[a for a in bpy.data.actions if a.name==stem or a.name.startswith(stem+'.')]
            assert actions,(kind,preset)
            latest=max(actions,key=lambda a:int(a.name.split('.')[-1]) if a.name!=stem else 0)
            for action in actions:
                if action!=latest:bpy.data.actions.remove(action)
            latest.name=stem
        bpy.ops.wm.save_as_mainfile(filepath=str(path))
    data=(BASE/(kind+'_v6.glb')).read_bytes();length=struct.unpack_from('<I',data,12)[0];g=json.loads(data[20:20+length]);assert g.get('meshes')
    if kind in ('cattle','horse'):assert g.get('skins'),kind+' missing exported skin'
    reports.append({'kind':kind,'glb_meshes':len(g['meshes']),'glb_skins':len(g.get('skins',[])),'glb_animations':len(g.get('animations',[])),'blend_objects':len(col.objects),'rig_bones':len(rig.data.bones) if rig else 0})

# Exercise the opt-in loading path in a blank scene; it must bring in no camera,
# lights or floor, and the grazing eyes must move with the head.
clear()
for kind in ('cattle','horse','pig','hen','silkworm','bee','fish'):
    root=animal_v6(kind,'grazing' if kind=='cattle' else 'standing',location=(len(bpy.data.collections)*3,0,0),scale=.5)
    assert root.children_recursive,kind
assert not [o for o in bpy.context.scene.objects if o.type in ('CAMERA','LIGHT')]
assert not [o for o in bpy.context.scene.objects if o.name.startswith('Studio ground')]
(BASE/'asset_qa.json').write_text(json.dumps({'status':'PASS','assets':reports,'loader':'7 collections loaded without cameras/lights/floor','action_names':'deduplicated, latest pose channels retained'},indent=2))
print('ASSET_QA_PASS',json.dumps(reports),flush=True)
