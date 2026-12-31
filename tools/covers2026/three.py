# 3D covers in daylight: python three.py phone|jetty WIDTH SAMPLES out.png
import bpy,math,sys,random
from mathutils import Vector,Matrix
K,W,SPP,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;R=random.Random(2)
def mat(c,rough=.5,metal=0,coat=0,em=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.08
    if em:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=em
    return m
def add(v,f,m,bev=0,sub=0,smooth=False,seg=4):
    me=bpy.data.meshes.new('m');me.from_pydata([tuple(x) for x in v],[],f);me.validate();me.materials.append(m);o=bpy.data.objects.new('m',me);sc.collection.objects.link(o)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE'
    if sub:o.modifiers.new('s','SUBSURF').render_levels=sub
    if smooth or bev:
        for p in me.polygons:p.use_smooth=True
    return o
def box(c,s,m,bev=.02,rot=None):
    v=[Vector((x*s[0]/2,y*s[1]/2,z*s[2]/2)) for x in(-1,1) for y in(-1,1) for z in(-1,1)];o=add(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,bev);o.location=c
    if rot:o.rotation_euler=rot
    return o
def tube(P,r,m,cyc=False,res=10):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=cyc
    for q,p in zip(s.points,P):q.co=(*p,1)
    s.use_smooth=True;c.materials.append(m);o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);return o
def lathe(pr,m,n=96,mw=None):
    v=[(r*math.cos(2*math.pi*k/n),r*math.sin(2*math.pi*k/n),z) for r,z in pr for k in range(n)];f=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(pr)-1) for k in range(n)];o=add(v,f,m,0,0,True)
    if mw:o.matrix_world=mw
    return o
def sun(e,ang,rot,col):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=ang;l.color=col;o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in rot]
def area(loc,to,size,en,col):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=en;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def world(st,s=1):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],rp.inputs[0]);nt.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=s;e=rp.color_ramp;e.elements[0].position,e.elements[0].color=st[0][0],(*st[0][1],1);e.elements[1].position,e.elements[1].color=st[-1][0],(*st[-1][1],1)
    for p,c in st[1:-1]:q=e.elements.new(p);q.color=(*c,1)
def cam(loc,to,lens):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o;c.lens=lens;o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def phone():
    red=(.80,.012,.018);gl=mat(red,.28,0,.6);wall=mat((.78,.010,.016),.75)
    v=[];f=[];n=40  # floor curving up into the wall
    pr=[(-30,0),(5,0)]+[(5+4*math.sin(a),4-4*math.cos(a)) for a in[i/12*math.pi/2 for i in range(1,13)]]+[(9,40)]
    for y,z in pr:v+=[(-60,y,z),(60,y,z)]
    add(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)],wall,0,0,True)
    M=Matrix.Translation((-1.0,1.0,0))@Matrix.Rotation(math.radians(20),4,'Z')
    side=[(-1.35,0),(1.25,0),(1.25,1.20),(.62,1.36),(-.10,1.30),(-1.35,.34)];ww=lambda y:1.32 if y<0 else 1.32-.16*y
    v=[M@Vector((s*(1.42 if z<.4 else 1.06),y,z)) for s in(-1,1) for y,z in side];k=len(side);add(v,[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)],gl,.17,0,False,8)
    for s in(-1,1):  # cradle
        o=box((0,0,0),(.26,.86,.40),gl,.11);o.matrix_world=M@Matrix.Translation((s*.72,.68,1.44))
    o=box((0,0,0),(1.2,.5,.16),gl,.07);o.matrix_world=M@Matrix.Translation((0,.68,1.36))
    a=math.atan2(.96,1.25);D=M@Matrix.Translation((0,-.72,.82))@Matrix.Rotation(a,4,'X')@Matrix.Translation((0,0,.02))
    lathe([(0,.0),(.72,0),(.78,.03),(.78,.09),(.73,.13),(.66,.13),(.62,.10),(0,.10)],gl,96,D)
    hole=mat((.20,.002,.005),.4)
    for q in range(10):
        g=math.radians(-35+q*28);lathe([(0,.142),(.085,.142),(.105,.150),(.118,.142),(.122,.12)],hole,28,D@Matrix.Translation((.56*math.cos(g),.56*math.sin(g),-.008)))
    lathe([(0,.16),(.22,.16),(.27,.13),(.27,.10)],gl,48,D)
    H=Matrix.Translation((1.95,-1.05,.0))@Matrix.Rotation(math.radians(-24),4,'Z')  # handset on its back
    P=[H@Vector((t*1.42,0,.30+.30*(1-(t)**2)**1.0+.02)) for t in[i/20-1 for i in range(41)]]
    c=tube(P,.185,gl);
    for s in(-1,1):lathe([(0,0),(.36,0),(.47,.05),(.49,.16),(.44,.34),(.30,.50),(.12,.58),(0,.59)],gl,72,H@Matrix.Translation((s*1.42,0,.02))@Matrix.Rotation(s*.20,4,'Y'))
    A=H@Vector((-1.62,-.10,.14));B=M@Vector((-1.30,.2,.18));Q=[A,A+Vector((-.7,-.55,-.02)),Vector((-1.4,-2.35,.13)),Vector((-3.3,-1.7,.13)),B+Vector((-.9,-.3,-.03)),B]
    def cr(t):
        t=min(.9999,t)*(len(Q)-1);i=int(t);g=t-i;p=lambda j:Q[max(0,min(len(Q)-1,j))];a,b,c_,d=p(i-1),p(i),p(i+1),p(i+2);return .5*((2*b)+(c_-a)*g+(2*a-5*b+4*c_-d)*g*g+(3*b-a-3*c_+d)*g**3)
    P=[];T=62;N=T*16
    for i in range(N+1):
        t=i/N;p=cr(t);d=(cr(min(1,t+.002))-cr(max(0,t-.002))).normalized();s=d.cross(Vector((0,0,1))).normalized();u=s.cross(d);e=min(1,t*18,(1-t)*18);w=2*math.pi*T*t;P.append(p+(s*math.cos(w)+u*math.sin(w))*.115*e)
    tube(P,.034,gl,False,4)
    world([(0,(.55,.02,.03)),(1,(.9,.06,.07))],.35);area((-6,-5,9),(0,0,.5),3.2,1050,(1,.93,.86));area((7,-7,4),(1,-1,.5),4,240,(1,.75,.7));cam((.15,-9.9,5.0),(.10,-.25,.55),43)
def jetty():
    salt=mat((.93,.90,.84),.9);nt=salt.node_tree;p=nt.nodes['Principled BSDF'];g=nt.nodes.new('ShaderNodeNewGeometry');V=nt.nodes.new('ShaderNodeTexVoronoi');V.feature='DISTANCE_TO_EDGE';V.inputs['Scale'].default_value=.36;ns=nt.nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=.8;ns.inputs['Detail'].default_value=5;mx=nt.nodes.new('ShaderNodeMixRGB');mx.inputs[0].default_value=.10;nt.links.new(g.outputs['Position'],mx.inputs[1]);nt.links.new(g.outputs['Position'],ns.inputs['Vector']);nt.links.new(ns.outputs['Color'],mx.inputs[2]);mx.blend_type='ADD';nt.links.new(mx.outputs[0],V.inputs['Vector']);r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.56,.47,.42,1);r.color_ramp.elements[1].color=(.93,.90,.84,1);r.color_ramp.elements[1].position=.045;nt.links.new(V.outputs['Distance'],r.inputs[0]);nt.links.new(r.outputs[0],p.inputs['Base Color'])
    b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.8;b.inputs['Distance'].default_value=.25;nt.links.new(r.outputs[0],b.inputs['Height']);nt.links.new(b.outputs[0],p.inputs['Normal'])
    add([(-900,-60,0),(900,-60,0),(900,1800,0),(-900,1800,0)],[(0,1,2,3)],salt)
    wood=[mat(c,.7) for c in((.74,.50,.30),(.66,.43,.25),(.80,.57,.36))];post=mat((.50,.32,.19),.8);st=mat((.86,.88,.9),.16,1);ring=mat((.93,.10,.05),.45);wh=mat((.95,.94,.9),.5)
    Z=13;x=-26
    while x<2.6:box((x+R.uniform(-.01,.01),0,Z),(.50,3.4,.14),R.choice(wood),.02);x+=.54
    for y in(-1.35,1.35):box((-12,y,Z-.26),(29,.22,.36),post,.02)
    for x in(-24,-17,-10,-3.4):
        for y in(-1.35,1.35):tube([(x,y,-.5),(x,y,Z+0)],.17,post)
        if 1:tube([(x,-1.35,Z-.4),(x,1.35,Z-4)],.07,post)
    for q in(-.62,.62):  # swimming ladder, on the near side
        P=[(q,-.75,Z+.1),(q,-.75,Z+.95)]+[(q,-1.35+.6*math.cos(a),Z+.95+.6*math.sin(a)) for a in[i/14*math.pi for i in range(15)]]+[(q,-1.95,Z-4.1)];tube(P,.085,st)
    for z in(-.7,-1.55,-2.4,-3.25,-4.0):box((0,-1.95,Z+z),(1.24,.30,.10),st,.03)
    P=[(2.45,-1.62,Z-.1)];tor=[(2.2+0*0,-1.64+.0,0)]
    tube([(-6.6+.62*math.cos(a),-1.62,Z-.05+.62*math.sin(a)) for a in[i/40*2*math.pi for i in range(40)]],.155,ring,True)
    for a in(.785,2.356,3.927,5.498):tube([(-6.6+.62*math.cos(a+d),-1.62,Z-.05+.62*math.sin(a+d)) for d in(-.16,-.08,0,.08,.16)],.168,wh)
    world([(0,(.80,.90,.97)),(.10,(.42,.70,.95)),(.55,(.05,.26,.72))],.85);sun(4.2,.009,(46,0,38),(1,.95,.85));cam((7.5,-23,2.6),(-1.6,2,8.3),32)
dict(phone=phone,jetty=jetty)[K]()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.cycles.adaptive_threshold=.03;sc.render.resolution_x=W;sc.render.resolution_y=int(W*.625);sc.render.threads_mode='FIXED';sc.render.threads=4;sc.view_settings.view_transform='Standard';sc.render.filepath=OUT;bpy.ops.render.render(write_still=True);print('DONE')
