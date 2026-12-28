import re,json
s=open('/home/user/fathom/content/otzi.md').read().split('\n---\n',1)[1].split('\n## What people get wrong')[0]
R=[('5,300 years','five thousand three hundred years'),('3,210 metres','three thousand two hundred and ten metres'),('On 19 September 1991','On the nineteenth of September, nineteen ninety-one'),('In 2022','In twenty twenty-two'),('In 2024','In twenty twenty-four'),('in 2001','in two thousand and one'),('In 2014','In twenty fourteen'),('In 2010','In twenty ten'),('In 2023','In twenty twenty-three'),('Ötztal','Urts-tahl'),('Ötzi','Urtzi'),('Tisenjoch','Teezen-yoch'),('Bolzano','Bolt-sahno'),('Oeggl','Erggel'),('Giza','Geeza')]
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
json.dump(out,open('nar/script.json','w'),ensure_ascii=False,indent=0)
T=' '.join(o['t'] for o in out);print(len(out),'chunks',len(T.split()),'words');print(set(re.findall(r'\S*\d\S*',T)),set(re.findall(r'\S*[^\x00-\x7f’]\S*',T)))
