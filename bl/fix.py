# 사용자 요청(11/16 오후): 구멍 메운 모형(…c)으로 말 탄 다리 다시 굳히기 · 투창을 주먹 살과 같은 뼈 무게로 붙이기 · 뒷면을 감춰 구멍이 보이는지 확대 렌더로 확인
import sys, os; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import skn, numpy as np, bpy, mathutils

def seat(name):
    skn.clear(); ms={l:skn.read(os.path.join(D,f'{name}c_{l}.bytes')) for l in ('lod0','lod1')}; m=ms['lod0']
    ao=skn.armature(m); obs={}
    for l,mm in ms.items():
        bpy.ops.object.mode_set(mode='OBJECT'); ob=skn.mesh_obj(mm,l); skn.skin(ob,mm,ao); obs[l]=ob
    bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='POSE'); bn=m['bones']
    for tb,sg in ((7,1),(9,-1)):
        h=bn[tb,:3]; cx=(bn[7,0]+bn[9,0])/2
        skn.aim(ao,tb,np.array([cx+sg*0.165,h[1]-0.11,h[2]+0.17])); skn.aim(ao,tb+1,np.array([cx+sg*0.23,h[1]-0.335,h[2]+0.12]))
    nb=skn.posed_bones(ao,m)
    for l,mm in ms.items():
        P,N=skn.baked(obs[l],mm); mm2=dict(mm); mm2['P']=P; mm2['N']=N; mm2['bones']=nb; skn.write(mm2,os.path.join(D,f'{name}_m_{l}.bytes'))

def jav():
    m=skn.read(os.path.join(D,'slingc_lod0.bytes'))
    w=((m['BI']==12)*m['BW']).sum(1); H=m['P'][w>0.6]; bh=m['bones'][12,:3]; bd=m['bones'][12,3:]-bh; bd/=np.linalg.norm(bd)
    t=(H-bh)@bd; F=H[t>np.percentile(t,45)]; gc=(F.min(0)+F.max(0))/2
    u,s,vt=np.linalg.svd(F-F.mean(0)); ax=vt[0]
    if ax[2]>0: ax=-ax
    skn.clear(); L=0.74; R=0.0068; back=0.24; ax_b=mathutils.Vector(skn.B(ax)); c_b=mathutils.Vector(skn.B(gc))
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=R,depth=L); shaft=bpy.context.active_object
    bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=R*2.6,radius2=0,depth=0.11); head=bpy.context.active_object
    q=mathutils.Vector((0,0,1)).rotation_difference(ax_b)
    for ob,loc in ((shaft,c_b+ax_b*(L/2-back)),(head,c_b+ax_b*(L-back+0.055))): ob.rotation_mode='QUATERNION'; ob.rotation_quaternion=q; ob.location=loc
    bpy.context.view_layer.update()
    def geo(ob,uv):
        me=ob.data; me.calc_loop_triangles(); V=np.array([skn.U(ob.matrix_world@v.co) for v in me.vertices],np.float32)
        T=np.array([tuple(tt.vertices) for tt in me.loop_triangles],np.int32); return V,T,np.tile(np.array(uv,np.float32),(len(V),1))
    parts=[geo(shaft,(16/2048,1-80/2048)),geo(head,(16/2048,1-112/2048))]
    for l in ('lod0','lod1'):
        mm=skn.read(os.path.join(D,f'slingc_{l}.bytes'))
        # 창은 주먹 한가운데에 가장 가까운 주먹 살 정점과 똑같은 뼈 무게로 붙인다 (주먹 살이 손목·아래팔 뼈에도 걸쳐 있어 손뼈만 따르면 창이 주먹에서 비껴났다)
        wv=((mm['BI']==12)*mm['BW']).sum(1); cand=np.where(wv>0.3)[0]; j=cand[np.argmin(np.linalg.norm(mm['P'][cand]-gc,axis=1))]
        for V,T,UV in parts:
            n0=len(mm['P']); N=V-gc; N=N-np.outer(N@ax,ax); N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
            mm['P']=np.vstack([mm['P'],V]); mm['N']=np.vstack([mm['N'],N.astype(np.float32)]); mm['UV']=np.vstack([mm['UV'],UV])
            mm['BI']=np.vstack([mm['BI'],np.tile(mm['BI'][j],(len(V),1))]); mm['BW']=np.vstack([mm['BW'],np.tile(mm['BW'][j],(len(V),1))]); mm['T']=np.vstack([mm['T'],T+n0])
        mm['hdr']=b'SKN4'; skn.write(mm,os.path.join(D,f'jav_{l}.bytes'))
    print('jav weights from vertex',j,mm['BI'][j] if False else '')
    return gc

def check(file,tex,name,views,target,res=(600,600)):
    skn.clear(); m=skn.read(os.path.join(D,file)); skn.mesh_obj(m,'o',os.path.join(D,tex))
    sc=bpy.context.scene; sc.display.shading.show_backface_culling=True   # 뒷면을 감추면 구멍은 뚫려 보인다
    skn.render(D,name,views,target=target,res=res)

seat('archer'); seat('gun'); gc=jav()
for n,f,t in (('chk_arch','archerc_lod0.bytes','archer.png'),('chk_gun','gunc_lod0.bytes','gun.png'),('chk_archm','archer_m_lod0.bytes','archer.png'),('chk_gunm','gun_m_lod0.bytes','gun.png')):
    check(f,t,n,[('f',(0,0.25,0.9)),('b',(0,0.25,-0.9)),('l',(0.9,0.25,0)),('r',(-0.9,0.25,0)),('d',(0.3,-0.4,0.5))],(0,0.22,0))
dm=skn.read(os.path.join(D,'drumc_lod0.bytes')); b=dm['bones'][12]; hc=(b[:3]+b[3:])/2
check('drumc_lod0.bytes','sword.png','chk_drum',[('1',tuple(hc+[0.3,0.05,0.1])),('2',tuple(hc+[-0.1,0.1,0.3])),('3',tuple(hc+[0.05,-0.1,-0.3])),('4',tuple(hc+[-0.3,0.05,0]))],tuple(hc))
check('jav_lod0.bytes','jav.png','chk_jav',[('f',tuple(gc+[0,0,0.35])),('s',tuple(gc+[0.35,0,0])),('t',tuple(gc+[0,0.35,0.02]))],tuple(gc))
print('FIX_OK')
