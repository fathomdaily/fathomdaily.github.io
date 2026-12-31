# python3 1-script.py STORY   writes nar/STORY/script.json (spoken spellings live in names.json)
import re,json,os,sys
H=os.path.dirname(os.path.abspath(__file__));slug=sys.argv[1]
s=open(f'{H}/../../content/{slug}.md').read().split('\n---\n',1)[1]
s=re.split(r'\n## (?:What people get wrong|Timeline|Facts|Quiz|Sources)',s)[0]
NA=json.load(open(f'{H}/names.json'));R=NA.get(slug,[])
SAY=iter(NA.get(slug+'!',[])) # what she says in place of each big number (!!) on the page
W='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split();X='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def num(n):
    if n<20:return W[n]
    if n<100:return X[n//10]+('-'+W[n%10] if n%10 else '')
    if n<1000:return ('a' if n//100==1 else W[n//100])+' hundred'+(' and '+num(n%100) if n%100 else '')
    for v,w in((10**9,'billion'),(10**6,'million'),(1000,'thousand')):
        if n>=v:return num(n//v)+' '+w+((', ' if n%v>=100 else ' and ')+num(n%v) if n%v else '')
def year(n):
    a,b=divmod(n,100)
    if 2000<=n<2010:return 'two thousand'+(' and '+W[b] if b else '')
    return num(a)+' '+(num(b) if b>9 else 'hundred'+(' and '+W[b] if b else ''))
def nth(n):
    w=num(n);h,t=(w.rsplit('-',1)[0]+'-',w.rsplit('-',1)[1]) if '-' in w else ('',w)
    return 'the '+h+{'one':'first','two':'second','three':'third','five':'fifth','eight':'eighth','nine':'ninth','twelve':'twelfth'}.get(t,t[:-1]+'ieth' if t.endswith('y') else t+'th')
MO='January|February|March|April|May|June|July|August|September|October|November|December'
def speak(b):
    b=re.sub(r'\b(\d{1,2}) ('+MO+r')\b',lambda m:nth(int(m[1]))+' of '+m[2],b)
    b=re.sub(r'\b('+MO+r') (\d{4})\b( (?=[a-z]))?',lambda m:m[1]+', '+year(int(m[2]))+(', ' if m[3] else ''),b)
    b=re.sub(r'\b(\d{4})s\b',lambda m:'two thousands' if m[1]=='2000' else (lambda y:(y[:-1]+'ies') if y.endswith('y') else y+'s')(year(int(m[1]))),b)
    b=re.sub(r'\b(\d+) BC\b',lambda m:num(int(m[1]))+' B C',b)
    b=re.sub(r'\b(\d+)\.(\d+)\b',lambda m:('nought' if m[1]=='0' else num(int(m[1])))+' point '+' '.join('nought' if c=='0' else W[int(c)] for c in m[2]),b)
    b=re.sub(r'\b\d{1,3}(?:,\d{3})+\b',lambda m:num(int(m[0].replace(',',''))),b)
    b=re.sub(r'\b(1\d{3}|20\d\d)\b',lambda m:year(int(m[1])),b)
    b=re.sub(r'\b\d+\b',lambda m:num(int(m[0])),b)
    return re.sub(r'\b(KGB|DNA|RNA|HIV|MIT|IERS|GPS)\b',lambda m:' '.join(m[1]),b)
out=[]
for b in s.split('\n\n'):
    b=b.strip()
    if b.startswith('!!'):b=next(SAY,None)
    if not b or b[0] in'!>:':continue
    head=b.startswith('## ')
    b=re.sub(r'\*','',b.lstrip('# '))
    for a,c in R:b=b.replace(a,c)
    b=speak(b)
    if head:out.append({'t':b if b[-1] in '.?!' else b+'.','k':'h'});continue
    cur='';parts=[]
    for q in re.split(r'(?<=[.?!])\s+',b):
        if cur and len(cur)+len(q)>330:parts.append(cur);cur=q
        else:cur=(cur+' '+q).strip()
    parts.append(cur)
    for i,p in enumerate(parts):out.append({'t':p,'k':'p' if i==len(parts)-1 else 'c'})
os.makedirs(f'nar/{slug}',exist_ok=True);json.dump(out,open(f'nar/{slug}/script.json','w'),ensure_ascii=False,indent=0)
T=' '.join(o['t'] for o in out);print(len(out),'chunks',len(T.split()),'words');print(set(re.findall(r'\S*\d\S*',T)),set(re.findall(r'\S*[^\x00-\x7f’]\S*',T)))
