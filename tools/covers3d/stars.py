# stars and grain for the sundial cover: python3 stars.py in.png out.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;a=np.asarray(im,dtype=np.float32)/255
# sky = smooth area reached from the top of each column; the gnomon and ground break it
b=np.asarray(im.filter(ImageFilter.GaussianBlur(W*.0006)),dtype=np.float32)/255
ref=np.median(b,axis=1,keepdims=True);edge=b[:,-max(4,W//60):].mean(1,keepdims=True)
sky=(np.abs(b-edge).max(2)<.035);col=np.cumprod(sky,axis=0).astype(bool)
sky=np.asarray(Image.fromarray((col*255).astype('uint8')).filter(ImageFilter.MinFilter(2*int(W*.0012)+1)),dtype=np.float32)/255
hz=np.argmin(col[:,-W//10:].mean(1)>.5)/W;r=np.random.default_rng(2016);st=np.zeros((H,W,3),np.float32)
for i in range(1000):
    px,py=r.random(),r.random()*hz;m=r.random()**10;R=W*(.00034+.0010*m);B=(.2+.95*m)*np.clip((hz-py)/.14,0,1);q=int(6*R)+2;cx,cy=int(px*W),int(py*W)
    x0,x1,y0,y1=max(0,cx-q),min(W,cx+q),max(0,cy-q),min(H,cy+q);yy,xx=np.mgrid[y0:y1,x0:x1];c=np.array([1,.86,.70]) if r.random()<.25 else np.array([.82,.95,1.])
    st[y0:y1,x0:x1]+=(np.exp(-((xx-px*W)**2+(yy-py*W)**2)/(2*R*R))*B)[...,None]*c
a+=st*sky[...,None];a+=(r.random((H,W,1))-.5)*.022
Image.fromarray((a.clip(0,1)*255).astype('uint8')).save(sys.argv[2],quality=91,subsampling=0,optimize=True);print('horizon',round(hz,3))
