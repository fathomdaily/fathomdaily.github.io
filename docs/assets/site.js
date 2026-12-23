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
// Surprise me: pick an article at random, and never the one being read
document.querySelectorAll('[data-surprise]').forEach(a=>a.addEventListener('click',()=>{
  const u=a.dataset.surprise.split(' ');a.href=u[Math.floor(Math.random()*u.length)];
}));
