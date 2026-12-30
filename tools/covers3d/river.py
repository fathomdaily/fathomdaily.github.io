# The Pirahã cover: a light about to go round a bend in the river.
import bpy,math,sys,random
from mathutils import Vector
W=int(sys.argv[1]);SPP=int(sys.argv[2]);OUT=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;R=random.Random(12)
FOG=(.040,.175,.180)
def mat(c,rough,fog=1.,em=0,bump=0,metal=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;N,L=nt.nodes,nt.links;p=N['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if em:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=em
    if fog:
        cd=N.new('ShaderNodeCameraData');mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=14;mr.inputs['From Max'].default_value=95;mr.inputs['To Max'].default_value=fog;L.new(cd.outputs['View Distance'],mr.inputs[0])
        e=N.new('ShaderNodeEmission');e.inputs[0].default_value=(*FOG,1);x=N.new('ShaderNodeMixShader');L.new(mr.outputs[0],x.inputs[0]);L.new(p.outputs[0],x.inputs[1]);L.new(e.outputs[0],x.inputs[2]);L.new(x.outputs[0],N['Material Output'].inputs[0])
    if bump:
        g=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.5,1.7,1);L.new(g.outputs['Position'],mp.inputs['Vector']);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.9;n.inputs['Detail'].default_value=5;n.inputs['Roughness'].default_value=.55;L.new(mp.outputs[0],n.inputs['Vector']);b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.06;L.new(n.outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal'])
    return m
leaf=[mat(c,.85,.92) for c in((.010,.040,.030),(.014,.052,.036),(.007,.030,.028))];bark=mat((.020,.024,.020),.9,.92);bank=mat((.010,.022,.018),.95,.92)
def add(v,f,m,name):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(m);return me
def leafcloud(n,rx,rz,z0,sz,m,seed):
    r=random.Random(seed);v=[];f=[];lob=[(r.gauss(0,.5)*rx,r.gauss(0,.5)*rx,z0+r.uniform(-.4,.5)*rz,r.uniform(.45,.85)*rx) for _ in range(7)]
    for _ in range(n):
        a,b,c,d=r.choice(lob);u=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized();q=Vector((a,b,c))+Vector((u.x*d,u.y*d,u.z*d*.62))*r.uniform(.8,1.06);s=sz*r.uniform(.6,1.4);t=u.orthogonal().normalized();w=u.cross(t);an=r.random()*6.28;t,w=t*math.cos(an)+w*math.sin(an),w*math.cos(an)-t*math.sin(an);k=len(v);dr=Vector((0,0,-.35*s));v+=[q-t*s,q-w*s*.36+u*.05,q+t*s+dr,q+w*s*.36+u*.05];f.append((k,k+1,k+2,k+3))
    return add(v,f,m,'tree')
def palm(seed):
    r=random.Random(seed);v=[];f=[];h=r.uniform(6.2,8.4);lx,ly=r.uniform(-.8,.8),r.uniform(-.4,.4);n=12
    for i in range(n+1):
        t=i/n
        for k in range(6):a=k*math.pi/3;w=.10*(1-.35*t);v.append((lx*t*t+w*math.cos(a),ly*t*t+w*math.sin(a),h*t))
    for i in range(n):
        for k in range(6):f.append((6*i+k,6*i+(k+1)%6,6*i+6+(k+1)%6,6*i+6+k))
    top=Vector((lx,ly,h))
    for j in range(17):
        a=j*2.4+r.random();el=r.uniform(-.1,1.15);L_=r.uniform(1.7,2.5);d=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el)));sd=Vector((-math.sin(a),math.cos(a),0));P=[top+d*L_*t+Vector((0,0,-1.5*t*t)) for t in[i/14 for i in range(15)]]
        for i in range(1,14):
            for s in(-1,1):
                ln=.52*math.sin(math.pi*min(1,i/14+.12))+.05;k=len(v);v+=[P[i],P[i]+(P[i+1]-P[i])*.55,P[i]+sd*s*ln+(P[i+1]-P[i])*1.1+Vector((0,0,-.30*ln))];f.append((k,k+1,k+2))
    return add([tuple(x) for x in v],f,leaf[1],'palm')
trees=[leafcloud(2600,1.9,2.4,3.6+.5*i,.19,leaf[i%3],i) for i in range(6)];bush=[leafcloud(1100,1.1,1.0,.55,.15,leaf[i%3],50+i) for i in range(4)];palms=[palm(80+i) for i in range(4)]
def put(me,x,y,z,s):
    o=bpy.data.objects.new('i',me);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,R.random()*6.28);o.scale=(s*R.uniform(.9,1.15),s*R.uniform(.9,1.15),s*R.uniform(.88,1.2))
c=lambda y:0 if y<17 else .024*(y-17)**2
HW=lambda y:5.0+.4*math.sin(y*.31)
def slope(y):return .048*max(0,y-17)
for side in(-1,1):
    y=-3
    while y<64:
        k=math.sqrt(1+slope(y)**2);nx,ny=side/k,-side*slope(y)/k;cx,cy=c(y),y
        for row in range(9):
            d=HW(y)+.3+row*1.25+R.uniform(-.4,.5);x,yy=cx+nx*d,cy+ny*d+R.uniform(-.7,.7)
            if any(abs((x-c(q)))/math.sqrt(1+slope(q)**2)<HW(q)-.1 for q in(yy-.5,yy,yy+.5)):continue
            if row==0:put(R.choice(bush),x,yy,0,R.uniform(.7,1.25));continue
            if row==1:put(R.choice(bush),x,yy,.3,R.uniform(1.1,1.8))
            if R.random()<.80:put(R.choice(trees),x,yy,-.4,R.uniform(.75,1.05)+.05*row)
            if R.random()<(.13 if row in(1,2) else .05):put(R.choice(palms),x,yy,0,R.uniform(.8,1.15))
        y+=.95/max(1,.55*math.sqrt(1+slope(y)**2))
me=add([(-90,-20,0),(140,-20,0),(140,200,0),(-90,200,0)],[(0,1,2,3)],mat((.004,.020,.022),.115,.62,0,.42),'water');sc.collection.objects.link(bpy.data.objects.new('water',me))
# far wall of forest
for i in range(420):
    x=R.uniform(-40,75);y=R.uniform(62,84);put(R.choice(trees),x,y,-.2,R.uniform(1.1,1.7))
# canoe with a light in it
LX,LY=float(sys.argv[4]) if len(sys.argv)>4 else 4.55,float(sys.argv[5]) if len(sys.argv)>5 else 35.5
yaw=math.atan2(1,slope(LY));v=[];f=[];n=22
for i in range(n+1):
    t=i/n*2-1;w=.34*(1-abs(t)**2.6);z=.34+.20*abs(t)**3
    v+=[(t*2.5,-w,z),(t*2.5,0,-.06),(t*2.5,w,z)]
for i in range(n):
    a=3*i;f+=[(a,a+1,a+4,a+3),(a+1,a+2,a+5,a+4)]
dk=mat((.006,.008,.008),.8,.25);me=add(v,f,dk,'canoe');o=bpy.data.objects.new('canoe',me);sc.collection.objects.link(o);o.location=(LX,LY,0);o.rotation_euler=(0,0,yaw)
u=Vector((math.cos(yaw),math.sin(yaw),0))
def blob(p,r,sc3,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=20,ring_count=12,location=p);b=bpy.context.object;b.scale=sc3;b.data.materials.append(m);bpy.ops.object.shade_smooth()
S=Vector((LX,LY,0))-u*1.5
blob(S+Vector((0,0,.72)),.24,(1,1,1.75),dk);blob(S+Vector((0,0,1.27)),.145,(1,1,1.15),dk)
lp=Vector((LX,LY,0))-u*.55+Vector((0,0,.62));blob(lp,.15,(1,1,1.35),mat((1.,.30,.045),.5,0,60))
l=bpy.data.lights.new('l','POINT');l.energy=900;l.color=(1,.42,.12);l.shadow_soft_size=.12;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=lp+Vector((0,-.1,.25))
# sky
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],rp.inputs[0]);nt.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1
e=rp.color_ramp;e.elements[0].position=0;e.elements[0].color=(.105,.340,.325,1);e.elements[1].position=.50;e.elements[1].color=(.006,.045,.062,1);q=e.elements.new(.17);q.color=(.040,.175,.185,1)
s=bpy.data.lights.new('m','SUN');s.energy=1.5;s.color=(.55,.85,.95);s.angle=.05;o=bpy.data.objects.new('m',s);sc.collection.objects.link(o);o.rotation_euler=(math.radians(52),0,math.radians(38))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=34;co.location=(-.6,-7,1.75);co.rotation_euler=(Vector((2.6,30,4.1))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.cycles.adaptive_threshold=.03;sc.render.resolution_x=W;sc.render.resolution_y=int(W*.625);sc.render.threads_mode='FIXED';sc.render.threads=4;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True);print('DONE')
