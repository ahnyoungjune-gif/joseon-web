# 투창병: 물매병 모형의 오른주먹 한가운데에 투창을 블렌더로 만들어 꽂고(손뼈에 붙임) 하나의 모형으로 굳힌다
import sys, os; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import skn, numpy as np, bpy, mathutils
SH=[float(x) for x in os.environ.get('JSH','0,0,0').split(',')]
skn.clear(); m=skn.read(os.path.join(D,'sling_lod0.bytes'))
w=((m['BI']==12)*m['BW']).sum(1); H=m['P'][w>0.6]; bh=m['bones'][12,:3]; bd=m['bones'][12,3:]-bh; bd/=np.linalg.norm(bd)
t=(H-bh)@bd; F=H[t>np.percentile(t,45)]   # 손목 쪽을 뺀 주먹 덩어리
lo,hi=F.min(0),F.max(0); gc=(lo+hi)/2+np.array(SH); H=F   # 주먹 덩어리 상자의 한가운데
u,s,vt=np.linalg.svd(H-H.mean(0)); ax=vt[0]
if ax[2]>0: ax=-ax   # 게임 촬영 확인: 이쪽이 창끝이 앞을 본다
print('gc',gc.round(4),'ax',ax.round(3),'sv',s[:3].round(3))
L=0.74; R=0.0068; back=0.24
ax_b=mathutils.Vector(skn.B(ax)); c_b=mathutils.Vector(skn.B(gc))
bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=R,depth=L)
shaft=bpy.context.active_object
bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=R*2.6,radius2=0,depth=0.11)
head=bpy.context.active_object
q=mathutils.Vector((0,0,1)).rotation_difference(ax_b)
shaft.rotation_mode='QUATERNION'; shaft.rotation_quaternion=q; shaft.location=c_b+ax_b*(L/2-back)
head.rotation_mode='QUATERNION'; head.rotation_quaternion=q; head.location=c_b+ax_b*(L-back+0.055)
bpy.context.view_layer.update()
def geo(ob,uv):
    me=ob.data; me.calc_loop_triangles(); V=np.array([skn.U(ob.matrix_world@v.co) for v in me.vertices],np.float32)
    T=np.array([tuple(t.vertices) for t in me.loop_triangles],np.int32); return V,T,np.tile(np.array(uv,np.float32),(len(V),1))
parts=[geo(shaft,(16/2048,1-80/2048)),geo(head,(16/2048,1-112/2048))]
for l in ('lod0','lod1'):
    mm=skn.read(os.path.join(D,f'sling_{l}.bytes'))
    for V,T,UV in parts:
        n0=len(mm['P']); N=V-gc; N=N-np.outer(N@ax,ax); N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
        mm['P']=np.vstack([mm['P'],V]); mm['N']=np.vstack([mm['N'],N.astype(np.float32)]); mm['UV']=np.vstack([mm['UV'],UV])
        mm['BI']=np.vstack([mm['BI'],np.tile(np.array([12,0,0,0],np.uint8),(len(V),1))]); mm['BW']=np.vstack([mm['BW'],np.tile(np.array([1,0,0,0],np.float32),(len(V),1))]); mm['T']=np.vstack([mm['T'],T+n0])
    mm['hdr']=b'SKN4'; skn.write(mm,os.path.join(D,f'jav_{l}.bytes'))
skn.clear(); mj=skn.read(os.path.join(D,'jav_lod0.bytes')); skn.mesh_obj(mj,'jav',os.path.join(D,'jav.png'))
b=mj['bones'][12]; hc=gc
skn.render(D,'jav',[('full',(1.6,0.7,2.4))],target=(0,0.6,0))
skn.render(D,'javh',[('h1',tuple(hc+np.array([0.25,0.05,0.12]))),('h2',tuple(hc+np.array([-0.05,0.08,0.28]))),('h3',tuple(hc+np.array([0.02,0.3,0.02]))),('h4',tuple(hc+np.array([0.0,0.0,-0.3])))],target=tuple(hc),res=(600,600))
print('JAV_OK')
