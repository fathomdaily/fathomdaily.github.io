# colour and glow for the rendered machine: python3 grade.py in.png out.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;a=np.asarray(im,dtype=np.float32)/255
g=a.mean(2,keepdims=True);a=np.clip(g+(a-g)*1.16,0,1)
y,x=np.mgrid[0:H,0:W].astype(np.float32);X=x/W;Y=y/W
bl=lambda s:np.asarray(Image.fromarray((np.clip(a-.62,0,1)*2.2*255).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(W*s)),dtype=np.float32)/255
a=1-(1-a)*(1-.22*bl(.006))*(1-.20*bl(.03))
d=np.hypot(X-.0564,Y-.3636)                     # the little Sun
disc=1/(1+np.exp(np.clip((d-.0182)*2600,-50,50)))
core=np.stack([np.ones_like(d),.90-.50*(d/.018)**2,.62-.60*(d/.018)**2],2).clip(0,1);a=a*(1-disc[...,None]*.92)+core*disc[...,None]*.92
glow=(.55*np.exp(-np.maximum(d-.016,0)*55)+.16*np.exp(-d*13))*(1-disc);a=1-(1-a)*(1-glow[...,None]*np.array([1.,.52,.16]))
s=np.exp(-((X-.86)**2/.030+(Y-.29)**2/.020));a=1-(1-a)*(1-s[...,None]*np.array([.012,.055,.066]))   # sea light behind the wreck
r=np.random.default_rng(5)
for _ in range(130):
    px,py=r.beta(3,1.5),r.random()*.625;q=r.random();R=W*(.0004+.0006*q);x0,x1,y0,y1=[int(v) for v in(px*W-6*R,px*W+6*R,py*W-6*R,py*W+6*R)]
    if x0<0 or y0<0 or x1>=W or y1>=H or a[y0:y1,x0:x1].max()>.16:continue
    yy,xx=np.mgrid[y0:y1,x0:x1];a[y0:y1,x0:x1]+=(np.exp(-((xx-px*W)**2+(yy-py*W)**2)/(2*R*R))*(.05+.20*q**3))[...,None]*np.array([.6,.9,.95])
a+=(r.random((H,W,1))-.5)*.014
Image.fromarray((a.clip(0,1)*255).astype('uint8')).save(sys.argv[2],quality=91,subsampling=0,optimize=True)
