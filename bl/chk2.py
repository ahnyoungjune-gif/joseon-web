import sys, os; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import skn, bpy
names=sys.argv[sys.argv.index('--')+1:]
for nm in names:
    f,t=nm.split(':')
    skn.clear(); m=skn.read(os.path.join(D,f+'.bytes')); skn.mesh_obj(m,'o',os.path.join(D,t))
    bpy.context.scene.display.shading.show_backface_culling=True
    skn.render(D,'c2_'+f,[('f',(0,0.25,0.9)),('b',(0,0.25,-0.9)),('l',(0.9,0.25,0)),('r',(-0.9,0.25,0)),('d',(0.3,-0.4,0.5))],target=(0,0.22,0),res=(600,600))
print('CHK_OK')
