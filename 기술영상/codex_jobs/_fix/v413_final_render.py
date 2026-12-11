import sys,json,time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_common import *
from v413_rig import pose

def configure():
    sc=bpy.context.scene;sc.cycles.samples=40;sc.cycles.device='CPU';sc.cycles.denoising_use_gpu=False
    sc.render.threads_mode='FIXED';sc.render.threads=4;sc.render.resolution_x=1200;sc.render.resolution_y=750

reports=[]
for kind in ('cattle','horse','pig','hen','silkworm','bee','fish'):
    bpy.ops.wm.open_mainfile(filepath=str(BASE/(kind+'_v6.blend')));configure();col=bpy.data.collections[kind+'_v6'];obs=[o for o in col.objects if o.type in ('MESH','CURVE')]
    rig=next((o for o in col.objects if o.type=='ARMATURE'),None)
    if rig:pose(rig,kind,'standing')
    views=('side','front') if kind in ('cattle','horse','pig','hen') else ('detail',)
    for view in views:render(obs,kind+'_'+view,view if kind!='fish' else 'front')
    if kind=='cattle':
        pose(rig,kind,'grazing')
        green=mat('Grazing patch grass',(.065,.16,.018),.85);vs=[];fs=[];rr=random.Random(413)
        deps=bpy.context.evaluated_depsgraph_get();nose=next(o for o in obs if o.name.startswith('Cattle nostril'));ev=nose.evaluated_get(deps);me=ev.to_mesh();tip=sum((ev.matrix_world@v.co for v in me.vertices),Vector())/len(me.vertices);ev.to_mesh_clear()
        for j in range(220):
            xx=tip.x+rr.uniform(-.23,.23);yy=tip.y+rr.uniform(-.27,.27);hh=rr.uniform(.07,.21);i=len(vs)
            vs.extend([(xx-.008,yy,.005),(xx+.008,yy,.005),(xx+.025,yy+.01,hh)]);fs.append((i,i+1,i+2))
        grass=mesh('Grazing grass patch',vs,fs,green);render(obs,'cattle_grazing','front');bpy.data.objects.remove(grass,do_unlink=True)
        pose(rig,kind,'walking',13);render(obs,'cattle_walking','side');pose(rig,kind,'standing')
    # Save model and camera state; the only export selection is the asset collection.
    bpy.ops.object.select_all(action='DESELECT')
    for ob in col.objects:ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(BASE/(kind+'_v6.glb')),export_format='GLB',use_selection=True,export_apply=True,export_animations=False)
    body=next((o for o in obs if o.get('source_mesh_deformed')),None)
    report={'kind':kind,'blend':str(BASE/(kind+'_v6.blend')),'glb':str(BASE/(kind+'_v6.glb')),'asset_objects':len(col.objects),'armature_bones':len(rig.data.bones) if rig else 0,'source':body.get('source_glb') if body else 'procedural refinement','source_vertex_count':body.get('original_vertex_count') if body else None,'render_engine':'Cycles CPU','samples':40,'panel_resolution':[1200,750]}
    for ob in obs:
        if ob.type=='MESH':
            a=coords(ob);assert np.isfinite(a).all(),ob.name
            assert len(ob.data.polygons)>0,ob.name
    reports.append(report);print('ASSET_VALIDATED',kind,flush=True)
clear();setup(False);configure()
for n in ('r_ox','r_horse','r_rhino','r_hawk'):
    ob=import_model(n);render([ob],n+'_original','front');bpy.data.objects.remove(ob,do_unlink=True)
(BASE/'model_report.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf-8')
print('FINAL_REVIEW_PANELS_COMPLETE',flush=True)
