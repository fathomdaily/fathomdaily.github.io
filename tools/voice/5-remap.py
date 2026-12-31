# python 5-remap.py STORY   after a story is edited: keep the old script as nar/STORY/old.json, run 1-script.py,
# then this carries every unchanged recording to its new number and prints the lines to record with 2b-retake.py
import sys,json,re,os,shutil
D='nar/'+sys.argv[1];n=lambda t:re.sub(r'\W+','',t.lower())
O=json.load(open(D+'/old.json'));N=json.load(open(D+'/script.json'));B=D+'/before'
if os.path.exists(B):sys.exit('already remapped: '+B)
os.makedirs(B)
for i in range(len(O)):shutil.move(f'{D}/{i:03d}.wav',f'{B}/{i:03d}.wav')
at=0;todo=[]
for i,o in enumerate(N):
    j=next((j for j in range(at,len(O)) if n(O[j]['t'])==n(o['t'])),None)
    if j is None:todo.append(str(i))
    else:shutil.copy(f'{B}/{j:03d}.wav',f'{D}/{i:03d}.wav');at=j+1
print(','.join(todo))
