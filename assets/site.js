document.querySelectorAll('.quiz fieldset').forEach(f=>{
  const b=[...f.querySelectorAll('button')],w=f.querySelector('.why');
  b.forEach(x=>x.addEventListener('click',()=>{
    if(f.dataset.done)return;f.dataset.done=1;
    const ok=x.dataset.ok==='1';
    b.forEach(y=>{y.setAttribute('aria-disabled','true');if(y.dataset.ok==='1')y.classList.add('right')});
    if(!ok)x.classList.add('wrong');
    w.textContent=(ok?'Correct. ':'Not quite. ')+w.dataset.why;
  }));
});
// Surprise me: roll the die, and a story comes up out of the water. Never the one being read, and no story twice until all have been opened.
const seen=(()=>{const K='opened',get=()=>{try{return(localStorage.getItem(K)||'').split(' ').filter(Boolean)}catch{return[]}},set=l=>{try{localStorage.setItem(K,l.join(' '))}catch{}};
  const here=document.querySelector('.essay')&&document.querySelector('link[rel=canonical]').href.split('/').pop();if(here)set([...get().filter(x=>x!==here),here]);
  return{pick:all=>{let u=all.filter(x=>!get().includes(x));if(!u.length){set(here?[here]:[]);u=all}return u[Math.floor(Math.random()*u.length)]}}})();
const rise=(a,url,wait)=>{
  const s=(JSON.parse(document.getElementById('stories')?.textContent||'{}'))[url];if(!s)return setTimeout(()=>{location.href=url},wait);
  const pre=new Image();pre.src=s[1];
  const pool=document.createElement('a');pool.className='rise';pool.href=url;
  pool.innerHTML='<span class="up"><img class="cov" alt=""></span><span class="low"><img class="glass" alt="" aria-hidden="true"><i></i><i></i><i></i><b role="status"></b></span>';
  pool.querySelectorAll('img').forEach(i=>{i.src=s[1]});
  let left=false;const go=()=>{if(!left){left=true;location.href=url}};
  const open=()=>{const r=(a.querySelector('.stage')||a.querySelector('.mini')||a).getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    pool.style.setProperty('--x',x+'px');pool.style.setProperty('--y',y+'px');pool.style.setProperty('--far',Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+30+'px');
    document.body.append(pool);document.documentElement.classList.add('rising');pool.querySelector('b').textContent=s[0];
    pool.addEventListener('click',e=>{if(!(e.ctrlKey||e.metaKey||e.shiftKey)){e.preventDefault();go()}});setTimeout(go,2000)};
  // the picture is ready before the water opens, but nobody waits long for it
  Promise.all([new Promise(f=>setTimeout(f,wait)),Promise.race([pre.decode().catch(()=>{}),new Promise(f=>setTimeout(f,wait+900))])]).then(open);
};
document.querySelectorAll('[data-surprise]').forEach(a=>{
  let rolling=false;
  addEventListener('pageshow',()=>{rolling=false;document.querySelectorAll('.rise').forEach(x=>x.remove());document.documentElement.classList.remove('rising')});
  a.addEventListener('click',e=>{
    if(rolling){e.preventDefault();return}
    a.href=seen.pick(a.dataset.surprise.split(' '));
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate)return;
    e.preventDefault();rolling=true;
    const url=a.getAttribute('href'),die=a.querySelector('.die'),mini=a.querySelector('.mini'),toss=a.querySelector('.stage')?.toss;
    if(toss)rise(a,url,toss());
    else if(die){
      // land on a random face
      const [x,y]=[[0,0],[0,180],[0,-90],[0,90],[-90,0],[90,0]][Math.floor(Math.random()*6)];
      die.animate([
        {transform:getComputedStyle(die).transform,easing:'cubic-bezier(.2,.7,.4,1)'},
        {transform:'translateY(-62px) rotateX(300deg) rotateY(250deg) rotateZ(120deg)',offset:.38,easing:'cubic-bezier(.5,0,.9,.6)'},
        {transform:`translateY(8px) rotateX(${x+694}deg) rotateY(${y+684}deg) rotateZ(360deg)`,offset:.76,easing:'ease-out'},
        {transform:`translateY(-12px) rotateX(${x+694}deg) rotateY(${y+684}deg) rotateZ(360deg)`,offset:.88,easing:'ease-in'},
        {transform:`rotateX(${x+694}deg) rotateY(${y+684}deg) rotateZ(360deg)`}
      ],{duration:1150});
      a.querySelectorAll('.ring').forEach((r,i)=>r.animate([{transform:'scale(.5)',opacity:0},{opacity:.9,offset:.3},{transform:'scale(1.5)',opacity:0}],{duration:620,delay:800+i*110}));
      rise(a,url,1200);
    }else{
      if(mini)mini.animate([{transform:'none'},{transform:'translateY(-6px) rotate(270deg)',offset:.5},{transform:'rotate(540deg)'}],{duration:480,easing:'ease-in-out'});
      rise(a,url,330);
    }
  });
});

// Listen: a small player at the bottom of the page. The recording loads only when somebody presses play, and only one plays at a time.
let onAir=null;
document.querySelectorAll('[data-listen]').forEach(a=>{
  let box;
  a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(onAir&&onAir!==box)onAir.off();
    if(box){onAir=box;box.hidden=false;document.body.classList.add('hearing');box.toggle();return}
    const au=new Audio(a.href),key='heard:'+a.pathname.split('/').pop().replace('.mp3','.html'),ear=a.classList.contains('ear'),mem=v=>{try{return v===undefined?+localStorage.getItem(key)||0:localStorage.setItem(key,v)}catch{return 0}};
    const T=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),I={play:'M6.500 4l9.500 6-9.500 6z',pause:'M4 3h4v14H4zM12 3h4v14h-4z'},speeds=[1,1.15,1.3,.85];
    box=document.createElement('div');box.className='player';box.setAttribute('role','region');box.setAttribute('aria-label','Listen to this story');
    box.innerHTML='<img alt=""><div class="now-on"><p class="what"></p><div class="track"><input type="range" min="0" max="1" step="1" value="0" aria-label="Place in the recording"><output>0:00</output></div></div><div class="btns"><button class="fast" type="button" aria-label="Speed">1×</button><button class="back" type="button" aria-label="Back 15 seconds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 9.500A8 8 0 1 1 4 13M4 5v5h5"/></svg></button><button class="go" type="button"><svg viewBox="0 0 20 20" aria-hidden="true"><path/></svg></button><button class="bye" type="button" aria-label="Close the player"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>';
    const q=x=>box.querySelector(x),go=q('.go'),bar=q('input'),out=q('output');let drag=false;q('img').src=a.dataset.cover;if(ear){const t=document.createElement("a");t.href=a.dataset.story;t.textContent=a.dataset.listen;q(".what").append(t)}else q(".what").textContent=a.dataset.listen;
    const show=()=>{go.setAttribute('aria-label',au.paused?'Play':'Pause');go.querySelector('path').setAttribute('d',au.paused?I.play:I.pause);if(ear){a.querySelector('path').setAttribute('d',au.paused?I.play:I.pause);a.setAttribute('aria-label',(au.paused?'Play ':'Pause ')+a.dataset.listen)}};
    const time=t=>{out.textContent=au.duration?'−'+T(Math.max(0,au.duration-t)):T(t);bar.style.setProperty('--at',(au.duration?t/au.duration*100:0)+'%');bar.setAttribute('aria-valuetext',T(t))};
    box.toggle=()=>{au.paused?au.play().catch(()=>{if(au.error)out.textContent='Sorry, it won’t play'}):au.pause()};
    box.off=()=>{au.pause();box.hidden=true;document.body.classList.remove('hearing')};onAir=box;
    go.onclick=box.toggle;q('.back').onclick=()=>{au.currentTime=Math.max(0,au.currentTime-15)};
    q('.fast').onclick=()=>{const s=speeds[(speeds.indexOf(au.playbackRate)+1)%speeds.length];au.playbackRate=s;q('.fast').textContent=s+'×'};
    q('.bye').onclick=()=>{box.off();a.focus({preventScroll:true})};
    bar.oninput=()=>{drag=true;time(+bar.value)};bar.onchange=()=>{drag=false;au.currentTime=+bar.value};
    au.onplay=au.onpause=show;au.onerror=()=>{out.textContent='Sorry, it won’t play'};
    au.onloadedmetadata=()=>{bar.max=Math.floor(au.duration);const m=mem();if(m>5&&m<au.duration-10)au.currentTime=m;time(au.currentTime)};
    let last=0;au.ontimeupdate=()=>{if(!drag){bar.value=au.currentTime;time(au.currentTime)}if(Math.abs(au.currentTime-last)>4){last=au.currentTime;mem(Math.floor(last))}};
    au.onended=()=>{mem(0);au.currentTime=0;show()};
    if('mediaSession'in navigator&&window.MediaMetadata){navigator.mediaSession.metadata=new MediaMetadata({title:a.dataset.listen,artist:'Fathom',artwork:[{src:new URL(a.dataset.cover,location.href).href}]});navigator.mediaSession.setActionHandler('seekbackward',()=>{au.currentTime=Math.max(0,au.currentTime-15)})}
    document.body.append(box);document.body.classList.add('hearing');show();box.toggle();if(!ear)go.focus({preventScroll:true});
  });
});

// Send this to somebody: the phone's own share sheet, or on a computer the link, copied
document.querySelectorAll('[data-pass]').forEach(b=>{
  const out=b.parentNode.querySelector('[role=status]'),url=document.querySelector('link[rel=canonical]').href,title=document.querySelector('h1').textContent;
  b.addEventListener('click',async()=>{
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title,url});return}catch(e){if(e.name==='AbortError')return}}
    try{await navigator.clipboard.writeText(url);out.textContent='Link copied. You know who it’s for.'}catch{out.textContent=url}
  });
});
// a browser may decide not to glide from one page to the next; that is no error
for(const k of['pageswap','pagereveal'])addEventListener(k,e=>{const v=e.viewTransition;if(v)for(const p of[v.ready,v.finished,v.updateCallbackDone])p.catch(()=>{})});
