import sys, os; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import skn, bpy, numpy as np
m=skn.read(os.path.join(D,'drumi_lod0.bytes')); skn.clear(); skn.mesh_obj(m,'o',os.path.join(D,'sword.png'))
bpy.context.scene.display.shading.show_backface_culling=True
for hb in (12,11):
    b=m['bones'][hb]; hc=(b[:3]+b[3:])/2
    skn.render(D,f'd6_{hb}',[('1',tuple(hc+[0.25,0.05,0.1])),('2',tuple(hc+[-0.1,0.1,0.25])),('3',tuple(hc+[0.05,-0.1,-0.25])),('4',tuple(hc+[-0.25,0.05,0]))],target=tuple(hc),res=(450,450))
print('C3_OK')
