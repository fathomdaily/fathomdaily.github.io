import json,numpy as np,soundfile as sf
import sys;D='nar/'+sys.argv[1]
S=json.load(open(D+'/script.json'));out=[];sr=24000;L=[]
z=lambda s:np.zeros(int(sr*s),dtype=np.float32)
out.append(z(.4))
for i,o in enumerate(S):
    x,r=sf.read(f'{D}/{i:03d}.wav',dtype='float32');assert r==sr
    w=480;e=np.sqrt(np.array([np.mean(x[j:j+w]**2) for j in range(0,len(x)-w,w)])+1e-12);sp=e[e>e.max()*.1];lv=np.sqrt(np.mean(sp**2));on=np.where(e>lv*.045)[0]
    a,b=max(0,on[0]*w-1200),min(len(x),(on[-1]+1)*w+3600);x=x[a:b]*(.085/lv);L.append(20*np.log10(lv))
    f=min(len(x)//4,480);x[:f]*=np.linspace(0,1,f);x[-2400:]*=np.linspace(1,0,2400)
    if o['k']=='h':out.append(z(.9))
    out+=[x,z({'h':.75,'p':.5,'c':.22}[o['k']]+(.5 if i==0 else 0))]
out.append(z(1));y=np.concatenate(out);sf.write(D+'/full.wav',np.clip(y,-1,1),sr);print('min',round(len(y)/sr/60,2),'peak',abs(y).max(),'level spread dB',round(min(L),1),round(max(L),1))
