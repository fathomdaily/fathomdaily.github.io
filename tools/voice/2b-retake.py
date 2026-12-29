# python 2b-retake.py STORY 22,43   records a line again, keeps the take that the checker hears best
import sys,json,os,re,subprocess,difflib,torch,soundfile as sf,numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4);D='nar/'+sys.argv[1];S=json.load(open(D+'/script.json'))
m=Qwen3TTSModel.from_pretrained('qwbase',device_map='cpu',dtype=torch.float32)
P=m.create_voice_clone_prompt(ref_audio='nar/ref.wav',ref_text="Somebody has just picked these leaves. It's a small job, done by somebody who had done it a thousand times, and was probably thinking about something else.")
for i in map(int,sys.argv[2].split(',')):
    for k in range(int(sys.argv[3])):
        torch.manual_seed(5000+97*k+i);w,sr=m.generate_voice_clone(text=S[i]['t'],language='English',voice_clone_prompt=P,max_new_tokens=int(12*(len(S[i]['t'])/11+4)));x=np.asarray(w[0]);sf.write(f'{D}/t{i:03d}_{k}.wav',x*min(1,.9/abs(x).max()),sr);print('take',i,k,round(len(x)/sr,1),flush=True)
print('ALLDONE',flush=True)
