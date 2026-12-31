# The pulsar cover: chart paper unrolling out of the night, with one small smudge on it.
import bpy,math,sys,random
from mathutils import Vector
W=int(sys.argv[1]);SPP=int(sys.argv[2]);OUT=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;R=random.Random(1919)
K=[Vector(k) for k in((2.6,-10.5,.35),(1.7,-7.2,.10),(.1,-4.2,.42),(-1.5,-.8,.08),(-1.4,3.4,.50),(.7,7.6,.12),(2.6,12.5,.9),(1.9,18,4.2),(-.6,23,9.2),(-.2,29,15.5),(2.0,36,23),(2.4,46,34))]
N=2400
def cr(t):
    t=max(0,min(.99999,t))*(len(K)-1);i=int(t);f=t-i;P=lambda j:K[max(0,min(len(K)-1,j))];a,b,c,d=P(i-1),P(i),P(i+1),P(i+2)
    return .5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
raw=[cr(i/6000) for i in range(6001)];S=[0]
for a,b in zip(raw,raw[1:]):S.append(S[-1]+(b-a).length)
L=S[-1];pts=[];j=0
for i in range(N+1):
    s=L*i/N
    while j<5999 and S[j+1]<s:j+=1
    f=(s-S[j])/max(1e-9,S[j+1]-S[j]);pts.append(raw[j].lerp(raw[j+1],f))
HW=1.0;fr=[]
for i,p in enumerate(pts):
    t=(pts[min(N,i+1)]-pts[max(0,i-1)]).normalized();side=Vector((t.y,-t.x,0)).normalized();up=side.cross(t).normalized();fr.append((p,side,up))
def at(i,u,h=0):
    i=max(0,min(N,i));k=int(i);f=i-k;a=fr[k];b=fr[min(N,k+1)];p=a[0].lerp(b[0],f);sd=a[1].lerp(b[1],f);up=a[2].lerp(b[2],f);return p+sd*(u*HW)+up*(h+.05*u*u)
def mesh(v,f,m,sm=True):
    me=bpy.data.meshes.new('m');me.from_pydata(v,[],f);o=bpy.data.objects.new('m',me);sc.collection.objects.link(o);me.materials.append(m)
    if sm:
        for q in me.polygons:q.use_smooth=True
    return o
def mat(c,rough=.6,em=0,tr=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough
    if em:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=em
    return m
paper=mat((.97,.96,.93),.8);grid=mat((.55,.62,.86),.8);ink=mat((.03,.03,.16),.5);hot=mat((.90,.012,.02),.5,.5)
M=8;v=[at(i,-1+2*k/M) for i in range(N+1) for k in range(M+1)];f=[(a,a+1,a+M+2,a+M+1) for i in range(N) for k in range(M) for a in[i*(M+1)+k]];mesh(v,f,paper)
def strip(fn,i0,i1,step,w,m,h):
    v=[];f=[];i=i0;q=None;P=[]
    while i<=i1:P.append((i,fn(i)));i+=step
    for k,(i,u) in enumerate(P):
        a=P[max(0,k-1)];b=P[min(len(P)-1,k+1)];dx=(b[0]-a[0])*L/N;dy=(b[1]-a[1])*HW;n=math.hypot(dx,dy) or 1
        ox,oy=-dy/n*w,dx/n*w;v+=[at(i+ox*N/L,u+oy/HW,h),at(i-ox*N/L,u-oy/HW,h)]
        if k:f.append((2*k-2,2*k-1,2*k+1,2*k))
    mesh(v,f,m,False)
for k in range(-4,5):strip(lambda i,k=k:k*.22,0,N,4,.0035,grid,.004)
for i in range(0,N,11):
    a=[at(i-.12,-.88,.004),at(i+.12,-.88,.004),at(i+.12,.88,.004),at(i-.12,.88,.004)];mesh(a,[(0,1,2,3)],grid,False)
class Nz:
    def __init__(s,seed):r=random.Random(seed);s.v=[r.gauss(0,1) for _ in range(20011)]
    def __call__(s,x):
        k=math.floor(x);f=x-k;f=f*f*(3-2*f);return s.v[k%20011]*(1-f)+s.v[(k+1)%20011]*f
SC=float(sys.argv[4]) if len(sys.argv)>4 else 352
for c,amp,seed in((-.55,.035,1),(.0,.030,2),(.55,.040,3)):
    a,b,d,e=Nz(seed),Nz(seed+9),Nz(seed+20),Nz(seed+40)
    def fn(i,c=c,amp=amp,a=a,b=b,d=d,e=e):
        env=max(0,e(i*.018))**2;y=c+amp*(.8*a(i*.09)+.35*b(i*.6))+.05*env*d(i*1.1)
        return max(-.92,min(.92,y))
    if c==0:
        g=lambda i,fn=fn:fn(i)*(1-math.exp(-((i-SC)/10)**2))+.17*math.exp(-((i-SC)/6.0)**4)*Nz(77)(i*1.5)
        n77=Nz(77);g=lambda i,fn=fn:fn(i)*(1-math.exp(-((i-SC)/9)**4))+.125*math.exp(-((i-SC)/7.5)**4)*n77(i*.95)
        strip(g,0,SC-9,.25,.010,ink,.008);strip(g,SC-9,SC+9,.10,.021,hot,.010);strip(g,SC+9,N,.25,.010,ink,.008)
    else:strip(fn,0,N,.25,.010,ink,.008)
# the field
gm=bpy.data.materials.new('g');gm.use_nodes=True;nt=gm.node_tree;p=nt.nodes['Principled BSDF'];n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=10;tc=nt.nodes.new('ShaderNodeNewGeometry');nt.links.new(tc.outputs['Position'],n.inputs['Vector']);b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=0;b.inputs['Distance'].default_value=.01;nt.links.new(n.outputs[0],b.inputs['Height']);nt.links.new(b.outputs[0],p.inputs['Normal']);p.inputs['Base Color'].default_value=(.50,.40,.80,1);p.inputs['Roughness'].default_value=.95
mesh([(-200,-40,0),(200,-40,0),(200,160,0),(-200,160,0)],[(0,1,2,3)],gm)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],rp.inputs[0]);nt.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.72
e=rp.color_ramp;e.elements[0].position=0;e.elements[0].color=(.60,.48,.90,1);e.elements[1].position=.55;e.elements[1].color=(.80,.74,.98,1);q=e.elements.new(.16);q.color=(.68,.58,.94,1)
def area(loc,to,size,en,col):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=en;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
l=bpy.data.lights.new('s','SUN');l.energy=3.2;l.angle=.03;l.color=(1,.95,.86);o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=(math.radians(48),0,math.radians(-58))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=30
co.location=(-.2,-11.6,2.7);co.rotation_euler=(Vector((.35,0,3.15))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.render.resolution_x=W;sc.render.resolution_y=int(W*.625);sc.render.threads_mode='FIXED';sc.render.threads=4;sc.view_settings.view_transform='Standard';sc.view_settings.look='None'
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True);print('DONE',round(L,1))
