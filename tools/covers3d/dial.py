# The leap second cover: a sundial at midnight.
import bpy,math,sys,random
from mathutils import Vector
W=int(sys.argv[1]);SPP=int(sys.argv[2]);OUT=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;R=random.Random(4)
def mat(c,rough,bump=0,scale=6,metal=0,var=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;N,L=nt.nodes,nt.links;p=N['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    g=N.new('ShaderNodeNewGeometry');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.62;L.new(g.outputs['Position'],n.inputs['Vector'])
    if bump:b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.05;L.new(n.outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal'])
    if var:
        r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.68;r.color_ramp.elements[0].color=(*[x*(1-var) for x in c],1);r.color_ramp.elements[1].color=(*c,1);L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],p.inputs['Base Color'])
    return m
def add(v,f,m,name,bevel=0):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(m);me.validate();o=bpy.data.objects.new(name,me);sc.collection.objects.link(o)
    if bevel:b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=3
    return o
stone=mat((.62,.56,.46),.85,.5,5,0,.38);dark=mat((.045,.05,.05),.9);bronze=mat((.10,.23,.21),.5,.25,9,.7,.4);sand=mat((.055,.070,.066),.95,.5,3,0,.3)
def cyl(r,z0,z1,m,bev=.03,seg=192):
    v=[(r*math.cos(a),r*math.sin(a),z) for z in(z0,z1) for a in[2*math.pi*i/seg for i in range(seg)]];f=[tuple(range(seg))[::-1],tuple(range(seg,2*seg))]+[(i,(i+1)%seg,seg+(i+1)%seg,seg+i) for i in range(seg)]
    return add(v,f,m,'c',bev)
cyl(5.2,-.1,.22,stone,.05);cyl(4.6,.22,.46,stone,.05);T=.462
def ring(a,b):
    n=240;v=[];f=[]
    for i in range(n):
        t=2*math.pi*i/n;v+=[(a*math.cos(t),a*math.sin(t),T),(b*math.cos(t),b*math.sin(t),T)]
    for i in range(n):j=(i+1)%n;f.append((2*i,2*i+1,2*j+1,2*j))
    add(v,f,dark,'r')
ring(4.28,4.33);ring(3.36,3.40)
lat=math.radians(50);base=Vector((0,-1.55,0))
for h in[x/4 for x in range(-28,29)]:
    H=math.radians(15*h);th=math.atan2(math.sin(lat)*math.sin(H),math.cos(H));d=Vector((math.sin(th),math.cos(th),0));full=h==int(h)
    def hit(r):
        b=base.dot(d);return -b+math.sqrt(b*b-base.dot(base)+r*r)
    a,b=(hit(1.7 if int(h)%3==0 else 2.5),hit(3.36)) if full else (hit(3.40),hit(3.75 if (h*2)==int(h*2) else 3.58))
    p,q=base+d*a,base+d*b;s=Vector((d.y,-d.x,0))*(.026 if full else .014);add([tuple(x+Vector((0,0,T))) for x in(p-s,q-s,q+s,p+s)],[(0,1,2,3)],dark,'l')
ro=['VI','VII','VIII','IX','X','XI','XII','I','II','III','IV','V','VI']
for i,t in enumerate(ro):
    h=i-6;H=math.radians(15*h);th=math.atan2(math.sin(lat)*math.sin(H),math.cos(H));d=Vector((math.sin(th),math.cos(th),0));b=base.dot(d);r=-b+math.sqrt(b*b-base.dot(base)+3.98**2);p=base+d*r
    c=bpy.data.curves.new('t','FONT');c.body=t;c.size=.50;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.002;o=bpy.data.objects.new('t',c);c.materials.append(dark);sc.collection.objects.link(o);o.location=(p.x,p.y,T+.002);o.rotation_euler=(0,0,-math.atan2(p.x,p.y))
# gnomon
Lg=3.9;ht=Lg*math.tan(lat);w=.075;y0=base.y;prof=[(y0,T),(y0+Lg,T),(y0+Lg-.12,T+.5)]
top=(y0+Lg*.99,T+ht*.99);n=14
for i in range(1,n):
    t=i/n;prof.append((y0+Lg-.12-1.05*math.sin(math.pi*t)*(1-.35*t)+.08*t,T+.5+(ht-.5)*t*.985))
prof.append(top);k=len(prof)
add([(s*w,y,z) for s in(-1,1) for y,z in prof],[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)],bronze,'g',.018)
# ground, softly uneven
n=120;S=90;v=[];f=[]
for j in range(n+1):
    for i in range(n+1):
        x=(i/n-.5)*S;y=(j/n)*S-14;rr=math.hypot(x,y);k=min(1,max(0,(rr-6)/10));v.append((x,y,k*(.35*math.sin(x*.21+1)*math.cos(y*.17)+.25*math.sin(x*.09-y*.13))-.02))
for j in range(n):
    for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
o=add(v,f,sand,'ground');[setattr(p,'use_smooth',True) for p in o.data.polygons]
w_=bpy.data.worlds.new('w');sc.world=w_;w_.use_nodes=True;nt=w_.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],rp.inputs[0]);nt.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1
e=rp.color_ramp;e.elements[0].position=0;e.elements[0].color=(.055,.200,.205,1);e.elements[1].position=.62;e.elements[1].color=(.003,.018,.030,1);q=e.elements.new(.075);q.color=(.034,.140,.150,1);q=e.elements.new(.19);q.color=(.014,.070,.085,1)
s=bpy.data.lights.new('m','SUN');s.energy=4.2;s.color=(.80,.93,1.);s.angle=.012;o=bpy.data.objects.new('m',s);sc.collection.objects.link(o);o.rotation_euler=(math.radians(56),0,math.radians(float(sys.argv[4]) if len(sys.argv)>4 else -118))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=31;co.location=(-5.0,-9.6,2.75);co.rotation_euler=(Vector((.55,0,2.75))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.cycles.adaptive_threshold=.03;sc.render.resolution_x=W;sc.render.resolution_y=int(W*.625);sc.render.threads_mode='FIXED';sc.render.threads=4;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True);print('DONE')
