# python 3b-gaps.py STORY   finds long silences inside a line, and stray sounds after its last word
import sys,glob,wave,numpy as np
for s in sys.argv[1:]:
    for f in sorted(glob.glob(f'nar/{s}/[0-9][0-9][0-9].wav')):
        w=wave.open(f);r=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;n=r//20;e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]);on=np.where(e>e.max()*.04)[0]
        for a,b in zip(on,on[1:]):
            if b-a>=24:print(s,f[-7:-4],f'gap {a/20:.1f}-{b/20:.1f} of {len(x)/r:.1f}s','| after it:',round((on[-1]-b)/20,1),'s, level',round(e[b:].max()/e.max(),2))
