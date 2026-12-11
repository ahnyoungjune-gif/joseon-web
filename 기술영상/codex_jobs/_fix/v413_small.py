from v413_common import *

def loft(name,rings,m,sides=40):
    vs=[];fs=[]
    for x,y,z,ry,rz in rings:
        vs.extend((x,y+ry*cos(2*pi*k/sides),z+rz*sin(2*pi*k/sides)) for k in range(sides))
    for j in range(len(rings)-1):
        for k in range(sides):a=j*sides+k;b=j*sides+(k+1)%sides;fs.append((a,b,b+sides,a+sides))
    fs.extend([tuple(reversed(range(sides))),tuple((len(rings)-1)*sides+k for k in range(sides))]);return mesh(name,vs,fs,m)

def noise_skin(m,scale=70,strength=.1,distance=.008):
    nt=m.node_tree;b=nt.nodes.get('Principled BSDF');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=3
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=strength;bump.inputs['Distance'].default_value=distance
    nt.links.new(n.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],b.inputs['Normal'])

def silkworm():
    skin=mat('Soft ivory larval cuticle',(.67,.65,.48),.6);skin.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value=.14;noise_skin(skin,160,.13,.006)
    head=mat('Pale brown head capsule',(.26,.14,.055),.48);dots=mat('Larval spiracles',(.13,.095,.05),.65);leg=mat('Proleg tips',(.41,.30,.17),.65)
    rings=[]
    for j in range(221):
        t=j/220;x=-.9+1.8*t;r=.105*(.48+.52*sin(pi*t)**.25);r*=.88+.12*cos(2*pi*t*11)
        rings.append((x,.035*sin(t*4),.15+.032*sin(t*pi),r,r*.93))
    obs=[loft('Continuous eleven-segment silkworm skin',rings,skin)]
    obs.append(uv('Silkworm head capsule',(.91,-.026,.15),(.068,.064,.057),head))
    for s in (-1,1):
        for i in range(8):
            x=-.60+i*.18;obs.append(uv('Lateral spiracle',(x,s*.102,.18),(.006,.003,.004),dots))
        for x in (.51,.66,.79):obs.append(curve('Three paired thoracic legs',[(x,s*.06,.11),(x+.035,s*.105,.065),(x+.06,s*.11,.025)],.013,leg))
        for x in (-.56,-.37,-.18,.01,-.80):obs.append(uv('Abdominal or anal proleg',(x,s*.072,.067),(.027,.026,.037),skin))
        for j in range(6):obs.append(uv('Tiny larval stemma',(.95,s*(.064+j*.002),.18+j*.004),(.004,.004,.004),dots))
    obs.append(curve('Short posterior horn',[(-.65,0,.235),(-.69,0,.285),(-.71,0,.28)],.009,skin))
    green=mat('Mulberry leaf',(.10,.23,.022),.72);vein=mat('Leaf veins',(.22,.32,.075),.82)
    vs=[(-1.1,-.2,.005),(1.15,-.2,.005)];fs=[]
    for i in range(41):
        t=i/40;xx=-1.1+2.25*t;w=.46*sin(pi*t)**.75*(1+.045*(-1)**i)
        vs.extend([(xx,-.2-w,.015),(xx,-.2,.035),(xx,-.2+w,.015)])
        if i:
            b=2+(i-1)*3;fs.extend([(b,b+3,b+4,b+1),(b+1,b+4,b+5,b+2)])
    obs.append(mesh('Serrated mulberry leaf',vs,fs,green));obs.append(curve('Leaf midrib',[(-1.1,-.2,.04),(0,-.2,.04),(1.15,-.2,.04)],.008,vein))
    for i in range(1,8):
        x=-.95+i*.25
        for s in (-1,1):obs.append(curve('Leaf side vein',[(x,-.2,.036),(x+.18,-.2+s*.27,.023)],.003,vein))
    return obs

def wing_membrane(name,root,tip,width,material,veinmat):
    root=Vector(root);tip=Vector(tip);d=tip-root;side=Vector((-d.y,d.x,0)).normalized();vs=[root];N=32
    for i in range(N):
        t=i/(N-1);vs.append(root+d*t+side*(width*sin(pi*t)))
    for i in range(N):
        t=1-i/(N-1);vs.append(root+d*t-side*(width*.6*sin(pi*t)))
    ob=mesh(name,vs,[tuple(range(1,len(vs)))],material);obs=[ob]
    obs.append(curve(name+' leading vein',[root,root+d*.5+side*width*.8,tip],.003,veinmat))
    obs.append(curve(name+' median vein',[root,root+d*.56,tip],.002,veinmat))
    for t in (.32,.52,.72):obs.append(curve(name+' cross vein',[root+d*t-side*width*.45*sin(pi*t),root+d*t+side*width*.90*sin(pi*t)],.0015,veinmat))
    return obs

def bee():
    amber=mat('Honeybee abdomen amber',(.17,.075,.012),.61);dark=mat('Honeybee chitin',(.012,.008,.004),.52);fur=mat('Golden thorax hairs',(.095,.055,.014),.79);eye=mat('Compound eye',(.004,.006,.006),.30)
    # Continuous tapered abdomen with anatomically transverse dark bands.
    rings=[]
    for j in range(100):
        t=j/99;rad=.19*sin(pi*t)**.68;rings.append((-.65+.77*t,0,.44,rad,rad*.88))
    abdomen=loft('Tapered bee abdomen',rings,amber);abdomen.data.materials.append(dark)
    for p in abdomen.data.polygons:
        xx=p.center.x
        if int((xx+.65)*15)%3==0:p.material_index=1
    obs=[abdomen,uv('Fuzzy bee thorax',(.13,0,.46),(.21,.19,.19),fur),uv('Bee head',(.41,0,.47),(.14,.16,.14),dark)]
    for s in (-1,1):
        obs.append(uv('Large compound eye',(.45,s*.13,.50),(.085,.044,.10),eye))
        ant=curve('Elbowed bee antenna',[(.45,s*.07,.57),(.55,s*.11,.70),(.66,s*.18,.73)],.007,dark);ant.data.splines[0].bezier_points[-1].radius=.35;obs.append(ant)
        for j,x in enumerate((-.04,.13,.28)):
            pts=[(x,s*.11,.40),(x-.07,s*(.28+j*.025),.25),(x+.03,s*(.38+j*.015),.09),(x+.15,s*(.40+j*.015),.06)]
            lg=curve('Jointed honeybee leg',pts,.007 if j!=0 else .010,dark);lg.data.splines[0].bezier_points[-1].radius=.25;obs.append(lg)
        wing=mat('Translucent bee wing '+str(s),(.62,.73,.73),.23);b=wing.node_tree.nodes.get('Principled BSDF');b.inputs['Transmission Weight'].default_value=.65;b.inputs['Alpha'].default_value=.32;wing.surface_render_method='DITHERED'
        obs+=wing_membrane('Forewing',(.13,s*.10,.60),(-.29,s*.82,.69),.16,wing,dark)
        obs+=wing_membrane('Hindwing',(.02,s*.09,.59),(-.49,s*.58,.63),.105,wing,dark)
    rr=random.Random(231);cu=bpy.data.curves.new('Bee thorax microfur','CURVE');cu.dimensions='3D';cu.bevel_depth=.00065;cu.bevel_resolution=0
    for i in range(2400):
        az=rr.uniform(0,2*pi);zz=rr.uniform(-1,1);n=Vector((math.sqrt(1-zz*zz)*cos(az),math.sqrt(1-zz*zz)*sin(az),zz));p=Vector((.13,0,.46))+Vector((n.x*.21,n.y*.19,n.z*.19));sp=cu.splines.new('POLY');sp.points.add(1)
        sp.points[0].co=(*p,1);sp.points[1].co=(*(p+n*rr.uniform(.013,.026)),1)
    o=bpy.data.objects.new('Bee thorax golden fuzz',cu);bpy.context.collection.objects.link(o);cu.materials.append(fur);obs.append(o);return obs

def fish():
    silver=mat('Fish iridescent scales',(.28,.40,.43),.33);silver.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.5;noise_skin(silver,220,.2,.003)
    dark=mat('Fish dark eye',(.002,.006,.007),.12);iris=mat('Silver fish iris',(.40,.43,.25),.25);gill=mat('Gill crease',(.035,.065,.067),.5);fin=mat('Translucent fin membrane',(.22,.31,.29),.49);fin.node_tree.nodes.get('Principled BSDF').inputs['Transmission Weight'].default_value=.25
    rings=[]
    for j in range(120):
        t=j/119;x=-.9+1.8*t;r=.29*sin(pi*t)**.77*(.68+.5*t);rings.append((x,0,.65,r*.42,r))
    body=loft('Streamlined fish body',rings,silver);obs=[body]
    # A gentle silver belly / dark dorsal gradient is stored on the mesh.
    a=np.empty(len(body.data.vertices)*3,dtype=np.float32);body.data.vertices.foreach_get('co',a);a=a.reshape(-1,3);cols=np.ones((len(a),4),np.float32);t=np.clip((a[:,2]-.38)/.55,0,1)
    cols[:,:3]=(1-t[:,None])*np.array([.51,.56,.49])+t[:,None]*np.array([.025,.065,.08]);attr=body.data.color_attributes.new(name='Fish dorsal gradient',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',cols.ravel());vc=silver.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name=attr.name;silver.node_tree.links.new(vc.outputs['Color'],silver.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    def fan(name,root,tips):
        vs=[root,*tips];o=mesh(name,vs,[(0,j,j+1) for j in range(1,len(vs)-1)],fin);obs.append(o)
        for p in tips:obs.append(curve(name+' ray',[root,p],.0018,gill))
    fan('Forked caudal fin',(-.83,0,.65),[(-1.25,0,.98),(-1.16,0,.83),(-1.06,0,.65),(-1.16,0,.47),(-1.25,0,.32)])
    fan('Dorsal fin',(-.3,0,.88),[(.37,0,.93),(.29,0,1.12),(.12,0,1.11),(-.06,0,1.08),(-.27,0,1.0),(-.43,0,.85)])
    fan('Anal fin',(-.35,0,.46),[(-.05,0,.40),(-.22,0,.27),(-.49,0,.37)])
    for s in (-1,1):
        obs.append(uv('Fish eye iris',(.61,s*.087,.73),(.072,.023,.070),iris));obs.append(uv('Fish eye pupil',(.63,s*.106,.73),(.043,.012,.045),dark))
        obs.append(curve('Curved gill cover',[(.43,s*.077,.85),(.33,s*.121,.69),(.42,s*.085,.49)],.003,gill))
        fan('Pectoral fin',(.30,s*.12,.63),[(.02,s*.28,.48),(-.20,s*.28,.48),(-.03,s*.16,.64)])
        fan('Pelvic fin',(.12,s*.07,.42),[(-.02,s*.19,.30),(-.18,s*.12,.40)])
        obs.append(curve('Lateral line',[(-.68,s*.08,.66),(-.2,s*.115,.67),(.25,s*.12,.68),(.4,s*.1,.69)],.003,gill))
        # Short scale crescents, kept shallow to avoid a plated toy appearance.
        for ix in range(22):
            xx=-.69+ix*.047;tt=(xx+.9)/1.8;rad=.29*sin(pi*tt)**.77*(.68+.5*tt)
            for iz in range(-4,5):
                zz=iz*rad/5;yy=s*rad*.42*math.sqrt(max(.01,1-(zz/rad)**2));obs.append(curve('Scale crescent',[(xx+.012,yy,.65+zz-.018),(xx,yy+s*.001,.65+zz),(xx+.012,yy,.65+zz+.018)],.00055,gill))
    obs.append(curve('Small fish mouth',[(.86,-.028,.65),(.885,0,.642),(.86,.028,.65)],.006,gill));return obs

SMALL_BUILDERS={'silkworm':silkworm,'bee':bee,'fish':fish}
