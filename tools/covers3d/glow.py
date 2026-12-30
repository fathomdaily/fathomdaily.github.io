# lantern glow, a few stars and grain for the river cover: python3 glow.py in.png out.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;a=np.asarray(im,dtype=np.float32)/255
y,x=np.mgrid[0:H,0:W].astype(np.float32);X=x/W;Y=y/W
hot=np.clip(a[...,0]-a[...,2]*1.05-.12,0,1)*(np.abs(X-.525)<.05)*(Y>.36)
b=lambda s:np.asarray(Image.fromarray((np.clip(hot*1.5,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(W*s)),dtype=np.float32)/255
g=1.0*b(.004)+1.3*b(.014)
L=a.min(2);lamp=(np.hypot(X-.5255,(Y-.3975)*.8)<.012)&(L>.55);px=np.argwhere(lamp)
if len(px):
    cy,cx=px.mean(0)/W;d=np.hypot(X-cx,(Y-cy)*.8);r=np.sqrt(len(px)*.8/np.pi)/W;m=lamp[...,None]*np.clip(1-(d/r)**2*.75,0,1)[...,None];core=np.stack([np.ones_like(d),np.clip(.90-.40*(d/r)**2,.45,1),np.clip(.62-.55*(d/r)**2,.10,1)],2);a=np.where(lamp[...,None],core,a);g+=.55*np.exp(-d*75)+.12*np.exp(-d*16)
a=1-(1-a)*(1-np.clip(g,0,.95)[...,None]*np.array([1.,.46,.13]))
a=a+.020*np.array([.35,.9,1.])*(1-a)
r_=np.random.default_rng(7)
for _ in range(60):
    sx,sy=.17+r_.random()*.48,r_.random()*.15
    j,i=int(sy*W),int(sx*W);q=int(W*.004)
    if j<q or a[j-q:j+q,i-q:i+q].mean()<.17 or a[j-q:j+q,i-q:i+q].std(axis=(0,1)).max()>.02:continue
    R=W*(.0004+.0005*r_.random()**4);yy,xx=np.mgrid[j-q:j+q,i-q:i+q];a[j-q:j+q,i-q:i+q]+=(np.exp(-((xx-i)**2+(yy-j)**2)/(2*R*R))*(.12+.5*r_.random()**3))[...,None]
a+=(r_.random((H,W,1))-.5)*.022
Image.fromarray((a.clip(0,1)*255).astype('uint8')).save(sys.argv[2],quality=91,subsampling=0,optimize=True);print('lamp',len(px))
