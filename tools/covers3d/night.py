# stars, mist and grain for the pulsar cover: python3 night.py in.png out.jpg
import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;a=np.asarray(im,dtype=np.float32)/255
y,x=np.mgrid[0:H,0:W].astype(np.float32);X=x/W;Y=y/W;HZ=.3585
L=a.mean(2);paper=np.asarray(Image.fromarray(((L>.33)*255).astype('uint8')).filter(ImageFilter.MaxFilter(2*int(W*.0022)+1)),dtype=np.float32)/255
mist=np.exp(-np.abs(Y-HZ)/.020)*(1-paper);a+=mist[...,None]*np.array([.010,.055,.060])
r=np.random.default_rng(1919);st=np.zeros((H,W,3),np.float32)
for i in range(900):
    px,py=r.random(),r.random()*.352;m=r.random()**9;R=W*(.00034+.0010*m);fade=np.clip((HZ-py)/.12,0,1);b=(.22+.95*m)*fade;q=int(6*R)+2;cx,cy=int(px*W),int(py*W)
    x0,x1,y0,y1=max(0,cx-q),min(W,cx+q),max(0,cy-q),min(H,cy+q);yy,xx=np.mgrid[y0:y1,x0:x1];c=np.array([1,.86,.70]) if r.random()<.25 else np.array([.82,.95,1.])
    st[y0:y1,x0:x1]+=(np.exp(-((xx-px*W)**2+(yy-py*W)**2)/(2*R*R))*b)[...,None]*c
a+=st*(1-paper[...,None]);a+=(r.random((H,W,1))-.5)*.022
Image.fromarray((a.clip(0,1)*255).astype('uint8')).save(sys.argv[2],quality=91,subsampling=0,optimize=True)
