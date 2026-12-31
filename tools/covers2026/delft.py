# the dog and its rings, printed in blue on white: python3 delft.py old.jpg new.jpg
import sys,numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB'),dtype=np.float32)/255;H,W=a.shape[:2];t=np.clip((a[...,1]-.20)/.40,0,1);t=t*t*(3-2*t)
y,x=np.mgrid[0:H,0:W];r=np.random.default_rng(3);n=np.asarray(Image.fromarray((r.random((H//90+2,W//90+2))*255).astype('uint8')).resize((W,H),Image.BICUBIC),dtype=np.float32)/255
ink=np.stack([.05+.20*n,.16+.20*n,.55+.22*n],2);pa=np.array([.965,.965,.94]);o=pa+(ink-pa)*t[...,None];o+=(r.random((H,W,1))-.5)*.018
Image.fromarray((o.clip(0,1)*255).astype('uint8')).save(sys.argv[2],quality=92,subsampling=0)
