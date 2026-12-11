from v413_common import *
from mathutils.kdtree import KDTree
import bmesh

def smoothstep(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

def sample_colors(ob):
    me=ob.data;idx=np.empty(len(me.loops),dtype=np.int32);me.loops.foreach_get('vertex_index',idx)
    u=np.empty(len(me.loops)*2,dtype=np.float32);me.uv_layers.active.data.foreach_get('uv',u);u=u.reshape(-1,2)
    im=next(n.image for n in me.materials[0].node_tree.nodes if n.type=='TEX_IMAGE' and n.outputs['Color'].is_linked and any(l.to_socket.name=='Base Color' for l in n.outputs['Color'].links))
    w,h=im.size;px=np.empty(w*h*4,dtype=np.float32);im.pixels.foreach_get(px);px=px.reshape(h,w,4)
    colors=px[np.clip((u[:,1]*h).astype(int),0,h-1),np.clip((u[:,0]*w).astype(int),0,w-1),:3]
    c=np.zeros((len(me.vertices),3),dtype=np.float32);count=np.bincount(idx,minlength=len(c));np.add.at(c,idx,colors);c/=np.maximum(count,1)[:,None]
    return c

def clone_coat(a,c,mask,kind):
    x,y,z=a.T
    if kind=='cattle':donor=(x<-.98)&(x>-1.32)&(z>.86)&(z<1.7)
    else:donor=(x<-.72)&(x>-1.25)&(z>1.18)&(z<1.77)
    ids=np.where(donor)[0];kd=KDTree(len(ids))
    for i in ids:kd.insert(a[i],int(i))
    kd.balance();result=c.copy()
    for i in np.where(mask>0)[0]:
        p=a[i].copy();p[0]=(-1.16+.07*sin(p[0]*7+p[2]*2)) if kind=='cattle' else (-1.07+.15*sin(p[0]*7+p[2]*2))
        p[2]=np.clip(p[2],.90 if kind=='cattle' else 1.20,1.66)
        near=kd.find_n(p,4);weights=np.array([1/(d+.025) for _,j,d in near]);cloned=sum(c[j]*w for (_,j,d),w in zip(near,weights))/weights.sum()
        result[i]=c[i]*(1-mask[i])+cloned*mask[i]
    return result

def remesh_color(ob,a,c,delete,voxel=.009,smooth_iterations=2):
    setcoords(ob,a)
    keep=~delete;src_a=a.copy();src_c=c.copy()
    if delete.any():
        bm=bmesh.new();bm.from_mesh(ob.data);bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm,geom=[bm.verts[int(i)] for i in np.where(delete)[0]],context='VERTS');bm.to_mesh(ob.data);bm.free()
    bpy.context.view_layer.objects.active=ob;ob.select_set(True)
    profiles={
      'cattle':[(-1.10,.29,.79,1.75),(-.90,.39,.72,1.76),(-.60,.435,.70,1.77),(-.25,.445,.69,1.78),(.05,.42,.69,1.80),(.27,.37,.64,1.83),(.48,.31,.82,1.82),(.68,.25,1.04,1.79),(.85,.20,1.18,1.72),(.94,.17,1.25,1.68),(1.03,.17,1.25,1.65),(1.18,.15,1.22,1.53),(1.34,.14,1.20,1.41),(1.47,.10,1.22,1.37)],
      'horse':[(-.83,.27,1.03,1.83),(-.63,.335,.96,1.82),(-.28,.35,.94,1.81),(.05,.325,.95,1.81),(.28,.28,.91,1.92),(.48,.25,.98,2.04),(.67,.20,1.48,2.19),(.80,.17,1.76,2.28),(.94,.14,1.95,2.29),(1.10,.13,1.82,2.18),(1.29,.11,1.67,1.98),(1.43,.09,1.60,1.80)],
      'pig':[(-1.10,.17,.35,.89),(-.92,.31,.28,1.01),(-.65,.38,.25,1.09),(-.28,.40,.25,1.13),(.06,.365,.25,1.12),(.28,.31,.29,1.03),(.46,.26,.44,1.03),(.65,.22,.50,1.03),(.85,.16,.55,.86),(1.01,.13,.58,.77)],
      'hen':[(-.48,.13,.60,.83),(-.30,.24,.47,.94),(-.08,.29,.44,1.02),(.14,.25,.52,1.06),(.29,.14,.73,1.12)]}
    kind=ob.get('repair_profile');fills=[]
    if kind in profiles:
        profile=np.array(profiles[kind]);vs=[];fs=[];sides=64
        for xx in np.linspace(profile[0,0],profile[-1,0],90):
            width,bottom,top=[np.interp(xx,profile[:,0],profile[:,j]) for j in (1,2,3)];cz=(bottom+top)/2;rz=(top-bottom)/2
            for k in range(sides):
                angle=2*pi*k/sides;vs.append((xx,width*cos(angle),cz+rz*sin(angle)))
        for j in range(89):
            for k in range(sides):i=j*sides+k;ii=j*sides+(k+1)%sides;fs.append((i,ii,ii+sides,i+sides))
        fs.extend([tuple(reversed(range(sides))),tuple(89*sides+k for k in range(sides))])
        fills.append(mesh('Source-derived reconstructed saddle-covered skin',vs,fs))
    joint_fills={
      'cattle':[],
      'horse':[(.31,s*.19,1.14,.14,.125,.27) for s in (-1,1)],
      'pig':[],
      'hen':[(.36,0,1.205,.18,.155,.15),(.27,0,1.015,.17,.18,.25)]}
    for xx,yy,zz,rx,ry,rz in joint_fills.get(kind,[]):
        q=uv('Reconstructed anatomical connection',(xx,yy,zz),(rx,ry,rz),mat('temporary fill',(.2,.1,.03)));fills.append(q)
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
    # TRELLIS contains thin, open sheets under overlapping equipment. Give the
    # remaining skin an inward wall before voxel closure so those sheets survive.
    bm=bmesh.new();bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00015)
    boundary=[e for e in bm.edges if e.is_boundary]
    if boundary:bmesh.ops.holes_fill(bm,edges=boundary,sides=0)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));remaining_boundary=sum(e.is_boundary for e in bm.edges);bm.to_mesh(ob.data);bm.free()
    if remaining_boundary:
        shell=ob.modifiers.new('Close source skin before surface repair','SOLIDIFY');shell.thickness=.018;shell.offset=-1
        bpy.ops.object.modifier_apply(modifier=shell.name)
    # The repair masses stay solid. Shelling them would recreate hollow cut edges.
    for fill in fills:fill.select_set(True)
    if fills:bpy.ops.object.join()
    mod=ob.modifiers.new('Seal removed tack and sculpt continuous skin','REMESH');mod.mode='VOXEL';mod.voxel_size=voxel;mod.use_smooth_shade=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mod=ob.modifiers.new('Relax restored surface','SMOOTH');mod.factor=.65;mod.iterations=smooth_iterations;bpy.ops.object.modifier_apply(modifier=mod.name)
    if ob.name.startswith(('Cattle','Horse')):
        is_cow=ob.name.startswith('Cattle');vg=ob.vertex_groups.new(name='Former equipment surface')
        for v in ob.data.vertices:
            xx,yy,zz=v.co
            torso=(-.84<xx<.83 and zz>.63) if is_cow else (-.65<xx<.73 and zz>.91)
            face=(xx>.90 and 1.20<zz<1.58) if is_cow else (xx>.88 and 1.58<zz<2.23)
            if torso or face:vg.add([v.index],1.0,'REPLACE')
        mod=ob.modifiers.new('Sculpt away remaining tack seams','SMOOTH');mod.factor=1;mod.iterations=35;mod.vertex_group=vg.name;bpy.ops.object.modifier_apply(modifier=mod.name)
    kd=KDTree(len(src_a))
    for i,p in enumerate(src_a):kd.insert(p,i)
    kd.balance();v=coords(ob);out=np.zeros((len(v),4),dtype=np.float32);out[:,3]=1
    for i,p in enumerate(v):
        near=kd.find_n(p,3);w=np.array([1/(d+.002) for _,j,d in near]);out[i,:3]=sum(src_c[j]*wt for (_,j,d),wt in zip(near,w))/w.sum()
    # Base-color image samples are sRGB; Blender color attributes are linear.
    out[:,:3]=np.where(out[:,:3]<=.04045,out[:,:3]/12.92,((out[:,:3]+.055)/1.055)**2.4)
    attr=ob.data.color_attributes.new(name='Restored albedo',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',out.ravel())
    ob.data.materials.clear();m=mat(ob.name+' restored natural coat',(.25,.14,.06),.71);ob.data.materials.append(m)
    nt=m.node_tree;b=nt.nodes.get('Principled BSDF');vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Restored albedo';nt.links.new(vc.outputs['Color'],b.inputs['Base Color'])
    noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=180;noise.inputs['Detail'].default_value=3
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.15;bump.inputs['Distance'].default_value=.006
    nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],b.inputs['Normal'])
    b.inputs['Subsurface Weight'].default_value=.025
    ob['original_vertex_count']=len(a);ob['removed_vertex_count']=int(delete.sum());ob['source_mesh_deformed']=True
    ob['texture_restoration']='Original albedo sampled; tack regions cloned from clean flank; packed linear vertex albedo'
    for p in ob.data.polygons:p.use_smooth=True
    return ob

def cattle():
    ob=import_model('r_ox');ob.name='Cattle | r_ox restored';ob['repair_profile']='cattle';a=coords(ob);original=a.copy();c=sample_colors(ob);x,y,z=original.T
    red=(c[:,0]>c[:,1]*1.48)&(c[:,0]>c[:,2]*1.5)&(c[:,0]>.25)
    blanket=smoothstep(-.89,-.78,x)*(1-smoothstep(.14,.25,x))*smoothstep(.90,1.02,z)
    girth=(1-smoothstep(.15,.23,np.abs(x+.03)))*smoothstep(.64,.78,z)*(1-smoothstep(1.65,1.8,z))
    diag=(1-smoothstep(.20,.29,np.abs(z-(1.67-1.4*x))))*smoothstep(-.02,.12,x)*(1-smoothstep(.73,.83,x))
    face=(x>.88)&(z<1.58)
    rear_seam=smoothstep(-1.04,-.99,x)*(1-smoothstep(-.87,-.82,x))*smoothstep(1.29,1.39,z)
    patch=np.maximum.reduce([blanket,girth,diag,face.astype(float),red.astype(float)*((x>-.85)&(z>.67)),rear_seam])
    c=clone_coat(original,c,patch,'cattle')
    c[(x>1.38)&(z<1.40)]=(.23,.15,.12)
    # Project protruding saddle, cloth, girth and chest tassels onto the source torso.
    center=1.235;rz=.525;ry=.43+.025*np.cos(x*3)
    theta=np.arctan2((z-center)/rz,y/ry);ty=ry*np.cos(theta);tz=center+rz*np.sin(theta)
    region=(x>-.79)&(x<.21)&(z>.70)
    strength=patch*np.where(region,1,0)
    a[:,1]=y*(1-strength)+ty*strength;a[:,2]=z*(1-strength)+tz*strength
    # Chest strap lies on the sloping pectoral surface; remove its raised profile.
    chest=(x>.16)&(x<.75)&(z>.65)&(z<1.72)
    w=np.minimum(1,diag+red.astype(float))*chest
    t=np.clip((x-.16)/.67,0,1);center=1.20+.30*t;rz=.62-.31*t;width=.40-.17*t
    theta=np.arctan2((z-center)/rz,y/width)
    a[:,1]=a[:,1]*(1-w)+(width*np.cos(theta))*w;a[:,2]=a[:,2]*(1-w)+(center+rz*np.sin(theta))*w
    underside=np.interp(x,[.79,1.,1.20,1.50],[1.17,1.24,1.24,1.18])
    leg_connect=(x>.10)&(x<.51)&(z<1.22)
    delete=((x>.79)&(z<underside))|((np.abs(x)<.14)&(z<.70))|((x>.62)&(x<.77)&(z<.84)&red)|((x>-.88)&(x<.84)&(z>.72)&~leg_connect)|((x>.94)&(x<1.06)&(z<1.40))
    face_width=np.interp(x,[.88,1.1,1.3,1.5],[.185,.165,.145,.13])
    delete|=(x>.88)&(z<1.54)&(np.abs(y)>face_width)
    delete|=(x>.88)&(z<1.55)
    remesh_color(ob,a,c,delete,.0085,3)
    ob['kind']='cattle';ob['tack_removed']='Saddle, blanket, girth, stirrups, bridle, reins, red tassels'
    obs=[ob,bristles(ob,'cattle',9000)];wet=mat('Moist cattle eyes and nostrils',(.004,.002,.001),.19)
    for s in (-1,1):
        hit,loc,nrm,index=ob.ray_cast(Vector((1.10,s*2,1.63)),Vector((0,-s,0)))
        if hit:obs.append(uv('Cattle moist eye',loc+Vector((0,s*.004,0)),(.024,.012,.018),wet))
        obs.append(uv('Cattle nostril',(1.472,s*.065,1.305),(.009,.024,.014),wet))
    return obs

def horse():
    ob=import_model('r_horse');ob.name='Horse | r_horse restored';ob['repair_profile']='horse';a=coords(ob);original=a.copy();c=sample_colors(ob);x,y,z=original.T
    red=(c[:,0]>c[:,1]*1.8)&(c[:,0]>c[:,2]*2)&(c[:,0]>.35)
    blanket=smoothstep(-.68,-.57,x)*(1-smoothstep(.16,.25,x))*smoothstep(.91,1.03,z)
    girth=np.maximum(1-smoothstep(.09,.16,np.abs(x+.42)),1-smoothstep(.08,.16,np.abs(x-.015)))*smoothstep(.87,1.02,z)*(1-smoothstep(1.72,1.82,z))
    chest=(1-smoothstep(.17,.26,np.abs(z-(1.76-.84*x))))*(x>.10)*(x<.75)
    bridle=((x>.86)&(x<1.05)&(z>1.68)&(z<2.28))|((x>1.0)&(z<2.04)&(z>1.77))
    pec=smoothstep(.12,.23,x)*(1-smoothstep(.61,.72,x))*smoothstep(.82,.94,z)*(1-smoothstep(1.41,1.56,z))
    patch=np.maximum.reduce([blanket,girth,chest,bridle.astype(float),red.astype(float)*((z<1.90)|(x>1)),pec])
    c=clone_coat(original,c,patch,'horse')
    center=1.37;rz=.445;ry=.335
    theta=np.arctan2((z-center)/rz,y/ry);ty=ry*np.cos(theta);tz=center+rz*np.sin(theta)
    region=(x>-.61)&(x<.22)&(z>.93);w=patch*region
    a[:,1]=y*(1-w)+ty*w;a[:,2]=z*(1-w)+tz*w
    w=chest*(x>.2);t=np.clip((x-.2)/.55,0,1);cc=1.42+.40*t;rr=.49-.26*t;ry=.30-.10*t
    theta=np.arctan2((z-cc)/rr,y/ry);a[:,1]=a[:,1]*(1-w)+ry*np.cos(theta)*w;a[:,2]=a[:,2]*(1-w)+(cc+rr*np.sin(theta))*w
    underside=np.interp(x,[.65,.80,.95,1.10,1.42],[1.47,1.78,1.98,1.80,1.60])
    leg_connect=(x>.12)&(x<.49)&(z<1.53)
    delete=((x>.75)&(z<underside))|((x>.49)&(x<.76)&(z<1.83))|((x>-.60)&(x<.53)&(z>.99)&(z<1.94)&~leg_connect)|((x>.88)&(x<1.04)&(z<2.1)&(abs(y)>.17))
    upper_leg=leg_connect*smoothstep(.70,1.19,z)
    a[:,1]=a[:,1]*(1-upper_leg)+(np.sign(y)*.19+(a[:,1]-np.sign(y)*.19)*.35)*upper_leg
    remesh_color(ob,a,c,delete,.0085,3);ob['kind']='horse';ob['tack_removed']='Saddle, blanket, girth, stirrups, reins, bridle and tassels'
    return [ob]

def ear(name,base,tip,width,m,inside):
    b=Vector(base);t=Vector(tip);s=1 if b.y>0 else -1
    mid=(b+t)*.5;mid.y+=s*width*.4
    vs=[b+Vector((-.06,0,0)),b+Vector((.07,0,0)),mid+Vector((width*.5,0,0)),t,mid-Vector((width*.5,0,0)),mid+Vector((0,-s*.045,0))]
    o=mesh(name,vs,[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)],m);o.data.materials.append(inside)
    for p in o.data.polygons:p.material_index=1
    crease=o.data.attributes.new('crease_edge','FLOAT','EDGE')
    for e in o.data.edges:crease.data[e.index].value=.72 if 3 in e.vertices else .12
    su=o.modifiers.new('Organic pointed ear','SUBSURF');su.levels=2
    so=o.modifiers.new('Ear skin thickness','SOLIDIFY');so.thickness=.012
    return o

def bristles(ob,kind,count=4500):
    rng=random.Random(413);a=coords(ob);normals=np.array([v.normal[:] for v in ob.data.vertices]);m=mat(kind+' fine guard hairs',(.016,.012,.010) if kind=='pig' else (.18,.07,.018),.75)
    cu=bpy.data.curves.new(kind+' short surface bristles','CURVE');cu.dimensions='3D';cu.bevel_depth=.00055 if kind=='pig' else .00055;cu.bevel_resolution=0;cu.resolution_u=1
    eligible=[i for i,p in enumerate(a) if p[2]>(.22 if kind=='pig' else .8) and p[0]<(.8 if kind=='pig' else .75) and normals[i,2]>-.5]
    for i in rng.sample(eligible,min(count,len(eligible))):
        p=Vector(a[i]);n=Vector(normals[i]);d=(n*.65+Vector((-.6,0,-.1))).normalized();length=rng.uniform(.010,.020) if kind=='pig' else rng.uniform(.006,.010)
        sp=cu.splines.new('POLY');sp.points.add(2)
        for pt,v in zip(sp.points,[p,p+d*length*.6,p+d*length+n*length*.1]):pt.co=(*v,1)
    o=bpy.data.objects.new(kind+' bristle coat',cu);bpy.context.collection.objects.link(o);cu.materials.append(m);return o

def pig():
    ob=import_model('r_rhino');ob.name='Native black pig | r_rhino sculpt';ob['repair_profile']='pig';a=coords(ob);o=a.copy();c=sample_colors(ob);x,y,z=o.T
    # Restore an unarmoured barrel, preserving the imported shoulder, rump and legs.
    theta=np.arctan2((z-1.03)/.54,y/.48);center=(x>-.94)&(x<.31)&(z>.46)
    a[center,1]=(.48*np.cos(theta))[center];a[center,2]=(1.03+.54*np.sin(theta))[center]
    leg_connect=((x<-.93)|((x>.17)&(x<.50)))&(z<.9)
    delete=((x>.92)&(z>1.22))|((x>.69)&(x<1.0)&(z>1.34))|((x>.59)&(x<.78)&(z<.73))|((x<-1.40)&(z<.8))|((x>-.99/.78)&(x<.55/.78)&(z>.48)&~leg_connect)
    # Broaden and shorten the snout; shorten lower limbs relative to the abdomen.
    a[:,0]*=.78;a[:,1]*=.84
    a[:,2]=np.where(a[:,2]<.42,a[:,2]*.56,.235+(a[:,2]-.42)*.69)
    head=x>.73
    a[head,0]=.57+(x[head]-.73)*.55
    a[head,2]=.69+(z[head]-1.10)*.60
    legs=z<.90
    cx=np.where(x<-.4,-.92,.24);cy=np.sign(y)*.235
    lw=(z<.90).astype(float)
    a[legs,0]=(a[:,0]*(1-lw)+(cx+(a[:,0]-cx)*.66)*lw)[legs];a[legs,1]=(a[:,1]*(1-lw)+(cy+(a[:,1]-cy)*.57)*lw)[legs]
    delete|=z<.13
    # Source rhino skin supplies subdued variation; a dark bristled coat replaces armour.
    lum=(c@np.array([.2126,.7152,.0722]));shade=.105+.075*lum
    c=np.stack([shade*.91,shade*.88,shade*.86],axis=1)
    remesh_color(ob,a,c,delete,.009,32)
    ob['kind']='pig';ob['modifications']='Rhino horns and tack removed; shortened legs and body; rounded snout, pointed ears, split hooves, curled tail, bristles'
    hide=mat('Black native pig skin',(.025,.021,.019),.68);inside=mat('Ear inner muted warm skin',(.075,.043,.038),.73);nose=mat('Moist dark pig snout',(.075,.044,.04),.36);black=mat('Nostrils',(.003,.002,.002),.42);eye=mat('Pig wet eyes',(.006,.004,.003),.15)
    obs=[ob]
    obs.append(uv('Oval pig nose pad',(1.015,0,.675),(.055,.135,.095),nose))
    for s in (-1,1):
        obs.append(uv('Pig nostril',(1.061,s*.059,.693),(.012,.025,.018),black))
        hit,loc,nrm,index=ob.ray_cast(Vector((.73,s*2,.86)),Vector((0,-s,0)))
        if hit:obs.append(uv('Pig eye',loc+Vector((0,s*.008,0)),(.025,.014,.022),eye))
        obs.append(ear('Upright pig ear',(.58,s*.16,.92),(.49,s*.25,1.20),.21,hide,inside))
    obs.append(curve('Curled pig tail',[(-1.06,0,.80),(-1.23,0,.86),(-1.27,0,.97),(-1.19,0,1.0),(-1.15,0,.92),(-1.22,0,.9)],.018,hide))
    aa=coords(ob)
    for fore in (False,True):
        for s in (-1,1):
            mask=(aa[:,2]<.15)&(aa[:,1]*s>0)&((aa[:,0]>-.4) if fore else (aa[:,0]<-.4))
            xx,yy=np.median(aa[mask,:2],axis=0)
            for dy in (-.035,.035):obs.append(uv('Pig split hoof',(xx,yy+dy,.048),(.084,.032,.045),black))
    obs.append(bristles(ob,'pig',9000));return obs

def chicken():
    ob=import_model('r_hawk');ob.name='Chicken | folded r_hawk';ob['repair_profile']='hen';a=coords(ob);o=a.copy();c=sample_colors(ob);x,y,z=o.T
    wing=(np.abs(y)>.19)&(z>.58)&((x<.23)|(np.abs(y)>.30));t=np.clip((np.abs(y)-.19)/1.31,0,1)
    a[wing,0]=(-.02-.66*t+(x-.08)*.50)[wing]
    a[wing,1]=(np.sign(y)*(.265+.085*np.sin(pi*t)))[wing]
    a[wing,2]=(.80+.25*(z-1.0)-.28*t)[wing]
    body=~wing
    a[body,0]=((x-.12)*1.55+.1)[body];a[body,1]=(y*1.36)[body]
    head=(z>1.01)&(np.abs(y)<.22)&(x>.11)
    a[head,0]+=.09;a[head,2]+=.12
    beak=(x>.385)&head
    a[beak,0]=.60+(x[beak]-.385)*.45;a[beak,2]=np.maximum(a[beak,2],1.14)
    tail=(z<.60)&(x<-.17)&(~wing)
    ttail=np.clip((.6-z)/.6,0,1)
    a[tail,0]=(-.29-.61*ttail)[tail];a[tail,1]=(y*.55)[tail];a[tail,2]=(.62+.53*ttail)[tail]
    yellow=(c[:,0]>.35)&(c[:,1]>.2)&(c[:,2]<c[:,1]*.60)
    delete=((z<.55)&(x>-.20)&(~tail))|((x>.32)&(z>.88))|tail
    shoulder=(x<.15)&(z>1.04)&(~wing)
    a[shoulder,2]=.94+(z[shoulder]-1.04)*.12
    lum=c@np.array([.2126,.7152,.0722]);value=.38+.68*lum
    c=np.stack([value*.56,value*.255,value*.095],axis=1)
    c[wing]*=np.array([.82,.72,.72]);c[tail]*=np.array([.29,.42,.40])
    c[beak]=(.62,.45,.13)
    # Preserve the imported eye positions, with small moist eyeball overlays later.
    remesh_color(ob,a,c,delete,.005,2);ob['kind']='hen';ob['modifications']='Hawk wings folded, torso broadened, beak shortened, tail raised/shortened, brown plumage, comb and wattles, yellow feet'
    comb=mat('Living red comb',(.43,.013,.012),.51);leg=mat('Ochre yellow shanks',(.49,.29,.055),.58);claw=mat('Horn claws',(.16,.12,.065),.5);eye=mat('Chicken eyes',(.009,.006,.004),.16)
    obs=[ob]
    beakmat=mat('Short yellow chicken beak',(.48,.29,.065),.45)
    obs.append(mesh('Short blunt chicken beak',[(.49,-.055,1.245),(.49,.055,1.245),(.49,-.045,1.175),(.49,.045,1.175),(.66,0,1.20)],[(0,1,4),(0,4,2),(1,3,4),(2,4,3),(0,2,3,1)],beakmat))
    # Comb is a continuous thin serrated flesh blade, never a row of separate balls.
    vs=[(.24,-.035,1.29),(.50,-.035,1.29),(.47,-.035,1.39),(.43,-.035,1.36),(.40,-.035,1.49),(.35,-.035,1.40),(.31,-.035,1.47),(.27,-.035,1.37)]
    cm=mesh('Serrated single comb',vs,[tuple(range(8))],comb);so=cm.modifiers.new('Comb thickness','SOLIDIFY');so.thickness=.055;be=cm.modifiers.new('Soft comb edges','BEVEL');be.width=.018;be.segments=3;obs.append(cm)
    for s in (-1,1):
        obs.append(uv('Chicken wattle',(.51,s*.055,1.055),(.060,.025,.095),comb))
        hit,loc,nrm,index=ob.ray_cast(Vector((.41,s*2,1.237)),Vector((0,-s,0)))
        if hit:obs.append(uv('Chicken eye',loc+Vector((0,s*.008,0)),(.025,.018,.024),eye))
        obs.append(curve('Yellow shank',[(.03,s*.16,.58),(.08,s*.16,.31),(.04,s*.17,.11)],.025,leg))
        for j in (-1,0,1):
            pts=[(.04,s*.17,.12),(.13,s*.17+j*.055,.06),(.29,s*.17+j*.09,.045)]
            obs.append(curve('Three forward toes',pts,.012,leg));obs.append(curve('Toe claw',[pts[-1],(.33,s*.17+j*.09,.03)],.008,claw))
        obs.append(curve('Rear toe',[(.04,s*.17,.12),(-.07,s*.17,.045),(-.15,s*.17,.035)],.012,leg))
        for k in range(7):obs.append(curve('Shank scales',[(.066,s*.17-.018,.16+k*.023),(.074,s*.17,.165+k*.023),(.066,s*.17+.018,.16+k*.023)],.0025,claw))
    # Overlapping coverts follow the already folded imported wing surface.
    from v413_small import noise_skin
    plumage=[]
    for j in range(4):
        fm=mat('Chestnut feather '+str(j),(.13+j*.018,.043+j*.008,.013+j*.003),.73);noise_skin(fm,240,.22,.002);plumage.append(fm)
    tailmat=mat('Dark iridescent chicken tail',(.016,.028,.022),.48)
    def feather(name,start,end,width,side,m,arch=.012):
        start=Vector(start);end=Vector(end);direction=(end-start).normalized();across=Vector((-direction.z,0,direction.x));vs=[];fs=[]
        for i in range(9):
            t=i/8;p=start.lerp(end,t);p.y+=side*arch*sin(pi*t);ww=width*sin(pi*t)**.7
            vs.extend([p-across*ww,p+Vector((0,side*.008*sin(pi*t),0)),p+across*ww])
            if i:
                k=(i-1)*3;fs.extend([(k,k+3,k+4,k+1),(k+1,k+4,k+5,k+2)])
        return mesh(name,vs,fs,m)
    for s in (-1,1):
        for j in range(6):
            for k in range(7):
                xx=-.43+k*.095+(j%2)*.035;zz=.54+j*.06
                hit,p,nrm,idx=ob.ray_cast(Vector((xx,s*2,zz)),Vector((0,-s,0)))
                if hit:
                    p.y+=s*.004;end=p+Vector((-.087,0,-.085));obs.append(feather('Layered imported-wing covert',p,end,.025,s,plumage[(j+k)%4],.006))
        for j in range(4):
            for k in range(3):
                xx=.20+k*.055;zz=.89+j*.064
                hit,p,nrm,idx=ob.ray_cast(Vector((xx,s*2,zz)),Vector((0,-s,0)))
                if hit:p.y+=s*.009;obs.append(feather('Neck hackle',p,p+Vector((-.035,0,-.095)),.017,s,plumage[3]))
    for j in range(7):
        yy=(j-3)*.055;obs.append(feather('Short curved tail feather',(-.36,yy,.72),(-.83-abs(j-3)*.015,yy*.8,1.06-abs(j-3)*.025),.045,1,tailmat,.02))
    return obs

BUILDERS={'cattle':cattle,'horse':horse,'pig':pig,'hen':chicken}
