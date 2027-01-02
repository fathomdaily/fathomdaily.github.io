# The tulip cover: python windsock.py WIDTH SAMPLES out.png (needs bpy). A windsock on a pole that happens to be a striped tulip, and no wind.
import bpy,math,sys,random
from mathutils import Vector,noise
W,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];H=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mat(c,r=.6,metal=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=metal;return m
def obj(v,f,m,smooth=True):
    me=bpy.data.meshes.new('o');me.from_pydata(v,[],f);me.materials.append(m)
    for p in me.polygons:p.use_smooth=smooth
    o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);return o
def tube(pts,r,m,n=20):
    pts=[Vector(p) for p in pts];v=[];f=[]
    for i,p in enumerate(pts):
        t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized();a=t.cross(Vector((0,1,0))).normalized();b=t.cross(a)
        v+=[p+(a*math.cos(2*math.pi*j/n)+b*math.sin(2*math.pi*j/n))*r for j in range(n)]
    for i in range(len(pts)-1):f+=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for j in range(n)]
    return obj(v,f,m)
# petal cloth: cream with red flames that run up from the hem, painted by vertex colour
pm=bpy.data.materials.new('petal');pm.use_nodes=True;nt=pm.node_tree;b=nt.nodes['Principled BSDF'];at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='c';nt.links.new(at.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.55
try:b.inputs['Transmission Weight'].default_value=0;b.inputs['Sheen Weight'].default_value=.3
except KeyError:pass
RED,CREAM=Vector(H('c8102e')),Vector(H('fff3dc'));green=mat(H('3f7d3a'),.5)
top=Vector((.55,0,3.05))
# axis of the hanging head: it leaves the stalk sideways and falls
def axis(s):
    a=Vector((.55,0,3.05));b=Vector((1.25,0,3.25));c=Vector((1.62,0,2.2));d=Vector((1.55,0,.62));return a*(1-s)**3+3*b*s*(1-s)**2+3*c*s*s*(1-s)+d*s**3
def petal(k,inner):
    NU,NV=90,150;v=[];f=[];col=[];a0=k*2*math.pi/3+(math.pi/3 if inner else 0)+.35
    for i in range(NV+1):
        s=i/NV;p=axis(.06+.94*s*(0.95 if inner else 1));q=axis(min(1,.06+.94*s+.01));p0=axis(max(0,.06+.94*s-.01));t=(q-p0).normalized();A=t.cross(Vector((0,1,0))).normalized();B=t.cross(A)
        R=(.64*math.sin(math.pi*min(1,s**.62)*.60+.05)**.9)*(1-.16*s**3)*(.86 if inner else 1)
        wd=(math.sin(math.pi*min(1,(s*.93+.07))**.85)**.62)*1.28
        for j in range(NU+1):
            u=2*j/NU-1;an=a0+u*wd*.98;fold=.035*math.sin(u*9+k*2)*s+.05*noise.noise(Vector((u*2+k*5,s*3,inner*9)))*s
            r=R*(1+fold)*(1+.10*abs(u)**3*s);drop=-.05*abs(u)**2*s
            v.append(p+(A*math.cos(an)+B*math.sin(an))*r+t*drop)
            edge=1-abs(u);n1=noise.noise(Vector((u*9+k*7+inner*3,s*1.6,k)))+.55*noise.noise(Vector((u*26+k*3,s*3.1,4+k)))
            flame=n1+ .95*(.50-edge)+.42*(s-.45)
            x=min(1,max(0,(flame-.02)*16));mid=min(1,max(0,(.055-abs(u+.03*math.sin(s*9)))*40))*(1 if s<.93 else 0)
            x=max(x,mid*.95);cc=CREAM.lerp(RED,x);col.append((*cc,1))
    for i in range(NV):
        for j in range(NU):a=i*(NU+1)+j;f.append((a,a+1,a+NU+2,a+NU+1))
    o=obj(v,f,pm);ca=o.data.color_attributes.new('c','FLOAT_COLOR','POINT')
    for i,c in enumerate(col):ca.data[i].color=c
    m=o.modifiers.new('s','SOLIDIFY');m.thickness=.012
for k in range(3):petal(k,True)
for k in range(3):petal(k,False)
# the pole is the stalk
pole=mat(H('f4f4f0'),.35);red=mat(H('c8102e'),.4)
tube([(0,0,-9),(0,0,-3),(0,0,0),(0,0,3.3)],.06,pole,32)
tube([(0,0,3.12),(.2,0,3.12),(.42,0,3.1),(.62,0,3.08),(.74,0,3.02)],.05,green)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.12,location=(0,0,3.38),segments=40,ring_count=24);o=bpy.context.object;o.data.materials.append(red)
for p in o.data.polygons:p.use_smooth=True
# two leaves low on the pole, as on any tulip
for sgn,L,z0 in((-1,2.5,-2.5),(1,1.9,-2.35)):
    v=[];f=[];N,M=60,14
    for i in range(N+1):
        s=i/N;c=Vector((sgn*(.05+1.05*s**1.5),-.1*s,z0+L*(s-.28*s**3)));w=.30*math.sin(math.pi*min(1,s*.93+.07))**.8
        for j in range(M+1):
            u=2*j/M-1;v.append(c+Vector((sgn*-.25*u*w*(.4+s),u*w,0))+Vector((-sgn*.22*abs(u)*w*-1,0,.25*w*abs(u))))
    for i in range(N):
        for j in range(M):a=i*(M+1)+j;f.append((a,a+1,a+M+2,a+M+1))
    o=obj(v,f,green);o.modifiers.new('s','SOLIDIFY').thickness=.02
l=bpy.data.lights.new('s','SUN');l.energy=3.4;l.angle=.02;l.color=(1,.95,.86);o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in(52,0,-38)]
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Window'],sp.inputs[0]);nt.links.new(sp.outputs[1],cr.inputs[0]);cr.color_ramp.elements[0].color=(*H('ffd9a0'),1);cr.color_ramp.elements[1].color=(*H('f59a3c'),1)
lp=nt.nodes.new('ShaderNodeLightPath');b2=nt.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=(1,.93,.85,1);b2.inputs[1].default_value=.75;mx=nt.nodes.new('ShaderNodeMixShader');nt.links.new(cr.outputs[0],bg.inputs[0]);nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);nt.links.new(b2.outputs[0],mx.inputs[1]);nt.links.new(bg.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],nt.nodes['World Output'].inputs[0])
c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o;c.lens=60;o.location=(-.4,-11.5,1.0);o.rotation_euler=(Vector((-.4,0,1.55))-o.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.view_settings.view_transform='Standard';sc.render.resolution_x=W;sc.render.resolution_y=W*5//8;sc.render.filepath=OUT;sc.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
