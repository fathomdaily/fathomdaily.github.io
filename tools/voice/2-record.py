# python 2-record.py STORY   carries on where it stopped
import sys,json,os,time,torch,soundfile as sf,numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained('qwbase',device_map='cpu',dtype=torch.float32)
P=m.create_voice_clone_prompt(ref_audio='nar/ref.wav',ref_text="Somebody has just picked these leaves. It's a small job, done by somebody who had done it a thousand times, and was probably thinking about something else.")
D='nar/'+sys.argv[1]
S=json.load(open(D+'/script.json'))
for i,o in enumerate(S):
    f=f'{D}/{i:03d}.wav'
    if os.path.exists(f):continue
    t0=time.time();torch.manual_seed(1000+i+o.get('seed',0))
    w,sr=m.generate_voice_clone(text=o['t'],language='English',voice_clone_prompt=P,max_new_tokens=int(12*(len(o['t'])/11+4)))
    x=np.asarray(w[0]);sf.write(D+'/tmp.wav',x*min(1,.9/max(1e-6,abs(x).max())),sr);os.replace(D+'/tmp.wav',f)
    print(i,len(o['t']),'audio',round(len(x)/sr,1),'took',round(time.time()-t0),flush=True)
print('ALLDONE',flush=True)
