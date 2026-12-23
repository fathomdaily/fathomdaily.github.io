// Reading tools: the sounding line, the cover viewer, highlights and note threads.
// Notes are kept in this browser. load() and save() are the only two places that touch storage.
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
const KEY='fathom:notes:'+location.pathname.split('/').pop().replace('.html','');
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:[]}catch{return[]}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(notes));return true}catch{return false}};
let notes=load(),active=null;

/* Finding text again: offsets run over the readable text only, never the toys or the quiz */
const nodes=()=>{const w=document.createTreeWalker(prose,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentElement.closest('.play,.quiz')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),a=[];while(w.nextNode())a.push(w.currentNode);return a};
const pick=r=>{let p=0,s=-1,e=-1,all='';for(const t of nodes()){const L=t.data.length;if(r.intersectsNode(t)){const a=t===r.startContainer?r.startOffset:0,b=t===r.endContainer?r.endOffset:L;if(b>a){if(s<0)s=p+a;e=p+b}}p+=L;all+=t.data}
  if(s<0)return null;while(s<e&&/\s/.test(all[s]))s++;while(e>s&&/\s/.test(all[e-1]))e--;return e-s>1?{q:all.slice(s,e),pre:all.slice(Math.max(0,s-32),s)}:null};
const paint=note=>{const ns=nodes(),all=ns.map(t=>t.data).join('');let s=all.indexOf(note.pre+note.q);s=s<0?all.indexOf(note.q):s+note.pre.length;if(s<0)return;const e=s+note.q.length;let p=0;
  for(const t of ns){const L=t.data.length,a=Math.max(0,s-p),b=Math.min(L,e-p);p+=L;if(b<=a||!t.data.slice(a,b).trim())continue;const r=document.createRange();r.setStart(t,a);r.setEnd(t,b);const m=el('mark');m.dataset.id=note.id;r.surroundContents(m)}
  const m=marks(note.id)[0];if(m){m.tabIndex=0;m.setAttribute('role','button');m.setAttribute('aria-label','Open note on: '+note.q.slice(0,80))}};
const marks=id=>[...prose.querySelectorAll('mark')].filter(m=>m.dataset.id===id);
const unpaint=id=>marks(id).forEach(m=>{const p=m.parentNode;m.replaceWith(...m.childNodes);p.normalize()});

/* Cards */
const when=t=>{const m=(Date.now()-t)/6e4;return m<1?'just now':m<60?`${Math.floor(m)} min ago`:m<1440?`${Math.floor(m/60)} h ago`:new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
const open=(id,focus)=>{active=id;draw();const c=side.querySelector('.card.on');if(c&&focus)c.querySelector('textarea').focus({preventScroll:true})};
const shut=()=>{active=null;draw()};
const card=note=>{const c=el('section','card'+(note.id===active?' on':''));c.dataset.id=note.id;c.setAttribute('aria-label','Note');
  c.append(el('p','quote',note.q.length>110?note.q.slice(0,108).trim()+'…':note.q));
  note.thread.forEach(x=>{const d=el('div','said');const h=el('p','by');h.append(el('b','','You'),' ',el('span','',when(x.at)));d.append(h,el('p','',x.text));c.append(d)});
  if(note.id===active){
    const f=el('form'),t=el('textarea');t.rows=3;t.maxLength=1500;t.placeholder=note.thread.length?'Add to this thread':'What do you know about this?';t.setAttribute('aria-label',t.placeholder);
    const row=el('div','row'),ok=el('button','go',note.thread.length?'Reply':'Add note'),rm=el('button','rm','Delete'),x=el('button','rm','Close');rm.type=x.type='button';row.append(ok,x,rm);f.append(t,row);c.append(f,el('p','only','Saved on this device. Only you can see it.'));
    f.addEventListener('submit',e=>{e.preventDefault();const v=t.value.trim();if(!v){t.focus();return}note.thread.push({text:v,at:Date.now()});if(!save()){note.thread.pop();c.querySelector('.only').textContent='Your browser would not save this note. Private browsing or full storage can cause that.';return}draw()});
    t.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();f.requestSubmit()}});
    rm.addEventListener('click',()=>{if(note.thread.length&&!rm.dataset.sure){rm.dataset.sure=1;rm.textContent='Delete for good?';return}notes=notes.filter(y=>y!==note);save();unpaint(note.id);shut()});
    x.addEventListener('click',()=>{shut();marks(note.id)[0]?.focus({preventScroll:true})});
    c.addEventListener('keydown',e=>{if(e.key==='Escape')x.click()});
  }else{const b=el('button','see',note.thread.length?'Open thread':'Add a note');b.type='button';b.addEventListener('click',()=>open(note.id,true));c.append(b)}
  return c};
const place=()=>{if(!wide.matches){side.querySelectorAll('.card').forEach(c=>c.style.top='');return}
  const base=side.getBoundingClientRect().top,cs=[...side.querySelectorAll('.card')].map(c=>{const m=marks(c.dataset.id)[0],h=m&&(m.closest('details:not([open])')||m);return{c,y:h?h.getBoundingClientRect().top-base-14:0}}).sort((a,b)=>a.y-b.y);
  const k=Math.max(0,cs.findIndex(x=>x.c.classList.contains('on')));if(!cs.length)return;
  let p=cs[k].y;cs[k].t=p;for(let i=k+1,b=p+cs[k].c.offsetHeight+14;i<cs.length;i++){cs[i].t=Math.max(cs[i].y,b);b=cs[i].t+cs[i].c.offsetHeight+14}
  for(let i=k-1;i>=0;i--)cs[i].t=Math.min(cs[i].y,cs[i+1].t-cs[i].c.offsetHeight-14);cs.forEach(x=>x.c.style.top=x.t+'px')};
const count=document.querySelector('.count');
const draw=()=>{side.querySelectorAll('.card').forEach(c=>c.remove());notes.filter(x=>marks(x.id).length).forEach(x=>side.append(card(x)));
  prose.querySelectorAll('mark').forEach(m=>m.classList.toggle('on',m.dataset.id===active));side.classList.toggle('has',notes.length>0);
  count.hidden=!notes.length;count.textContent=notes.length===1?'1 note':`${notes.length} notes`;place()};
let seen=-1;count.addEventListener('click',()=>{const ms=[...new Set([...prose.querySelectorAll('mark')].map(m=>m.dataset.id))];if(!ms.length)return;seen=(seen+1)%ms.length;const m=marks(ms[seen])[0],d=m.closest('details');if(d)d.open=true;m.scrollIntoView({block:'center'});open(ms[seen])});

/* Selecting a line */
const tip=document.querySelector('.tip');let got=null,wait;
const hide=()=>{tip.hidden=true;got=null};
const look=()=>{const s=getSelection();if(!s.rangeCount||s.isCollapsed)return hide();const r=s.getRangeAt(0),a=r.commonAncestorContainer,p=a.nodeType===1?a:a.parentElement;if(!prose.contains(p)||p.closest('.play,.quiz'))return hide();got=pick(r);if(!got||got.q.length>600)return hide();
  tip.hidden=false;const b=r.getBoundingClientRect();if(matchMedia('(pointer:fine)').matches){tip.classList.remove('low');tip.style.left=Math.max(12,Math.min(innerWidth-tip.offsetWidth-12,b.left+b.width/2-tip.offsetWidth/2))+'px';const y=b.top-tip.offsetHeight-10;tip.style.top=(y<76?b.bottom+10:y)+'px'}else{tip.classList.add('low');tip.style.left=tip.style.top=''}};
document.addEventListener('selectionchange',()=>{clearTimeout(wait);wait=setTimeout(look,180)});
addEventListener('scroll',()=>{if(!tip.hidden&&!tip.classList.contains('low'))look()},{passive:true});
const add=talk=>{if(!got)return;const x={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),q:got.q,pre:got.pre,thread:[]};getSelection().removeAllRanges();hide();notes.push(x);save();paint(x);talk?open(x.id,true):draw()};
tip.addEventListener('mousedown',e=>e.preventDefault());
tip.children[0].addEventListener('click',()=>add(false));tip.children[1].addEventListener('click',()=>add(true));
prose.addEventListener('click',e=>{const m=e.target.closest('mark');if(m&&getSelection().isCollapsed)open(m.dataset.id)});
prose.addEventListener('keydown',e=>{const m=e.target.closest('mark');if(m&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(m.dataset.id,true)}});

notes.forEach(paint);draw();sound();new ResizeObserver(()=>{place();tick()}).observe(prose);wide.addEventListener('change',draw);
})();
