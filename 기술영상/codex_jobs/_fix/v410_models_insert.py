# Additional v4.10 subjects. Geometry only: no downloaded assets or human figures.
def v410_label(body,p=(0,-.65,1.0),size=.23):
    o=txt(body,p,size,ink);o.rotation_euler.x=pi/2
    return o

def v410_block(p=(0,0,0),floors=3,s=1,material=None):
    x,y,z=p;m=material or white
    box('Masonry building',(x,y,z+floors*.4*s),(2*s,1.5*s,floors*.8*s),m)
    box('Flat roof parapet',(x,y,z+floors*.8*s+.06*s),(2.15*s,1.65*s,.13*s),stone)
    for f in range(floors):
        for c in range(3):box('Glazed facade window',(x+(-.65+c*.65)*s,y-.76*s,z+(.45+f*.8)*s),(.4*s,.025*s,.4*s),blue,.008)
    box('Entrance',(x,y-.78*s,z+.32*s),(.4*s,.03*s,.6*s),darkwood)

def v410_roof(z=2,thatch=False):
    m=gold if thatch else iron
    mesh('Pitched roof surface',[(-2,-1.5,z),(2,-1.5,z),(2,1.5,z),(-2,1.5,z),(0,-1.5,z+.85),(0,1.5,z+.85)],[(0,4,5,3),(4,1,2,5)],m)
    for i in range(19):
        y=-1.45+i*.16
        for side in (-1,1):
            pts=[(side*t*2,y,z+.85*(1-t)+.06*sin(t*pi)) for t in [j/12 for j in range(13)]]
            line('Tied straw course' if thatch else 'Curved ceramic roof tile',pts,.035 if thatch else .045,rope if thatch else stone)
    rod('Roof ridge',(0,-1.6,z+.9),(0,1.6,z+.9),.07,darkwood)

def v410_room():
    box('Room floor',(0,0,.12),(4.4,3.1,.2),wood)
    box('Rear wall',(0,1.5,1.4),(4.4,.14,2.6),white)
    box('Side wall',(2.15,.4,1.4),(.13,2.2,2.6),paper)
    box('Rear window',(0,1.4,1.65),(1.5,.03,1.1),blue)
    for x in (-.8,0,.8):box('Window mullion',(x,1.36,1.65),(.05,.04,1.18),wood)
    box('Low living table',(-.8,-.2,.52),(1.2,.8,.12),wood)
    for x in (-1.25,-.35):box('Table foot',(x,-.2,.32),(.1,.55,.35),wood)
    jar((-.8,-.15,.59),.18,white)

def v410_pipe(name,pts,r=.065,m=None):
    return line(name,pts,r,m or iron)

def model_v410_arch(kind,stage):
    ident=cfg['id'];s=stage
    if ident=='arch_1_0':
        box('Cutaway stone foundation',(0,0,.18),(4,2.7,.35),stone)
        for y in (-.8,0,.8):
            box('Hot air flue',(0,y,.4),(3.8,.35,.25),ink)
            for x in (-1.2,0,1.2):box('Gudeul stone',(x,y,.6),(1.05,.65,.12),stone)
            line('Amber heat in flue',[(-1.9,y,.47),(0,y,.47),(1.9,y,.47)],.045,glow)
        box('Hearth',(-1.8,-1.15,.4),(.7,.55,.5),clay)
        flame((-1.8,-1.45,.38),.4);point((-1.8,-1.1,.7),45)
        rod('Smoke chimney',(1.9,.9,.3),(1.9,.9,2),.13,stone)
        if s==2:
            box('Warm paper floor',(0,.3,.75),(3.4,1.8,.08),paper)
            box('Folded bedding',(.7,.7,.9),(1.3,.8,.17),blue,.07)
    elif ident in ('arch_1_1','arch_1_2','arch_2_0','arch_2_1','arch_3_0','arch_3_1'):
        if ident in ('arch_1_2','arch_3_0') and s<2:
            if s==0:
                bench()
                for i in range(8):
                    x=-1.5+(i%4);y=-.4+(i//4)*.8
                    box('Clay brick mould',(x,y,.85),(.8,.55,.2),wood)
                    if ident=='arch_1_2':rod('Unfired curved tile',(x-.3,y,.99),(x+.3,y,.99),.16,clay)
                    else:box('Unfired brick',(x,y,.99),(.68,.4,.13),clay)
            else:
                model_chem('kiln',s)
                for i in range(7):box('Fired terracotta bricks',(-1.5+i*.5,-1,.4),(.45,.7,.25),clay)
            return (0,0,1.2),2.7
        if ident=='arch_2_1' and s==0:
            bench();vessel((-1,0,.74),.7,white)
            box('Lime and sand',(1,0,.8),(1.3,.9,.12),paper)
            rod('Plaster trowel',(0,-.8,.8),(0,.2,.8),.035,wood)
            box('Steel trowel blade',(0,.3,.82),(.5,.6,.03),iron)
            return (0,0,1),2.3
        if ident=='arch_1_1' and s==0:
            for i in range(5):
                x=-1.5+i*.75
                for j in range(8):rod('Rice straw bundle',(x+j*.018,-1,.2),(x+j*.018,1.2,.3),.025,gold)
                ring('Straw binding',(x+.05,0,.25),.16,.014,rope,(pi/2,0,0))
            return (0,0,.5),2.5
        two=ident=='arch_3_1';h=2.7 if two else 1.9
        for x in (-1.5,0,1.5):
            for y in (-1,1):
                rod('Timber column',(x,y,0),(x,y,h),.085,wood)
                box('Mortise tenon cap',(x,y,h),(.36,.27,.22),darkwood)
        for z in ([1.35,h] if two else [h]):
            for y in (-1,1):rod('Longitudinal beam',(-1.8,y,z),(1.8,y,z),.10,darkwood)
        if ident=='arch_2_0' and s==0:
            box('Exploded mortise beam',(0,-.1,1.1),(2.7,.28,.3),wood)
            box('Tenon projection',(1.55,-.1,1.1),(.4,.15,.15),darkwood)
        elif ident=='arch_3_0':
            for row in range(6):
                for i in range(8):box('Bonded fired brick',(-1.7+i*.46+(row%2)*.17,0,.16+row*.26),(.43,.6,.23),clay)
        elif ident=='arch_2_1':
            box('Lime plaster finish',(0,.8,1),(3.6,.15,1.8),white)
            for x in (-1.6,-.8,0,.8,1.6):rod('Exposed bamboo lath',(x,-.3,.2),(x,-.3,1.6),.017,wood)
        elif ident!='arch_2_0' or s==2:
            box('Traditional wall',(0,1,1),(3,.08,1.7),paper)
        if two:
            box('Upper pavilion floor',(0,0,1.35),(3.5,2.6,.15),wood)
            for i in range(9):box('Exterior staircase step',(-1.8,-1.65+i*.18,.08+i*.15),(.7,.22,.13),stone)
            for x in (-1.7,1.7):rod('Upper balcony railing',(x,-1.2,1.9),(x,1.2,1.9),.035,wood)
        if not (ident=='arch_2_0' and s<2):v410_roof(h+.12,ident=='arch_1_1')
        return (0,0,1.35),3.5 if two else 3
    elif ident in ('arch_2_2','arch_4_2','arch_5_2'):
        indoor=ident!='arch_2_2';m=white if indoor else wood
        box('Bathroom tiled floor',(0,0,.07),(3.8,2.8,.12),stone)
        lathe('Toilet bowl',[(.3,0),(.32,.45),(.62,.65),(.7,.85),(.62,.87),(.4,.55),(.3,.05)],m,(0,0,.1))
        ring('Toilet seat',(0,0,.98),.55,.07,white if indoor else wood)
        if indoor:
            box('Water cistern',(0,.7,1.05),(1,.4,.8),white,.09)
            v410_pipe('Waste trap',[(0,0,.3),(0,-.4,.3),(.6,-.4,.1),(1.4,-.4,.1)],.10)
            uv('Flush button',(.3,.46,1.25),(.06,.04,.04),brass)
        else:
            box('Lined waste pit',(0,0,-.15),(1.5,1.5,.4),darkwood)
            for x in (-1.4,1.4):rod('Privy post',(x,1,0),(x,1,2),.07,wood)
            box('Ventilated rear screen',(0,1.1,1.2),(2.8,.1,1.5),wood)
            box('Privy roof',(0,.3,2.1),(3.3,2.5,.13),darkwood)
        if s>0:v410_pipe('Water and sewer connection',[(-1.5,.8,.1),(-1.5,-.7,.1),(1.5,-.7,.1)],.08,blue)
        if s==2:jar((1.2,.7,.15),.4,white)
    elif ident=='arch_3_2' or ident=='arch_5_1':
        waterworks=ident=='arch_5_1'
        for x in (-1,1):box('Drain masonry wall',(x,0,.4),(.35,3.5,.8),stone)
        box('Running water',(0,0,.12),(1.6,3.5,.045),water)
        for i in range(8):
            q=uv('Water flow glint',(.4*sin(i*2),-1.4+i*.4,.17),(.12,.05,.02),white)
            move(q,tuple(q.location),tuple(q.location+Vector((0,.3,0))),37,cfg['title_frame']-1)
        if waterworks:
            v410_pipe('Pressurized supply main',[(-1.6,-1,.5),(-1.6,1,.5),(1,1,.5),(1,1,1.6)],.14,blue)
            if s==0:
                for x in (-.8,.8):cyl('Water filter tank',(x,.4,1.1),.5,1.7,white)
            if s==2:
                v410_pipe('Domestic tap',[(0,0,.2),(0,0,1.3),(0,-.5,1.3)],.065,brass)
                rod('Tap water stream',(0,-.5,1.28),(0,-.5,.4),.025,water);plate((0,-.5,.3),.6)
        else:
            for i in range(9):box('Drain cover slab',(-.05,-1.6+i*.4,.85),(1.9,.3,.08),stone)
    elif ident=='arch_4_1' or (ident=='arch_7_2' and s<2):
        for x in (-1.5,0,1.5):box('Window frame',(x,0,1.3),(.09,.25,2.5),wood)
        for z in (.1,1.3,2.55):box('Window crosspiece',(0,0,z),(3.1,.25,.09),wood)
        for x in (-.75,.75):
            for y in ((-.08,.08) if ident=='arch_7_2' else (0,)):box('Transparent glazing',(x,y,1.3),(1.35,.02,2.3),glass,.004)
        if ident=='arch_7_2':
            for i,m in enumerate((stone,paper,gold,white)):box('Insulation cutaway layer',(1.9+i*.15,.5,1.2),(.12,1.4,2.2),m)
            for j in range(7):line('Heat retained in wall',[(-1.2+j*.4,-.5,.6),(-1.2+j*.4,-.5,1.9)],.015,glow)
    elif ident in ('arch_5_0','arch_6_1','arch_7_1'):
        if ident=='arch_5_0':
            cyl('Coal briquette',(0,0,.8),.65,1.3,ink)
            for x in (-.35,0,.35):
                for y in (-.35,0,.35):cyl('Briquette ventilation hole',(x,y,1.46),.075,.01,stone)
            if s>0:
                cyl('Briquette stove',(0,0,.6),.82,.9,iron)
                ring('Stove heat',(0,0,1.08),.55,.045,glow);point((0,-.4,1),35)
                v410_pipe('Stove exhaust',[(.7,0,.8),(1.3,0,.8),(1.3,0,2.5)],.1)
        elif ident=='arch_6_1':
            box('Domestic boiler',(-1.2,.5,1.4),(1.2,.55,1.9),white)
            cyl('Boiler pressure gauge',(-1.2,.2,1.7),.14,.05,brass).rotation_euler.x=pi/2
            for i in range(6):v410_pipe('Underfloor heating loop',[(-.6+i*.35,-1,.2),(-.6+i*.35,1,.2),(-.4+i*.35,1,.2),(-.4+i*.35,-1,.2)],.035,red)
        else:
            box('Heat pump outdoor unit',(0,0,.8),(2.8,1.1,1.4),white)
            ring('Fan housing',(-.6,-.57,.85),.48,.045,iron,(pi/2,0,0))
            for i in range(5):
                a=i*2*pi/5;rod('Heat pump fan blade',(-.6,-.6,.85),(-.6+.4*cos(a),-.6,.85+.4*sin(a)),.04,iron)
            for i in range(9):box('Heat exchanger fin',(.6+i*.065,-.56,.8),(.02,.025,1),iron)
            v410_pipe('Refrigerant circuit',[(-1,0,1.5),(-1,0,2),(1.4,0,2),(1.4,0,.2)],.045,brass)
        if s==2:
            box('Warm room floor',(0,1.8,.25),(3.8,1,.12),wood)
            box('Radiator rear wall',(0,2.3,1.2),(3.8,.1,1.8),white)
    elif ident=='arch_6_2':
        for x in (-1,1):rod('Elevator guide rail',(x,.5,0),(x,.5,3),.045,iron)
        box('Elevator cabin floor',(0,0,.3),(1.8,1.5,.12),iron)
        for x in (-.9,.9):box('Elevator cabin wall',(x,0,1.25),(.06,1.5,1.9),white)
        box('Elevator rear mirror',(0,.7,1.3),(1.7,.04,1.7),glass)
        for x in (-.45,.45):
            door=box('Sliding lift door',(x,-.77,1.25),(.88,.04,1.9),iron)
            move(door,tuple(door.location),(x*1.85,-.77,1.25),37,cfg['title_frame']-1)
        ring('Traction sheave',(0,.3,2.7),.4,.07,iron,(pi/2,0,0))
        for x in (-.4,.4):rod('Suspension cable',(x,.3,1.9),(x,.3,2.7),.015,rope)
        box('Counterweight',(1.4,.3,1.6),(.4,.6,1),stone)
    elif ident in ('arch_8_0','arch_8_1'):
        if ident=='arch_8_0':
            v410_room()
            box('Smart home control tablet',(.6,-.8,1),(.9,.1,.65),ink)
            box('Control screen',(.6,-.86,1),(.8,.02,.55),coolglow)
            for i in range(3):box('Home control icon',(.35+i*.25,-.88,1),(.13,.01,.16),(gold,red,blue)[i])
            for x in (-1.4,1.4):uv('Automated ceiling light',(x,.8,2.5),(.18,.18,.07),glow)
            line('Connected home circuit',[(-1.4,.8,2.2),(.6,.8,2.2),(.6,-.8,1.4),(1.4,.8,2.2)],.012,coolglow)
        else:
            v410_block((-.4,.2,0),2,.95)
            for i in range(5):
                panel=box('Rooftop photovoltaic panel',(-1.2+i*.4,.2,1.85),(.36,1.2,.035),blue);panel.rotation_euler.x=.18
                for j in range(4):box('Solar cell grid',(-1.2+i*.4,-.25+j*.3,1.9),(.34,.01,.01),brass)
            cyl('Rainwater cistern',(1.5,.7,.6),.4,1.1,green)
            v410_pipe('Rainwater downpipe',[(.9,.8,1.7),(1.6,.8,1.7),(1.6,.8,.7)],.04,blue)
            for i in range(5):plant_at((-1.5+i*.65,-1.15,.1),.4,'plant')
    elif ident=='arch_8_2':
        for i in range(3):
            x=-1.4+i*1.4;z=.1 if i<2 else 1.3
            before=set(bpy.data.objects)
            v410_block((x,0,z),1,.65)
            root=empty('Transportable room module')
            for o in set(bpy.data.objects)-before-{root}:
                if o.parent is None:o.parent=root
            if i==2:move(root,(0,0,.8),(0,0,0),37,cfg['title_frame']-1)
        for x in (-2.2,2.2):rod('Assembly crane mast',(x,1.2,0),(x,1.2,3.1),.05,iron)
        rod('Module lifting beam',(-2.2,1.2,3.1),(2.2,1.2,3.1),.07,iron)
    elif ident in ('arch_4_0','arch_6_0','arch_7_0','arch_7_2','adm_8_3'):
        floors=6 if ident=='arch_7_0' else 4 if ident in ('arch_6_0','adm_8_3') else 2
        count=3 if s==2 else 1
        for i in range(count):v410_block(((-1+i)*1.8 if count==3 else 0,.4 if i%2 else 0,0),floors,.65 if count==3 else .9,stone if ident=='arch_4_0' else white)
        if ident=='arch_7_0' and s==0:
            for x in (-1.2,1.2):
                for z in range(6):rod('Exposed steel frame',(x,-1,z*.65),(x,-1,(z+1)*.65),.04,iron)
            return (0,0,2),3.8
        if ident=='adm_8_3' and s==1:
            ring('Public housing key ring',(-1.6,-1,.7),.18,.035,brass)
            rod('Housing key',(-1.6,-1,.7),(-1.1,-1,.7),.045,brass)
        return (0,0,floors*.35),3.7 if floors>=4 else 3
    elif ident=='arch_6_3':
        for level in range(3 if s==1 else 1):
            z=.1+level*.95;box('Parking deck',(0,0,z),(5,3.5,.15),stone)
            for x in (-2.3,2.3):box('Parking column',(x,.7,z+.45),(.18,.18,.9),stone)
            for i in range(5):
                x=-1.8+i*.9
                for y in (-.8,.8):box('Parking bay line',(x,y,z+.09),(.025,1.1,.01),white)
                if i%2==0:
                    box('Parked car',(x,0,z+.35),(.7,1.2,.4),blue if i==0 else red,.09)
                    box('Parked car roof',(x,.05,z+.62),(.58,.6,.2),glass,.07)
        box('Parking entrance sign',(1.5,-1.2,1.3),(.7,.06,.7),blue)
        v410_label('P',(1.5,-1.24,1.3),.5)
    elif ident in ('arch_7_3','eng_7_3'):
        if ident=='eng_7_3':
            model_structure('railway',s)
            box('Subway platform',(1.6,0,.55),(1.3,5,.9),stone)
            box('Yellow tactile strip',(1.0,0,1.02),(.14,4.8,.02),gold)
            for y in (-1.5,0,1.5):
                rod('Platform column',(2,y,1),(2,y,2.8),.07,iron)
            box('Station name board',(1.8,.9,2.2),(1.3,.05,.4),white);v410_label('서울역',(1.8,.86,2.2),.23)
            if s==1:model_electronic('signal',s)
        else:
            model_vehicle('airplane',s)
            box('Runway',(0,0,.02),(6.5,5,.05),stone)
            for i in range(7):box('Runway center mark',(0,-2+i*.7,.06),(.06,.35,.01),white)
            v410_block((2.3,1.3,0),3,.45)
            rod('Control tower',(2.3,1.3,0),(2.3,1.3,2.4),.14,stone)
            box('Glazed control room',(2.3,1.3,2.5),(.9,.7,.55),glass)
        return (0,0,1.1),3.7
    else:raise RuntimeError('No architecture model '+ident)
    return (0,0,1.1),2.7

def v410_passport(p=(0,0,.85)):
    x,y,z=p
    box('Passport cover',(x,y,z),(.85,1.2,.09),blue)
    txt('여권',(x,y,z+.055),.23,brass)
    ring('Passport emblem',(x,y-.25,z+.055),.14,.015,brass)

def v410_flag(p=(0,0,0),command=False):
    x,y,z=p;rod('Flagpole',(x,y,z),(x,y,z+2.8),.035,iron)
    verts=[];faces=[]
    for j in range(9):
        for i in range(17):
            u=i/16;v=j/8;verts.append((x+u*1.6,y+.09*sin(u*8+v*3),z+2.5-v))
    for j in range(8):
        for i in range(16):a=j*17+i;faces.append((a,a+1,a+18,a+17))
    flag=mesh('Wind rippled command flag' if command else 'Wind rippled Taegeuk flag',verts,faces,red if command else white)
    # Subtle cloth movement; emblem remains part of the same inanimate flag set.
    rotate(flag,(0,0,-.02),(0,0,.035),37,cfg['title_frame']-1)
    if command:v410_label('帥',(x+.8,y-.13,z+2),.5)
    else:
        for m,start in ((red,0),(blue,pi)):
            vs=[(x+.8,y-.14,z+2)]+[(x+.8+.26*cos(start+k*pi/24),y-.14,z+2+.26*sin(start+k*pi/24)) for k in range(25)]
            mesh('Taegeuk semicircle',vs,[tuple(range(26))],m)
        for side in (-1,1):
            for j in range(3):box('Flag trigram',(x+.8+side*.53,y-.14,z+2-.12+j*.12),(.21,.015,.045),ink,.002)

def v410_robot_arm(p=(0,0,0)):
    x,y,z=p;cyl('Robot pedestal',(x,y,z+.3),.45,.5,iron)
    root=empty('Industrial robot rotating assembly',(x,y,z+.6))
    for name,a,b,r,m in [('Upper arm',(0,0,0),(.4,0,.85),.13,gold),('Robot forearm',(.4,0,.85),(1.15,0,1.1),.11,gold),('Tool wrist',(1.15,0,1.1),(1.3,0,.9),.09,iron)]:rod(name,a,b,r,m).parent=root
    for p2 in ((0,0,0),(.4,0,.85),(1.15,0,1.1)):uv('Robot servo joint',p2,(.16,)*3,iron).parent=root
    for side in (-1,1):rod('Robot gripper',(1.3,side*.1,.9),(1.4,side*.1,.6),.035,iron).parent=root
    rotate(root,(0,0,-.3),(0,0,.4),37,cfg['title_frame']-1)

def model_v410_civic(kind,stage):
    ident=cfg['id'];s=stage;bench()
    if ident=='adm_7_3':
        for i in range(3 if s else 1):
            x=-1.5+i*1.5 if s else 0
            box('School meal tray',(x,0,.77),(1.3,.95,.05),iron)
            for j in range(3):
                plate((x-.4+j*.4,.24,.82),.17)
                uv('Vegetable side dish',(x-.4+j*.4,.24,.91),(.11,.1,.06),(red,green,gold)[j])
            uv('Cooked rice',(x-.25,-.2,.91),(.22,.18,.1),white)
            cyl('Soup compartment',(x+.3,-.2,.88),.2,.08,gold)
        if s:
            box('Canteen serving counter',(0,1.1,1),(4.6,.65,.4),white)
            for x in (-1.5,0,1.5):jar((x,1.1,1.2),.3,iron)
    elif ident=='biz_7_3':
        for i in range(5):
            x=-1.6+i*.8
            box('Living allowance envelope',(x,0,.8),(.7,1,.02),paper)
            for j in range(3):
                box('Symbolic banknote',(x,.2,.83+j*.012),(.56,.5,.008),green)
            txt('생활비',(x,-.2,.84),.13,ink)
        bound_book((0,1,.82),(1.5,.7,.13))
        txt('지급 기록',(0,1,.91),.19,ink)
        if s==2:
            for i in range(4):cyl('Budget coin stack',(-1+i*.65,-.9,.87),.2,.15+i*.07,brass)
    elif ident=='edu_8_3':
        cyl('Senate round table',(0,0,.85),1.65,.16,wood)
        for i in range(10):
            a=i*pi/5;x,y=1.4*cos(a),1.4*sin(a)
            box('Empty council seat',(x*1.35,y*1.35,.5),(.4,.4,.12),darkwood)
            box('Philosophy scroll',(x,y,.96),(.45,.32,.015),paper)
            for end in (-1,1):rod('Scroll roller',(x+end*.24,y-.18,.98),(x+end*.24,y+.18,.98),.025,wood)
        bound_book((0,0,.99),(.85,1,.15));txt('국가',(0,0,1.1),.25,ink)
        if s==2:
            for x in (-2.2,2.2):rod('Senate stone column',(x,1.6,0),(x,1.6,2.8),.15,stone)
    elif ident=='biz_8_3':
        v410_robot_arm((-.7,.3,.72))
        box('Factory conveyor',(0,-.65,.95),(4.1,.7,.18),iron)
        for i in range(8):
            ob=box('Manufactured product',(-1.7+i*.45,-.65,1.15),(.28,.3,.22),brass)
            move(ob,tuple(ob.location),tuple(ob.location+Vector((.4,0,0))),37,cfg['title_frame']-1)
        if s==2:bound_book((1.5,.4,.8),(.6,.8,.14))
    elif ident=='soc_multi':
        for i in range(5):
            x=-1.6+i*.8;plate((x,0,.78),.35,white if i%2 else clay)
            if i==0:
                cyl('Rice bowl',(x,0,.9),.23,.15,white);uv('Rice',(x,0,1),(.2,.2,.07),paper)
            elif i==1:
                for j in range(7):line('Noodle strand',[(x+.2*cos(k*.5+j),.2*sin(k*.5+j),.91) for k in range(20)],.015,paper)
            else:uv('Bread or vegetables',(x,0,.92),(.25,.2,.12),(gold,green,red)[i-2])
        if s==1:
            for i,word in enumerate(('한국어','Hello','안녕하세요')):
                bound_book((-1.2+i*1.2,.9,.86),(.9,.6,.12));txt(word,(-1.2+i*1.2,.9,.94),.13,ink)
    elif ident=='soc_nation':
        v410_flag((-.9,.3,.72))
        if s==1:
            bound_book((1.1,0,.85),(1.1,1.5,.18));txt('역사와 언어',(1.1,0,.97),.17,ink)
        else:
            for x in (-1.8,1.8):box('Square stone plinth',(x,.7,.86),(.7,.7,.2),stone)
    else:raise RuntimeError('No civic model '+ident)
    return (0,0,1.5),2.8

def model_v410_culture(kind,stage):
    ident=cfg['id'];s=stage;bench()
    if ident in ('cul_6_3','cul_imp'):
        v410_passport((-.7,-.2,.8));box('Visa document',(.6,0,.8),(1.35,1.6,.02),paper)
        txt('비자' if s!=2 else '정착 지원',(.6,0,.83),.25,ink)
        if s==1:
            model_documents('globe',s)
            if ident=='cul_imp':
                box('Harbor cargo',(-1.6,1,.9),(.9,.8,.6),wood)
                rod('Port crane',(1.5,1,.7),(1.5,1,2.7),.055,iron)
                rod('Port crane jib',(1.5,1,2.7),(-.2,1,2.7),.045,iron)
        if s==2:bound_book((1.3,.7,.9),(.7,.7,.14))
    elif ident=='cul_7_3':
        box('Performance stage',(0,0,.8),(4.7,2.5,.25),ink)
        for x in (-1.9,1.9):
            box('Concert speaker stack',(x,0,1.45),(.65,.6,1.3),iron)
            for z in (1.15,1.7):ring('Speaker cone',(x,-.32,z),.2,.035,ink,(pi/2,0,0))
            rod('Lighting truss upright',(x,.8,.8),(x,.8,2.7),.04,iron)
        rod('Lighting truss top',(-2,.8,2.7),(2,.8,2.7),.05,iron)
        for i in range(6):
            x=-1.6+i*.64;rod('Stage spotlight',(x,.8,2.7),(x,.5,2.45),.10,(red,blue,gold)[i%3])
            line('Stylized light beam',[(x,.5,2.45),(x*.6,-.5,.95)],.018,coolglow if i%2 else glow)
        for x in (-.8,0,.8):
            v410_label('♪',(x,-.1,1.6),.6)
        if s==2:
            box('Music platform screen',(0,1,1.6),(2.2,.1,1.2),coolglow)
            v410_label('K-POP',(0,.93,1.6),.38)
    elif ident in ('cul_8_3','eng_aitr'):
        box('Phone or translation display',(0,0,1.65),(1.7,.16,2.5),ink,.1)
        box('Screen',(0,-.09,1.65),(1.5,.02,2.25),white,.035)
        if ident=='cul_8_3':
            for i in range(4):
                z=.85+i*.52
                box('Vertical webtoon panel',(0,-.12,z),(1.25,.015,.44),(blue,paper,green,red)[i])
                # Landscape-only comic panels avoid faces and figures.
                mesh('Comic mountain',[(-.55,-.14,z-.15),(.1,-.14,z+.15),(.55,-.14,z-.15)],[(0,1,2)],gold)
                uv('Comic sun',(.3,-.15,z+.08),(.06,.01,.06),white)
            rod('Scroll direction',(1,-.1,2.3),(1,-.1,1),.02,brass)
        else:
            for i,word in enumerate(('안녕하세요','Hello','감사합니다','Thank you')):v410_label(word,(0,-.12,2.4-i*.48),.19)
            for side in (-1,1):
                line('Translation data flow',[(side*.9,-.1,1.3),(side*1.7,-.1,1.6),(side*.9,-.1,2)],.025,coolglow)
                bound_book((side*1.5,0,.84),(.7,1,.15))
    elif ident=='cul_kpr':
        if s==0:model_documents('globe',s)
        elif s==1:model_food('food',s)
        else:
            v410_roof(1.7)
            for x in (-1.4,1.4):rod('Pavilion column',(x,.4,.7),(x,.4,1.7),.06,wood)
        v410_flag((-1.9,1,.7))
    else:raise RuntimeError('No cultural model '+ident)
    return (0,0,1.6),2.8

def v410_ski_set(military=False):
    snow=mat('Fresh snow',(.83,.87,.9),.95)
    box('Snow covered trail',(0,0,.03),(6,4,.12),snow)
    for x in (-.35,.35):
        line('Curved wooden ski',[(x,-1.7,.25),(x,-1.3,.12),(x,1.3,.12),(x,1.7,.4)],.075,white if military else wood)
        box('Ski binding',(x,0,.2),(.18,.35,.1),iron)
        rod('Ski pole',(x*2,.3,.12),(x*2,.7,1.8),.018,wood)
        ring('Pole snow basket',(x*2,.35,.25),.13,.015,iron)
        line('Parallel ski track',[(x,-2,.1),(x,.5,.1),(x+.5,2,.1)],.035,stone)
    for x in (-2.3,2.3):
        tree((x,1.1,0),2.5)
        for z in (1.3,1.7,2.1):uv('Snow on pine bough',(x,1.1,z),(.65,.35,.09),snow)
    if military:box('White winter equipment pack',(1.2,0,.45),(.6,.4,.65),white,.07)

def v410_pistol(x=0,z=.9):
    box('Pistol steel slide',(x,0,z),(.9,.16,.18),iron,.015)
    grip=box('Pistol grip',(x-.22,0,z-.28),(.22,.18,.42),darkwood);grip.rotation_euler.y=-.22
    rod('Pistol barrel',(x+.3,0,z),(x+.55,0,z),.05,iron)
    line('Trigger guard',[(x-.1,0,z-.1),(x+.18,0,z-.1),(x+.18,0,z-.3),(x-.1,0,z-.3)],.02,iron)

def v410_equipment(ident,stage):
    bench()
    if ident=='mil_paper':
        if stage==0:
            for i in range(15):box('Laminated hanji sheet',(0,0,.76+i*.035),(2,1.4,.025),paper)
        else:
            for row in range(5):
                for col in range(6):box('Paper armor lamella',(-.85+col*.34,0,.9+row*.27),(.31,.16,.31),paper,.015)
            for x in (-1,1):box('Paper armor shoulder panel',(x,0,2.2),(.5,.18,.35),paper)
            for row in range(4):line('Armor lacing',[(-.9,-.1,1+row*.28),(.9,-.1,1+row*.28)],.009,rope)
            if stage==2:rod('Arrow lodged in outer layers',(.1,-1.1,1.6),(.1,-.06,1.6),.018,wood)
    elif ident=='mil_rubber':
        rubber=mat('Weatherproof rubber',(.025,.035,.028),.45)
        for x in (-1.2,-.6):
            box('Rubber boot foot',(x,-.25,.85),(.35,.65,.23),rubber,.1)
            cyl('Rubber boot shaft',(x,0,1.15),.17,.5,rubber)
        box('Folded waterproof raincoat',(.7,.3,.85),(1.4,1,.16),rubber,.04)
        # Gas mask is displayed flat as equipment, with no head or human face.
        box('Unworn respirator storage frame',(.7,-.45,1.3),(1.15,.35,.7),rubber,.12)
        for x in (.4,1):ring('Respirator lens',(x,-.64,1.43),.14,.025,glass,(pi/2,0,0))
        cyl('Respirator filter canister',(.7,-.45,.96),.18,.25,iron)
    elif ident=='mil_modern':
        box('Unworn ballistic vest',(0,0,1.3),(1.3,.28,1.15),green,.08)
        for x in (-.38,0,.38):box('Vest pouch',(x,-.19,1.1),(.28,.15,.38),darkwood)
        uv('Empty ballistic helmet',(-1.35,0,1.05),(.42,.35,.3),green)
        box('Ceramic armor insert',(1.15,0,1.2),(.65,.1,.85),stone,.05)
        if stage==2:
            box('Portable radio',(1.3,-.6,1.2),(.4,.22,.6),iron)
            rod('Radio whip',(1.3,-.6,1.5),(1.3,-.6,2.25),.012,iron)
    elif ident=='mil_future':
        # Open machine frame on a rack. No mannequin or wearer.
        for side in (-1,1):
            x=side*.5
            rod('Exoskeleton leg rail',(x,0,.8),(x,0,1.8),.07,iron)
            rod('Exoskeleton load strut',(x,0,1.8),(x*.8,0,2.5),.07,white)
            for z in (1,1.7,2.2):ring('Exoskeleton actuator',(x,0,z),.13,.025,brass,(pi/2,0,0))
            box('Frame foot bracket',(x,-.1,.8),(.35,.6,.1),iron)
        rod('Load bearing crossbar',(-.5,0,2.4),(.5,0,2.4),.08,iron)
        box('Detached smart visor',(1.4,0,1.35),(.9,.25,.55),ink,.1)
        box('Helmet display',(1.4,-.14,1.35),(.75,.02,.35),coolglow)
        v410_label('위치 정보',(1.4,-.16,1.35),.13)
        box('Smart fabric sample',(-1.35,0,.85),(.8,.9,.06),white)

def model_v410_military(kind,stage):
    ident=cfg['id'];s=stage
    if ident in ('ski','mil_ski'):
        v410_ski_set(ident=='mil_ski');return (0,0,.9),3.2
    if ident in ('mil_paper','mil_rubber','mil_modern','mil_future'):
        v410_equipment(ident,s);return (0,0,1.5),2.6
    if ident=='mil_ram':
        model_vehicle('cart',s)
        for x in (-1.5,1.5):
            for y in (-.65,.65):rod('Ram roof post',(x,y,1),(x,y,2.1),.07,wood)
        box('Protective ram roof',(0,0,2.2),(3.8,2,.2),wood)
        log=rod('Suspended battering ram',(-1.8,0,1.4),(2.2,0,1.4),.23,darkwood)
        move(log,tuple(log.location),tuple(log.location+Vector((.3,0,0))),37,cfg['title_frame']-1)
        for x in (-1,1):line('Ram suspension rope',[(x,0,2.1),(x,0,1.4)],.025,rope)
        if s==2:box('Fortress timber gate',(2.5,0,1.4),(.2,2.5,2.8),darkwood)
    elif ident=='mil_tower':
        for x in (-1,1):
            for y in (-.7,.7):rod('Watchtower upright',(x,y,0),(x,y,3),.09,wood)
        for z in (.5,1.5,2.5):
            rod('Watchtower brace',(-1,-.7,z-.4),(1,-.7,z+.4),.045,wood)
            rod('Ladder rung',(-.2,.75,z),(.2,.75,z),.035,wood)
        box('Watch platform',(0,0,2.6),(2.5,1.9,.16),wood)
        for y in (-.85,.85):rod('Watch rail',(-1.2,y,3.1),(1.2,y,3.1),.04,wood)
        if s==1:rod('Unattended rifle',(0,-.6,2.85),(1.5,-.6,2.85),.045,iron)
        return (0,0,1.6),3.5
    elif ident=='mil_xfire':
        for side in (-1,1):
            x=side*1.6;box('Gun emplacement',(x,.6,.35),(1.4,1.1,.65),stone)
            rod('Historic mounted gun',(x,.5,.9),(-side*.4,-1.2,.9),.065,iron)
            line('Illustrative overlapping direction',[(x,.5,.9),(-side*.8,-1.7,.2)],.015,gold)
        for i in range(5):box('Emplacement sandbag',(-1+i*.5,1.3,.25),(.48,.35,.3),paper,.1)
    elif ident in ('agri_steam','agri_ice'):
        model_vehicle('tractor',s)
        if ident=='agri_steam':
            rod('Farm engine boiler',(-1.4,0,1.5),(.6,0,1.5),.4,iron)
            cyl('Farm engine smokestack',(-1,0,2.1),.12,.9,iron)
            gear=gear3((.4,-.85,1.2),.45,14,iron);spin(gear,2,2)
            if s==1:
                box('Threshing drum casing',(1.9,.1,1.1),(1.4,1.5,1),wood)
                line('Drive belt',[(.4,-.9,1.6),(2,-.9,1.7),(2,-.9,.7),(.4,-.9,.8),(.4,-.9,1.6)],.02,rope)
        elif s==0:
            for y in (-.6,.6):rod('Walk behind tiller handle',(.8,y,1.3),(2,y,1.8),.03,iron)
        elif s==2:
            box('Combine grain hopper',(1.1,0,1.7),(1.3,1.4,.6),gold)
            rod('Combine front reel',(-1.9,-1,.6),(-1.9,1,.6),.16,iron)
            for i in range(9):rod('Reel harvesting tine',(-1.9,-.9+i*.22,.6),(-2.3,-.9+i*.22,.35),.025,iron)
        for i in range(9):line('Ploughed furrow',[(-2.5,-1.7+i*.4,.05),(2.5,-1.7+i*.4,.05)],.04,darkwood)
    elif ident=='mil_trench':
        mud=mat('Wet trench mud',(.12,.065,.035),.55)
        # Separate bank segments leave an actual open zigzag passage.
        for j in range(5):
            y=-2+j*.9;dx=.4 if j%2 else -.4
            for side in (-1,1):
                box('Zigzag earth bank',(dx+side*1.05,y,.45),(1.15,.95,.95),mud,.05)
                for i in range(3):box('Earth filled sandbag',(dx+side*.65,y-.28+i*.28,1),(.4,.26,.22),paper,.09)
                rod('Trench timber revetment',(dx+side*.5,y-.3,.05),(dx+side*.5,y-.3,.8),.04,wood)
            box('Trench duckboard',(dx,y,.02),(.8,.7,.07),wood)
            box('Muddy puddle',(dx+.1,y,.065),(.3,.4,.015),water)
        for i in range(4):
            x=-2+i*1.3;rod('Wire support',(x,2,.8),(x,2,1.5),.025,iron)
        line('Barbed wire coil',[(-2+i*.045,2+.12*sin(i*.5),1.3+.12*cos(i*.5)) for i in range(110)],.01,iron)
        return (0,0,.8),3.5
    elif ident=='mil_warcry':
        model_culture('music',s)
        ring('Large command gong',(1.3,.3,1.9),.6,.08,brass,(pi/2,0,0))
        disk=cyl('Bronze gong',(1.3,.3,1.9),.55,.04,brass);disk.rotation_euler.x=pi/2
        v410_flag((-1.7,1,.7),True)
        if s==2:
            for i in range(4):
                q=ring('Illustrative command wave',(0,0,1.4),.5+i*.3,.015,gold,(pi/2,0,0))
                keys(q,'scale',[(37,(.7,)*3),(cfg['title_frame']-1,(1.4,)*3)])
        return (0,0,1.6),3
    elif ident in ('mil_horse','mil_hbow','mil_mounted'):
        model_animal('horse',s)
        for x in (-1.1,1.1):
            box('Leather saddle',(x,0,1.18),(.65,.5,.16),darkwood,.06)
            for side in (-1,1):
                line('Stirrup leather',[(x,side*.3,1.2),(x,side*.4,.75)],.018,rope)
                ring('Iron stirrup',(x,side*.4,.72),.12,.018,iron,(pi/2,0,0))
        if ident=='mil_hbow':
            line('Mounted recurve bow',[(-.3,-.7,.4),(-.65,-.7,1.1),(-.3,-.7,1.8)],.03,wood)
            line('Bowstring',[(-.3,-.7,.4),(-.3,-.7,1.8)],.006,rope)
            for i in range(7):rod('Arrows in quiver',(.3+i*.045,-.5,.7),(.3+i*.045,-.5,1.5),.012,wood)
        if ident=='mil_mounted':
            rod('Mounted spear',(-2,-.7,1.2),(2,-.7,1.5),.03,wood)
            mesh('Spear blade',[(2,-.7,1.5),(2.4,-.7,1.55),(2,-.8,1.6)],[(0,1,2)],iron)
            if s==1:bound_book((0,-1,.3),(1.6,1.2,.12));txt('무예도보통지',(0,-1,.39),.18,ink)
            if s==2:line('Mounted flail',[(0,-.8,1.3),(.7,-.8,1.7),(1,-.8,1.4)],.03,wood)
    elif ident in ('mil_bike','mil_moto','mil_car','mil_tankart'):
        v={'mil_bike':'bicycle','mil_moto':'motorbike','mil_car':'auto','mil_tankart':'tank'}[ident]
        model_vehicle(v,s)
        if ident=='mil_moto' and s==2:
            box('Sidecar body',(.3,-1.15,.6),(1.8,.8,.65),green,.12);wheel_at(.3,-1.6,.4,.35)
            rod('Sidecar mounted gun',(.2,-1.2,1.2),(1.4,-1.2,1.2),.04,iron)
        if ident=='mil_car':rod('Vehicle mounted gun',(.4,0,2),(1.6,0,2),.045,iron)
        if ident=='mil_tankart' and s==1:
            ring('Turret traverse ring',(0,0,1.36),.7,.03,brass)
        for i in range(5):box('Roadside supply crate',(-2+i,2,.25),(.6,.5,.5),wood)
    elif ident=='mil_gunfu':
        bench();v410_pistol(-.9,1.1);v410_pistol(.9,1.1)
        for i in range(12):cyl('Spent brass casing',(-1.6+i*.28,-.7,.85),.025,.16,brass)
        if s==2:
            for x in (-1.2,1.2):box('Detached magazine',(x,.7,.85),(.2,.55,.1),iron)
    elif ident in ('mil_sling','mil_shield','mil_javelin'):
        if ident=='mil_sling':
            bench();uv('Leather sling pouch',(0,0,.84),(.35,.18,.045),darkwood)
            for side in (-1,1):line('Braided sling cord',[(side*.3,0,.85),(side*1.2,.4,.85),(side*1.8,.1,.85)],.018,rope)
            for i in range(18):uv('Rounded sling stone',(-1.3+(i%6)*.5,-.7+(i//6)*.2,.87),(.13,.10,.09),stone)
        elif ident=='mil_shield':
            for i in range(3 if s else 1):
                x=(i-1)*1.2 if s else 0
                box('Wood plank shield',(x,0,1.1),(1,.16,1.9),wood)
                for z in (.55,1.5):box('Shield iron brace',(x,-.1,z),(.95,.025,.07),iron)
                uv('Shield boss',(x,-.14,1.1),(.18,.08,.18),iron)
                if s>0:rod('Arrow embedded in shield',(x,-.9,1.2),(x,-.1,1.2),.015,wood)
        else:
            for i in range(5):
                y=-.8+i*.4
                rod('Short throwing spear',(-1.6,y,1),(1.1,y,1.3),.025,wood)
                mesh('Javelin point',[(1.1,y-.06,1.3),(1.5,y,1.35),(1.1,y+.06,1.3)],[(0,1,2)],iron)
            if s==1:box('Shield impact target',(1.6,0,.8),(.12,1.8,1.5),wood)
    elif ident=='mil_robot':
        box('Uncrewed ground vehicle',(0,0,.65),(2.8,1.5,.65),green,.1)
        for y in (-.8,.8):
            for x in (-.9,-.3,.3,.9):wheel_at(x,y,.4,.28)
            box('Robot rubber track',(0,y,.25),(2.7,.3,.12),ink)
        rod('Sensor mast',(0,0,.9),(0,0,1.65),.055,iron)
        box('Robot sensor camera',(0,0,1.65),(.65,.4,.3),iron)
        uv('Robot camera lens',(.34,0,1.65),(.015,.12,.1),glass)
        if s==1:v410_robot_arm((-.7,0,.9))
        if s==2:
            box('Remote control console',(1.6,-.9,.9),(.9,.2,.7),iron)
            box('Remote camera screen',(1.6,-1.02,.9),(.75,.02,.5),coolglow)
    else:raise RuntimeError('No military model '+ident)
    return (0,0,1.1),3

# Register each semantic shot explicitly. Families share construction primitives,
# while cfg['id'] and stage select the actual technology and sentence illustration.
from recipes_v4 import ADDITIONS_V410
for _ident,_subjects in ADDITIONS_V410.items():
    _family='v410_arch' if _ident.startswith('arch_') or _ident in ('eng_7_3','adm_8_3') else 'v410_civic' if _ident.startswith(('adm_','biz_','edu_','soc_')) else 'v410_culture' if _ident.startswith('cul_') or _ident=='eng_aitr' else 'v410_military'
    SUBJECT_GROUPS.setdefault(_family,'')
    SUBJECT_GROUPS[_family]+=' '+' '.join(_subjects)
    for _subject in _subjects:BUILDERS[_subject]=globals()['model_'+_family]
