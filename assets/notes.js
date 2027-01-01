// Reading tools: the sounding line, the cover viewer, highlights and note threads.
// Highlights and private notes stay in this browser. Comments are public, when comments.json is set up.
(()=>{
const prose=document.querySelector('.prose'),side=document.querySelector('.margin'),root=document.documentElement;
const wide=matchMedia('(min-width:1180px)');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

/* How far down you are. A fathom is six feet: 6,912 CSS pixels. */
const rail=document.querySelector('.rail'),links=[...rail.querySelectorAll('a')],dot=rail.querySelector('.bob-w'),deep=rail.querySelector('.deep'),bar=document.querySelector('.bar');
const heads=links.map(a=>document.getElementById(a.hash.slice(1)));
let due=false;
const sound=()=>{due=false;const y=scrollY+innerHeight*.35,top=prose.getBoundingClientRect().top+scrollY,end=top+prose.offsetHeight;
  bar.style.transform=`scaleX(${Math.max(0,Math.min(1,(scrollY+innerHeight*.6-top)/(end-top)))})`;
  document.body.classList.toggle('deepened',scrollY>420);
  const at=heads.map(h=>h.getBoundingClientRect().top+scrollY);let i=-1;at.forEach((t,k)=>{if(t<=y)i=k});
  links.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  if(!wide.matches)return;
  const mid=k=>links[k].offsetTop+12,a=i<0?0:mid(i),b=i+1<links.length?mid(i+1):a,s=i<0?top:at[i],e=i+1<links.length?at[i+1]:end;
  dot.style.transform=`translateY(${a+(b-a)*Math.max(0,Math.min(1,(y-s)/(e-s)))}px)`;
  deep.textContent=`${Math.max(0,(y-top)/6912).toFixed(1)} fathoms down`};
const tick=()=>{if(!due){due=true;requestAnimationFrame(sound)}};
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);

/* Cover, full size */
const dlg=document.querySelector('.full');
document.querySelector('.art').addEventListener('click',()=>dlg.showModal());dlg.addEventListener('click',()=>dlg.close());

/* Storage */
const STORY=location.pathname.split('/').pop().replace('.html',''),KEY='fathom:notes:'+STORY;
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:[]}catch{return[]}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(notes));return true}catch{return false}};
let notes=load(),active=null;

/* Public comments: read and written straight through Firestore's web address */
const T=window.FATHOM;let pubs=[],draft=null,me=null,auth=null,loading=null;
const all=()=>[...notes,...pubs,...(draft?[draft]:[])];
const DOCS=T&&`projects/${T.projectId}/databases/(default)/documents`,BASE=T&&(T.api||'https://firestore.googleapis.com/v1/')+DOCS;
const call=async(path,opt={})=>{const u=await auth?.who();const r=await fetch(BASE+path+(path.includes('?')?'&':'?')+'key='+T.apiKey,{...opt,headers:{'Content-Type':'application/json',...(u&&{Authorization:'Bearer '+u.token})}});if(!r.ok)throw Error(r.status);return r.json()};
const fetchAll=async()=>{const rows=await call(':runQuery',{method:'POST',body:JSON.stringify({structuredQuery:{from:[{collectionId:'comments'}],where:{fieldFilter:{field:{fieldPath:'story'},op:'EQUAL',value:{stringValue:STORY}}},limit:1000}})});
  const cs=rows.filter(r=>r.document).map(r=>{const f=r.document.fields,g=k=>f[k]?.stringValue??'';return{id:r.document.name.split('/').pop(),thread:g('thread'),q:g('q'),pre:g('pre'),text:g('text'),uid:g('uid'),name:g('name'),at:Date.parse(f.at.timestampValue)}}).sort((a,b)=>a.at-b.at);
  const old=pubs;pubs=cs.filter(c=>!c.thread).map(c=>({id:c.id,q:c.q,pre:c.pre,pub:true,thread:[c,...cs.filter(x=>x.thread===c.id)]}));
  old.filter(o=>!pubs.some(x=>x.id===o.id)).forEach(o=>unpaint(o.id));pubs.filter(x=>!marks(x.id).length).forEach(paint)};
const post=async(note,text)=>{const id=[...crypto.getRandomValues(new Uint8Array(20))].map(x=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[x%62]).join(''),first=note===draft,v=o=>Object.fromEntries(Object.entries(o).map(([k,x])=>[k,{stringValue:x}]));
  await call(':commit',{method:'POST',body:JSON.stringify({writes:[{update:{name:`${DOCS}/comments/${id}`,fields:v({story:STORY,thread:first?'':note.id,q:first?note.q:'',pre:first?note.pre:'',text,uid:me.uid,name:me.name})},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]})});
  if(first){unpaint('draft');draft=null;active=id}await fetchAll()};
const known=async()=>{me=await auth.who();if(me)me.admin=await call('/admins/'+me.uid).then(()=>true,()=>false)};
const signer=()=>loading??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=document.querySelector('script[src*="notes.js"]').src.replace('notes.js','auth.js');s.onload=ok;s.onerror=no;document.head.append(s)}).then(async()=>{auth=window.FathomAuth(T);await auth.ready;await known()}).catch(e=>{loading=null;throw e});

/* Finding text again: offsets run over the readable text only, never the toys or the quiz */
const nodes=()=>{const w=document.createTreeWalker(prose,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentElement.closest('.play,.quiz,.pass')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),a=[];while(w.nextNode())a.push(w.currentNode);return a};
const pick=r=>{let p=0,s=-1,e=-1,all='';for(const t of nodes()){const L=t.data.length;if(r.intersectsNode(t)){const a=t===r.startContainer?r.startOffset:0,b=t===r.endContainer?r.endOffset:L;if(b>a){if(s<0)s=p+a;e=p+b}}p+=L;all+=t.data}
  if(s<0)return null;while(s<e&&/\s/.test(all[s]))s++;while(e>s&&/\s/.test(all[e-1]))e--;return e-s>1?{q:all.slice(s,e),pre:all.slice(Math.max(0,s-32),s)}:null};
const paint=note=>{const ns=nodes(),all=ns.map(t=>t.data).join('');let s=all.indexOf(note.pre+note.q);s=s<0?all.indexOf(note.q):s+note.pre.length;if(s<0)return;const e=s+note.q.length;let p=0;
  for(const t of ns){const L=t.data.length,a=Math.max(0,s-p),b=Math.min(L,e-p);p+=L;if(b<=a||!t.data.slice(a,b).trim())continue;const r=document.createRange();r.setStart(t,a);r.setEnd(t,b);const m=el('mark');m.dataset.id=note.id;r.surroundContents(m)}
  const m=marks(note.id)[0];if(m){m.tabIndex=0;m.setAttribute('role','button');m.setAttribute('aria-label','Open note on: '+note.q.slice(0,80))}};
const marks=id=>[...prose.querySelectorAll('mark')].filter(m=>m.dataset.id===id);
const unpaint=id=>marks(id).forEach(m=>{const p=m.parentNode;m.replaceWith(...m.childNodes);p.normalize()});

/* Cards */
const when=t=>{const m=(Date.now()-t)/6e4;return m<1?'just now':m<60?`${Math.floor(m)} min ago`:m<1440?`${Math.floor(m/60)} h ago`:new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
const open=(id,focus)=>{if(draft&&id!=='draft'){unpaint('draft');draft=null}active=id;draw();const c=side.querySelector('.card.on');if(c&&focus)c.querySelector('textarea')?.focus({preventScroll:true})};
const shut=()=>{if(draft){unpaint('draft');draft=null}active=null;draw()};
side.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){const m=marks(active)[0];shut();if(m?.isConnected)m.focus({preventScroll:true})}});
const pubForm=(note,c)=>{const x=el('button','rm','Close'),row=el('div','row'),msg=el('p','only');x.type='button';x.addEventListener('click',shut);msg.setAttribute('role','status');
  if(!me){const g=el('button','go','Sign in with Google');g.type='button';g.disabled=!auth;row.append(g,x);msg.textContent='Comments are public, and appear with the name on your Google account. Your email is not shown.';
    if(!auth)signer().then(draw,()=>{msg.textContent='Sign-in could not load. Check your connection and open this again.'});
    g.addEventListener('click',()=>{g.disabled=true;auth.signIn().then(known).then(()=>{draw();side.querySelector('.card.on textarea')?.focus({preventScroll:true})}).catch(e=>{g.disabled=false;msg.textContent=/popup-closed|cancelled/.test(e.code)?'Sign-in was closed before it finished.':/popup-blocked/.test(e.code)?'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.':'Sign-in did not work. Please try again.'})});
    c.append(row,msg);return}
  const f=el('form'),t=el('textarea'),ok=el('button','go',note.thread.length?'Reply':'Post'),out=el('button','rm','Sign out');t.rows=3;t.maxLength=1500;t.placeholder=note.thread.length?'Reply to this thread':'What do you know about this?';t.setAttribute('aria-label',t.placeholder);out.type='button';msg.textContent=`Everyone will see this, posted as ${me.name}.`;row.append(ok,x,out);f.append(t,row);c.append(f,msg);
  t.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();f.requestSubmit()}});
  out.addEventListener('click',()=>auth.signOut().then(()=>{me=null;draw()}));
  f.addEventListener('submit',async e=>{e.preventDefault();const v=t.value.trim();if(!v||ok.disabled){t.focus();return}ok.disabled=true;msg.textContent='Posting…';try{await post(note,v);draw()}catch{ok.disabled=false;msg.textContent='That did not post. Your text is still here, so please try again.'}})};
const binned=(note,x,i)=>{const b=el('button','rm','Delete');b.type='button';b.addEventListener('click',async()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent=i===0&&note.thread.length>1?'Delete the whole thread?':'Delete for good?';return}b.disabled=true;try{await call('/comments/'+x.id,{method:'DELETE'});if(i===0)active=null;await fetchAll();draw()}catch{b.disabled=false;b.textContent='Could not delete. Try again'}});return b};
const card=note=>{const c=el('section','card'+(note.id===active?' on':''));c.dataset.id=note.id;c.setAttribute('aria-label','Note');
  c.append(el('p','quote',note.q.length>110?note.q.slice(0,108).trim()+'…':note.q));
  note.thread.forEach((x,i)=>{const d=el('div','said');const h=el('p','by');h.append(el('b','',note.pub?x.name:'You'),' ',el('span','',when(x.at)));d.append(h,el('p','',x.text));if(note.pub&&note.id===active&&me&&(x.uid===me.uid||me.admin))d.append(binned(note,x,i));if(note.pub&&note.id!==active&&i>1)return;c.append(d)});
  if(note.pub&&note.id!==active&&note.thread.length>2)c.append(el('p','only',`and ${note.thread.length-2} more`));
  if(note.pub&&note.id===active)pubForm(note,c);
  else if(note.id===active){
    const f=el('form'),t=el('textarea');t.rows=3;t.maxLength=1500;t.placeholder=note.thread.length?'Add to this thread':'What do you know about this?';t.setAttribute('aria-label',t.placeholder);
    const row=el('div','row'),ok=el('button','go',note.thread.length?'Reply':'Add note'),rm=el('button','rm','Delete'),x=el('button','rm','Close');rm.type=x.type='button';row.append(ok,x,rm);f.append(t,row);c.append(f,el('p','only','Private. Saved on this device, and only you can see it.'));
    f.addEventListener('submit',e=>{e.preventDefault();const v=t.value.trim();if(!v){t.focus();return}note.thread.push({text:v,at:Date.now()});if(!save()){note.thread.pop();c.querySelector('.only').textContent='Your browser would not save this note. Private browsing or full storage can cause that.';return}draw()});
    t.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();f.requestSubmit()}});
    rm.addEventListener('click',()=>{if(note.thread.length&&!rm.dataset.sure){rm.dataset.sure=1;rm.textContent='Delete for good?';return}notes=notes.filter(y=>y!==note);save();unpaint(note.id);shut()});
    x.addEventListener('click',()=>{shut();marks(note.id)[0]?.focus({preventScroll:true})});
      }else{const b=el('button','see',note.pub?'Reply':note.thread.length?'Open thread':'Add a private note');b.type='button';b.addEventListener('click',()=>open(note.id,true));c.append(b)}
  return c};
const place=()=>{if(!wide.matches){side.querySelectorAll('.card').forEach(c=>c.style.top='');return}
  const base=side.getBoundingClientRect().top,cs=[...side.querySelectorAll('.card')].map(c=>{const m=marks(c.dataset.id)[0],h=m&&(m.closest('details:not([open])')||m);return{c,y:h?h.getBoundingClientRect().top-base-14:0}}).sort((a,b)=>a.y-b.y);
  const k=Math.max(0,cs.findIndex(x=>x.c.classList.contains('on')));if(!cs.length)return;
  let p=cs[k].y;cs[k].t=p;for(let i=k+1,b=p+cs[k].c.offsetHeight+14;i<cs.length;i++){cs[i].t=Math.max(cs[i].y,b);b=cs[i].t+cs[i].c.offsetHeight+14}
  for(let i=k-1;i>=0;i--)cs[i].t=Math.min(cs[i].y,cs[i+1].t-cs[i].c.offsetHeight-14);cs.forEach(x=>x.c.style.top=x.t+'px')};
const count=document.querySelector('.count');
const draw=()=>{side.querySelectorAll('.card').forEach(c=>c.remove());all().filter(x=>x.pub||marks(x.id).length).forEach(x=>side.append(card(x)));
  prose.querySelectorAll('mark').forEach(m=>{m.classList.toggle('on',m.dataset.id===active);m.classList.toggle('pub',pubs.some(x=>x.id===m.dataset.id))});side.classList.toggle('has',all().length>0);
  const n=pubs.length?pubs.reduce((a,x)=>a+x.thread.length,0):notes.length,w=pubs.length?'comment':'note';count.hidden=!n;count.textContent=`${n} ${w}${n===1?'':'s'}`;place()};
let seen=-1;count.addEventListener('click',()=>{const ms=[...new Set([...prose.querySelectorAll('mark')].map(m=>m.dataset.id))];if(!ms.length)return;seen=(seen+1)%ms.length;const m=marks(ms[seen])[0],d=m.closest('details');if(d)d.open=true;m.scrollIntoView({block:wide.matches?'center':'start'});open(ms[seen])});

/* Selecting a line */
const tip=document.querySelector('.tip');let got=null,wait,held=false;
const hide=()=>{tip.hidden=true;got=null};
const look=()=>{if(held)return;const s=getSelection();if(!s.rangeCount||s.isCollapsed)return hide();const r=s.getRangeAt(0),a=r.commonAncestorContainer,p=a.nodeType===1?a:a.parentElement;if(!prose.contains(p)||p.closest('.play,.quiz,.pass'))return hide();got=pick(r);if(!got||got.q.length>600)return hide();
  tip.hidden=false;const b=r.getBoundingClientRect();if(matchMedia('(pointer:fine)').matches){tip.classList.remove('low');tip.style.left=Math.max(12,Math.min(innerWidth-tip.offsetWidth-12,b.left+b.width/2-tip.offsetWidth/2))+'px';const y=b.top-tip.offsetHeight-10;tip.style.top=(y<76?b.bottom+10:y)+'px'}else{tip.classList.add('low');tip.style.left=tip.style.top=''}};
document.addEventListener('selectionchange',()=>{clearTimeout(wait);wait=setTimeout(look,180)});
addEventListener('scroll',()=>{if(!tip.hidden&&!tip.classList.contains('low'))look()},{passive:true});
const add=talk=>{if(!got)return;if(talk&&T){if(draft)unpaint('draft');draft={id:'draft',q:got.q,pre:got.pre,pub:true,thread:[]};getSelection().removeAllRanges();hide();paint(draft);open('draft',true);return}const x={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),q:got.q,pre:got.pre,thread:[]};getSelection().removeAllRanges();hide();notes.push(x);save();paint(x);talk?open(x.id,true):draw()};
tip.addEventListener('mousedown',e=>e.preventDefault());
// Touching a button can clear the selection first on phones: keep the chosen line until the tap is done.
tip.addEventListener('touchstart',()=>{held=true},{passive:true});for(const t of['touchend','touchcancel'])tip.addEventListener(t,()=>setTimeout(()=>{held=false;if(!tip.hidden)look()},400));
// Keep the note sheet above the on-screen keyboard.
const vv=window.visualViewport;if(vv){const keys=()=>document.documentElement.style.setProperty('--keys',(vv.scale>1.01?0:Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)))+'px');vv.addEventListener('resize',keys);vv.addEventListener('scroll',keys)}
tip.children[0].addEventListener('click',()=>add(false));tip.children[1].addEventListener('click',()=>add(true));
prose.addEventListener('click',e=>{const m=e.target.closest('mark');if(m&&getSelection().isCollapsed)open(m.dataset.id)});
prose.addEventListener('keydown',e=>{const m=e.target.closest('mark');if(m&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(m.dataset.id,true)}});

notes.forEach(paint);draw();if(T){fetchAll().then(draw,()=>{const p=document.querySelector('.hint p');if(p)p.textContent='Comments could not load just now. You can still highlight any line.'});try{if(Object.keys(localStorage).some(k=>k.startsWith('firebase:authUser')))signer().then(draw,()=>{})}catch{}}sound();new ResizeObserver(()=>{place();tick()}).observe(prose);wide.addEventListener('change',draw);
})();
