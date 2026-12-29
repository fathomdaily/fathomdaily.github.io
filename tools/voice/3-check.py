import subprocess,numpy as np,json,glob,re,sys,difflib,os
import sys;D='nar/'+sys.argv[1]
from faster_whisper import WhisperModel
import soundfile as sf
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=2);S=json.load(open(D+'/script.json'));C=json.load(open('/dev/null')) if False else {}
N=lambda t:re.sub(r"[^a-z' ]",' ',t.lower().replace('’',"'").replace('-',' ')).split()
A,B=int(sys.argv[2]),int(sys.argv[3])
for i,o in enumerate(S):
    if not A<=i<B:continue
    f=f'{D}/{i:03d}.wav'
    if not os.path.exists(f):continue
    k=str(i)+':'+str(os.path.getmtime(f))
    if k in C:continue
    t=' '.join(x.text for x in m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype=np.float32),language='en',beam_size=3)[0]);a,b=N(o['t']),N(t);d=[(' '.join(a[p:q]),' '.join(b[r:s])) for g,p,q,r,s in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if g!='equal']
    x=sf.info(f);C[k]=1;json.dump(C,open("/dev/null","w"));print(i,'wps',round(len(a)/x.duration,2),'BAD' if sum(max(len(p.split()),len(q.split())) for p,q in d)>.12*len(a)+1 else 'ok',d,flush=True)
json.dump(C,open('/dev/null','w'))
