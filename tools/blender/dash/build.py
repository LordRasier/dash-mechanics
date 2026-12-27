import bpy,sys,math,random
from mathutils import Vector,Matrix
from math import sqrt,pi,sin,cos,radians
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from scene_io import output_path, load_fonts
destination_file=output_path()
sys.path.insert(0,str(here))
from motion import pose,smooth,sat,hump
bpy.ops.wm.read_factory_settings(use_empty=True)
s=master=bpy.context.scene
exec((here/'graphics.py').read_text('utf-8'))
W=2.24
teal='178482'; red='F36636'; fog='E0EFEB'; slate='385762'
paper='F6F7EB'
names=['Fixed distance','Steering','Phasing','Wall sliding','Chained dashes','Momentum carry',
'Constant speed','Fast start','Fast finish','Air dash','Dash jump','Dash reset','Stretch','Afterimages','Dust trails']
def setupScene(sc,name,w,h,ortho,X=0,Z=0):
    sc.name=name
    sc.frame_start=1;sc.frame_end=160
    r=sc.render;r.fps=50
    try:r.engine='BLENDER_WORKBENCH'
    except TypeError as err:raise RuntimeError(str(err))
    r.resolution_percentage=100;r.resolution_x=w;r.resolution_y=h
    r.image_settings.file_format='PNG';r.image_settings.color_mode='RGB';r.image_settings.compression=10
    r.filepath='//renders/'+name[:2]+'_'
    sc.display.render_aa='8';sc.display.viewport_aa='5'
    setup(sc.display.shading)
    sc.view_settings.view_transform='Standard'
    sc.world=bpy.data.worlds.new('MAT_Ink');sc.world.color=rgb(INK)
    coll=group('COL_Cameras_'+name[:2],sc.collection)
    camd=bpy.data.cameras.new('Ortho '+name)
    camd.type='ORTHO';camd.ortho_scale=ortho;camd.passepartout_alpha=1
    cam=obj('CAM_'+name,camd,(X,-55,Z),None,coll);cam.rotation_euler=(pi/2,0,0)
    sc.camera=cam
    for f,txt in [(18,'Jump'),(32,'Launch'),(43,'Contact'),(48,'Wall stretch'),(55,'Brake'),(65,'Reset'),(112,'Return'),(123,'Contact'),(128,'Wall stretch'),(135,'Brake')]:
        sc.timeline_markers.new(txt,frame=f)
    sc.sync_mode='FRAME_DROP'
    sc['Playback']='Press Space in camera view. 50 fps. Frames 1 to 160 form one continuous loop.'
    sc['Animation']='Root motion is keyed on Motion. Local scale on Body only affects the visual. Edit NLA actions with Tab.'
    return sc
setupScene(s,'00 | Dash mechanics',1440,1800,45)
def box(n,par,at,dims,colors):
    x,y,z=[e*.5 for e in dims]
    V=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    F=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    m=bpy.data.meshes.new(n);m.from_pydata(V,[],F)
    if type(colors)==str:colors=[colors]*3
    for clr in colors:m.materials.append(mat(clr))
    m.polygons.foreach_set('material_index',[2,0,1,2,2,2]);m.update()
    return obj(n,m,at,par)
def plane(n,par,shape,at=(0,0,0)):
    o=shape.flat(n,par,at);o.rotation_euler.x=-pi/2
    # Local drawing y is depth. A negative layer sits above the plane.
    return o
def circle(sh,color,depth,x,z,rx,rz,width,N=56):
    for i in range(N):
        a=2*pi*i/N;b=2*pi*(i+1)/N
        sh.poly(color,depth,[(x+(rx-d)*cos(v),z+(rz-d)*sin(v)) for v,d in [(a,0),(b,0),(b,width),(a,width)]])
def setkey(o,f,pos=None,scale=None):
    if pos is not None:o.location=pos;key(o,'location',f)
    if scale is not None:
        o.scale=scale if isinstance(scale,tuple) else (scale,)*3
        key(o,'scale',f)
def backdrop(parent,number,wide=False):
    art=Shapes()
    L=7.5 if wide else 6
    horizon=-.51 if number<=6 else -1.27 if number<10 or number>12 else -1.4
    for j in range(60):
        art.rect(mix('F6F7E6','B9E0E5',j/59),15,-L,horizon+(4.52-horizon)*j/60,2*L,(4.52-horizon)/60+.004)
    art.disk('FFFFEE',14,4.6 if wide else 3.57,2.03 if wide else 2.32,.665)
    for x,z,w in [(-4.9,2.55,1.4),(-1.2,2.27,1.2),(1.77,2.95,1.6)]:
        art.stripe('F8FFF4',13.8,x,z,w,.053,.16);art.stripe('F8FFF4',13.8,x+.27,z+.09,.58*w,.03,.12)
    lo=horizon
    scale=.58 if number<=6 else .96
    def ridge(clr,layer,pts):
        art.poly(clr,layer,[(a,lo+b*scale) for a,b in pts])
    ridge('A0C4C8',13,[(-L,0),(-L,1.2),(-5.55,1.73),(-4.91,1.56),(-3.08,3.15),(-1.04,1.85),(.48,2.24),(1.95,1.57),(3.1,1.94),(3.9,1.71),(5.13,2.4),(L,1.2),(L,0)])
    ridge('87AFB8',12.9,[(-3.08,3.15),(-2.68,2.27),(-2.9,2.42),(-2.41,1.55),(-.01,.59),(-1.04,1.85)])
    ridge('FAFCF1',12.8,[(-4.08,2.28),(-3.08,3.15),(-1.9,2.40),(-2.61,2.53),(-2.59,2.34),(-3.19,2.75),(-3.54,2.47),(-3.64,2.54)])
    ridge('F8FCF0',12.8,[(4.49,2.04),(5.13,2.4),(5.66,2.08),(5.21,2.19),(5.09,2.11)])
    ridge('729CA4',12.5,[(-L,0),(-L,1.36),(-4,.82),(-2.42,1.18),(-.4,1.49),(1.75,.91),(3.41,1.37),(4.72,1.05),(L,1.62),(L,0)])
    ridge('548391',12.4,[(-L,0),(-L,.45),(-3.6,.9),(-1.5,.65),(.75,.81),(2.9,.45),(4.2,.82),(L,.43),(L,0)])
    art.rect('B3D6D1',12.1,-L,-4.51,2*L,4.51+lo+.04)
    art.rect('E4F6EB',12,-L,lo,2*L,.049)
    for j in range(27):
        art.stripe('D9EBDF',11.8,-L+.1+(j*3.49)%(L*2-1.21),lo-.24-(j*1.18)%2.7,.44+.16*(j%5),.028,.1)
    art.flat('Alpine lake',parent)
def cap(n,parent):
    b=Shapes();b.rect(INK,-8,-6,3.38,12,1.13)
    b.rect(INK,-8,-6,-4.5,.045,7.89);b.rect(INK,-8,5.955,-4.5,.045,7.89)
    for a in range(3):b.stripe(ACC,-8.05,-5.62+.142*a,3.747,.083,.367,.158)
    b.flat('Heading',parent)
    label('%02d'%n,-4.87,3.94,.337,ACC,1)
    label(names[n-1].upper(),-4.02,3.94,.37,PAPER)
def pad(sh,x,y,c=teal):
    circle(sh,c,-.031,x,y,.826,.826,.058)
    circle(sh,'FFFFFF',-.032,x,y,.748,.748,.025)
def field(n,parent):
    deck=pivot('Stage • oblique',(-.02,0,-1.02),parent)
    deck.rotation_euler=(Matrix.Rotation(.54,3,'X')@Matrix.Rotation(-.216,3,'Z')).to_euler()
    box('Deck',deck,(0,0,-.21),(10.55,6.2,.42),[paper,DARK,INK])
    box('Trim',deck,(0,-3.11,-.145),(10.55,.045,.09),[MUTE,MUTE,MUTE])
    grid=Shapes()
    for k in range(-4,5):grid.rect('CBDAD2',-.006,k*1.12,-3.08,.018,6.16)
    for k in range(-2,3):grid.rect('CBDAD2',-.007,-5.25,k*1.12,10.5,.018)
    for k in (-1,1):
        for j in range(3):grid.stripe('648A8D',-.02,k*4.52-.25+j*.185,2.49,.103,.33,.15)
    if n in (1,5):
        for f in (32,61):
            x,y,_=pose(n,f)[0]
            pad(grid,x,y)
        if n==5:pad(grid,0,pose(5,42)[0][1],red)
    if n==6:
        for j in range(9):grid.rect(red,-.033,.18,-1.37+.31*j,.064,.2)
        pad(grid,3.85,0);pad(grid,-3.85,0)
    plane('Registration grid',deck,grid)
    if n==4:
        box('Wall • core',deck,(0,1.64,.742),(9.36,.42,1.484),['9DB5B6','66838E','314756'])
        box('Wall • lip',deck,(0,1.64,1.51),(9.44,.49,.085),[INK,DARK,INK])
        box('Wall • contact stripe',deck,(0,1.417,1.283),(9.36,.023,.089),ACC)
        for x in [-4.45,-2.28,0,2.28,4.45]:
            box('Wall • joint',deck,(x,1.424,.6),(.038,.01,1.18),'4F6C75')
        for x in (-4.17,3.72):
            sign=Shapes()
            for k in range(3):sign.stripe(PAPER,0,k*.174,0,.094,.39,.18)
            sign.flat('Wall • speed mark',deck,(x-.09,1.403,.52))
    if n in (2,3):
        # Rings and fins keep the crossing legible even at full overlap.
        y=.55 if n==2 else 0
        plate=Shapes();plate.disk('D6CBB5',-.041,0,0,.83);plate.disk(red,-.054,0,0,.67)
        plane('Obstacle pad',deck,plate,(0,y,0))
        mesh=bpy.data.meshes.new('Barrier sphere')
        import bmesh
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.72);bm.to_mesh(mesh);bm.free()
        for tint in ['F46B42','F98B53','FFAD66','CB4F39']:mesh.materials.append(mat(tint))
        for p in mesh.polygons:
            a=p.normal.z-.32*p.normal.x
            p.material_index=2 if a>.71 else 1 if a>.26 else 0 if a>-.23 else 3
        obj('Barrier',mesh,(0,y,.78),deck)
        if n==3:
            # A glyph remains visible in front of the sphere during the pass.
            mark=Shapes();circle(mark,'FFFBDF',0,0,0,.75,.75,.047)
            mark.flat('Phase ring',deck,(0,-.74,.83))
    return deck
def runway(n,parent):
    base=-2.62 if n in (10,11,12) else -1.48
    floor=pivot('Side elevation',(0,0,base),parent)
    gaps=n in (10,11,12)
    ranges=[(-5.985,-1.99),(1.99,5.985)] if gaps else [(-5.985,5.985)]
    for l,r in ranges:
        w=r-l
        g=Shapes()
        g.rect(DARK,3,l,-4.5-base,w,4.5+base)
        g.rect('F6F5EA',2.9,l,-.85,w,.85)
        g.rect(INK,2.8,l,-.076,w,.076)
        g.rect('C8D7D2',2.7,l,-.85,w,.073)
        g.rect('41616C',2.7,l,-.928,w,.08)
        g.rect(INK,2.7,l,-4.5-base,w,.26)
        for k in range(round(w/.45)):
            x=l+.16+k*.45
            g.rect('8CA5A3',2.6,x,-.37,.027,.255 if k%4==0 else .14)
        for k in [l+.3,r-.83]:
            for j in range(3):g.stripe(ACC,2.5,k+j*.171,-1.445,.092,.285,.135)
        if not gaps:
            g.rect(STEEL,2.4,l+1.22,-1.31,w-2.44,.047)
        g.flat('Lane',floor)
    if n in (7,8,9):
        graph=Shapes()
        for k in range(11):graph.rect(MUTE,2,-3.86+.77*k,-2.427,.024,.23 if k%5==0 else .11)
        graph.rect(STEEL,1.98,-3.85,-2.385,7.7,.045)
        graph.flat('Time axis',floor)
        for j in range(23):
            def val(u):return [u,1-(1-u)**2.25,u**2.25][n-7]
            a=j/23;b=(j+1)/23
            x=-3.85+7.7*a;z=-2.36+1.13*val(a)
            dx=7.7/23;dz=1.13*(val(b)-val(a))
            bar=box('Position curve',floor,(x+dx*.5,1.81,z+dz*.5),(math.hypot(dx,dz)+.026,.02,.052),'76A9A6')
            bar.rotation_euler.y=-math.atan2(dz,dx)
        tip=Shapes();tip.disk(ACC,0,0,0,.118)
        dot=tip.flat('Time cursor',floor)
        for f in range(1,162):
            local=(f-1)%80+1
            q=sat((local-32)/23) if local<72 else 0
            size=1-smooth((local-64)/6) if local<72 else smooth((local-72)/6)
            setkey(dot,f,(-3.85+q*7.7,1.61,-2.36+1.13*val(q)),size)
    return floor
def actor(n,stage):
    stem='SM_%02d_'%n
    root=pivot(stem+'Motion',(0,0,0),stage)
    skin=pivot(stem+'Body',(0,0,0),root)
    model=pivot(stem+'Art',(0,0,0),skin)
    model.scale=(.55,.57291667,.55)
    bot(stem[:-1],model)
    if n<=6:
        for j in range(3):
            st=box('Top mark',model,(-.44+j*.34,0,2.247),(.185,.91,.022),ACC)
            st.rotation_euler.z=-.31
    sh=Shapes()
    if n<=6:
        sh.disk('B0C4BA',-.035,0,0,.845,.641);sh.disk('73938E',-.039,0,0,.694,.51)
        shoe=plane('Contact shadow',stage,sh)
    else:
        sh.disk('809D9C',-.312,0,0,.79,.068);sh.disk('34515C',-.32,0,0,.57,.051)
        shoe=sh.flat('Contact shadow',stage)
    if n==3:
        # Two visual states use the same animated transform.
        for component in list(model.children):
            alt=component.copy();alt.data=component.data.copy();col.objects.link(alt);alt.parent=model
            alt.name='Passing • '+component.name
            for j,m in enumerate(alt.data.materials):
                alt.data.materials[j]=mat(mix(m.name[1:7],'9BE3DC',.68))
            for t in range(1,162):
                phased=39<=((t-1)%80+1)<=48
                for ob,off in ((alt,not phased),(component,phased)):
                    ob.hide_render=off;ob.hide_viewport=off;key(ob,'hide_render',t);key(ob,'hide_viewport',t)
    for f in range(1,162):
        (x,y,z),scale=pose(n,f)
        local=(f-1)%80+1
        d=1 if (f-1)%160<80 else -1
        setkey(root,f,(x,y,z+.052 if n<=6 else z))
        dy=.55*(1-scale[1]) if n==4 and 43<=local<=64 else 0
        setkey(skin,f,(0,dy,0),scale)
        if n<=6:
            theta=0
            if n==2:theta=.32*math.cos(pi*sat((local-32)/23))*-1*hump(local,31,56)*d
            if n==5:theta=.29*d*(hump(local,32,42)-hump(local,50,61))
            if n==4:theta=.29*d*hump(local,32,42)
            skin.rotation_euler.z=theta;key(skin,'rotation_euler',f,2)
        else:
            tilt=0
            if n==11:tilt=.128*d*math.sin(2*pi*sat((local-40)/30))
            elif n not in (7,8,9):tilt=d*(.068*hump(local,26,32)-.081*hump(local,53,60))
            skin.rotation_euler.y=tilt;key(skin,'rotation_euler',f,1)
        k=0 if n in (10,11,12) and abs(x)<2.25 else max(.44,1-z*.24)
        setkey(shoe,f,(x,y,0),(k*(1+.3*(scale[0]-1)),k,k))
    return root
def trace(n,parent):
    # Contact marks are attached to the world. Drop duplicates at the apex and between bursts.
    if n>12:return
    start=18 if n in (10,12) else 32
    end={5:61,6:67,10:64,11:70,12:77}.get(n,55)
    stride=2 if n>=7 else 1
    if n<=6:
        for i,(length,z,tint) in enumerate([(3,.34,'629998'),(5,.54,'427675'),(4,.86,'91B5B2')]):
            line=Shapes()
            line.stripe(tint,0,0,-.016,1,.032,.006)
            streak=plane('Speed stroke',parent,line)
            for t in range(1,162):
                local=(t-1)%80+1
                x,y,_=pose(n,t)[0]
                u,v,_=pose(n,max(t-local+1,t-length))[0]
                size=math.hypot(x-u,y-v)
                alpha=hump(local,31,57) if n!=5 else max(hump(local,31,44),hump(local,49,63))
                angle=math.atan2(y-v,x-u)
                width=max(0,size-.37)*alpha
                setkey(streak,t,(u,v,z),(width,1,alpha))
                streak.rotation_euler.z=angle;key(streak,'rotation_euler',t,2)
    for offset in (0,80):
        last=None
        for f in range(start,end+1,stride):
            pt=Vector(pose(n,f+offset)[0])
            if last is not None and (pt-last).length<.087:continue
            h=Shapes();radius=.062 if n<=6 else .071
            if n<=6:
                if last is None:
                    last=pt
                    continue
                delta=pt-last
                h.rect(teal,-.046,0,-.023,delta.length+.008,.046)
                p=plane('Route segment',parent,h,tuple(last))
                p.rotation_euler.z=math.atan2(delta.y,delta.x)
            else:
                h.disk('335967',0,0,0,radius)
                p=h.flat('Equal time sample',parent,tuple(pt+Vector((0,1.3,.615))))
            last=pt
            for k,v in [(1,0),(f-1+offset,0),(f+offset,1),(max(f+offset,offset+63),1),(offset+min(80,max(75,f+5)),0),(161,0)]:
                if k<=161:setkey(p,k,None,v)
def contact(n,parent):
    if n==4:
        for j in range(23):
            grain=box('Friction • %02d'%j,parent,(0,0,0),(.045+.014*(j%4),.057,.081),['FFAA37','F36928',INK][j%3])
            for offset in [0,80]:
                f0=43+j//3
                x=pose(n,f0+offset)[0][0]
                d=1 if not offset else -1
                for k in [-1,0,2,5,9,13]:
                    age=max(0,k)/13
                    pos=(x-d*(.3+age*(.94+.18*(j%4))),1.34-.49*age,.33+.14*(j%5)+(.62+.19*(j%4))*hump(age,0,1.3))
                    setkey(grain,f0+offset+k,pos,0 if k<0 else 1.3*(1-age))
                    grain.rotation_euler.y=(j+k)*.67;key(grain,'rotation_euler',f0+offset+k,1)
        return
    if n==12:
        a=Shapes()
        a.disk(INK,0,0,0,.48);a.disk('00CBC2',-.01,0,0,.39)
        a.rect('FCFFEC',-.02,-.24,-.059,.48,.118);a.rect('FCFFEC',-.025,-.059,-.24,.118,.48)
        target=a.flat('Pickup • air refill',parent,(0,.63,3.06))
        for f in (0,80):
            for k,t in [(1,1),(39,1),(42,.05),(43,0),(69,0),(76,1.12),(80,1)]:
                setkey(target,k+f,None,t)
        a=Shapes();circle(a,ACC,0,0,0,.68,.68,.043)
        ring=a.flat('Pickup • impulse',parent,(0,-.98,3.06))
        for f in (0,80):
            for k,v in [(1,0),(41,0),(44,.95),(49,1.47),(53,0),(80,0)]:setkey(ring,k+f,None,v)
    if n==14:
        for i in range(6):
            a=Shapes()
            tint=mix('92B6B4','335762',i/6)
            a.poly(tint,0,rounded(1.09,1.18,.105))
            a.poly(mix(tint,'172F39',.28),-.02,[(u,v+.025) for u,v in rounded(.89,.51,.077)])
            for x in [-.19,.19]:a.rect('CBDFBD',-.034,x-.068,-.052,.136,.162)
            ghost=a.flat('Frozen pose • '+str(i+1),parent)
            for off in (0,80):
                born=32+i*3+off
                x=pose(n,born)[0][0]
                for f,k in [(born-1,0),(born,1),(born+6,1),(born+13,.64),(born+18,0)]:
                    setkey(ghost,f,(x,.23+i*.03,.61),(k,k,k))
    if n==15:
        for i in range(25):
            part=Shapes();r=.058+.028*(i%4)
            part.disk(['607B7D','D5EBE5','344F59'][i%3],0,0,0,r)
            p=part.flat('Dust • %02d'%i,parent)
            for off in [0,80]:
                sig=1 if off==0 else -1;born=32+int(i*.9)+off
                x=pose(n,born)[0][0]-sig*.36
                for k,h in [(-1,0),(0,.45),(3,1),(8,.76),(14,0)]:
                    u=max(k,0)/14
                    setkey(p,born+k,(x-sig*u*(.6+.08*(i%6)),.65,.085+u*(.28+.22*(i%5))),h)
def save_actions():
    for ob in list(bpy.data.objects):
        ad=ob.animation_data
        if not ad or not ad.action:continue
        act=ad.action;act.name='AN_'+ob.name
        for layer in act.layers:
            for st in layer.strips:
                for bag in st.channelbags:
                    for fc in bag.fcurves:
                        for p in fc.keyframe_points:
                            p.interpolation='CONSTANT' if fc.data_path.startswith('hide') else 'BEZIER'
                            if p.interpolation=='BEZIER':p.handle_left_type='AUTO_CLAMPED';p.handle_right_type='AUTO_CLAMPED'
                        fc.update()
        slot=ad.action_slot
        ad.action=None
        tr=ad.nla_tracks.new();tr.name='Motion'
        st=tr.strips.new(act.name,int(act.frame_range[0]),act)
        st.action_slot=slot
        st.extrapolation='HOLD'
panels=[]
for i,title in enumerate(names,1):
    x=12*((i-1)%3-1);z=9*(2-(i-1)//3)
    top=group('COL_%02d_%s'%(i,title))
    col=group('Illustration %02d'%i,top)
    move=pivot('Origin %02d'%i,(x,0,z))
    backdrop(move,i);cap(i,move)
    col=stageCollection=group('Motion %02d'%i,top)
    base=pivot('Anchor %02d'%i,(x,0,z))
    desk=field(i,base) if i<=6 else runway(i,base)
    actor(i,desk);trace(i,desk);contact(i,desk)
    panels.append((top,stageCollection,x,z))
for n,(container,_,x,z) in enumerate(panels,1):
    sc=setupScene(bpy.data.scenes.new('Study'),'%02d | %s'%(n,names[n-1]),1280,960,12,x,z)
    sc.collection.children.link(container)
_,wall,X,Z=panels[3]
hero=setupScene(bpy.data.scenes.new('Wall'),'16 | Wall sliding close-up',1920,1080,14.4,X,Z-.18)
hero.collection.children.link(wall)
col=group('COL_Wall_Design',hero.collection)
move=pivot('Wall close up',(X,0,Z))
backdrop(move,4,True)
bars=Shapes();bars.rect(INK,-8,-7.25,2.86,14.5,1.14)
bars.rect(INK,-8,-7.25,-4.32,14.5,.76)
for j in range(3):bars.stripe(ACC,-8.03,-6.78+.15*j,3.18,.09,.385,.189)
bars.flat('Framing',move)
label('04',-5.99,3.37,.351,ACC,1);label('WALL SLIDING',-5.10,3.37,.389,PAPER)
label('DASH LAB',6.77,3.37,.274,MUTE,1,'R')
for i,(x,title) in enumerate([(-6.69,'APPROACH'),(-1.92,'CONTACT'),(2.67,'SLIDE')]):
    label('0'+str(i+1),x,-3.905,.221,ACC,1)
    label(title,x+.62,-3.905,.211,PAPER)
    h=Shapes();h.rect(ACC,-8.12,0,0,4.8,.068)
    bar=h.flat('Phase '+title,move,(-7.2+4.8*i,0,-3.632))
    for f in range(1,162):
        fr=(f-1)%80+1
        low,high=[(32,43),(43,46),(46,61)][i]
        a=sat((fr-low)/(high-low))*(1-smooth((fr-67)/10))
        setkey(bar,f,None,(a,1,1))
for ft in external_fonts:
    bpy.data.fonts.remove(ft)
save_actions()
for sc in bpy.data.scenes:sc.frame_set(48)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active;v.shading.type='SOLID';setup(v.shading)
            v.overlay.show_overlays=False;v.show_gizmo=False
            v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=-6
bpy.context.window.scene=master
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version=0
note=bpy.data.texts.new('Read me • Dash Lab')
note.write("""Dash Lab  /  15 movement studies
Select 00 for the complete board, 01–15 for the individual studies and 16 for the wall close-up.
The linked collections share the same animation. Objects have NLA strips. Use Tab to edit a strip.
Root = travel, Body = shape around floor contact. The wall uses a local depth correction to keep its far face flush.
Frame 32 launches the first burst. Contact is frame 43, the wall stretch peaks at 48. Frame 112 starts the reverse pass.
The speed curves run 23 intervals of 20 ms. The 2.25 exponent approximates the measured profiles.
Workbench flat materials and Standard color management match the Speed in Motion visual study.
Original interpretation of Daniel Davis's dash breakdown
https://www.linkedin.com/feed/update/urn:li:activity:7539063683952463872/
""")
bpy.ops.wm.save_as_mainfile(filepath=str(destination_file),compress=True)
