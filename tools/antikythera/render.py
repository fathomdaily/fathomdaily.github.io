import bpy,math,random,sys
from math import pi,cos,sin
from mathutils import Vector,Euler
W=int(sys.argv[1]);SPP=int(sys.argv[2]);OUT=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(4)
def mat(age,name='b'):
    m=bpy.data.materials.new(name+str(age));m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;p=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord')
    def noise(sc_,det=8,rough=.6):
        n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc_;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rough;L.new(tc.outputs['Object'],n.inputs['Vector']);return n.outputs[0]
    def ramp(inp,a,b,ca,cb):
        r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=a;r.color_ramp.elements[1].position=b;r.color_ramp.elements[0].color=(*ca,1);r.color_ramp.elements[1].color=(*cb,1);L.new(inp,r.inputs[0]);return r.outputs[0]
    def mix(f,a,b):
        x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(f,x.inputs['Factor']);L.new(a,x.inputs[6]);L.new(b,x.inputs[7]);return x.outputs[2]
    metal=ramp(noise(3.,6),.35,.7,(.80,.45,.17),(1.,.72,.36))
    pat=ramp(noise(9.,10,.7),.32,.68,(.012,.085,.075),(.20,.46,.37))
    crust=ramp(noise(5.,8),.45,.62,(.10,.045,.018),(.30,.17,.075))
    pat2=mix(ramp(noise(4.,6),.52,.60,(0,0,0),(1,1,1)),pat,crust)
    t=.80-.62*age
    f=ramp(noise(2.6,12,.68),max(0,t-.05),min(1,t+.05),(0,0,0),(1,1,1))
    L.new(mix(f,metal,pat2),p.inputs['Base Color'])
    inv=N.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1.;L.new(f,inv.inputs[1]);L.new(inv.outputs[0],p.inputs['Metallic'])
    r=N.new('ShaderNodeMath');r.operation='MULTIPLY_ADD';L.new(f,r.inputs[0]);r.inputs[1].default_value=.62;r.inputs[2].default_value=.19+.12*age;L.new(r.outputs[0],p.inputs['Roughness'])
    b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.10+.75*age;b.inputs['Distance'].default_value=.012+.022*age;ad=N.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';L.new(noise(22.,8,.7),ad.inputs[0]);L.new(f,ad.inputs[1]);n2=N.new('ShaderNodeMath');n2.operation='MULTIPLY';L.new(noise(60.,4),n2.inputs[0]);n2.inputs[1].default_value=.10;L.new(n2.outputs[0],ad.inputs[2]);L.new(ad.outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal'])
    return m
def solid(col,rough=.3,metal=0,em=0,name='s'):
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if em:p.inputs['Emission Color'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=em
    return m
# every flat part is drawn in YZ-like plane then stood up so that its axis is world X
def flat(loops,th,bev,m,x,off=(0,0),spin=0,par=None):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=th/2;c.bevel_depth=bev;c.bevel_resolution=1
    for lp in loops:
        s=c.splines.new('POLY');s.points.add(len(lp)-1);s.use_cyclic_u=True
        for i,(a,b) in enumerate(lp):s.points[i].co=(a,b,0,1)
    o=bpy.data.objects.new('f',c);sc.collection.objects.link(o);o.data.materials.append(m);put(o,x,off,spin);return o
def put(o,x,off=(0,0),spin=0):
    o.rotation_mode='QUATERNION';o.rotation_quaternion=Euler((pi/2,0,-pi/2)).to_quaternion()@Euler((0,0,spin)).to_quaternion();o.location=(x,-off[0],off[1])
circ=lambda r,n=160,cx=0,cy=0:[(cx+r*cos(2*pi*i/n),cy+r*sin(2*pi*i/n)) for i in range(n)]
def teeth(r,n,h):
    o=[]
    for i in range(n):
        for a,rr in((0,r-h),(.5,r)):o.append((rr*cos(2*pi*(i+a)/n),rr*sin(2*pi*(i+a)/n)))
    return o
def sector(r0,r1,a0,a1,w):
    n=40;o=[]
    A0,A1=a0+math.asin(w/r1),a1-math.asin(w/r1);B0,B1=a0+math.asin(min(.99,w/r0)),a1-math.asin(min(.99,w/r0))
    if B1<=B0:B0=B1=(a0+a1)/2
    o+=[(r1*cos(A0+(A1-A0)*i/n),r1*sin(A0+(A1-A0)*i/n)) for i in range(n+1)];o+=[(r0*cos(B1+(B0-B1)*i/8),r0*sin(B1+(B0-B1)*i/8)) for i in range(9)];return o
def gear(r,n,m,x,off=(0,0),spin=0,spokes=0,th=.045,h=None,hole=.05,rim=.14,hub=.16,w=.05):
    l=[teeth(r,n,h or 2.6*r/n)]
    if spokes:l+=[sector(r*hub,r*(1-rim),2*pi*k/spokes,2*pi*(k+1)/spokes,r*w) for k in range(spokes)]
    l.append(circ(hole,40));return flat(l,th,.006,m,x,off,spin)
def ring(r1,r0,m,x,th=.04,n=220):return flat([circ(r1,n),circ(r0,n)],th,.006,m,x)
def tube(pts,r,m,x,off=(0,0),cyc=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=cyc
    for i,(a,b) in enumerate(pts):s.points[i].co=(a,b,0,1)
    o=bpy.data.objects.new('t',c);sc.collection.objects.link(o);o.data.materials.append(m);put(o,x,off);return o
def ball(r,m,x,a,b):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=48,ring_count=24,location=(x,-a,b));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
def ticks(r0,r1,n,m,x,w=.004,th=.012):
    v=[];f=[]
    for i in range(n):
        a=2*pi*i/n;c,s=cos(a),sin(a);k=len(v)
        for rr,d in((r0,-w),(r0,w),(r1,w),(r1,-w)):v.append((rr*c-d*s,rr*s+d*c,0))
        f.append((k,k+1,k+2,k+3))
    me=bpy.data.meshes.new('k');me.from_pydata(v,[],f);o=bpy.data.objects.new('k',me);sc.collection.objects.link(o);o.data.materials.append(m);put(o,x);return o
X=[-3.55,-3.0,-2.35,-1.62,-.85,-.08,.68,1.50,3.75]
A=[0,0,.05,.16,.30,.46,.60,.78,1.]
M=[mat(a) for a in A];dark=solid((.03,.014,.006),.6,name='dark')
F=lambda x:x-.0285   # just in front of a face
# 0 pointer, Sun and Moon
tube([(0,0),(.74*cos(1.0),.74*sin(1.0))],.013,M[0],X[0]);ball(.125,solid((1.,.36,.05),.4,0,2.6,name='sun'),X[0],.0,.0);pl_=bpy.data.lights.new('s','POINT');pl_.energy=34;pl_.color=(1,.62,.28);pl_.shadow_soft_size=.13;po=bpy.data.objects.new('s',pl_);sc.collection.objects.link(po);po.location=(X[0]-.0,0,0)
0
ball(.10,solid((.86,.88,.92),.45,0,name='moon'),X[0],.74*cos(1.0),.74*sin(1.0))
# 1 zodiac and calendar
ring(1.26,1.10,M[1],X[1]);ring(1.07,.93,M[1],X[1]+.02);ticks(1.185,1.252,180,dark,F(X[1]),.0050);ticks(1.10,1.255,12,dark,F(X[1]),.011);ticks(1.135,1.165,72,dark,F(X[1]),.010);ticks(1.0,1.06,177,dark,F(X[1])+.02,.0045);ticks(.95,.978,60,dark,F(X[1])+.02,.009);ticks(.935,1.06,12,dark,F(X[1])+.02,.010)
# 2 the planets
G=[(.80,(.95,.12,.05),2.2),(.66,(.96,.90,.74),4.0),(.52,(.08,.25,.85),5.3),(.38,(.05,.55,.42),.4),(.25,(.75,.75,.8),3.1)]
for r,c,a in G:
    ring(r+.035,r-.035,M[2],X[2]+.12*(r-.5));ball(.042,solid(c,.08,0,.25,name='gem'),X[2]+.12*(r-.5)-.04,r*cos(a),r*sin(a))
# 3 planet wheels
gear(.98,120,M[3],X[3]+.10,spokes=6,rim=.09,hub=.2,w=.045,spin=.2)
for a,r,n in((.3,.30,38),(1.6,.24,30),(2.75,.34,44),(4.1,.27,34),(5.2,.32,40)):gear(r,n,M[3],X[3],(.60*cos(a),.60*sin(a)),a,5,rim=.2,hub=.3,w=.09,hole=.03)
gear(.20,26,M[3],X[3])
# 4 the great wheel, 223 teeth, four spokes
gear(1.34,223,M[4],X[4],spokes=4,rim=.10,hub=.14,w=.085,th=.06,spin=.35,h=.03);gear(.36,64,M[4],X[4]-.07)
# 5 the train
for (a,b),r,n,s in(((0,0),.42,64,5),((.60,.30),.25,38,0),((-.52,.50),.29,48,4),((-.55,-.46),.33,53,5),((.35,-.62),.30,50,0),((.93,-.22),.24,32,4),((-.98,.05),.20,24,0)):gear(r,n,M[5],X[5]+random.uniform(-.05,.05),(a,b),random.random(),s,rim=.17,hub=.25,w=.08,hole=.035)
# 6 the Moon's pin and slot, riding on a larger wheel
gear(1.12,223,M[6],X[6]+.06,spokes=5,rim=.12,hub=.16,w=.07,spin=.9,h=.026);gear(.33,50,M[6],X[6]-.02,(.40,.42),0,0,hole=.04);gear(.33,50,M[6],X[6]-.09,(.413,.427),.1,3,rim=.2,hub=.3,w=.1,hole=.04);ball(.03,M[0],X[6]-.13,.56,.58)
# 7 the back: two spirals
hw,hh,c=.98,1.52,.08
pl=[(-hw+c,-hh),(hw-c,-hh),(hw,-hh+c),(hw,hh-c),(hw-c,hh),(-hw+c,hh),(-hw,hh-c),(-hw,-hh+c)]
def spiral(cy,turns,r0,r1):
    n=int(turns*90);p=lambda i,d:((r0+(r1-r0)*i/n+d)*cos(2*pi*turns*i/n+pi/2),cy+(r0+(r1-r0)*i/n+d)*sin(2*pi*turns*i/n+pi/2));return [p(i,.014) for i in range(n+1)]+[p(i,-.014) for i in range(n,-1,-1)]
flat([pl,spiral(.74,5,.28,.68),spiral(-.74,4,.28,.68)],.05,.004,M[7],X[7])
for cy in(.74,-.74):tube([(0,cy),(.62*cos(2.4+cy),cy+.62*sin(2.4+cy))],.012,M[7],X[7]-.05);tube(circ(.13,60,0,cy),.012,M[7],X[7]-.035,cyc=True)
# 8 what the sea left
def wreck():
    o=flat([teeth(1.18,223,.026)]+[sector(.2,1.0,2*pi*k/4,2*pi*(k+1)/4,.10) for k in range(4)],.13,.01,M[8],X[8],(0,0),.5)
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));q=bpy.data.objects.new('w',me);sc.collection.objects.link(q);q.rotation_mode='QUATERNION';q.rotation_quaternion=o.rotation_quaternion;q.location=o.location;bpy.data.objects.remove(o)
    lumps=[]
    for i in range(34):
        a=random.uniform(2.2,5.6);r=random.uniform(.1,1.12);s=random.uniform(.05,.21);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=s,location=(X[8]+random.uniform(-.05,.12),-r*cos(a),r*sin(a)));l=bpy.context.object;l.scale=(.42,random.uniform(.8,1.5),random.uniform(.6,1.2));l.rotation_euler=(random.random()*6,0,0);lumps.append(l)
    # bite away the lost third
    cut=[]
    for a,r,s in((.15,1.15,.52),(.75,1.2,.55),(1.35,1.3,.42),(-.45,1.3,.42)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=s,location=(X[8],-r*cos(a),r*sin(a)));cut.append(bpy.context.object)
    bpy.ops.object.select_all(action='DESELECT')
    for l in lumps+[q]:l.select_set(True)
    bpy.context.view_layer.objects.active=q;bpy.ops.object.join()
    rm=q.modifiers.new('r','REMESH');rm.mode='VOXEL';rm.voxel_size=.0095
    for cc in cut:
        b=q.modifiers.new('b','BOOLEAN');b.operation='DIFFERENCE';b.object=cc;b.solver='FLOAT' if bpy.app.version[0]>=5 else 'FAST';cc.hide_render=True
        t=bpy.data.textures.new('n','CLOUDS');t.noise_scale=.16;d=cc.modifiers.new('d','DISPLACE');d.texture=t;d.strength=.35
    for ns,st in((.25,.10),(.075,.06),(.022,.022)):
        t=bpy.data.textures.new('n','CLOUDS');t.noise_scale=ns;t.noise_depth=4;d=q.modifiers.new('d','DISPLACE');d.texture=t;d.strength=st;d.texture_coords='GLOBAL'
    q.data.materials.clear();q.data.materials.append(M[8])
    for i in range(46):
        a=random.gauss(.5,.55);r=random.uniform(.75,1.75);s=.012+.05*random.random()**3
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=s,location=(X[8]+random.uniform(-.3,.9),-r*cos(a),r*sin(a)));l=bpy.context.object;l.scale=[random.uniform(.5,1.3) for _ in'xyz'];l.data.materials.append(M[8])
for cy in(1.46,.0,-1.46):
    for rrow in(-.03,.03) if cy==0 else (0,):
        x=-.86
        while x<.86:
            wd=random.uniform(.016,.03)
            if random.random()>.16:tube([(x,cy+rrow-.012),(x+wd*random.random(),cy+rrow+.012),(x+wd,cy+rrow+random.choice([-.012,.0]))],.0028,dark,X[7]-.031)
            x+=wd+.014
wreck()
# the axis
c=solid((1.,.62,.28),.3,0,3.2,name='thread');bpy.ops.mesh.primitive_cylinder_add(radius=.0065,depth=X[8]-X[0]+.2,location=((X[0]+X[8])/2,0,0),rotation=(0,pi/2,0));bpy.context.object.data.materials.append(c)
# light
def area(loc,to,size,e,col):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-7.5,-3.2,4.4),(-2.0,0,0),3.0,520,(1,.88,.70));area((-6,-6,-3),(-1.5,0,0),3,140,(1,.75,.5));area((-4.5,5,-1.5),(-1,0,0),2.0,120,(1,.55,.28));area((7.5,-5,3.5),(3.4,0,0),3,640,(.45,.82,.92));area((3.6,-6,.5),(3.7,0,0),2,170,(1,.90,.78));area((1.2,4.5,4.5),(1.2,0,0),2.5,260,(.55,.85,.95));area((1.2,-6,1.0),(1.4,0,0),2.2,90,(1,.86,.70))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.0012,.0035,.005,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=56
co.location=(-6.3,-10.6,2.7);tgt=Vector((.05,0,-.04));co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.render.resolution_x=W;sc.render.resolution_y=int(W*.625);sc.render.threads_mode='FIXED';sc.render.threads=4;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.cycles.adaptive_threshold=.03;sc.render.filepath=OUT;sc.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True);print('DONE')
