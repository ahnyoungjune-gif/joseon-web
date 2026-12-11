# 말 탄 궁수·조총병: 다리를 말에 걸터앉은 자세로 블렌더 뼈대로 굽혀 굳힌다 (허벅지는 앞·바깥, 정강이는 땅 쪽으로 곧게)
import sys, os; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import skn, numpy as np, bpy
for name in ('archer','gun'):
    skn.clear(); ms={l:skn.read(os.path.join(D,f'{name}_{l}.bytes')) for l in ('lod0','lod1')}; m=ms['lod0']
    ao=skn.armature(m); obs={}
    for l,mm in ms.items():
        bpy.ops.object.mode_set(mode='OBJECT'); ob=skn.mesh_obj(mm,l,os.path.join(D,name+'.png')); skn.skin(ob,mm,ao); obs[l]=ob
    bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='POSE')
    bn=m['bones']
    for sd,(tb,sg) in enumerate(((7,1),(9,-1))):
        h=bn[tb,:3]; cx=(bn[7,0]+bn[9,0])/2
        knee=np.array([cx+sg*0.165, h[1]-0.11, h[2]+0.17]); ank=np.array([cx+sg*0.23, h[1]-0.335, h[2]+0.12])
        skn.aim(ao,tb,knee); skn.aim(ao,tb+1,ank)
    nb=skn.posed_bones(ao,m)
    for l,mm in ms.items():
        P,N=skn.baked(obs[l],mm); mm2=dict(mm); mm2['P']=P; mm2['N']=N; mm2['bones']=nb; skn.write(mm2,os.path.join(D,f'{name}_m_{l}.bytes'))
    obs['lod1'].hide_render=True
    b0=bn[0,:3]; skn.horse(D,0.8/2.47,(b0[0],-0.433,b0[2]))
    skn.render(D,name+'_m',[('front',(0,0.45,2.2)),('side',(2.2,0.45,0.1)),('q',(1.4,0.9,1.6))],target=(0,0.35,0))
    print('SEAT_OK',name)
