# The Benford cover: the fore-edge of an old book of tables. The grime follows 1/x, which is the law itself.
import bpy,math,sys,random
from mathutils import Vector
W=int(sys.argv[1]);SPP=int(sys.argv[2]);OUT=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
# book stands upright, fore-edge towards -Y. X = thickness (front of book at left), Z = height
T,HH,DD=3.5,3.8,2.6
def M(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;return m,nt.nodes,nt.links,nt.nodes['Principled BSDF']
def box(x0,x1,y0,y1,z0,z1,m,bev=.03,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(scale=True)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
# paper
paper,N,L,p=M('paper')
geo=N.new('ShaderNodeNewGeometry');sep=N.new('ShaderNodeSeparateXYZ');L.new(geo.outputs['Position'],sep.inputs[0])
def math_(op,a,b=None,c=None):
    n=N.new('ShaderNodeMath');n.operation=op
    for i,v in enumerate((a,b,c)):
        if v is None:continue
        if isinstance(v,(int,float)):n.inputs[i].default_value=v
        else:L.new(v,n.inputs[i])
    return n.outputs[0]
def noise(sx,sy,sz,scale,det=6,rough=.6):
    mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sx,sy,sz);L.new(geo.outputs['Position'],mp.inputs['Vector']);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=rough;L.new(mp.outputs[0],n.inputs['Vector']);return n.outputs[0]
X,Z=sep.outputs[0],sep.outputs[2]
u=math_('DIVIDE',math_('ADD',X,T/2),T)
law=math_('DIVIDE',1.0,math_('MULTIPLY_ADD',u,9.,1.))           # 1/x, x from 1 to 10
leaf=noise(1,.0,.004,30,4,.75)                                      # every leaf a little different
leaf2=noise(1,0,.0025,95,2,.5)
cloud=noise(1.5,1,1,1.15,7,.60)
zc=math_('SUBTRACT',Z,HH*.47);band=math_('EXPONENT',math_('MULTIPLY',math_('MULTIPLY',zc,zc),-.75))   # where thumbs go
g=math_('MULTIPLY',law,math_('MULTIPLY_ADD',band,1.9,.20))
g=math_('MULTIPLY',g,math_('MULTIPLY_ADD',cloud,1.45,.27))
g=math_('MULTIPLY',g,math_('MULTIPLY_ADD',leaf,1.1,.48))
g=math_('MINIMUM',math_('MULTIPLY',g,1.12),1.0)
r=N.new('ShaderNodeValToRGB');cr=r.color_ramp
for pos,c in((0,(.88,.76,.56)),(.10,(.80,.65,.44)),(.24,(.56,.38,.21)),(.45,(.22,.12,.060)),(.72,(.055,.028,.015)),(1,(.012,.007,.005))):
    e=cr.elements[0] if pos==0 else cr.elements[-1] if pos==1 else cr.elements.new(pos);e.color=(*c,1)
L.new(g,r.inputs[0])
sh=N.new('ShaderNodeMix');sh.data_type='RGBA';sh.blend_type='MULTIPLY';sh.inputs['Factor'].default_value=1;L.new(r.outputs[0],sh.inputs[6]);rr=N.new('ShaderNodeValToRGB');rr.color_ramp.elements[0].position=.30;rr.color_ramp.elements[1].position=.55;rr.color_ramp.elements[0].color=(.66,.58,.50,1);rr.color_ramp.elements[1].color=(1,1,1,1);L.new(leaf2,rr.inputs[0]);L.new(rr.outputs[0],sh.inputs[7]);L.new(sh.outputs[2],p.inputs['Base Color'])
L.new(math_('MULTIPLY_ADD',g,-.35,.85),p.inputs['Roughness'])
bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.9;bp.inputs['Distance'].default_value=.03;L.new(math_('ADD',leaf,leaf2),bp.inputs['Height']);L.new(bp.outputs[0],p.inputs['Normal'])
# the page block: gently hollow fore-edge
nx,nz=420,40;v=[];f=[];rnd=random.Random(3);w=[rnd.uniform(-.005,.005)+(rnd.uniform(-.035,.05) if rnd.random()<.55/(1+9*i/nx) else 0) for i in range(nx+1)]
for i in range(nx+1):
    x=-T/2+T*i/nx;y=.10*(1-(2*x/T)**2)+w[i]
    for z in(.10,HH-.10):v+=[(x,y,z),(x,DD,z)]
for i in range(nx):
    a=4*i;b=a+4;f+=[(a,b,b+2,a+2),(a+2,b+2,b+3,a+3),(a,a+1,b+1,b)]
f+=[(0,2,3,1),(4*nx,4*nx+1,4*nx+3,4*nx+2)]
me=bpy.data.meshes.new('pg');me.from_pydata(v,[],f);o=bpy.data.objects.new('pg',me);sc.collection.objects.link(o);me.materials.append(paper)
# leather boards
lea,N,L,p=M('leather');geo=N.new('ShaderNodeNewGeometry')
def ns(s,d=8,r=.65):
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=d;n.inputs['Roughness'].default_value=r;L.new(geo.outputs['Position'],n.inputs['Vector']);return n.outputs[0]
rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.35;rp.color_ramp.elements[1].position=.72;rp.color_ramp.elements[0].color=(.006,.030,.036,1);rp.color_ramp.elements[1].color=(.016,.070,.078,1);L.new(ns(2.2),rp.inputs[0])
ed=N.new('ShaderNodeValToRGB');ed.color_ramp.elements[0].position=.60;ed.color_ramp.elements[1].position=.72;L.new(geo.outputs['Pointiness'],ed.inputs[0])
mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(ed.outputs[0],mx.inputs['Factor']);L.new(rp.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(.30,.17,.085,1);L.new(mx.outputs[2],p.inputs['Base Color']);p.inputs['Roughness'].default_value=.46
b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.35;b.inputs['Distance'].default_value=.02;L.new(ns(26,4),b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal'])
for s in(-1,1):
    a,c=sorted((s*(T/2+.005),s*(T/2+.135)));box(a,c,-.16,DD+.1,0,HH,lea,.045,5)
box(-T/2-.13,T/2+.13,DD+.02,DD+.16,0,HH,lea,.06,5)
# ground and wall
def plain(c,rough):
    m,N,L,p=M('g');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;return m
RED=(.50,.060,.022)
vv=[(-40,-30,0),(40,-30,0),(40,5.0,0),(-40,5.0,0)];ff=[(0,1,2,3)]
for i in range(1,13):
    a=math.pi/2*i/12;vv+=[(-40,5+3*math.sin(a),3-3*math.cos(a)),(40,5+3*math.sin(a),3-3*math.cos(a))]
pl,pr=3,2
for i in range(12):
    l,q=4+2*i,5+2*i;ff.append((pl,pr,q,l));pl,pr=l,q
vv+=[(-40,8,40),(40,8,40)];ff.append((pl,pr,len(vv)-1,len(vv)-2))
me=bpy.data.meshes.new('wall');me.from_pydata(vv,[],ff);o=bpy.data.objects.new('wall',me);sc.collection.objects.link(o);me.materials.append(plain(RED,.7))
for q in me.polygons:q.use_smooth=True
def area(loc,to,size,e,col):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((5.5,-6,6.5),(0,0,1.8),1.6,900,(1,.90,.76));area((-7,-4,3),(-1,0,2),3,110,(1,.72,.52));area((0,3,9),(0,6,2),3,160,(1,.75,.55))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.035,.02,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=72
co.location=(-2.6,-15,3.2);co.rotation_euler=(Vector((0,0,1.93))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.resolution_x=W;sc.render.resolution_y=int(W*.625);sc.render.threads_mode='FIXED';sc.render.threads=4;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.filepath=OUT;bpy.ops.render.render(write_still=True);print('DONE')
