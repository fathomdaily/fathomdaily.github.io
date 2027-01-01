# The Tunguska cover: python matches.py WIDTH SAMPLES out.png [floor head] (needs bpy)
import bpy,math,sys,random
from mathutils import Vector,Matrix
W,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];H=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4));FL=H(sys.argv[4] if len(sys.argv)>4 else '1f3fd0');HD=H(sys.argv[5] if len(sys.argv)>5 else 'ff4a2a')
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;R=random.Random(4)
def mat(c,r):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;return m
woods=[mat(H(h),.7) for h in('f3d9a8','ecca92','f7e3bd','e6c187')];red=mat(HD,.45);floor=mat(FL,.85)
def match(w):
    L,a=1.0,.032;v=[(x*a,y*a,z) for z in(0,L) for y in(-1,1) for x in(-1,1)];f=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)];n=10;k=7;b=len(v)
    for i in range(k+1):
        t=math.pi*i/k;r=.062*math.sin(t)**.8 if 0<i<k else .001;z=L-.01-.105*math.cos(t)
        v+=[(r*math.cos(2*math.pi*j/n),r*math.sin(2*math.pi*j/n),z) for j in range(n)]
    for i in range(k):f+=[(b+i*n+j,b+i*n+(j+1)%n,b+(i+1)*n+(j+1)%n,b+(i+1)*n+j) for j in range(n)]
    me=bpy.data.meshes.new('m');me.from_pydata(v,[],f);me.materials.append(w);me.materials.append(red)
    for i,p in enumerate(me.polygons):
        if i>=6:p.material_index=1;p.use_smooth=True
    return me
M=[match(w) for w in woods]
me=bpy.data.meshes.new('f');me.from_pydata([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[],[(0,1,2,3)]);me.materials.append(floor);sc.collection.objects.link(bpy.data.objects.new('f',me))
pts={};cell=.215;cnt=0
for _ in range(60000):
    x,y=R.uniform(-13,13),R.uniform(-8,14);d=math.hypot(x,y)
    up=d<1.25;s=.34 if up else .30
    k=(int(x//.3),int(y//.3))
    if any((x-u)**2+(y-w)**2<s*s for i in(-1,0,1) for j in(-1,0,1) for u,w in pts.get((k[0]+i,k[1]+j),[])):continue
    if 1.25<=d<1.75:continue
    pts.setdefault(k,[]).append((x,y));o=bpy.data.objects.new('m',R.choice(M));sc.collection.objects.link(o);cnt+=1
    if up:o.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(R.gauss(0,.045),4,'X')@Matrix.Rotation(R.gauss(0,.045),4,'Y')@Matrix.Rotation(R.random()*6,4,'Z')
    else:
        a=math.atan2(y,x)+R.gauss(0,.10);o.matrix_world=Matrix.Translation((x,y,.04+R.random()*.10))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.pi/2-R.uniform(-.01,.10),4,'Y')@Matrix.Rotation(R.random()*1.5,4,'Z')
print(cnt)
l=bpy.data.lights.new('s','SUN');l.energy=3.6;l.angle=.03;l.color=(1,.94,.84);o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in(50,8,-58)]
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.82,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o;c.lens=50;o.location=(0,-9.2,11.2);o.rotation_euler=(Vector((0,.15,.1))-o.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.view_settings.view_transform='Standard';sc.render.resolution_x=W;sc.render.resolution_y=W*5//8;sc.render.filepath=OUT;sc.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
