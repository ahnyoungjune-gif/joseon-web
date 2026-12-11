# 투창 다시 꽂기: 주먹 한가운데 = 주먹 살(손뼈 무게 큰 정점) 중 손목 쪽을 뺀 덩어리의 무게중심 + 손가락 쪽으로 sh 만큼. 앞·옆·위·아래 확대 렌더로 확인
import sys, os; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import skn, numpy as np, bpy, mathutils
SHF=float(os.environ.get('SHF','0.02')); PCT=float(os.environ.get('PCT','55'))
m=skn.read(os.path.join(D,'slingc_lod0.bytes'))
w=((m['BI']==12)*m['BW']).sum(1); H=m['P'][w>0.8]; bh=m['bones'][12,:3]; bd=m['bones'][12,3:]-bh; bd/=np.linalg.norm(bd)
t=(H-bh)@bd; F=H[t>np.percentile(t,PCT)]; gc=F.mean(0)
u,s,vt=np.linalg.svd(F-F.mean(0)); ax=vt[0]
if ax[2]>0: ax=-ax
ax=ax+np.array([0,float(os.environ.get('TILT','0.45')),0]); ax/=np.linalg.norm(ax)   # 사용자 요청: 투창을 위로 비스듬히 들어 앞에서 봐도 주먹을 꿰는 게 보이게
bd2=bd-ax*(bd@ax); bd2/=np.linalg.norm(bd2); gc=gc+bd2*SHF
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
    wv=((mm['BI']==12)*mm['BW']).sum(1); cand=np.where(wv>0.3)[0]; j=cand[np.argmin(np.linalg.norm(mm['P'][cand]-gc,axis=1))]
    for V,T,UV in parts:
        n0=len(mm['P']); N=V-gc; N=N-np.outer(N@ax,ax); N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
        mm['P']=np.vstack([mm['P'],V]); mm['N']=np.vstack([mm['N'],N.astype(np.float32)]); mm['UV']=np.vstack([mm['UV'],UV])
        mm['BI']=np.vstack([mm['BI'],np.tile(mm['BI'][j],(len(V),1))]); mm['BW']=np.vstack([mm['BW'],np.tile(mm['BW'][j],(len(V),1))]); mm['T']=np.vstack([mm['T'],T+n0])
    mm['hdr']=b'SKN4'; skn.write(mm,os.path.join(D,f'jav_{l}.bytes'))
skn.clear(); mj=skn.read(os.path.join(D,'jav_lod0.bytes')); skn.mesh_obj(mj,'o',os.path.join(D,'jav.png'))
v=[('f',ax*0+np.array([0,0,0.3])),('s',np.cross(ax,[0,1,0])/np.linalg.norm(np.cross(ax,[0,1,0]))*0.3),('t',np.array([0,0.3,0.01])),('a',ax*0.3+np.array([0,0.02,0]))]
skn.render(D,'j2',[(n,tuple(gc+d)) for n,d in v],target=tuple(gc),res=(500,500))
print('J2_OK',gc.round(4))

