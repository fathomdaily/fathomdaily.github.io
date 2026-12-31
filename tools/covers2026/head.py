# the head made of threads, in new colours: python3 head.py old.jpg out.jpg ground thread knot
import sys,numpy as np
from PIL import Image,ImageFilter
C=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255
im=Image.open(sys.argv[1]).convert('RGB');a=np.asarray(im,dtype=np.float32)/255;H,W=a.shape[:2];g,t,k=map(C,sys.argv[3:6])
v=a.max(2);warm=np.clip((a[...,0]-a[...,2])*2.2-.25,0,1)*np.clip((v-.25)*3,0,1)
y,x=np.mgrid[0:H,0:W]/W;box=np.clip(1-(np.maximum(np.abs(x-.550)-.085,0)+np.maximum(np.abs(y-.215)-.085,0))*60,0,1);warm*=box
c=(np.clip((v-.12)/.55,0,1)**.68)[...,None];lin=c*(1-warm[...,None]);n=(np.random.default_rng(4).random((H,W,1))-.5)*.018
o=g*(1-c)+t*lin+k*(c*warm[...,None])
Image.fromarray(((o+n).clip(0,1)*255).astype('uint8')).save(sys.argv[2],quality=91,subsampling=0,optimize=True)
