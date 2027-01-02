# The tulip cover, part 1: cuts the flower out of the Wikimedia Commons scan. Then open tulip.html?b=%230a2a21&c=%231f5746 at 2400x1500.
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
im=Image.open('Semper_Augustus_Tulip_17th_century.jpg').convert('RGB').crop((180,80,1120,1829));K=3
P=[(64,236),(85,232),(118,240),(140,252),(160,270),(182,269),(206,278),(222,290),(240,316),(256,346),(276,356),(296,378),(314,404),(315,360),(316,300),(326,262),(342,228),(360,192),(384,156),(404,138),(430,124),(440,138),(452,118),(478,102),(496,92),(514,66),(532,48),(552,49),(574,54),(590,76),(600,100),(608,122),(614,108),(632,86),(650,112),(672,146),(688,178),(708,160),(736,154),(780,158),(826,174),(858,176),(886,164),(906,152),(902,176),(884,206),(858,226),(826,240),(796,262),(776,290),(752,320),(724,340),(722,372),(720,462),(736,474),(742,508),(736,550),(718,590),(704,614),(698,636),(708,666),(688,660),(666,644),(662,668),(646,692),(614,716),(570,732),(520,739),(498,738),(499,870),(503,960),(515,1749),(478,1749),(482,1100),(478,870),(470,735),(440,732),(404,722),(366,702),(334,672),(304,640),(276,612),(250,584),(226,548),(202,506),(184,466),(160,442),(134,424),(112,394),(94,366),(92,336),(78,312),(72,290),(70,262)]
m=Image.new('L',(im.width*K,im.height*K),0);ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in P],fill=255);m=m.resize(im.size,1)
tight=np.asarray(m.filter(ImageFilter.MinFilter(9)))>128;loose=np.asarray(m.filter(ImageFilter.MaxFilter(7)))>128
b=np.asarray(im.filter(ImageFilter.GaussianBlur(.8))).astype(float)
bg=np.asarray(im.filter(ImageFilter.GaussianBlur(1))).astype(float);d=np.sqrt(((b-np.array([250,234,229]))**2).sum(2))
base=np.asarray(m).astype(float)/255
ink=np.clip((d-26)/34,0,1)
al=np.where(tight,1,np.where(loose,np.maximum(ink,base*0.999*(np.asarray(m)>128)),0))
# the stem: everything dark below the flower
H=np.arange(im.height)[:,None]>742;al=np.where(H,np.where(loose,np.clip((d-60)/50,0,1),0),al)
A=Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)).point(lambda v:max(0,min(255,int((v-70)*1.45))))
o=im.copy();o.putalpha(A);o=o.crop((0,0,940,1100));o=o.resize((o.width*2,o.height*2),1);o.save('tulipcut.png')
