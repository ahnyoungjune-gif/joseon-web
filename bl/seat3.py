# 원래(좌우 뒤집기 전) 궁수·조총병 모형으로 말 탄 다리를 블렌더로 다시 굳히고, 뒷면을 감춰 구멍을 확인한다
import sys, os; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import skn, numpy as np, bpy
for name,src,tex in (('archer','archero','archer.png'),('gun','guno','guno.png')):
    skn.clear(); ms={l:skn.read(os.path.join(D,f'{src}_{l}.bytes')) for l in ('lod0','lod1')}; m=ms['lod0']
    ao=skn.armature(m); obs={}
    for l,mm in ms.items():
        bpy.ops.object.mode_set(mode='OBJECT'); ob=skn.mesh_obj(mm,l,os.path.join(D,tex)); skn.skin(ob,mm,ao); obs[l]=ob
    bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='POSE'); bn=m['bones']
    for tb,sg in ((7,1),(9,-1)):
        h=bn[tb,:3]; cx=(bn[7,0]+bn[9,0])/2
        skn.aim(ao,tb,np.array([cx+sg*0.165,h[1]-0.11,h[2]+0.17])); skn.aim(ao,tb+1,np.array([cx+sg*0.23,h[1]-0.335,h[2]+0.12]))
    nb=skn.posed_bones(ao,m)
    for l,mm in ms.items():
        P,N=skn.baked(obs[l],mm); mm2=dict(mm); mm2['P']=P; mm2['N']=N; mm2['bones']=nb; skn.write(mm2,os.path.join(D,f'{name}_m_{l}.bytes'))
    obs['lod1'].hide_render=True; bpy.context.scene.display.shading.show_backface_culling=True
    b0=bn[0,:3]; skn.horse(D,0.8/2.47,(b0[0],-0.433,b0[2]))
    skn.render(D,f'o3_{name}m',[('front',(0,0.45,2.2)),('side',(2.2,0.45,0.1)),('q',(1.4,0.9,1.6)),('back',(0.3,0.5,-2.0))],target=(0,0.35,0))
    skn.clear(); mo=skn.read(os.path.join(D,f'{src}_lod0.bytes')); skn.mesh_obj(mo,'o',os.path.join(D,tex)); bpy.context.scene.display.shading.show_backface_culling=True
    skn.render(D,f'o3_{name}s',[('f',(0,0.25,0.9)),('b',(0,0.25,-0.9)),('l',(0.9,0.25,0)),('r',(-0.9,0.25,0))],target=(0,0.22,0),res=(600,600))
print('SEAT3_OK')
