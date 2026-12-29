# python3 1-script.py STORY   writes nar/STORY/script.json (spoken spellings live in names.json)
import re,json,os,sys
H=os.path.dirname(os.path.abspath(__file__));slug=sys.argv[1]
s=open(f'{H}/../../content/{slug}.md').read().split('\n---\n',1)[1].split('\n## What people get wrong')[0]
R=json.load(open(f'{H}/names.json')).get(slug,[])
out=[]
for b in s.split('\n\n'):
    b=b.strip()
    if not b or b[0] in'!>:':continue
    head=b.startswith('## ')
    b=re.sub(r'\*','',b.lstrip('# '))
    for a,c in R:b=b.replace(a,c)
    if head:out.append({'t':b+'.','k':'h'});continue
    cur='';parts=[]
    for q in re.split(r'(?<=[.?!])\s+',b):
        if cur and len(cur)+len(q)>330:parts.append(cur);cur=q
        else:cur=(cur+' '+q).strip()
    parts.append(cur)
    for i,p in enumerate(parts):out.append({'t':p,'k':'p' if i==len(parts)-1 else 'c'})
os.makedirs(f'nar/{slug}',exist_ok=True);json.dump(out,open(f'nar/{slug}/script.json','w'),ensure_ascii=False,indent=0)
T=' '.join(o['t'] for o in out);print(len(out),'chunks',len(T.split()),'words');print(set(re.findall(r'\S*\d\S*',T)),set(re.findall(r'\S*[^\x00-\x7f’]\S*',T)))
